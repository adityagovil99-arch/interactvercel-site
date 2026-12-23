const { col, getFirestore, getTestOverrides } = require('./_firebaseAdmin');

function deepClone(obj) {
  if (obj === undefined || obj === null) return obj;
  return JSON.parse(JSON.stringify(obj));
}

function matchFilter(doc, filters) {
  if (!Array.isArray(filters) || filters.length === 0) return true;
  for (const [field, op, value] of filters) {
    const actual = doc ? doc[field] : undefined;
    if (op === '==') {
      if (actual !== value) return false;
    } else if (op === 'in') {
      if (!Array.isArray(value) || !value.includes(actual)) return false;
    } else {
      throw new Error(`Unsupported filter op: ${op}`);
    }
  }
  return true;
}

/**
 * Deterministic in-memory transactional store mirroring Firestore runTransaction
 * semantics (all reads before writes, optimistic concurrency checks with retry).
 */
function createMemoryStore(initialCollections = {}) {
  const collections = new Map();
  const versions = new Map(); // `${colName}::${docId}` -> integer version

  function getColMap(name) {
    const cName = col(name);
    if (!collections.has(cName)) collections.set(cName, new Map());
    return collections.get(cName);
  }

  function verKey(cName, docId) {
    return `${cName}::${docId}`;
  }

  function getVer(cName, docId) {
    return versions.get(verKey(cName, docId)) || 0;
  }

  function bumpVer(cName, docId) {
    const k = verKey(cName, docId);
    versions.set(k, (versions.get(k) || 0) + 1);
  }

  // Seed initial collections if supplied
  for (const [rawName, docsObj] of Object.entries(initialCollections || {})) {
    const cMap = getColMap(rawName);
    const cName = col(rawName);
    for (const [docId, docData] of Object.entries(docsObj || {})) {
      cMap.set(String(docId), deepClone(docData));
      bumpVer(cName, String(docId));
    }
  }

  async function getDoc(name, docId) {
    const cMap = getColMap(name);
    const d = cMap.get(String(docId));
    return d ? deepClone(d) : null;
  }

  async function listDocs(name, filters = []) {
    const cMap = getColMap(name);
    const out = [];
    for (const [id, data] of cMap.entries()) {
      if (matchFilter(data, filters)) {
        out.push({ id, data: deepClone(data) });
      }
    }
    return out;
  }

  async function setDoc(name, docId, data) {
    const cName = col(name);
    const cMap = getColMap(name);
    cMap.set(String(docId), deepClone(data));
    bumpVer(cName, String(docId));
  }

  async function runTransaction(fn) {
    const maxAttempts = 30;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const readVersions = new Map();
      const querySnapshots = [];
      const stagedWrites = [];
      let hasWritten = false;

      const tx = {
        async getDoc(name, docId) {
          if (hasWritten) {
            throw new Error('Firestore transaction invariant violated: read after write');
          }
          const cName = col(name);
          const id = String(docId);
          const k = JSON.stringify([cName, id]);
          if (!readVersions.has(k)) {
            readVersions.set(k, { cName, id, seenVer: getVer(cName, id) });
          }
          const cMap = getColMap(name);
          const val = cMap.get(id);
          return val ? deepClone(val) : null;
        },

        async listDocs(name, filters = []) {
          if (hasWritten) {
            throw new Error('Firestore transaction invariant violated: read after write');
          }
          const cName = col(name);
          const cMap = getColMap(name);
          const matchedIds = [];
          const out = [];
          for (const [id, data] of cMap.entries()) {
            if (matchFilter(data, filters)) {
              const k = JSON.stringify([cName, id]);
              if (!readVersions.has(k)) {
                readVersions.set(k, { cName, id, seenVer: getVer(cName, id) });
              }
              matchedIds.push(id);
              out.push({ id, data: deepClone(data) });
            }
          }
          querySnapshots.push({ cName, filters, matchedIds });
          return out;
        },

        setDoc(name, docId, data) {
          hasWritten = true;
          stagedWrites.push({ op: 'set', name, cName: col(name), docId: String(docId), data: deepClone(data) });
        },

        updateDoc(name, docId, patch) {
          hasWritten = true;
          stagedWrites.push({ op: 'update', name, cName: col(name), docId: String(docId), patch: deepClone(patch) });
        },

        deleteDoc(name, docId) {
          hasWritten = true;
          stagedWrites.push({ op: 'delete', name, cName: col(name), docId: String(docId) });
        }
      };

      const result = await fn(tx);

      // Yield microtask to allow interleaved async transactions in Promise.all to race cleanly
      await Promise.resolve();

      // Optimistic concurrency validation
      let conflict = false;
      for (const { cName, id, seenVer } of readVersions.values()) {
        if (getVer(cName, id) !== seenVer) {
          conflict = true;
          break;
        }
      }
      if (!conflict) {
        for (const qs of querySnapshots) {
          const cMap = collections.get(qs.cName) || new Map();
          const currentIds = [];
          for (const [id, data] of cMap.entries()) {
            if (matchFilter(data, qs.filters)) currentIds.push(id);
          }
          if (currentIds.length !== qs.matchedIds.length || currentIds.some((id, i) => id !== qs.matchedIds[i])) {
            conflict = true;
            break;
          }
        }
      }

      if (conflict) {
        continue;
      }

      // Pre-validate all update targets before mutating any collection so commit is strictly atomic
      for (const w of stagedWrites) {
        if (w.op === 'update') {
          const cMap = getColMap(w.name);
          if (!cMap.has(w.docId)) {
            throw new Error(`Cannot update missing document ${w.cName}/${w.docId}`);
          }
        }
      }

      // Atomic commit of staged writes
      for (const w of stagedWrites) {
        const cMap = getColMap(w.name);
        if (w.op === 'set') {
          cMap.set(w.docId, deepClone(w.data));
        } else if (w.op === 'update') {
          const existing = cMap.get(w.docId);
          cMap.set(w.docId, { ...deepClone(existing), ...deepClone(w.patch) });
        } else if (w.op === 'delete') {
          cMap.delete(w.docId);
        }
        bumpVer(w.cName, w.docId);
      }
      return result;
    }

    const err = new Error('Transaction aborted due to concurrent modification');
    err.code = 'aborted';
    throw err;
  }

  return {
    isMemory: true,
    getDoc,
    listDocs,
    setDoc,
    runTransaction,
    _dumpCollection(name) {
      return deepClone(Object.fromEntries(getColMap(name).entries()));
    }
  };
}

