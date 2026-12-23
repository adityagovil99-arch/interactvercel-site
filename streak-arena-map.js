/* ==========================================================================
   INTERACTUP STREAK ARENA — V6.2 3D PROGRESSIVE BLOCK CONQUEST MAP MODULE
   Preserves V6.2 Voronoi-perturbed progressive landmass, chamfered plinth,
   dual-tone coastline, golden-angle player colors + 6 GLSL patterns,
   overlap-culled owner pins, and demand-driven Three.js WebGL rendering.
   ========================================================================== */
(function () {
  'use strict';

  const MAX_BLOCKS = 10000;
  const BLOCK_D = 0.90;
  const SQRT3_2 = Math.sqrt(3) * 0.5;
  const EXTRUDE_DEPTH = 0.28;
  const BEVEL_THICK = 0.035;
  const BEVEL_INSET = 0.030;
  const TOP_Y = EXTRUDE_DEPTH + BEVEL_THICK;
  const SCALE_Q = 1e6;

  const TWO_RING_OFFSETS = [];
  for (let dq = -2; dq <= 2; dq++) {
    for (let dr = -2; dr <= 2; dr++) {
      if (dq === 0 && dr === 0) continue;
      if (Math.abs(dq + dr) <= 2) TWO_RING_OFFSETS.push([dq, dr]);
    }
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hash2D(q, r, salt) {
    const s = salt || 0;
    const n = Math.sin(q * 127.1 + r * 311.7 + s * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function coordKey(q, r) {
    return q + ',' + r;
  }

  function parseCoordKey(k) {
    const idx = k.indexOf(',');
    return [Number(k.slice(0, idx)), Number(k.slice(idx + 1))];
  }

  function formatBlockId(seq) {
    return 'Block ' + (seq < 1000 ? String(seq).padStart(3, '0') : String(seq));
  }

  function getSiteForCoord(q, r) {
    const bx = BLOCK_D * (q + r * 0.5);
    const by = BLOCK_D * SQRT3_2 * r;
    if (q === 0 && r === 0) return { q, r, key: coordKey(q, r), x: bx, y: by };
    const ang = hash2D(q, r, 11) * Math.PI * 2;
    const rad = (0.35 + 0.65 * hash2D(q, r, 23)) * (0.135 * BLOCK_D);
    return {
      q,
      r,
      key: coordKey(q, r),
      x: bx + Math.cos(ang) * rad,
      y: by + Math.sin(ang) * rad
    };
  }

  function computeCircumcenter(sA, sB, sC) {
    const arr = [sA, sB, sC].sort((u, v) => (u.q !== v.q ? u.q - v.q : u.r - v.r));
    const ax = arr[0].x, ay = arr[0].y;
    const bx = arr[1].x, by = arr[1].y;
    const cx = arr[2].x, cy = arr[2].y;
    const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    if (Math.abs(d) < 1e-10) return null;
    const a2 = ax * ax + ay * ay;
    const b2 = bx * bx + by * by;
    const c2 = cx * cx + cy * cy;
    return {
      x: (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d,
      y: (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d
    };
  }

  function buildVoronoiCellSpec(q, r) {
    const selfSite = getSiteForCoord(q, r);
    const extent = 1.6 * BLOCK_D;
    let poly = [
      { x: selfSite.x - extent, y: selfSite.y - extent, oppSite: null },
      { x: selfSite.x + extent, y: selfSite.y - extent, oppSite: null },
      { x: selfSite.x + extent, y: selfSite.y + extent, oppSite: null },
      { x: selfSite.x - extent, y: selfSite.y + extent, oppSite: null }
    ];

    for (let k = 0; k < TWO_RING_OFFSETS.length; k++) {
      const nbSite = getSiteForCoord(q + TWO_RING_OFFSETS[k][0], r + TWO_RING_OFFSETS[k][1]);
      const dx = nbSite.x - selfSite.x;
      const dy = nbSite.y - selfSite.y;
      const rhs = (nbSite.x * nbSite.x + nbSite.y * nbSite.y - selfSite.x * selfSite.x - selfSite.y * selfSite.y) * 0.5;
      const signedDist = (p) => (p.x * dx + p.y * dy) - rhs;

      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const A = poly[i];
        const B = poly[(i + 1) % poly.length];
        const dA = signedDist(A);
        const dB = signedDist(B);
        const inA = dA <= 1e-11;
        const inB = dB <= 1e-11;

        if (inA && inB) {
          out.push(B);
        } else if (inA && !inB) {
          const edgeOpp = B.oppSite;
          let pt = edgeOpp ? computeCircumcenter(selfSite, nbSite, edgeOpp) : null;
          if (!pt) {
            const t = dA / (dA - dB);
            pt = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
          }
          out.push({ x: pt.x, y: pt.y, oppSite: edgeOpp });
        } else if (!inA && inB) {
          const edgeOpp = B.oppSite;
          let pt = edgeOpp ? computeCircumcenter(selfSite, nbSite, edgeOpp) : null;
          if (!pt) {
            const t = dA / (dA - dB);
            pt = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
          }
          out.push({ x: pt.x, y: pt.y, oppSite: nbSite });
          out.push(B);
        }
      }
      poly = out;
      if (poly.length < 3) break;
    }

    const clean = [];
    for (let i = 0; i < poly.length; i++) {
      const prev = poly[(i - 1 + poly.length) % poly.length];
      const curr = poly[i];
      if (Math.hypot(curr.x - prev.x, curr.y - prev.y) > 1e-5) {
        clean.push(curr);
      }
    }

    const neighborKeys = [];
    const edges = [];
    for (let i = 0; i < clean.length; i++) {
      const a = clean[i];
      const b = clean[(i + 1) % clean.length];
      const nbKey = b.oppSite ? b.oppSite.key : null;
      edges.push({ a, b, nbKey });
      if (nbKey && !neighborKeys.includes(nbKey)) neighborKeys.push(nbKey);
    }

    return { q, r, key: selfSite.key, site: selfSite, edges, neighborKeys };
  }

  function buildProgressiveTopology() {
    const vertices = [];
    const vertexKeyToId = new Map();
    const coordToBlockIdx = new Map();
    const cellSpecCache = new Map();
    const frontierSet = new Set();
    const blocks = [];
    const spatialHash = new Map();
    const sharedEdgeRecords = [];

    function getOrBuildCellSpec(q, r) {
      const k = coordKey(q, r);
      let spec = cellSpecCache.get(k);
      if (!spec) {
        spec = buildVoronoiCellSpec(q, r);
        cellSpecCache.set(k, spec);
      }
      return spec;
    }

    function internVertex(x, y) {
      const qx = Math.round(x * SCALE_Q);
      const qy = Math.round(y * SCALE_Q);
      const vk = qx + ',' + qy;
      let id = vertexKeyToId.get(vk);
      if (id === undefined) {
        id = vertices.length;
        vertices.push({ id, x: qx / SCALE_Q, y: qy / SCALE_Q, key: vk });
        vertexKeyToId.set(vk, id);
      }
      return vertices[id];
    }

    function subdivideBoundaryEdge(vA, vB, cellAKey, cellBKey) {
      const dx = vB.x - vA.x;
      const dy = vB.y - vA.y;
      const len = Math.hypot(dx, dy);
      if (len < 0.08 * BLOCK_D || !cellBKey) return [vA.id, vB.id];

      const forward = vA.key < vB.key;
      const p0 = forward ? vA : vB;
      const p1 = forward ? vB : vA;
      const edgeSeedA = cellAKey < cellBKey ? cellAKey : cellBKey;
      const edgeSeedB = cellAKey < cellBKey ? cellBKey : cellAKey;
      const seedInt = hash2D(edgeSeedA.length * 31 + p0.id, edgeSeedB.length * 17 + p1.id, 97);

      const ex = p1.x - p0.x;
      const ey = p1.y - p0.y;
      const nx = -ey / len;
      const ny = ex / len;
      const amp = Math.min(0.030 * BLOCK_D, len * 0.10);

      const o1 = (hash2D(Math.round(seedInt * 1e5), 1, 5) - 0.5) * 2 * amp;
      const o2 = (hash2D(Math.round(seedInt * 1e5), 2, 9) - 0.5) * 2 * amp;

      const m1 = internVertex(p0.x + ex * 0.34 + nx * o1, p0.y + ey * 0.34 + ny * o1);
      const m2 = internVertex(p0.x + ex * 0.67 + nx * o2, p0.y + ey * 0.67 + ny * o2);

      return forward ? [vA.id, m1.id, m2.id, vB.id] : [vA.id, m2.id, m1.id, vB.id];
    }

    function insertSpatialBlock(blockIdx, loopIds) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const vid of loopIds) {
        const pt = vertices[vid];
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
      }
      const gx0 = Math.floor(minX / BLOCK_D), gx1 = Math.floor(maxX / BLOCK_D);
      const gy0 = Math.floor(minY / BLOCK_D), gy1 = Math.floor(maxY / BLOCK_D);
      for (let gx = gx0; gx <= gx1; gx++) {
        for (let gy = gy0; gy <= gy1; gy++) {
          const hk = gx + ',' + gy;
          let bucket = spatialHash.get(hk);
          if (!bucket) { bucket = []; spatialHash.set(hk, bucket); }
          bucket.push(blockIdx);
        }
      }
    }

    function chooseNextFrontierCoord() {
      if (blocks.length === 0) return [0, 0];
      let bestKey = null;
      let bestScore = Infinity;
      const lobeScale = Math.min(1.0, blocks.length / 24);

      for (const fk of frontierSet) {
        const [fq, fr] = parseCoordKey(fk);
        const spec = getOrBuildCellSpec(fq, fr);
        let mintedAdj = 0;
        for (const nKey of spec.neighborKeys) {
          if (coordToBlockIdx.has(nKey)) mintedAdj++;
        }
        const dist = Math.hypot(spec.site.x, spec.site.y);
        const theta = Math.atan2(spec.site.y, spec.site.x);
        const rawBias =
          0.26 * Math.sin(3 * theta + 0.55) +
          0.15 * Math.cos(5 * theta - 0.85) +
          0.08 * Math.sin(2 * theta - 1.1);
        const contourBias = rawBias * lobeScale;

        let score;
        if (mintedAdj >= 4) {
          score = -1000 * (mintedAdj - 3) + dist;
        } else if (mintedAdj === 3) {
          score = dist + contourBias - 2.2 * BLOCK_D;
        } else if (mintedAdj === 2) {
          score = dist + contourBias - 1.05 * BLOCK_D;
        } else {
          score = dist + contourBias;
        }

        if (score < bestScore) {
          bestScore = score;
          bestKey = fk;
        }
      }
      return parseCoordKey(bestKey);
    }

    function mintBlockCoord(q, r, meta) {
      const seq = blocks.length + 1;
      const spec = getOrBuildCellSpec(q, r);
      const vertexLoop = [];
      let sx = 0, sy = 0;

      const edgePairs = [];
      for (const e of spec.edges) {
        const vA = internVertex(e.a.x, e.a.y);
        const vB = internVertex(e.b.x, e.b.y);
        const sub = subdivideBoundaryEdge(vA, vB, spec.key, e.nbKey);
        for (let i = 0; i < sub.length - 1; i++) {
          vertexLoop.push(sub[i]);
          edgePairs.push({ v0: sub[i], v1: sub[i + 1], nbKey: e.nbKey });
        }
      }

      for (const vid of vertexLoop) {
        sx += vertices[vid].x;
        sy += vertices[vid].y;
      }
      const cx = sx / vertexLoop.length;
      const cy = sy / vertexLoop.length;
      const cVert = internVertex(cx, cy);

      const tris = [];
      for (let i = 0; i < vertexLoop.length; i++) {
        tris.push([cVert.id, vertexLoop[i], vertexLoop[(i + 1) % vertexLoop.length]]);
      }

      const blockIdx = blocks.length;
      const block = {
        index: blockIdx,
        seq,
        id: meta.blockId || formatBlockId(seq),
        q,
        r,
        key: spec.key,
        vertexLoop,
        tris,
        centroid: [cx, cy],
        anchorHint: null,
        ownerId: meta.ownerUid,
        mintedByUid: meta.mintedByUid || meta.ownerUid,
        eventId: meta.eventId || '',
        originEventName: meta.eventName || 'Central Event',
        transferCount: Number(meta.transferCount || 0),
        mintedAt: meta.mintedAt || '',
        lastTransferAt: meta.lastTransferAt || null
      };

      const neighborIndices = [];
      for (const ep of edgePairs) {
        const nbIdx = ep.nbKey ? coordToBlockIdx.get(ep.nbKey) : undefined;
        if (nbIdx !== undefined) {
          sharedEdgeRecords.push({ v0: ep.v0, v1: ep.v1, blockA: nbIdx, blockB: blockIdx });
          neighborIndices.push(nbIdx);
          if (!block.anchorHint) {
            const p0 = vertices[ep.v0];
            const p1 = vertices[ep.v1];
            block.anchorHint = [(p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5];
          }
        }
      }
      block.mintedAdjacentIndices = [...new Set(neighborIndices)];

      blocks.push(block);
      coordToBlockIdx.set(spec.key, blockIdx);
      frontierSet.delete(spec.key);
      cellSpecCache.delete(spec.key);

      for (const nKey of spec.neighborKeys) {
        if (!coordToBlockIdx.has(nKey)) frontierSet.add(nKey);
      }
      insertSpatialBlock(blockIdx, vertexLoop);
      return block;
    }

    function mintNextProgressiveBlock(meta) {
      if (blocks.length >= MAX_BLOCKS) return null;
      const [q, r] = chooseNextFrontierCoord();
      return mintBlockCoord(q, r, meta);
    }

    function getOuterLoops() {
      const edgeSet = new Set();
      for (const b of blocks) {
        const loop = b.vertexLoop;
        for (let i = 0; i < loop.length; i++) {
          edgeSet.add(loop[i] + ':' + loop[(i + 1) % loop.length]);
        }
      }
      const nextMap = new Map();
      const allDirected = [];
      for (const b of blocks) {
        const loop = b.vertexLoop;
        for (let i = 0; i < loop.length; i++) {
          const u = loop[i];
          const v = loop[(i + 1) % loop.length];
          if (!edgeSet.has(v + ':' + u)) {
            allDirected.push([u, v]);
            if (!nextMap.has(u)) nextMap.set(u, []);
            nextMap.get(u).push(v);
          }
        }
      }

      const visited = new Set();
      const loops = [];
      for (const [u0, v0] of allDirected) {
        const ek = u0 + ':' + v0;
        if (visited.has(ek)) continue;
        const pts = [u0];
        visited.add(ek);
        let curr = v0;
        while (curr !== u0 && pts.length < 200000) {
          pts.push(curr);
          const choices = nextMap.get(curr);
          if (!choices || !choices.length) break;
          let picked = null;
          for (const nxt of choices) {
            const nk = curr + ':' + nxt;
            if (!visited.has(nk)) {
              visited.add(nk);
              picked = nxt;
              break;
            }
          }
          if (picked === null) break;
          curr = picked;
        }
        if (pts.length >= 3) loops.push(pts);
      }
      return loops;
    }

    function pointInPoly2D(x, y, loop) {
      let inside = false;
      for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
        const xi = vertices[loop[i]].x, yi = vertices[loop[i]].y;
        const xj = vertices[loop[j]].x, yj = vertices[loop[j]].y;
        const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-18) + xi);
        if (intersect) inside = !inside;
      }
      return inside;
    }

    function pickBlockAtXY(x, y) {
      const gx = Math.floor(x / BLOCK_D);
      const gy = Math.floor(y / BLOCK_D);
      const tested = new Set();
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const list = spatialHash.get((gx + dx) + ',' + (gy + dy));
          if (!list) continue;
          for (const bIdx of list) {
            if (tested.has(bIdx)) continue;
            tested.add(bIdx);
            if (pointInPoly2D(x, y, blocks[bIdx].vertexLoop)) return bIdx;
          }
        }
      }
      return null;
    }

    function resetAll() {
      vertices.length = 0;
      vertexKeyToId.clear();
      coordToBlockIdx.clear();
      cellSpecCache.clear();
      frontierSet.clear();
      blocks.length = 0;
      spatialHash.clear();
      sharedEdgeRecords.length = 0;
    }

    return {
      vertices,
      blocks,
      getSharedEdges: () => sharedEdgeRecords,
      mintNextProgressiveBlock,
      getOuterLoops,
      pickBlockAtXY,
      resetAll,
      getFrontierCount: () => frontierSet.size
    };
  }

  function createArenaMapController() {
    let initialized = false;
    let initFailed = false;
    let isPaused = true;
    let wrapEl = null;
    let pinsEl = null;
    let hoverTooltipEl = null;
    let emptyBannerEl = null;

    let THREE = null;
    let addons = null;
    let renderer = null;
    let scene = null;
    let camera = null;
    let controls = null;
    let composer = null;
    let bloomPass = null;
    let resizeObs = null;

    const topology = buildProgressiveTopology();
    const playerStyles = new Map();
    const linearColorCache = new Map();
    const linearEmissiveCache = new Map();
    const linearHighlightCache = new Map();

    let floorMesh = null;
    let floorTex = null;
    let underGlow = null;
    let continentGroup = null;
    let wallMat = null;
    let plinthMesh = null;
    let blocksMat = null;
    let blocksGeo = null;
    let blocksMesh = null;
    let coastGroup = null;
    let hoverOutlineGroup = null;

    let sunKey = null;
    let warmRimPoint = null;
    let cyanRimPoint = null;
    let raycaster = null;
    let pointer = null;
    let topPlane = null;
    let hitPoint3D = null;
    let _pinVec = null;

    const lineMaterialsToResize = [];
    let coastCoreMat = null, coastHaloMat = null, plinthCoreMat = null, plinthHaloMat = null;
    let sameOwnerMat = null, ownerCoreMat = null, ownerHaloMat = null, hoverOutlineMat = null;
    let sameSegLine = null, diffSegHaloLine = null, diffSegCoreLine = null;

    let capVerts = 2048;
    let activeVerts = 0;
    let posArr = null, normArr = null, uvArr = null, colArr = null, emiArr = null, patArr = null;
    let posAttr = null, normAttr = null, uvAttr = null, colorAttr = null, emissiveAttr = null, patternAttr = null;
    let blockVertStart = [];
    let blockVertCount = [];
    let currentColorRGB = new Float32Array(0);
    let currentGlow = new Float32Array(0);
    let currentMode = new Uint8Array(0);
    const animatingBlockIndices = new Set();

    let showOwnerPins = true;
    let ownerClusters = [];
    let hoveredBlockIdx = null;
    let selectedBlockIdx = null;
    let focusedOwnerId = null;
    let lastOutlineBlockIdx = -1;
    let activeSpawnEffect = null;
    let targetCamGoal = null;
    let userInteracting = false;
    let rafHandle = 0;
    let renderFramesRemaining = 4;
    let totalRendersExecuted = 0;
    let lastAspectBucket = 'landscape';
    let hasFramedOnce = false;

    const landmassBounds = { cx: 0, cz: 0, radius: 1.4 };
    const callbacks = {
      onSelectBlock: null,
      onHoverBlock: null
    };

    function deterministicVisualForUid(uid, indexHint, playerObj) {
      const idx = Math.max(0, Number(indexHint || 0));
      let accentHex = playerObj && typeof playerObj.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(playerObj.accentColor)
        ? playerObj.accentColor
        : null;
      if (!accentHex && THREE) {
        const hue = ((idx * 137.508 + 210) % 360) / 360;
        const sat = 0.68 + 0.12 * ((idx % 3) / 2);
        const lit = 0.56 + 0.08 * (((idx >> 1) % 2));
        accentHex = '#' + new THREE.Color().setHSL(hue, sat, lit).getHexString();
      }
      accentHex = accentHex || '#38bdf8';

      let fillHex = '#1e3a8a';
      let emiHex = '#12265a';
      if (THREE) {
        const accentCol = new THREE.Color(accentHex);
        const hsl = {};
        accentCol.getHSL(hsl);
        fillHex = '#' + new THREE.Color().setHSL(hsl.h, Math.max(0.45, hsl.s * 0.85), 0.34).getHexString();
        emiHex = '#' + new THREE.Color().setHSL(hsl.h, Math.max(0.40, hsl.s * 0.82), 0.16).getHexString();
      }

      const name = (playerObj && playerObj.name) ? String(playerObj.name) : String(uid || 'Player');
      const code = (playerObj && playerObj.badgeCode) ? String(playerObj.badgeCode) : name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase().padEnd(2, 'X');
      const patternId = (playerObj && Number.isFinite(Number(playerObj.patternId))) ? (Number(playerObj.patternId) % 6) : (idx % 6);

      return {
        id: uid,
        name,
        code,
        accent: accentHex,
        colorHex: fillHex,
        emissiveHex: emiHex,
        patternId
      };
    }

    function registerPlayerStyles(playersMap) {
      let i = 0;
      for (const [uid, p] of Object.entries(playersMap || {})) {
        const st = deterministicVisualForUid(uid, i++, p);
        playerStyles.set(uid, st);
        if (THREE) {
          const base = new THREE.Color(st.colorHex);
          const accent = new THREE.Color(st.accent);
          linearColorCache.set(st.id, base);
          linearEmissiveCache.set(st.id, new THREE.Color(st.emissiveHex));
          linearHighlightCache.set(st.id, accent.clone().lerp(new THREE.Color(0xffffff), 0.18));
        }
      }
    }

    function getOwnerStyle(ownerId) {
      let st = playerStyles.get(ownerId);
      if (!st) {
        st = deterministicVisualForUid(ownerId, playerStyles.size, { name: ownerId });
        playerStyles.set(ownerId, st);
        if (THREE) {
          const base = new THREE.Color(st.colorHex);
          const accent = new THREE.Color(st.accent);
          linearColorCache.set(st.id, base);
          linearEmissiveCache.set(st.id, new THREE.Color(st.emissiveHex));
          linearHighlightCache.set(st.id, accent.clone().lerp(new THREE.Color(0xffffff), 0.18));
        }
      }
      return st;
    }

    function getFovForSize(w, h) {
      return (w / h) < 1.0 ? 40 : 35;
    }

    function computeLandmassBounds() {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const b of topology.blocks) {
        for (const vid of b.vertexLoop) {
          const pt = topology.vertices[vid];
          if (pt.x < minX) minX = pt.x;
          if (pt.x > maxX) maxX = pt.x;
          if (pt.y < minY) minY = pt.y;
          if (pt.y > maxY) maxY = pt.y;
        }
      }
      if (!Number.isFinite(minX)) {
        landmassBounds.cx = 0; landmassBounds.cz = 0; landmassBounds.radius = 1.4;
        return;
      }
      const cx = (minX + maxX) * 0.5;
      const cy = (minY + maxY) * 0.5;
      const halfW = Math.max(0.8, (maxX - minX) * 0.5);
      const halfH = Math.max(0.8, (maxY - minY) * 0.5);
      landmassBounds.cx = cx;
      landmassBounds.cz = -cy;
      landmassBounds.radius = Math.max(1.25, Math.hypot(halfW, halfH));
    }

    function getDefaultCameraPos(w, h) {
      const aspect = Math.max(0.45, w / h);
      const fovDeg = getFovForSize(w, h);
      const halfTan = Math.tan(THREE.MathUtils.degToRad(fovDeg * 0.5));
      const targetFill = aspect < 1.0 ? 0.72 : 0.62;
      const span = Math.max(1.45, landmassBounds.radius) / targetFill;
      const dist = Math.max(3.6, span / (halfTan * Math.min(1.0, aspect)), span / halfTan);
      const dir = new THREE.Vector3(0.05, 0.76, 0.65).normalize();
      return dir.multiplyScalar(dist).add(new THREE.Vector3(landmassBounds.cx, 0.16, landmassBounds.cz));
    }

    function ensureBlockStateCapacity(numBlocks) {
      if (numBlocks * 3 > currentColorRGB.length) {
        const nextCap = Math.max(numBlocks, Math.max(64, (currentColorRGB.length / 3) * 2));
        const nCol = new Float32Array(nextCap * 3);
        const nGlow = new Float32Array(nextCap);
        const nMode = new Uint8Array(nextCap);
        nCol.set(currentColorRGB);
        nGlow.set(currentGlow);
        nMode.set(currentMode);
        currentColorRGB = nCol;
        currentGlow = nGlow;
        currentMode = nMode;
      }
    }

    function ensureVertexCapacity(neededVerts) {
      if (neededVerts <= capVerts) return;
      while (capVerts < neededVerts) capVerts *= 2;
      const nPos = new Float32Array(capVerts * 3); nPos.set(posArr); posArr = nPos;
      const nNorm = new Float32Array(capVerts * 3); nNorm.set(normArr); normArr = nNorm;
      const nUv = new Float32Array(capVerts * 2); nUv.set(uvArr); uvArr = nUv;
      const nCol = new Float32Array(capVerts * 3); nCol.set(colArr); colArr = nCol;
      const nEmi = new Float32Array(capVerts * 3); nEmi.set(emiArr); emiArr = nEmi;
      const nPat = new Float32Array(capVerts); nPat.set(patArr); patArr = nPat;

      posAttr = new THREE.BufferAttribute(posArr, 3);
      normAttr = new THREE.BufferAttribute(normArr, 3);
      uvAttr = new THREE.BufferAttribute(uvArr, 2);
      colorAttr = new THREE.BufferAttribute(colArr, 3);
      emissiveAttr = new THREE.BufferAttribute(emiArr, 3);
      patternAttr = new THREE.BufferAttribute(patArr, 1);

      blocksGeo.setAttribute('position', posAttr);
      blocksGeo.setAttribute('normal', normAttr);
      blocksGeo.setAttribute('uv', uvAttr);
      blocksGeo.setAttribute('color', colorAttr);
      blocksGeo.setAttribute('aEmissive', emissiveAttr);
      blocksGeo.setAttribute('aPattern', patternAttr);
    }

    function paintBlockVertices(bIdx, trackUpdateRange) {
      const start = blockVertStart[bIdx];
      const count = blockVertCount[bIdx];
      if (!count) return;
      const end = start + count;
      const r = currentColorRGB[bIdx * 3];
      const g = currentColorRGB[bIdx * 3 + 1];
      const b = currentColorRGB[bIdx * 3 + 2];
      const style = getOwnerStyle(topology.blocks[bIdx].ownerId);
      const patId = style.patternId || 0;
      const mode = currentMode[bIdx];
      const emiBase = mode === 2
        ? linearHighlightCache.get(style.id)
        : mode === 1
          ? linearColorCache.get(style.id)
          : linearEmissiveCache.get(style.id);
      const gw = currentGlow[bIdx];
      const er = emiBase.r * gw, eg = emiBase.g * gw, eb = emiBase.b * gw;

      for (let v = start; v < end; v++) {
        colArr[v * 3] = r;
        colArr[v * 3 + 1] = g;
        colArr[v * 3 + 2] = b;
        emiArr[v * 3] = er;
        emiArr[v * 3 + 1] = eg;
        emiArr[v * 3 + 2] = eb;
        patArr[v] = patId;
      }
      if (trackUpdateRange) {
        colorAttr.addUpdateRange(start * 3, count * 3);
        emissiveAttr.addUpdateRange(start * 3, count * 3);
        patternAttr.addUpdateRange(start, count);
      }
    }

    function appendBlockToBatch(bIdx, pulseOnMint) {
      const block = topology.blocks[bIdx];
      const verts = topology.vertices;
      const addVerts = block.tris.length * 3;
      ensureVertexCapacity(activeVerts + addVerts);
      ensureBlockStateCapacity(bIdx + 1);

      blockVertStart[bIdx] = activeVerts;
      let vCur = activeVerts;
      for (const tri of block.tris) {
        for (let k = 0; k < 3; k++) {
          const pt = verts[tri[k]];
          posArr[vCur * 3] = pt.x;
          posArr[vCur * 3 + 1] = 0;
          posArr[vCur * 3 + 2] = -pt.y;
          normArr[vCur * 3] = 0;
          normArr[vCur * 3 + 1] = 1;
          normArr[vCur * 3 + 2] = 0;
          uvArr[vCur * 2] = pt.x;
          uvArr[vCur * 2 + 1] = pt.y;
          vCur++;
        }
      }
      blockVertCount[bIdx] = addVerts;
      activeVerts = vCur;

      const st = getOwnerStyle(block.ownerId);
      const col = linearColorCache.get(st.id);
      currentColorRGB[bIdx * 3] = col.r;
      currentColorRGB[bIdx * 3 + 1] = col.g;
      currentColorRGB[bIdx * 3 + 2] = col.b;
      currentGlow[bIdx] = pulseOnMint ? 1.25 : 0.54;
      currentMode[bIdx] = pulseOnMint ? 2 : 0;
      paintBlockVertices(bIdx, false);
      if (pulseOnMint) animatingBlockIndices.add(bIdx);

      posAttr.needsUpdate = true;
      normAttr.needsUpdate = true;
      uvAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;
      emissiveAttr.needsUpdate = true;
      patternAttr.needsUpdate = true;
      blocksGeo.setDrawRange(0, activeVerts);
    }

    function clearLineGroup(group) {
      if (!group) return;
      while (group.children.length > 0) {
        const child = group.children[group.children.length - 1];
        group.remove(child);
        if (child.geometry) child.geometry.dispose();
      }
    }

    function disposeSegLine(obj) {
      if (!obj) return null;
      continentGroup.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      return null;
    }

    function buildSegLine(positions, yHeight, mat) {
      if (!positions.length) return null;
      const arr = new Float32Array(positions.length);
      for (let i = 0; i < positions.length; i += 3) {
        arr[i] = positions[i];
        arr[i + 1] = yHeight;
        arr[i + 2] = positions[i + 2];
      }
      const geo = new addons.LineSegmentsGeometry();
      geo.setPositions(arr);
      const segs = new addons.LineSegments2(geo, mat);
      segs.frustumCulled = false;
      continentGroup.add(segs);
      return segs;
    }

    function colorForBorderPoint(x, y) {
      const wave = 0.5 + 0.5 * Math.sin(x * 0.68 - y * 0.60 + 0.45);
      const redFactor = THREE.MathUtils.smoothstep(wave, 0.36, 0.72);
      const halo = new THREE.Color(0.20, 0.88, 1.32).lerp(new THREE.Color(1.40, 0.28, 0.16), redFactor);
      const core = new THREE.Color(0.86, 1.24, 1.34).lerp(new THREE.Color(1.34, 0.74, 0.58), redFactor);
      return { halo, core };
    }

    function rebuildPerimeterPlinthAndCoast() {
      const outerLoops = topology.getOuterLoops();
      const verts = topology.vertices;

      if (plinthMesh) {
        continentGroup.remove(plinthMesh);
        plinthMesh.geometry.dispose();
        plinthMesh = null;
      }
      clearLineGroup(coastGroup);

      if (!outerLoops.length) return;

      let totalEdges = 0;
      for (const lp of outerLoops) totalEdges += lp.length;

      const pPos = new Float32Array(totalEdges * 12 * 3);
      const pNorm = new Float32Array(totalEdges * 12 * 3);
      let c = 0;

      function pushTri(ax, ay, az, bx, by, bz, cx, cy, cz) {
        const ux = bx - ax, uy = by - ay, uz = bz - az;
        const vx = cx - ax, vy = cy - ay, vz = cz - az;
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;

        pPos[c] = ax; pPos[c + 1] = ay; pPos[c + 2] = az;
        pNorm[c] = nx; pNorm[c + 1] = ny; pNorm[c + 2] = nz; c += 3;

        pPos[c] = bx; pPos[c + 1] = by; pPos[c + 2] = bz;
        pNorm[c] = nx; pNorm[c + 1] = ny; pNorm[c + 2] = nz; c += 3;

        pPos[c] = cx; pPos[c + 1] = cy; pPos[c + 2] = cz;
        pNorm[c] = nx; pNorm[c + 1] = ny; pNorm[c + 2] = nz; c += 3;
      }

      for (const lp of outerLoops) {
        const n = lp.length;
        for (let i = 0; i < n; i++) {
          const A = verts[lp[i]];
          const B = verts[lp[(i + 1) % n]];
          const dx = B.x - A.x;
          const dy = B.y - A.y;
          const len = Math.hypot(dx, dy) || 1;
          const ox = dy / len;
          const oy = -dx / len;
          const axTop = A.x - ox * 0.002, ayTop = A.y - oy * 0.002;
          const bxTop = B.x - ox * 0.002, byTop = B.y - oy * 0.002;
          const axOut = A.x + ox * BEVEL_INSET, ayOut = A.y + oy * BEVEL_INSET;
          const bxOut = B.x + ox * BEVEL_INSET, byOut = B.y + oy * BEVEL_INSET;

          pushTri(axTop, TOP_Y, -ayTop, axOut, EXTRUDE_DEPTH, -ayOut, bxOut, EXTRUDE_DEPTH, -byOut);
          pushTri(axTop, TOP_Y, -ayTop, bxOut, EXTRUDE_DEPTH, -byOut, bxTop, TOP_Y, -byTop);

          pushTri(axOut, EXTRUDE_DEPTH, -ayOut, axOut, 0, -ayOut, bxOut, 0, -byOut);
          pushTri(axOut, EXTRUDE_DEPTH, -ayOut, bxOut, 0, -byOut, bxOut, EXTRUDE_DEPTH, -byOut);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(pNorm, 3));
      geo.computeBoundingSphere();

      plinthMesh = new THREE.Mesh(geo, wallMat);
      plinthMesh.castShadow = true;
      plinthMesh.receiveShadow = true;
      continentGroup.add(plinthMesh);

      for (const lp of outerLoops) {
        const positions = [];
        const coreColors = [];
        const haloColors = [];
        const basePositions = [];
        for (let i = 0; i <= lp.length; i++) {
          const pt = verts[lp[i % lp.length]];
          positions.push(pt.x, TOP_Y + 0.011, -pt.y);
          basePositions.push(pt.x, 0.012, -pt.y);
          const { halo, core } = colorForBorderPoint(pt.x, pt.y);
          coreColors.push(core.r, core.g, core.b);
          haloColors.push(halo.r, halo.g, halo.b);
        }
        const addCoastLoop = (posArrLoop, colArrLoop, mat) => {
          const lg = new addons.LineGeometry();
          lg.setPositions(posArrLoop);
          lg.setColors(colArrLoop);
          const line = new addons.Line2(lg, mat);
          line.computeLineDistances();
          coastGroup.add(line);
        };
        addCoastLoop(positions, haloColors, coastHaloMat);
        addCoastLoop(positions, coreColors, coastCoreMat);
        addCoastLoop(basePositions, haloColors, plinthHaloMat);
        addCoastLoop(basePositions, coreColors, plinthCoreMat);
      }
    }

    function rebuildDynamicBorders() {
      const edges = topology.getSharedEdges();
      const blocks = topology.blocks;
      const verts = topology.vertices;
      const samePos = [];
      const diffPos = [];

      for (const e of edges) {
        const a = verts[e.v0];
        const b = verts[e.v1];
        if (blocks[e.blockA].ownerId === blocks[e.blockB].ownerId) {
          samePos.push(a.x, 0, -a.y, b.x, 0, -b.y);
        } else {
          diffPos.push(a.x, 0, -a.y, b.x, 0, -b.y);
        }
      }

      sameSegLine = disposeSegLine(sameSegLine);
      diffSegHaloLine = disposeSegLine(diffSegHaloLine);
      diffSegCoreLine = disposeSegLine(diffSegCoreLine);

      if (samePos.length) sameSegLine = buildSegLine(samePos, TOP_Y + 0.007, sameOwnerMat);
      if (diffPos.length) {
        diffSegHaloLine = buildSegLine(diffPos, TOP_Y + 0.012, ownerHaloMat);
        diffSegCoreLine = buildSegLine(diffPos, TOP_Y + 0.012, ownerCoreMat);
      }
    }

    function rebuildOwnerClusters() {
      const blocks = topology.blocks;
      const n = blocks.length;
      const adj = Array.from({ length: n }, () => []);
      for (const e of topology.getSharedEdges()) {
        if (blocks[e.blockA].ownerId === blocks[e.blockB].ownerId) {
          adj[e.blockA].push(e.blockB);
          adj[e.blockB].push(e.blockA);
        }
      }
      const visited = new Uint8Array(n);
      const clusters = [];
      for (let i = 0; i < n; i++) {
        if (visited[i]) continue;
        const ownerId = blocks[i].ownerId;
        const queue = [i];
        visited[i] = 1;
        let sx = 0, sy = 0, count = 0;
        while (queue.length) {
          const cur = queue.pop();
          const b = blocks[cur];
          sx += b.centroid[0];
          sy += b.centroid[1];
          count++;
          for (const nb of adj[cur]) {
            if (!visited[nb]) {
              visited[nb] = 1;
              queue.push(nb);
            }
          }
        }
        clusters.push({ ownerId, count, cx: sx / count, cy: sy / count });
      }
      clusters.sort((a, b) => b.count - a.count);
      ownerClusters = clusters;
    }

    function renderProjectedOwnerPins() {
      if (!pinsEl || !initialized) return;
      if (!showOwnerPins || !ownerClusters.length) {
        pinsEl.innerHTML = '';
        return;
      }
      const w = wrapEl.clientWidth || 0;
      const h = wrapEl.clientHeight || 0;
      if (w < 80 || h < 80) return;

      camera.updateMatrixWorld();
      const placed = [];
      const maxPins = 14;
      const minSepPx = 46;
      const htmlParts = [];

      const ordered = focusedOwnerId
        ? [
            ...ownerClusters.filter(c => c.ownerId === focusedOwnerId),
            ...ownerClusters.filter(c => c.ownerId !== focusedOwnerId)
          ]
        : ownerClusters;

      const showNames = ownerClusters.length <= 16;
      for (let i = 0; i < ordered.length && placed.length < maxPins; i++) {
        const c = ordered[i];
        const isSpot = focusedOwnerId === c.ownerId;
        _pinVec.set(c.cx, continentGroup.position.y + TOP_Y + 0.03, -c.cy).project(camera);
        if (_pinVec.z > 1 || _pinVec.z < -1) continue;
        const sx = (_pinVec.x * 0.5 + 0.5) * w;
        const sy = (-_pinVec.y * 0.5 + 0.5) * h;
        if (sx < 24 || sx > w - 24 || sy < 24 || sy > h - 18) continue;

        let overlaps = false;
        for (const p of placed) {
          if (Math.hypot(p.x - sx, p.y - sy) < minSepPx) { overlaps = true; break; }
        }
        if (overlaps && !isSpot) continue;
        placed.push({ x: sx, y: sy });

        const st = getOwnerStyle(c.ownerId);
        const labelCore = (showNames || isSpot) ? st.name : (st.code || st.name.slice(0, 2).toUpperCase());
        const countTxt = c.count > 1 ? (' · ' + c.count) : '';
        htmlParts.push(
          `<div class="map-owner-pin ${isSpot ? 'is-spotlight' : ''}" style="left:${sx.toFixed(1)}px;top:${sy.toFixed(1)}px"><span class="map-owner-pin-dot" style="background:${escapeHtml(st.accent)}"></span><span>${escapeHtml(labelCore)}${escapeHtml(countTxt)}</span></div>`
        );
      }
      pinsEl.innerHTML = htmlParts.join('');
    }

    function updateBlockOutline(bIdx) {
      if (bIdx === lastOutlineBlockIdx) return;
      lastOutlineBlockIdx = bIdx;
      clearLineGroup(hoverOutlineGroup);
      if (bIdx === null || bIdx < 0 || bIdx >= topology.blocks.length) return;
      const b = topology.blocks[bIdx];
      const verts = topology.vertices;
      const positions = [];
      for (let i = 0; i <= b.vertexLoop.length; i++) {
        const pt = verts[b.vertexLoop[i % b.vertexLoop.length]];
        positions.push(pt.x, TOP_Y + 0.017, -pt.y);
      }
      const geo = new addons.LineGeometry();
      geo.setPositions(positions);
      const line = new addons.Line2(geo, hoverOutlineMat);
      line.computeLineDistances();
      hoverOutlineGroup.add(line);
    }

    function triggerSpawnExtensionEffect(block) {
      if (!continentGroup || !THREE || !block) return;
      if (activeSpawnEffect && activeSpawnEffect.mesh) {
        continentGroup.remove(activeSpawnEffect.mesh);
        activeSpawnEffect.mesh.geometry.dispose();
        activeSpawnEffect.mesh.material.dispose();
        activeSpawnEffect = null;
      }
      const verts = topology.vertices;
      const triPos = new Float32Array(block.tris.length * 9);
      let c = 0;
      const cx = block.centroid[0], cy = block.centroid[1];
      for (const tri of block.tris) {
        for (let k = 0; k < 3; k++) {
          const pt = verts[tri[k]];
          triPos[c++] = pt.x - cx;
          triPos[c++] = 0;
          triPos[c++] = -(pt.y - cy);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(triPos, 3));
      const st = getOwnerStyle(block.ownerId);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(st.accent).lerp(new THREE.Color(0xffffff), 0.35),
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cx, TOP_Y + 0.025, -cy);
      continentGroup.add(mesh);
      activeSpawnEffect = {
        mesh,
        cx,
        cy,
        ax: block.anchorHint ? block.anchorHint[0] : cx,
        ay: block.anchorHint ? block.anchorHint[1] : cy,
        startTime: performance.now(),
        duration: 650
      };
    }

    function updateStageForLandmassBounds(reframeCamera, snapImmediate) {
      if (!initialized) return;
      computeLandmassBounds();
      const { cx, cz, radius } = landmassBounds;
      const floorSize = Math.max(28, radius * 8.0);
      floorMesh.scale.set(floorSize, floorSize, 1);
      floorMesh.position.set(cx, -0.26, cz);
      const tileRepeat = Math.max(1.0, floorSize / 46);
      floorTex.repeat.set(tileRepeat, tileRepeat);

      underGlow.scale.set(Math.max(4.6, radius * 3.1), Math.max(4.6, radius * 3.1), 1);
      underGlow.position.set(cx, -0.245, cz);

      const surfaceRepeat = Math.max(1.5, radius * 0.85);
      blocksMat.map.repeat.set(surfaceRepeat, surfaceRepeat);

      sunKey.position.set(cx - Math.max(2.4, radius * 0.65), Math.max(11.4, radius * 2.2), cz + Math.max(4.2, radius * 0.95));
      sunKey.target.position.set(cx, 0.1, cz);
      const sBound = Math.max(6.8, radius * 1.45);
      sunKey.shadow.camera.left = -sBound;
      sunKey.shadow.camera.right = sBound;
      sunKey.shadow.camera.top = sBound;
      sunKey.shadow.camera.bottom = -sBound;
      sunKey.shadow.camera.far = Math.max(32, radius * 5.0);
      sunKey.shadow.camera.updateProjectionMatrix();
      renderer.shadowMap.needsUpdate = true;

      warmRimPoint.position.set(cx + radius * 1.05, 0.95, cz + radius * 0.95);
      warmRimPoint.distance = Math.max(14, radius * 3.2);
      cyanRimPoint.position.set(cx - radius * 1.05, 1.05, cz - radius * 0.85);
      cyanRimPoint.distance = Math.max(14, radius * 3.2);

      scene.fog.density = Math.max(0.0025, Math.min(0.022, 0.028 / Math.max(1, radius * 0.28)));
      controls.minDistance = Math.max(1.8, radius * 0.55);
      controls.maxDistance = Math.max(42, radius * 5.8);
      camera.far = Math.max(220, radius * 10);
      camera.updateProjectionMatrix();

      const borderScale = Math.max(0.32, Math.min(1.0, 5.5 / Math.max(5.5, radius)));
      sameOwnerMat.linewidth = Math.max(0.45, 1.15 * borderScale);
      sameOwnerMat.opacity = Math.max(0.10, 0.26 * borderScale);
      ownerCoreMat.linewidth = Math.max(0.75, 2.3 * borderScale);
      ownerHaloMat.linewidth = Math.max(1.1, 4.2 * borderScale);
      ownerHaloMat.opacity = Math.max(0.04, 0.25 * borderScale * borderScale);

      if (reframeCamera) {
        const w = Math.max(240, wrapEl.clientWidth || 860);
        const h = Math.max(240, wrapEl.clientHeight || 560);
        const pos = getDefaultCameraPos(w, h);
        const target = new THREE.Vector3(cx, 0.16, cz);
        if (snapImmediate) {
          camera.position.copy(pos);
          controls.target.copy(target);
          controls.update();
          targetCamGoal = null;
        } else {
          targetCamGoal = { pos, target };
        }
      }
    }

    function scheduleFrame() {
      if (isPaused || rafHandle || !initialized) return;
      rafHandle = requestAnimationFrame(renderTick);
    }

    function wakeRenderer(frames) {
      const f = frames || 45;
      if (f > renderFramesRemaining) renderFramesRemaining = f;
      scheduleFrame();
    }

    function renderTick() {
      rafHandle = 0;
      if (isPaused || !initialized) return;

      let keepGoing = false;

      if (activeSpawnEffect) {
        const p = (performance.now() - activeSpawnEffect.startTime) / activeSpawnEffect.duration;
        if (p >= 1) {
          continentGroup.remove(activeSpawnEffect.mesh);
          activeSpawnEffect.mesh.geometry.dispose();
          activeSpawnEffect.mesh.material.dispose();
          activeSpawnEffect = null;
        } else {
          const ease = 1 - Math.pow(1 - p, 3);
          const s = 0.25 + 0.75 * ease;
          const px = activeSpawnEffect.ax + (activeSpawnEffect.cx - activeSpawnEffect.ax) * ease;
          const py = activeSpawnEffect.ay + (activeSpawnEffect.cy - activeSpawnEffect.ay) * ease;
          activeSpawnEffect.mesh.position.set(px, TOP_Y + 0.03 * (1 - ease) + 0.018, -py);
          activeSpawnEffect.mesh.scale.set(s, 1, s);
          activeSpawnEffect.mesh.material.opacity = 0.82 * (1 - ease);
          keepGoing = true;
        }
      }

      if (targetCamGoal && !userInteracting) {
        camera.position.lerp(targetCamGoal.pos, 0.14);
        controls.target.lerp(targetCamGoal.target, 0.14);
        if (camera.position.distanceTo(targetCamGoal.pos) < 0.03 && controls.target.distanceTo(targetCamGoal.target) < 0.02) {
          targetCamGoal = null;
        } else {
          keepGoing = true;
        }
      }

      if (animatingBlockIndices.size > 0) {
        const blocks = topology.blocks;
        const hovOwner = hoveredBlockIdx !== null && blocks[hoveredBlockIdx] ? blocks[hoveredBlockIdx].ownerId : null;
        const selOwner = selectedBlockIdx !== null && blocks[selectedBlockIdx] ? blocks[selectedBlockIdx].ownerId : null;
        const activeOwnerHighlight = focusedOwnerId || selOwner || hovOwner;

        colorAttr.clearUpdateRanges();
        emissiveAttr.clearUpdateRanges();
        patternAttr.clearUpdateRanges();
        let updatedAny = false;

        for (const bIdx of [...animatingBlockIndices]) {
          const b = blocks[bIdx];
          if (!b) { animatingBlockIndices.delete(bIdx); continue; }

          const isSel = bIdx === selectedBlockIdx;
          const isHov = bIdx === hoveredBlockIdx;
          const isOwnerHi = activeOwnerHighlight !== null && b.ownerId === activeOwnerHighlight;
          const spotlightDimmed = focusedOwnerId !== null && b.ownerId !== focusedOwnerId;
          const targetMode = (isSel || isHov) ? 2 : isOwnerHi ? 1 : 0;
          const targetG = (isSel || (focusedOwnerId && isOwnerHi)) ? 1.15 : isHov ? 1.02 : isOwnerHi ? 0.68 : spotlightDimmed ? 0.18 : 0.54;
          const targetCol = linearColorCache.get(getOwnerStyle(b.ownerId).id);

          const cr = currentColorRGB[bIdx * 3];
          const cg = currentColorRGB[bIdx * 3 + 1];
          const cb = currentColorRGB[bIdx * 3 + 2];
          const colorDiff = Math.abs(targetCol.r - cr) + Math.abs(targetCol.g - cg) + Math.abs(targetCol.b - cb);
          const glowDiff = Math.abs(targetG - currentGlow[bIdx]);

          if (colorDiff > 0.002 || glowDiff > 0.002 || currentMode[bIdx] !== targetMode) {
            if (colorDiff <= 0.003) {
              currentColorRGB[bIdx * 3] = targetCol.r;
              currentColorRGB[bIdx * 3 + 1] = targetCol.g;
              currentColorRGB[bIdx * 3 + 2] = targetCol.b;
            } else {
              currentColorRGB[bIdx * 3] = cr + (targetCol.r - cr) * 0.24;
              currentColorRGB[bIdx * 3 + 1] = cg + (targetCol.g - cg) * 0.24;
              currentColorRGB[bIdx * 3 + 2] = cb + (targetCol.b - cb) * 0.24;
            }
            currentGlow[bIdx] = glowDiff <= 0.003 ? targetG : (currentGlow[bIdx] + (targetG - currentGlow[bIdx]) * 0.26);
            currentMode[bIdx] = targetMode;
            paintBlockVertices(bIdx, true);
            updatedAny = true;
            keepGoing = true;
          } else {
            animatingBlockIndices.delete(bIdx);
          }
        }

        if (updatedAny) {
          colorAttr.needsUpdate = true;
          emissiveAttr.needsUpdate = true;
          patternAttr.needsUpdate = true;
        }
      }

      const activeOutlineIdx = hoveredBlockIdx !== null ? hoveredBlockIdx : selectedBlockIdx;
      updateBlockOutline(activeOutlineIdx);

      controls.autoRotate = false;
      controls.update();
      composer.render();
      renderProjectedOwnerPins();
      totalRendersExecuted++;

      if (renderFramesRemaining > 0) renderFramesRemaining--;
      if (keepGoing || userInteracting || renderFramesRemaining > 0) {
        scheduleFrame();
      }
    }

    function markBlockColorTransition(blockIdx, pulse) {
      if (pulse) {
        currentGlow[blockIdx] = 1.35;
        currentMode[blockIdx] = 2;
      }
      animatingBlockIndices.add(blockIdx);
    }

    function enqueueOwnerHighlightDeltas(prevOwnerSet, nextOwnerSet) {
      for (let i = 0; i < topology.blocks.length; i++) {
        const ow = topology.blocks[i].ownerId;
        if (prevOwnerSet.has(ow) || nextOwnerSet.has(ow)) {
          animatingBlockIndices.add(i);
        }
      }
    }

    function pickBlockAtEvent(e) {
      if (!initialized || !topology.blocks.length) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      if (!raycaster.ray.intersectPlane(topPlane, hitPoint3D)) return null;
      return topology.pickBlockAtXY(hitPoint3D.x, -hitPoint3D.z);
    }

    function updateHoverTooltip(e, bIdx) {
      if (!hoverTooltipEl) return;
      if (bIdx === null || !topology.blocks[bIdx]) {
        hoverTooltipEl.classList.remove('is-visible');
        return;
      }
      const blk = topology.blocks[bIdx];
      const st = getOwnerStyle(blk.ownerId);
      hoverTooltipEl.innerHTML =
        '<div><strong>' + escapeHtml(blk.id) + '</strong></div>' +
        '<div>Owner: ' + escapeHtml(st.name) + '</div>' +
        '<div>Event: ' + escapeHtml(blk.originEventName) + '</div>';
      const rect = wrapEl.getBoundingClientRect();
      const x = Math.min(Math.max(8, e.clientX - rect.left + 14), Math.max(8, rect.width - 230));
      const y = Math.min(Math.max(8, e.clientY - rect.top + 14), Math.max(8, rect.height - 90));
      hoverTooltipEl.style.left = x + 'px';
      hoverTooltipEl.style.top = y + 'px';
      hoverTooltipEl.classList.add('is-visible');
    }

    function handleResize() {
      if (!initialized || !wrapEl) return;
      const w = wrapEl.clientWidth || 0;
      const h = wrapEl.clientHeight || 0;
      if (w < 60 || h < 60) return;

      const bucket = (w / h) < 1.0 ? 'portrait' : 'landscape';
      camera.fov = getFovForSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (bucket !== lastAspectBucket) {
        lastAspectBucket = bucket;
        camera.position.copy(getDefaultCameraPos(w, h));
        controls.update();
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.setSize(w, h);
      for (const mat of lineMaterialsToResize) mat.resolution.set(w, h);
      wakeRenderer(8);
    }

    function init(opts) {
      if (initialized) return true;
      if (initFailed) return false;
      const o = opts || {};
      wrapEl = o.wrapEl || document.getElementById('sa-canvas-wrap');
      pinsEl = o.pinsEl || document.getElementById('sa-map-owner-pins');
      hoverTooltipEl = o.hoverTooltipEl || document.getElementById('sa-map-hover-tooltip');
      emptyBannerEl = o.emptyBannerEl || document.getElementById('sa-map-empty-state');
      if (typeof o.onSelectBlock === 'function') callbacks.onSelectBlock = o.onSelectBlock;
      if (typeof o.onHoverBlock === 'function') callbacks.onHoverBlock = o.onHoverBlock;

      if (!wrapEl) return false;
      THREE = window.THREE;
      addons = window.THREE_ADDONS;
      if (!THREE || !addons) {
        initFailed = true;
        if (emptyBannerEl) {
          emptyBannerEl.textContent = '3D map engine could not initialize.';
          emptyBannerEl.style.display = 'flex';
        }
        return false;
      }

      const initW = Math.max(300, wrapEl.clientWidth || 860);
      const initH = Math.max(300, wrapEl.clientHeight || 520);
      lastAspectBucket = (initW / initH) < 1.0 ? 'portrait' : 'landscape';

      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      } catch (err) {
        initFailed = true;
        if (emptyBannerEl) {
          emptyBannerEl.textContent = 'WebGL unavailable in this browser context. Leaderboard, challenges, and certificates remain fully interactive.';
          emptyBannerEl.style.display = 'flex';
        }
        return false;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(initW, initH);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      wrapEl.innerHTML = '';
      wrapEl.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x040914);
      scene.fog = new THREE.FogExp2(0x040914, 0.022);

      camera = new THREE.PerspectiveCamera(getFovForSize(initW, initH), initW / initH, 0.08, 220);
      camera.position.copy(getDefaultCameraPos(initW, initH));

      controls = new addons.OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 0.16, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.minDistance = 1.8;
      controls.maxDistance = 60.0;
      controls.minPolarAngle = 0.30;
      controls.maxPolarAngle = 1.18;
      controls.enablePan = false;
      controls.update();

      // Digital Floor & Underglow
      const S = 1024;
      const fc = document.createElement('canvas');
      fc.width = S; fc.height = S;
      const fctx = fc.getContext('2d');
      const bg = fctx.createRadialGradient(S * 0.5, S * 0.5, 24, S * 0.5, S * 0.5, S * 0.52);
      bg.addColorStop(0, '#0c204d');
      bg.addColorStop(0.45, '#071434');
      bg.addColorStop(0.84, '#040a1d');
      bg.addColorStop(1, '#040914');
      fctx.fillStyle = bg;
      fctx.fillRect(0, 0, S, S);
      const cell = 32;
      for (let y = 0; y < S; y += cell) {
        for (let x = 0; x < S; x += cell) {
          fctx.strokeStyle = 'rgba(65, 138, 255, 0.11)';
          fctx.lineWidth = 1;
          fctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
        }
      }
      floorTex = new THREE.CanvasTexture(fc);
      floorTex.colorSpace = THREE.SRGBColorSpace;
      floorTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      floorTex.wrapS = THREE.RepeatWrapping;
      floorTex.wrapT = THREE.RepeatWrapping;

      floorMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.16 })
      );
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.y = -0.26;
      floorMesh.receiveShadow = true;
      scene.add(floorMesh);

      const gc = document.createElement('canvas'); gc.width = 512; gc.height = 512;
      const gctx = gc.getContext('2d');
      const gg = gctx.createRadialGradient(256, 256, 30, 256, 256, 250);
      gg.addColorStop(0, 'rgba(56, 145, 255, 0.42)');
      gg.addColorStop(0.55, 'rgba(28, 86, 215, 0.16)');
      gg.addColorStop(1, 'rgba(4, 9, 20, 0)');
      gctx.fillStyle = gg;
      gctx.fillRect(0, 0, 512, 512);
      const glowTex = new THREE.CanvasTexture(gc);
      glowTex.colorSpace = THREE.SRGBColorSpace;
      underGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      underGlow.rotation.x = -Math.PI / 2;
      underGlow.position.y = -0.245;
      scene.add(underGlow);

      continentGroup = new THREE.Group();
      continentGroup.position.y = 0.08;
      scene.add(continentGroup);

      wallMat = new THREE.MeshStandardMaterial({
        color: 0x263854,
        emissive: 0x0b172b,
        emissiveIntensity: 0.45,
        roughness: 0.38,
        metalness: 0.52
      });

      const sc = document.createElement('canvas'); sc.width = 512; sc.height = 512;
      const sctx = sc.getContext('2d');
      sctx.fillStyle = '#e8eef7';
      sctx.fillRect(0, 0, 512, 512);
      sctx.strokeStyle = 'rgba(180, 210, 245, 0.14)';
      sctx.lineWidth = 1;
      for (let i = 0; i < 512; i += 32) {
        sctx.beginPath(); sctx.moveTo(i, 0); sctx.lineTo(i, 512); sctx.stroke();
        sctx.beginPath(); sctx.moveTo(0, i); sctx.lineTo(512, i); sctx.stroke();
      }
      const surfaceTex = new THREE.CanvasTexture(sc);
      surfaceTex.wrapS = THREE.RepeatWrapping;
      surfaceTex.wrapT = THREE.RepeatWrapping;
      surfaceTex.repeat.set(1.5, 1.5);
      surfaceTex.colorSpace = THREE.SRGBColorSpace;

      blocksMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        map: surfaceTex,
        roughness: 0.48,
        metalness: 0.16,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1
      });
      blocksMat.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute vec3 aEmissive;\nattribute float aPattern;\nvarying vec3 vParcelEmissive;\nvarying float vBlockPattern;\nvarying vec2 vWorldXZ;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvParcelEmissive = aEmissive;\nvBlockPattern = aPattern;\nvWorldXZ = position.xz;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vParcelEmissive;\nvarying float vBlockPattern;\nvarying vec2 vWorldXZ;')
          .replace('#include <color_fragment>', '#include <color_fragment>\n{\n' +
            'float pat = floor(vBlockPattern + 0.5);\n' +
            'vec2 p = vWorldXZ * 11.0;\n' +
            'float motif = 1.0;\n' +
            'if (pat < 0.5) { float g = min(abs(fract(p.x * 0.5) - 0.5), abs(fract(p.y * 0.5) - 0.5)); motif = mix(0.92, 1.06, smoothstep(0.04, 0.12, g)); }\n' +
            'else if (pat < 1.5) { float s = abs(fract((p.x + p.y) * 0.55) - 0.5); motif = mix(0.86, 1.12, smoothstep(0.10, 0.22, s)); }\n' +
            'else if (pat < 2.5) { float s = abs(fract((p.x - p.y) * 0.55) - 0.5); motif = mix(0.86, 1.12, smoothstep(0.10, 0.22, s)); }\n' +
            'else if (pat < 3.5) { float a = abs(fract((p.x + p.y) * 0.5) - 0.5); float b = abs(fract((p.x - p.y) * 0.5) - 0.5); motif = mix(0.86, 1.12, smoothstep(0.06, 0.16, min(a, b))); }\n' +
            'else if (pat < 4.5) { vec2 d = fract(p * 0.7) - 0.5; motif = mix(1.16, 0.90, smoothstep(0.12, 0.24, length(d))); }\n' +
            'else { float w = abs(fract(p.y * 0.45 + abs(fract(p.x * 0.45) - 0.5)) - 0.5); motif = mix(0.86, 1.14, smoothstep(0.08, 0.20, w)); }\n' +
            'diffuseColor.rgb *= motif;\n' +
          '}')
          .replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = vParcelEmissive;');
      };

      posArr = new Float32Array(capVerts * 3);
      normArr = new Float32Array(capVerts * 3);
      uvArr = new Float32Array(capVerts * 2);
      colArr = new Float32Array(capVerts * 3);
      emiArr = new Float32Array(capVerts * 3);
      patArr = new Float32Array(capVerts);

      blocksGeo = new THREE.BufferGeometry();
      posAttr = new THREE.BufferAttribute(posArr, 3);
      normAttr = new THREE.BufferAttribute(normArr, 3);
      uvAttr = new THREE.BufferAttribute(uvArr, 2);
      colorAttr = new THREE.BufferAttribute(colArr, 3);
      emissiveAttr = new THREE.BufferAttribute(emiArr, 3);
      patternAttr = new THREE.BufferAttribute(patArr, 1);
      blocksGeo.setAttribute('position', posAttr);
      blocksGeo.setAttribute('normal', normAttr);
      blocksGeo.setAttribute('uv', uvAttr);
      blocksGeo.setAttribute('color', colorAttr);
      blocksGeo.setAttribute('aEmissive', emissiveAttr);
      blocksGeo.setAttribute('aPattern', patternAttr);
      blocksGeo.setDrawRange(0, 0);

      blocksMesh = new THREE.Mesh(blocksGeo, blocksMat);
      blocksMesh.position.y = TOP_Y + 0.002;
      blocksMesh.receiveShadow = true;
      blocksMesh.frustumCulled = false;
      continentGroup.add(blocksMesh);

      const trackLineMat = (mat) => {
        mat.resolution.set(initW, initH);
        lineMaterialsToResize.push(mat);
        return mat;
      };
      coastCoreMat = trackLineMat(new addons.LineMaterial({ linewidth: 2.6, vertexColors: true, transparent: false }));
      coastHaloMat = trackLineMat(new addons.LineMaterial({ linewidth: 4.8, vertexColors: true, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }));
      plinthCoreMat = trackLineMat(new addons.LineMaterial({ linewidth: 1.4, vertexColors: true, transparent: false }));
      plinthHaloMat = trackLineMat(new addons.LineMaterial({ linewidth: 3.0, vertexColors: true, transparent: true, opacity: 0.20, blending: THREE.AdditiveBlending, depthWrite: false }));

      sameOwnerMat = trackLineMat(new addons.LineMaterial({ linewidth: 1.15, color: 0x6488b4, transparent: true, opacity: 0.26 }));
      ownerCoreMat = trackLineMat(new addons.LineMaterial({ linewidth: 2.3, color: 0xe6f4ff, transparent: false }));
      ownerCoreMat.color.setRGB(1.12, 1.24, 1.32);
      ownerHaloMat = trackLineMat(new addons.LineMaterial({ linewidth: 4.2, color: 0x56c8ff, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }));
      hoverOutlineMat = trackLineMat(new addons.LineMaterial({ linewidth: 3.0, color: 0xffffff, transparent: true, opacity: 0.98 }));

      coastGroup = new THREE.Group();
      hoverOutlineGroup = new THREE.Group();
      continentGroup.add(coastGroup, hoverOutlineGroup);

      scene.add(new THREE.HemisphereLight(0xa5cbfa, 0x0a1733, 1.12));
      sunKey = new THREE.DirectionalLight(0xeef5ff, 1.45);
      sunKey.castShadow = true;
      sunKey.shadow.mapSize.set(1024, 1024);
      sunKey.shadow.camera.near = 1;
      sunKey.shadow.bias = -0.0004;
      sunKey.shadow.normalBias = 0.02;
      scene.add(sunKey);
      scene.add(sunKey.target);

      const cliffFill = new THREE.DirectionalLight(0x7dd3fc, 0.95);
      cliffFill.position.set(5.5, 2.4, 4.8);
      scene.add(cliffFill);

      const rimBack = new THREE.DirectionalLight(0x60a5fa, 0.72);
      rimBack.position.set(3.0, 4.2, -6.5);
      scene.add(rimBack);

      warmRimPoint = new THREE.PointLight(0xff4c33, 0.9, 18);
      scene.add(warmRimPoint);
      cyanRimPoint = new THREE.PointLight(0x38bdf8, 0.9, 18);
      scene.add(cyanRimPoint);

      composer = new addons.EffectComposer(renderer);
      composer.addPass(new addons.RenderPass(scene, camera));
      bloomPass = new addons.UnrealBloomPass(new THREE.Vector2(initW, initH), 0.20, 0.16, 0.90);
      composer.addPass(bloomPass);
      composer.addPass(new addons.OutputPass());

      raycaster = new THREE.Raycaster();
      pointer = new THREE.Vector2();
      topPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(continentGroup.position.y + TOP_Y));
      hitPoint3D = new THREE.Vector3();
      _pinVec = new THREE.Vector3();

      let pointerDownPos = { x: 0, y: 0 };
      renderer.domElement.addEventListener('pointerdown', (e) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
        if (e.pointerType !== 'mouse') {
          hoveredBlockIdx = null;
          if (hoverTooltipEl) hoverTooltipEl.classList.remove('is-visible');
        }
      });

      renderer.domElement.addEventListener('pointermove', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const prevHover = hoveredBlockIdx;
        const hit = pickBlockAtEvent(e);
        updateHoverTooltip(e, hit);
        if (hit !== hoveredBlockIdx) {
          hoveredBlockIdx = hit;
          renderer.domElement.style.cursor = hoveredBlockIdx !== null ? 'pointer' : 'grab';
          const deltaSet = new Set();
          if (prevHover !== null && topology.blocks[prevHover]) deltaSet.add(topology.blocks[prevHover].ownerId);
          if (hit !== null && topology.blocks[hit]) deltaSet.add(topology.blocks[hit].ownerId);
          enqueueOwnerHighlightDeltas(deltaSet, deltaSet);
          if (callbacks.onHoverBlock) {
            callbacks.onHoverBlock(hit !== null ? topology.blocks[hit] : null);
          }
          wakeRenderer(30);
        }
      });

      renderer.domElement.addEventListener('pointerleave', () => {
        const prevHover = hoveredBlockIdx;
        hoveredBlockIdx = null;
        if (hoverTooltipEl) hoverTooltipEl.classList.remove('is-visible');
        renderer.domElement.style.cursor = 'grab';
        if (prevHover !== null && topology.blocks[prevHover]) {
          const s = new Set([topology.blocks[prevHover].ownerId]);
          enqueueOwnerHighlightDeltas(s, s);
        }
        if (callbacks.onHoverBlock) callbacks.onHoverBlock(null);
        wakeRenderer(30);
      });

      renderer.domElement.addEventListener('click', (e) => {
        if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) return;
        const prevSel = selectedBlockIdx;
        const prevFocus = focusedOwnerId;
        const hit = pickBlockAtEvent(e);
        hoveredBlockIdx = (e.pointerType === 'mouse' || e.pointerType === undefined) ? hit : null;
        if (hit !== null && topology.blocks[hit]) {
          selectedBlockIdx = (selectedBlockIdx === hit) ? null : hit;
          focusedOwnerId = selectedBlockIdx !== null ? topology.blocks[selectedBlockIdx].ownerId : null;
        } else {
          selectedBlockIdx = null;
          focusedOwnerId = null;
        }
        if (prevFocus !== focusedOwnerId) {
          for (let i = 0; i < topology.blocks.length; i++) animatingBlockIndices.add(i);
        } else {
          const deltaSet = new Set();
          if (prevSel !== null && topology.blocks[prevSel]) deltaSet.add(topology.blocks[prevSel].ownerId);
          if (selectedBlockIdx !== null && topology.blocks[selectedBlockIdx]) deltaSet.add(topology.blocks[selectedBlockIdx].ownerId);
          enqueueOwnerHighlightDeltas(deltaSet, deltaSet);
        }
        if (callbacks.onSelectBlock) {
          callbacks.onSelectBlock(selectedBlockIdx !== null ? topology.blocks[selectedBlockIdx] : null);
        }
        wakeRenderer(40);
      });

      controls.addEventListener('change', () => wakeRenderer(16));
      controls.addEventListener('start', () => { userInteracting = true; targetCamGoal = null; wakeRenderer(30); });
      controls.addEventListener('end', () => { userInteracting = false; wakeRenderer(35); });

      if (window.ResizeObserver) {
        resizeObs = new ResizeObserver(handleResize);
        resizeObs.observe(wrapEl);
      }
      window.addEventListener('resize', handleResize);

      initialized = true;
      updateStageForLandmassBounds(true, true);
      wakeRenderer(12);
      return true;
    }

    function syncData(blocksData, playersMap) {
      registerPlayerStyles(playersMap);
      const sorted = Array.isArray(blocksData)
        ? [...blocksData].sort((a, b) => Number(a.seq) - Number(b.seq))
        : [];

      if (emptyBannerEl) {
        emptyBannerEl.style.display = sorted.length === 0 ? 'flex' : 'none';
      }

      if (!initialized) {
        // Still keep topology in sync for callers/tests even if WebGL is deferred
        if (sorted.length < topology.blocks.length) {
          topology.resetAll();
        }
        while (topology.blocks.length < sorted.length) {
          const b = sorted[topology.blocks.length];
          topology.mintNextProgressiveBlock(b);
        }
        for (let i = 0; i < sorted.length; i++) {
          const src = sorted[i];
          const dst = topology.blocks[i];
          if (dst) {
            dst.ownerId = src.ownerUid;
            dst.originEventName = src.eventName || dst.originEventName;
            dst.transferCount = Number(src.transferCount || 0);
            dst.lastTransferAt = src.lastTransferAt || null;
          }
        }
        return;
      }

      let geometryChanged = false;
      let ownershipChanged = false;

      if (sorted.length < topology.blocks.length) {
        topology.resetAll();
        activeVerts = 0;
        blockVertStart = [];
        blockVertCount = [];
        blocksGeo.setDrawRange(0, 0);
        animatingBlockIndices.clear();
        selectedBlockIdx = null;
        hoveredBlockIdx = null;
        focusedOwnerId = null;
        geometryChanged = true;
      }

      const prevCount = topology.blocks.length;
      for (let i = 0; i < prevCount && i < sorted.length; i++) {
        const src = sorted[i];
        const dst = topology.blocks[i];
        if (dst.ownerId !== src.ownerUid) {
          dst.ownerId = src.ownerUid;
          markBlockColorTransition(i, true);
          ownershipChanged = true;
        }
        dst.originEventName = src.eventName || dst.originEventName;
        dst.transferCount = Number(src.transferCount || 0);
        dst.lastTransferAt = src.lastTransferAt || null;
      }

      let lastMintedBlock = null;
      while (topology.blocks.length < sorted.length) {
        const b = sorted[topology.blocks.length];
        const minted = topology.mintNextProgressiveBlock(b);
        if (!minted) break;
        const pulse = hasFramedOnce && sorted.length - prevCount <= 3;
        appendBlockToBatch(minted.index, pulse);
        lastMintedBlock = minted;
        geometryChanged = true;
      }

      if (geometryChanged) {
        rebuildPerimeterPlinthAndCoast();
        rebuildDynamicBorders();
        rebuildOwnerClusters();
        updateStageForLandmassBounds(!hasFramedOnce || (sorted.length - prevCount > 0), !hasFramedOnce);
        hasFramedOnce = sorted.length > 0;
        if (lastMintedBlock && sorted.length - prevCount <= 2) {
          triggerSpawnExtensionEffect(lastMintedBlock);
        }
        wakeRenderer(48);
      } else if (ownershipChanged) {
        rebuildDynamicBorders();
        rebuildOwnerClusters();
        wakeRenderer(48);
      } else {
        // Style refresh if player palette changed
        for (let i = 0; i < topology.blocks.length; i++) {
          animatingBlockIndices.add(i);
        }
        wakeRenderer(20);
      }
    }

    function setPaused(paused) {
      isPaused = Boolean(paused);
      if (!isPaused && initialized) {
        handleResize();
        wakeRenderer(12);
      } else if (isPaused && rafHandle) {
        cancelAnimationFrame(rafHandle);
        rafHandle = 0;
      }
    }

    function focusOwner(uid) {
      const prev = focusedOwnerId;
      focusedOwnerId = uid || null;
      selectedBlockIdx = null;
      if (initialized) {
        if (prev !== focusedOwnerId) {
          for (let i = 0; i < topology.blocks.length; i++) animatingBlockIndices.add(i);
        }
        if (focusedOwnerId) {
          const match = ownerClusters.find(c => c.ownerId === focusedOwnerId);
          if (match) {
            const w = Math.max(240, wrapEl.clientWidth || 860);
            const h = Math.max(240, wrapEl.clientHeight || 520);
            const offset = getDefaultCameraPos(w, h).sub(new THREE.Vector3(landmassBounds.cx, 0.16, landmassBounds.cz));
            const distScale = Math.max(0.45, Math.min(0.85, (Math.sqrt(match.count) * 1.4) / Math.max(1.5, landmassBounds.radius)));
            targetCamGoal = {
              pos: new THREE.Vector3(match.cx, 0.16, -match.cy).add(offset.multiplyScalar(distScale)),
              target: new THREE.Vector3(match.cx, 0.16, -match.cy)
            };
          }
        } else {
          updateStageForLandmassBounds(true, false);
        }
        wakeRenderer(45);
      }
    }

    function selectBlockBySeq(seq) {
      const idx = topology.blocks.findIndex(b => b.seq === Number(seq));
      selectedBlockIdx = idx >= 0 ? idx : null;
      focusedOwnerId = selectedBlockIdx !== null ? topology.blocks[selectedBlockIdx].ownerId : null;
      if (initialized) {
        for (let i = 0; i < topology.blocks.length; i++) animatingBlockIndices.add(i);
        wakeRenderer(35);
      }
      if (callbacks.onSelectBlock) {
        callbacks.onSelectBlock(selectedBlockIdx !== null ? topology.blocks[selectedBlockIdx] : null);
      }
    }

    function clearSelection() {
      selectedBlockIdx = null;
      focusedOwnerId = null;
      if (initialized) {
        for (let i = 0; i < topology.blocks.length; i++) animatingBlockIndices.add(i);
        wakeRenderer(30);
      }
      if (callbacks.onSelectBlock) callbacks.onSelectBlock(null);
    }

    function togglePins(force) {
      showOwnerPins = typeof force === 'boolean' ? force : !showOwnerPins;
      if (initialized) {
        renderProjectedOwnerPins();
        wakeRenderer(4);
      }
      return showOwnerPins;
    }

    function resetCamera() {
      focusedOwnerId = null;
      selectedBlockIdx = null;
      if (initialized) {
        for (let i = 0; i < topology.blocks.length; i++) animatingBlockIndices.add(i);
        updateStageForLandmassBounds(true, false);
        wakeRenderer(55);
      }
      if (callbacks.onSelectBlock) callbacks.onSelectBlock(null);
    }

    function getDebugInfo() {
      return {
        initialized,
        initFailed,
        isPaused,
        blockCount: topology.blocks.length,
        totalRendersExecuted,
        selectedBlockSeq: selectedBlockIdx !== null && topology.blocks[selectedBlockIdx] ? topology.blocks[selectedBlockIdx].seq : null,
        focusedOwnerId
      };
    }

    return {
      init,
      syncData,
      setPaused,
      resize: handleResize,
      focusOwner,
      selectBlockBySeq,
      clearSelection,
      togglePins,
      resetCamera,
      getBlocks: () => topology.blocks,
      getDebugInfo
    };
  }

  window.StreakArenaMap = createArenaMapController();
})();