/**
 * Production Firestore-backed transactional store adapter.
 */
function createFirestoreStore(db) {
  function applyFilters(colRef, filters) {
    // Only push a single '==' filter to Firestore to avoid composite index requirements;
    // residual filters are evaluated in JS.
    let q = colRef;
    let pushed = false;
    const residual = [];
    for (const f of filters || []) {
      const [field, op, value] = f;
      if (!pushed && op === '==') {
        q = q.where(field, '==', value);
        pushed = true;
      } else {
        residual.push(f);
      }
    }
    return { q, residual };
  }

  async function getDoc(name, docId) {
    const snap = await db.collection(col(name)).doc(String(docId)).get();
    return snap.exists ? snap.data() : null;
  }

  function collectSnap(snap, residual) {
    const out = [];
    const pushDoc = (doc) => {
      const d = typeof doc.data === 'function' ? doc.data() : doc.data;
      if (matchFilter(d, residual)) {
        out.push({ id: doc.id, data: d });
      }
    };
    if (snap && typeof snap.forEach === 'function') {
      snap.forEach(pushDoc);
    } else if (snap && Array.isArray(snap.docs)) {
      for (const doc of snap.docs) pushDoc(doc);
    }
    return out;
  }

  async function listDocs(name, filters = []) {
    const { q, residual } = applyFilters(db.collection(col(name)), filters);
    const snap = await q.get();
    return collectSnap(snap, residual);
  }

  async function setDoc(name, docId, data) {
    await db.collection(col(name)).doc(String(docId)).set(data);
  }

  async function runTransaction(fn) {
    return db.runTransaction(async (fsTx) => {
      let hasWritten = false;
      const tx = {
        async getDoc(name, docId) {
          if (hasWritten) {
            throw new Error('Firestore transaction invariant violated: read after write');
          }
          const ref = db.collection(col(name)).doc(String(docId));
          const snap = await fsTx.get(ref);
          return snap.exists ? snap.data() : null;
        },
        async listDocs(name, filters = []) {
          if (hasWritten) {
            throw new Error('Firestore transaction invariant violated: read after write');
          }
          const { q, residual } = applyFilters(db.collection(col(name)), filters);
          const snap = await fsTx.get(q);
          return collectSnap(snap, residual);
        },
        setDoc(name, docId, data) {
          hasWritten = true;
          const ref = db.collection(col(name)).doc(String(docId));
          fsTx.set(ref, data);
        },
        updateDoc(name, docId, patch) {
          hasWritten = true;
          const ref = db.collection(col(name)).doc(String(docId));
          fsTx.update(ref, patch);
        },
        deleteDoc(name, docId) {
          hasWritten = true;
          const ref = db.collection(col(name)).doc(String(docId));
          fsTx.delete(ref);
        }
      };
      return fn(tx);
    });
  }

  return {
    isMemory: false,
    getDoc,
    listDocs,
    setDoc,
    runTransaction
  };
}

function getArenaStore() {
  const overrides = getTestOverrides();
  if (overrides && overrides.store) return overrides.store;
  const db = getFirestore();
  if (!db) return null;
  return createFirestoreStore(db);
}

module.exports = {
  createMemoryStore,
  createFirestoreStore,
  getArenaStore
};
