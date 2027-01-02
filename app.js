// ==========================================================================
// INTERACTUP INITIATIVES DATA (INCLUSIVE & SOFT SKILLS/WELLNESS FOCUSSED)
// ==========================================================================
const initiativesData = [
    {
        id: "connect-circle",
        name: "Connect Circle",
        categories: ["social"],
        cost: "Free",
        costType: "free",
        icon: "🤍",
        duration: "Bi-weekly",
        desc: "A heartfelt peer-to-peer circle focused on emotional support, social wellness, and deep human bonds. Turning strangers into a supportive family.",
        details: "Curated batches of 10-12 peers sharing university experiences, life bottlenecks, and weekly wins in a safe, judgment-free virtual circle. Designed for mental wellness.",
        benefits: "Curated peer connects, bi-weekly online wellness catch-ups, offline social meetups, lifetime supportive friendships, 100% free.",
        applyUrl: "https://forms.gle/EJ5njy2RpcLyCZdo7"
    },
    {
        id: "fluency-sessions",
        name: "Fluency Sessions",
        categories: ["personal"],
        cost: "Free Coaching",
        costType: "free",
        icon: "🗣",
        duration: "Weekly batches",
        desc: "Interactive, small-group sessions led by certified trainer Mrs. Shweta Shukla to eliminate public speaking anxiety and stage fear.",
        details: "Conquer speaking anxiety in structured impromptu debates. Batch size is strictly limited to 4 participants to ensure highly personalized diagnostic feedback.",
        benefits: "3 intensive training slots (Mon, Wed, Fri), impromptu speaking games, active body language tutoring, verified winner badges.",
        applyUrl: "https://forms.gle/SZy3e6jAoV2F4b1NA"
    },
    {
        id: "linkedin-branding",
        name: "LinkedIn Personal Branding",
        categories: ["career"],
        cost: "Paid (2500 Rs)",
        costType: "paid",
        icon: "🚀",
        duration: "Lifetime Access",
        desc: "A collaborative, ego-free mastermind group to build organic LinkedIn visibility, create confident personal brands, and upskill.",
        details: "Unlock weekly content prompts, profile audit directories, and organic amplification lists. Requires mutual support and zero-jealousy engagement.",
        benefits: "Organic feed boosting support, detailed profile header audits, algorithm updates, joint mastermind sessions, lifetime career alliances.",
        applyUrl: "https://lnkd.in/dD9iUi76"
    },
    {
        id: "mind-nutrients",
        name: "Mind Nutrients",
        categories: ["personal"],
        cost: "Invite Only",
        costType: "free",
        icon: "🧠",
        duration: "Weekly Sessions",
        desc: "An invite-only peer-learning network where student builders take turns teaching complex modern topics (AI, personal growth) to the group.",
        details: "Close-knit learning circles of 6-7 members. Every week, each member studies a new concept and teaches it in 10 minutes, forcing rapid upskilling.",
        benefits: "Fast-track 6 complex topics in 1 hour weekly, refine presentation skills, practice structuring thoughts, build lifelong intellectual bonds.",
        applyUrl: "https://forms.gle/HPDf9FKAobU9k91t7"
    },
    {
        id: "startup-group",
        name: "Start-Up Group",
        categories: ["startups"],
        cost: "Free",
        costType: "free",
        icon: "💡",
        duration: "Weekly check-ins",
        desc: "A collaborative launchpad for early-stage student founders to tackle operational blocks, brainstorm ideas, and co-build.",
        details: "Commit to testing your ideas in real time. Brainstorm marketing strategies, build minimum viable products, and get support from fellow builders.",
        benefits: "Mentorship directories, fundraising strategy worksheets, co-founder matchmaker, active operational accountability partners.",
        applyUrl: "https://wa.me/918383848516?text=Hi!%20I'm%20interested%20in%20joining%20the%20InteractUp%20Start-Up%20Group."
    },
    {
        id: "blueprint-syndicate",
        name: "Blueprint Syndicate",
        categories: ["startups"],
        cost: "Free Partner Program",
        costType: "free",
        icon: "📊",
        duration: "Execution-based",
        desc: "Join our core team as partners to collaboratively co-create, structure, and launch new community projects and initiatives.",
        details: "Hands-on team ownership. Dive deep into project management, team leading, visual marketing, and operations design.",
        benefits: "Direct core-team operations experience, premium portfolio-building projects, leadership mentorship, shaping grassroots community growth.",
        applyUrl: "https://forms.gle/HYiU5XBBmQqhFTzx6"
    },
    {
        id: "theatre-group",
        name: "Theatre & Creative Arts",
        categories: ["social"],
        cost: "Free",
        costType: "free",
        icon: "🎭",
        duration: "Weekend practice",
        desc: "Our creative theatre collective built for scriptwriters, actors, and artists to express their voices and conquer speaking anxiety.",
        details: "Open for absolute beginners. Practice creative expression, verbal projection, and interactive storytelling through virtual script-reading rounds.",
        benefits: "Virtual script workshops, creative performance rounds, body language exercises, a fun and welcoming community of creatives.",
        applyUrl: "https://forms.gle/PW6s6u4vn4RMKpxs8"
    },
    {
        id: "interactup-social",
        name: "InteractUp Social",
        categories: ["social"],
        cost: "Free Impact Group",
        costType: "free",
        icon: "🌱",
        duration: "Monthly projects",
        desc: "Our grassroots social welfare arm dedicated to organizing donation drives, youth mental health support, and community service.",
        details: "Join young changemakers to drive tangible positive impacts. Address local challenges while building deep empathy and leadership values.",
        benefits: "Local volunteer chapters, leadership roles, organic networking, certified community welfare badges.",
        applyUrl: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0"
    },
    {
        id: "weekend-sessions",
        name: "Weekend Active Showcases",
        categories: ["personal"],
        cost: "Free Community",
        costType: "free",
        icon: "🌟",
        duration: "Every Weekend",
        desc: "Interactive weekend debates, speech contests, and open fluency rounds. Your direct gateway to the exclusive community Inner Circle.",
        details: "Participate in fun speaking games on Saturday & Sunday. Consistent attendance secures CV review credits, senior mentorship circles, and offline local meetups.",
        benefits: "Weekly speech and debate challenges, guest speaker workshops, verified winner certificates, unlock exclusive Inner Circle status.",
        applyUrl: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0"
    }
];

// ==========================================================================
// AURAL CLICK SYNTHESIZER (WEB AUDIO API)
// ==========================================================================
let audioCtx = null;

function playClickSound() {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime); 
        osc.frequency.exponentialRampToValueAtTime(1150, audioCtx.currentTime + 0.06);
        
        gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.06);
    } catch (err) {
        // Fallback silently
    }
}

function attachSoundToButtons() {
    document.querySelectorAll(".btn, .filter-btn, .quiz-option-btn, .nav-link, .nav-item, .btn-sidebar-lofi, .btn-sidebar-team, .indicator, .btn-close-modal, .btn-close-lightbox, .hidden-admin-key, .gallery-filter-btn, .tenure-pill, .mobile-toggle-btn, .admin-tab-btn, .quick-adjust-btn, .btn-remove-tenure").forEach(btn => {
        btn.addEventListener("click", playClickSound);
    });
}

// ==========================================================================
// BACKGROUND CANVAS PARTICLES (Handled by 3D Morphing Stage Engine below)
// ==========================================================================

// ==========================================================================
// SCROLL-DRIVEN VISIBILITY OBSERVATIONS
// ==========================================================================
function initScrollReveals() {
    const reveals = document.querySelectorAll(".reveal-on-scroll");
    if (typeof IntersectionObserver === "undefined") {
        reveals.forEach(el => el.classList.add("revealed"));
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("revealed");
            }
        });
    }, {
        threshold: 0.05,
        rootMargin: "0px 0px -20px 0px"
    });
    
    reveals.forEach(el => observer.observe(el));
}

// ==========================================================================
// 🛡️ UNIFIED SYSTEM DATA: TEAM, COMMITTEE, TENURES & ACTIVE COMPETITIONS
// ==========================================================================
function escapeHtml(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function safeUrl(raw, fallback = "#") {
    const val = String(raw || "").trim();
    if (!val) return fallback;
    if (val.startsWith("#") || /^\/(?!\/)/.test(val)) return val;
    try {
        const u = new URL(val);
        if (u.protocol === "https:" || u.protocol === "http:") return u.href;
    } catch (_) {}
    return fallback;
}

function safeImgSrc(raw, fallback = "assets/images/logo.png") {
    const val = String(raw || "").trim();
    if (!val) return fallback;
    if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(val)) return val;
    if (val.startsWith("assets/") || val.startsWith("/assets/")) return val;
    try {
        const u = new URL(val);
        if (u.protocol === "https:" || u.protocol === "http:") return u.href;
    } catch (_) {}
    return fallback;
}

const READ_ONLY_SHOWCASE_MODE = false;
let isServerVerifiedAdmin = false;

const DEMO_COMMITTEE_MEMBERS = [
    {
        id: "comm-megha",
        name: "Megha",
        tenure: "Tenure 2026 - 2027",
        desc: "President",
        trait: "Compassionate guide | Turning ideas into actions!",
        image: "assets/images/committee/megha.png"
    },
    {
        id: "comm-nayna",
        name: "Nayna",
        tenure: "Tenure 2026 - 2027",
        desc: "General Secretary",
        trait: "Stoic | Levelheaded optimistic voice | Resolute leader",
        image: "assets/images/committee/nayna.png"
    },
    {
        id: "comm-farahan",
        name: "Farahan",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Curious Initiator | Vocal Visionary",
        image: "assets/images/committee/farahan.png"
    },
    {
        id: "comm-nishita",
        name: "Nishita",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Driven Dreamer | Articulate Organizer",
        image: "assets/images/committee/nishita.png"
    },
    {
        id: "comm-indhuja",
        name: "Indhuja",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Dynamic Explorer | Tech Catalyst",
        image: "assets/images/committee/indhuja.png"
    },
    {
        id: "comm-deven",
        name: "Deven",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Resourceful Strategist | Inspiring Collaborator",
        image: "assets/images/committee/deven.png"
    },
    {
        id: "comm-sai",
        name: "Sai",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Meticulous Planner | Operational Anchor",
        image: "assets/images/committee/sai.png"
    },
    {
        id: "comm-ananya",
        name: "Ananya",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Eloquent Communicator | Community Builder",
        image: "assets/images/committee/ananya.png"
    },
    {
        id: "comm-somyaditya",
        name: "Somyaditya",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Proactive Networker | Growth Catalyst",
        image: "assets/images/committee/somyaditya.png"
    },
    {
        id: "comm-vedika",
        name: "Vedika",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Empathetic Mentor | Creative Thinker",
        image: "assets/images/committee/vedika.png"
    },
    {
        id: "comm-ankur",
        name: "Ankur",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Dedicated Student Leader | Empowering Peers",
        image: "assets/images/logo.png"
    },
    {
        id: "comm-tauheed",
        name: "Tauheed",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Active Contributor | Youth Engagement Catalyst",
        image: "assets/images/logo.png"
    },
    {
        id: "comm-dhruv",
        name: "Dhruv",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Strategic Thinker | Initiative Driver",
        image: "assets/images/logo.png"
    },
    {
        id: "comm-nikhil",
        name: "Nikhil",
        tenure: "Tenure 2026 - 2027",
        desc: "Core Member",
        trait: "Energetic | People-oriented | Cultivated mind",
        image: "assets/images/committee/nikhil.png"
    }
];

function ensureDemoCommitteeMembers(data) {
    if (!data) return;
    if (!Array.isArray(data.tenures)) data.tenures = ["Tenure 2026 - 2027"];
    if (!data.tenures.includes("Tenure 2026 - 2027")) {
        data.tenures.unshift("Tenure 2026 - 2027");
    }
    if (!Array.isArray(data.committeeMembers)) data.committeeMembers = [];

    // Clean up old provisional dummy placeholders by exact legacy IDs/filenames only
    const oldIds = ["comm-member-1", "comm-member-2", "comm-member-7", "comm-member-10", "comm-member-11", "comm-devain"];
    data.committeeMembers = data.committeeMembers.filter(m => {
        const n = (m.name || '').toLowerCase();
        const img = (m.image || '').toLowerCase();
        const id = m.id || '';
        return !oldIds.includes(id) && !img.includes("member_") && n !== "devain"
            && !n.includes("rohan verma") && !n.includes("aman sharma") && !n.includes("riya kapoor") && !n.includes("saurav das") && !n.includes("sneha patel");
    });

    // Migrate any accidental "Saumya" entry to "Somyaditya" so no duplicate Saumya exists
    data.committeeMembers.forEach(m => {
        if (m.tenure === "Tenure 2026 - 2027") {
            const raw = (m.name || '').toLowerCase();
            if (raw.includes("saumya")) {
                m.id = "comm-somyaditya";
                m.name = "Somyaditya";
                m.desc = "Core Member";
                m.image = "assets/images/committee/somyaditya.png";
                delete m.passcode;
            }
        }
    });

    // Helper to match existing member
    function findExisting(demo) {
        const demoKey = demo.name.toLowerCase();
        return data.committeeMembers.find(m => {
            if (m.tenure !== demo.tenure) return false;
            if (m.id === demo.id) return true;
            const mName = (m.name || '').toLowerCase();
            if (demoKey === 'farahan') {
                return mName.includes('farahan') || mName.includes('farhan');
            }
            if (demoKey === 'deven') {
                return mName.includes('deven') || mName.includes('devain');
            }
            if (demoKey === 'somyaditya') {
                return mName.includes('somyaditya') || mName.includes('somy') || mName.includes('saumya');
            }
            if (demoKey === 'tauheed') {
                return mName.includes('tauheed') || mName.includes('towhid') || mName.includes('tauhid');
            }
            return mName.includes(demoKey);
        });
    }

    // Update existing or add missing demo members without creating duplicates
    const matchedOfficialIds = new Set();
    DEMO_COMMITTEE_MEMBERS.forEach(demo => {
        let existing = findExisting(demo);
        if (existing) {
            existing.id = demo.id;
            existing.name = demo.name;
            existing.desc = demo.desc;
            if (demo.image && demo.image !== "assets/images/logo.png") {
                existing.image = demo.image;
            } else if (!existing.image) {
                existing.image = demo.image;
            }
            if (!existing.trait) existing.trait = demo.trait;
            delete existing.passcode;
            matchedOfficialIds.add(existing.id);
        } else {
            const newMember = JSON.parse(JSON.stringify(demo));
            data.committeeMembers.push(newMember);
            matchedOfficialIds.add(newMember.id);
        }
    });

    // Deduplicate any repeated entries for the roster in Tenure 2026 - 2027
    const seenOfficial = new Set();
    data.committeeMembers = data.committeeMembers.filter(m => {
        if (m.tenure === "Tenure 2026 - 2027" && matchedOfficialIds.has(m.id)) {
            if (seenOfficial.has(m.id)) return false;
            seenOfficial.add(m.id);
        }
        return true;
    });

    // Sequence for Tenure 2026 - 2027:
    // 1. Megha (President)
    // 2. Nayna (General Secretary)
    // 3. Farahan (Core Member)
    // 4. Nishita (Core Member)
    // 5. Indhuja (Core Member)
    // 6. Deven (Core Member)
    // 7. Sai (Core Member)
    // 8. Ananya (Core Member)
    // 9. Somyaditya (Core Member)
    // 10. Vedika (Core Member)
    // 11. Ankur (Core Member)
    // 12. Tauheed (Core Member)
    // 13. Dhruv (Core Member)
    // 14. Nikhil (Core Member) -> placed at the very end (#14)
    const officialOrder = [
        "comm-megha",
        "comm-nayna",
        "comm-farahan",
        "comm-nishita",
        "comm-indhuja",
        "comm-deven",
        "comm-sai",
        "comm-ananya",
        "comm-somyaditya",
        "comm-vedika",
        "comm-ankur",
        "comm-tauheed",
        "comm-dhruv"
    ];

    function getRank(m) {
        if (m.id === "comm-nikhil") return 1000;
        const idx = officialOrder.indexOf(m.id);
        if (idx !== -1) return idx;
        return 500;
    }

    data.committeeMembers.sort((a, b) => {
        if (a.tenure === "Tenure 2026 - 2027" && b.tenure === "Tenure 2026 - 2027") {
            return getRank(a) - getRank(b);
        }
        return 0;
    });

    data.committeeMembers.forEach(m => {
        if (m && typeof m === "object") delete m.passcode;
    });
}

const DEFAULT_TEAM_DATA = {
    "tenures": [
        "Tenure 2026 - 2027",
        "Tenure 2025 - 2026",
        "Tenure 2024 - 2025",
        "Founding Tenure"
    ],
    "leaderboard": [],
    "committeeMembers": JSON.parse(JSON.stringify(DEMO_COMMITTEE_MEMBERS)),
    "competitions": [
        {
            "id": "debate-impromptu",
            "title": "Impromptu debates & Stage Presence",
            "badge": "Active Competition",
            "desc": "Ditch the stage fright! Register for this quick, fun impromptu speaking challenge. Get a surprise topic, share your ideas in 2 minutes, and claim your certified winner badge. 100% friendly and supportive.",
            "link": "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
            "template": "speaking",
            "icon": "🎙️"
        },
        {
            "id": "wellness-mixer",
            "title": "Connect Circle Wellness Mixer",
            "badge": "Live Workshop",
            "desc": "Looking to make authentic friends? Jump into our next curated wellness session! Share stories, play bonding games, and connect with people who support your mental health and soft-skills goals.",
            "link": "https://forms.gle/EJ5njy2RpcLyCZdo7",
            "template": "wellness",
            "icon": "🤍"
        },
        {
            "id": "casing-nutrients",
            "title": "Collaborative Soft Skills Casing Challenge",
            "badge": "Ongoing Challenge",
            "desc": "Solve practical business and social problems in friendly groups of 3. Excellent for learning team leadership, building active communication skills, and gaining confident collaboration experience.",
            "link": "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
            "template": "casing",
            "icon": "📊"
        }
    ],
    "peerRatings": [],
    "demerits": [],
    "warnings": [],
    "offerLetterRequests": [],
    "appreciations": [
        {
            "id": "appr-sample-1",
            "memberId": "comm-1794259452724",
            "memberName": "Megha",
            "points": 25,
            "reason": "Outstanding initiative leading the National Impromptu Debate Series and mentoring regional chapters.",
            "issuedAt": "Nov 10, 2026"
        },
        {
            "id": "appr-sample-2",
            "memberId": "mem-sample-2",
            "memberName": "Arjun S.",
            "points": 15,
            "reason": "Exemplary facilitation of peer speaking practice and high-energy workshop support.",
            "issuedAt": "Nov 12, 2026"
        }
    ],
    "appreciationTasks": [
        {
            "id": "task-sample-1",
            "title": "Design 5 Instagram Promo Posts for Impromptu Debate Showcase",
            "points": 50,
            "desc": "Create vibrant social media flyers highlighting speaker topics, registration link, and date.",
            "allowTeam": true,
            "status": "open",
            "allottedTo": [],
            "claims": []
        },
        {
            "id": "task-sample-2",
            "title": "Coordinate Speaker Timing & Feedback Forms",
            "points": 40,
            "desc": "Manage timer bell for the live speaking cohort and distribute attendee review links.",
            "allowTeam": false,
            "status": "open",
            "allottedTo": [],
            "claims": []
        }
    ],
    "impactContent": {
        "heroTag": "PAN-INDIA YOUTH & INDUSTRY ECOSYSTEM • 6,000+ MEMBERS",
        "heroTitle": "WHERE NERVOUS TALKERS BECOME NATIONAL LEADERS.",
        "heroLead": "InteractUp was founded on a clear institutional mission: eliminate stage anxiety, replace transactional networking with high-trust capability building, and empower students across every academic stream, working professionals, and builders across India.",
        "metrics": [
            { "id": "m1", "num": "6,000+", "label": "Community Members", "sub": "Pan-India across 45+ institutions & cities" },
            { "id": "m2", "num": "120+", "label": "National Showcases", "sub": "Impromptu & parliamentary debate formats" },
            { "id": "m3", "num": "45+", "label": "Campus Chapters", "sub": "Universities & colleges across all disciplines" },
            { "id": "m4", "num": "15,000+", "label": "Verified Connections", "sub": "Zero business-card transactional bias" },
            { "id": "m5", "num": "98%", "label": "Confidence Gain", "sub": "Reported within first 3 speaking cohorts" }
        ],
        "pillars": [
            { "id": "p1", "icon": "01", "title": "Fearless Impromptu Expression", "desc": "We replace rehearsed scripts with structured 2-minute spontaneous table topics and constructive adjudication so stage anxiety disappears permanently." },
            { "id": "p2", "icon": "02", "title": "Non-Transactional Fellowship", "desc": "Zero corporate pretense or ego. Students across Engineering, Medical, Law, Management, Commerce, and Arts connect alongside working professionals as genuine peers." },
            { "id": "p3", "icon": "03", "title": "Placement & Career Edge", "desc": "Members master spontaneous case studies, unstructured group discussions, live industry projects, and high-pressure interview storytelling." },
            { "id": "p4", "icon": "04", "title": "Connect Circles & Wellbeing", "desc": "Academic burnout and career isolation are real. Our curated weekly Connect Circles offer an empathetic, grounded community to grow together." }
        ],
        "hallOfFame": [
            { "id": "h1", "tag": "Flagship Event", "title": "National Inter-College Impromptu Debate Championship", "desc": "Over 1,200 delegates from across 35 campuses competed in spontaneous clash rounds, adjudicated by seasoned debate masters and corporate alumni." },
            { "id": "h2", "tag": "Community Outreach", "title": "Tier-2 & Tier-3 Equal Expression Fellowship", "desc": "Sponsored 100% free speech coaching and English fluency cohorts for over 850 students from small-town colleges seeking equal placement footing." },
            { "id": "h3", "tag": "Executive Mentorship", "title": "Corporate Leaders Fireside & Casing Conclave", "desc": "Partnered with industry directors and McKinsey/BCG alumni to deliver practical casing masterclasses and boardroom communication simulations." }
        ],
        "testimonials": [
            { "id": "t1", "emoji": "AS", "quote": "In my first semester at university, I shook every time a professor called my name. Four weeks at InteractUp completely rewired my confidence. I ended up placing in a top-bracket role.", "name": "Arjun S.", "role": "Postgraduate Fellow, Class of 2026" },
            { "id": "t2", "emoji": "RK", "quote": "Most college clubs are about ego and hierarchy. InteractUp is the complete opposite. It is an authentic safe space where people genuinely cheer for your growth.", "name": "Rhea K.", "role": "Undergraduate Leader, Delhi Chapter" },
            { "id": "t3", "emoji": "TM", "quote": "The Connect Circles saved my mental health during placement season. Having a group of 6,000+ supportive peers behind you makes you unstoppable.", "name": "Tanvi M.", "role": "Core Committee Member" }
        ],
        "ctaHeading": "Ready to Experience the Movement?",
        "ctaBody": "Join 6,000+ ambitious students across every stream and working professionals across India. Participate in our next speaking showcase or bring an InteractUp chapter to your college.",
        "ctaWhatsappUrl": "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
        "ctaPartnerUrl": "https://forms.gle/EJ5njy2RpcLyCZdo7"
    },
    "vaultContent": {
        "heroTitle": "Career Vault & Tenure Endowments",
        "heroSubtitle": "Official credential repository, institutional assets, board profit-shares, and post-tenure career honors. As you deliver impact, earn appreciation, and maintain high accountability, each executive milestone unlocks automatically.",
        "offerSubtitle": "Authenticated appointment letter on formal InteractUp corporate stationery certifying your tenure, executive role, and community credentials.",
        "offerLockMode": "unlocked",
        "offerMinPoints": 100,
        "exemptPastSubmitters": true,
        "completionSubtitle": "Formal institutional accreditation awarded upon successful conclusion of your official executive tenure with verifiable verification code.",
        "lorSubtitle": "Bespoke executive reference letter signed by Founders & Board of Directors for university admissions, venture grants, and leadership roles. Authored strictly based on your performance, initiative, and appreciation standing during tenure.",
        "alumniSubtitle": "Lifetime VIP access to our closed executive alumni directory, senior corporate mentors, venture capital syndicates, and private alumni mixers worldwide.",
        "boardSubtitle": "Receive annual financial distributions for 20 years post-tenure from the Sovereign Board Fund. Payout allocation is calculated based on net appreciation points, leadership tenure, and zero-infraction standing.",
        "moreSubtitle": "Classified institutional benefits, founder grants, speaker fellowships, and private global roundtables will be unsealed as milestones are conquered."
    }
};

let appTeamData = (() => {
    try {
        const saved = localStorage.getItem("interactup_team_portal_data");
        if (saved) {
            const parsed = JSON.parse(saved);
            const data = {
                tenures: Array.isArray(parsed.tenures) && parsed.tenures.length > 0 ? parsed.tenures : DEFAULT_TEAM_DATA.tenures,
                leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : DEFAULT_TEAM_DATA.leaderboard,
                committeeMembers: Array.isArray(parsed.committeeMembers) ? parsed.committeeMembers : DEFAULT_TEAM_DATA.committeeMembers,
                externalMembers: Array.isArray(parsed.externalMembers) ? parsed.externalMembers : [],
                externalLeaderboard: Array.isArray(parsed.externalLeaderboard) ? parsed.externalLeaderboard : [],
                externalDemerits: Array.isArray(parsed.externalDemerits) ? parsed.externalDemerits : [],
                externalWarnings: Array.isArray(parsed.externalWarnings) ? parsed.externalWarnings : [],
                competitions: Array.isArray(parsed.competitions) && parsed.competitions.length > 0 ? parsed.competitions : DEFAULT_TEAM_DATA.competitions,
                peerRatings: Array.isArray(parsed.peerRatings) ? parsed.peerRatings : [],
                demerits: Array.isArray(parsed.demerits) ? parsed.demerits : [],
                warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
                offerLetterRequests: Array.isArray(parsed.offerLetterRequests) ? parsed.offerLetterRequests : [],
                appreciations: Array.isArray(parsed.appreciations) ? parsed.appreciations : (DEFAULT_TEAM_DATA.appreciations || []),
                appreciationTasks: Array.isArray(parsed.appreciationTasks) && parsed.appreciationTasks.length > 0 ? parsed.appreciationTasks : DEFAULT_TEAM_DATA.appreciationTasks,
                workLogs: Array.isArray(parsed.workLogs) ? parsed.workLogs : [],
                dailyUpdates: Array.isArray(parsed.dailyUpdates) ? parsed.dailyUpdates : [],
                memberLeaves: Array.isArray(parsed.memberLeaves) ? parsed.memberLeaves : [],
                memberResponsibilities: Array.isArray(parsed.memberResponsibilities) ? parsed.memberResponsibilities : [],
                impactContent: (parsed.impactContent && typeof parsed.impactContent === 'object') ? parsed.impactContent : DEFAULT_TEAM_DATA.impactContent,
                vaultContent: (parsed.vaultContent && typeof parsed.vaultContent === 'object') ? parsed.vaultContent : JSON.parse(JSON.stringify(DEFAULT_TEAM_DATA.vaultContent))
            };
            // Keep saved local cache verbatim — never resurrect deleted members or overwrite edits
            return data;
        }
    } catch (e) {
        console.error("Failed to parse saved team data", e);
    }
    const fallback = JSON.parse(JSON.stringify(DEFAULT_TEAM_DATA));
    ensureDemoCommitteeMembers(fallback);
    return fallback;
})();

// ==========================================================================
// 🔥 GOOGLE FIREBASE REALTIME CLOUD DATABASE INTEGRATION
// ==========================================================================
const firebaseConfig = {
    apiKey: "AIzaSyChfIHDUso_wY3AdWSO4O4Dw9MRmo7z_Ts",
    authDomain: "interactup-3881b.firebaseapp.com",
    projectId: "interactup-3881b",
    storageBucket: "interactup-3881b.firebasestorage.app",
    messagingSenderId: "318701080525",
    appId: "1:318701080525:web:c99980fffceea178dd3e84"
};

let auth = null;

function getSecondaryAuthApp() {
    if (typeof firebase === 'undefined' || !firebase.initializeApp) return null;
    const existing = firebase.apps.find(a => a.name === "AdminUserCreator");
    return existing || firebase.initializeApp(firebaseConfig, "AdminUserCreator");
}

function resolveCommitteeMemberFromUser(user) {
    if (!user || !user.email) return null;
    const email = user.email.trim().toLowerCase();
    const members = appTeamData.committeeMembers || [];
    return members.find(m => m.email && m.email.trim().toLowerCase() === email) || null;
}

function isHttpOrigin() {
    return typeof window !== 'undefined' && /^https?:$/i.test(window.location.protocol);
}

function isStandaloneAdminPage() {
    return typeof document !== 'undefined' && Boolean(document.getElementById("admin-standalone-console"));
}

function getAdminPageUrl() {
    return isHttpOrigin() ? "/admin" : "admin.html";
}

function getHomePageUrl() {
    return isHttpOrigin() ? "/" : "index.html";
}

let isRedirectingToAdmin = false;
let isManualLoginInFlight = false;
let manualHandledLoginUid = null;
let standaloneLoginErrorReason = null;
let hasHydratedPortalData = false;
let portalFetchInFlightUid = null;
let portalFetchInFlightPromise = null;
let hasHydratedAdminCloudData = !isHttpOrigin();

function updateAdminSessionBadge(text, bgColor, retryable) {
    const badge = document.getElementById("admin-session-status-badge");
    if (!badge) return;
    badge.textContent = text;
    if (bgColor) badge.style.background = bgColor;
    badge.style.cursor = retryable ? "pointer" : "default";
    badge.title = retryable ? "Click to retry loading live cloud data" : "";
    if (!badge.dataset.retryBound) {
        badge.dataset.retryBound = "true";
        badge.addEventListener("click", () => {
            if (isHttpOrigin() && !hasHydratedAdminCloudData && auth && auth.currentUser && isServerVerifiedAdmin) {
                updateAdminSessionBadge("⏳ Syncing live data...", "#2563eb", false);
                fetchPortalDataFromBackend(auth.currentUser);
            }
        });
    }
}

function showStandaloneAdminChecking() {
    const checking = document.getElementById("admin-standalone-auth-checking");
    const login = document.getElementById("admin-standalone-login");
    const consoleEl = document.getElementById("admin-standalone-console");
    if (checking) checking.style.display = "block";
    if (login) login.style.display = "none";
    if (consoleEl) consoleEl.style.display = "none";
}

function showStandaloneAdminLogin(reason) {
    const checking = document.getElementById("admin-standalone-auth-checking");
    const login = document.getElementById("admin-standalone-login");
    const consoleEl = document.getElementById("admin-standalone-console");
    const errEl = document.getElementById("admin-standalone-error");
    if (checking) checking.style.display = "none";
    if (consoleEl) consoleEl.style.display = "none";
    if (login) login.style.display = "block";
    if (reason === "clear") {
        standaloneLoginErrorReason = null;
    } else if (reason) {
        standaloneLoginErrorReason = reason;
    }
    if (errEl) {
        if (standaloneLoginErrorReason === "non_admin") {
            errEl.textContent = "This account is not a Master Admin. Sign in with Master Admin credentials or return to the website.";
            errEl.style.display = "block";
        } else {
            errEl.style.display = "none";
        }
    }
    const backLink = document.getElementById("link-admin-back-home");
    if (backLink) backLink.setAttribute("href", getHomePageUrl());
}

function renderAdminPanelForTab(tabId) {
    if (tabId === "tab-summary") {
        if (typeof renderAdminSummaryDashboard === 'function') renderAdminSummaryDashboard();
    } else if (tabId === "tab-external-members") {
        if (typeof renderAdminExternalMembersTab === 'function') renderAdminExternalMembersTab();
    } else if (tabId === "tab-work-logs") {
        if (typeof renderAdminWorkLogsTab === 'function') renderAdminWorkLogsTab();
    } else if (tabId === "tab-daily-checkins") {
        if (typeof renderAdminDailyCheckinsTab === 'function') renderAdminDailyCheckinsTab();
    } else if (tabId === "tab-responsibilities") {
        if (typeof renderAdminResponsibilitiesTab === 'function') renderAdminResponsibilitiesTab();
    } else if (tabId === "tab-app-alerts") {
        if (typeof loadAdminAppAlertsTab === 'function') loadAdminAppAlertsTab();
    } else if (tabId === "tab-admin-help") {
        if (typeof renderAdminHelpPortal === 'function') renderAdminHelpPortal();
    } else if (tabId === "tab-points") {
        if (typeof renderAdminCommitteePointsSummary === 'function') renderAdminCommitteePointsSummary();
        if (typeof renderAdminLeaderboardList === 'function') renderAdminLeaderboardList();
        if (typeof renderAdminDemeritDropdown === 'function') renderAdminDemeritDropdown();
        if (typeof renderAdminDemeritsList === 'function') renderAdminDemeritsList();
        if (typeof renderAdminWarningDropdown === 'function') renderAdminWarningDropdown();
        if (typeof renderAdminWarningsList === 'function') renderAdminWarningsList();
        if (typeof renderAdminOfferLetterRequestsList === 'function') renderAdminOfferLetterRequestsList();
        if (typeof renderAdminAppreciationDropdown === 'function') renderAdminAppreciationDropdown();
        if (typeof renderAdminAppreciationsList === 'function') renderAdminAppreciationsList();
        if (typeof renderAdminExternalPointsPanel === 'function') renderAdminExternalPointsPanel();
    } else if (tabId === "tab-committee") {
        if (typeof renderAdminTenureChips === 'function') renderAdminTenureChips();
        if (typeof renderAdminCommitteeTenureDropdown === 'function') renderAdminCommitteeTenureDropdown();
        if (typeof renderAdminCommitteeRosterList === 'function') renderAdminCommitteeRosterList();
    } else if (tabId === "tab-tasks") {
        if (typeof renderAdminTasksList === 'function') renderAdminTasksList();
    } else if (tabId === "tab-ratings") {
        if (typeof renderAdminRatingsFeed === 'function') renderAdminRatingsFeed();
    } else if (tabId === "tab-events") {
        if (typeof renderAdminEventsList === 'function') renderAdminEventsList();
    } else if (tabId === "tab-vault-admin") {
        if (typeof renderAdminVaultSettings === 'function') renderAdminVaultSettings();
    } else if (tabId === "tab-passwords") {
        const teamInput = document.getElementById("admin-edit-team-passcode");
        const adminInput = document.getElementById("admin-edit-admin-passcode");
        if (teamInput) teamInput.value = "";
        if (adminInput) adminInput.value = "";
    } else if (tabId === "tab-export") {
        if (typeof renderAdminExportCode === 'function') renderAdminExportCode({ immediate: true });
    } else if (tabId === "tab-winner-certs") {
        if (typeof renderAdminWinnerCertsTab === 'function') renderAdminWinnerCertsTab();
    }
    if (window.InteractUpAdminStreak && typeof window.InteractUpAdminStreak.onTabActivated === 'function') {
        window.InteractUpAdminStreak.onTabActivated(tabId);
    }
}

function renderAllAdminPanels() {
    const teamInput = document.getElementById("admin-edit-team-passcode");
    const adminInput = document.getElementById("admin-edit-admin-passcode");
    if (teamInput) teamInput.value = "";
    if (adminInput) adminInput.value = "";

    if (isStandaloneAdminPage()) {
        const activeTabEl = document.querySelector("#admin-standalone-console .admin-tab-content.active");
        const activeTabId = activeTabEl ? activeTabEl.id : "tab-points";
        renderAdminPanelForTab(activeTabId);
        return;
    }

    if (typeof renderAdminCommitteePointsSummary === 'function') renderAdminCommitteePointsSummary();
    if (typeof renderAdminLeaderboardList === 'function') renderAdminLeaderboardList();
    if (typeof renderAdminDemeritDropdown === 'function') renderAdminDemeritDropdown();
    if (typeof renderAdminDemeritsList === 'function') renderAdminDemeritsList();
    if (typeof renderAdminWarningDropdown === 'function') renderAdminWarningDropdown();
    if (typeof renderAdminWarningsList === 'function') renderAdminWarningsList();
    if (typeof renderAdminOfferLetterRequestsList === 'function') renderAdminOfferLetterRequestsList();
    if (typeof renderAdminVaultSettings === 'function') renderAdminVaultSettings();
    if (typeof renderAdminAppreciationDropdown === 'function') renderAdminAppreciationDropdown();
    if (typeof renderAdminAppreciationsList === 'function') renderAdminAppreciationsList();
    if (typeof renderAdminTenureChips === 'function') renderAdminTenureChips();
    if (typeof renderAdminCommitteeTenureDropdown === 'function') renderAdminCommitteeTenureDropdown();
    if (typeof renderAdminCommitteeRosterList === 'function') renderAdminCommitteeRosterList();
    if (typeof renderAdminTasksList === 'function') renderAdminTasksList();
    if (typeof renderAdminRatingsFeed === 'function') renderAdminRatingsFeed();
    if (typeof renderAdminEventsList === 'function') renderAdminEventsList();
    if (typeof renderAdminExportCode === 'function') renderAdminExportCode();
    if (typeof renderAdminWinnerCertsTab === 'function') renderAdminWinnerCertsTab();
}

function showStandaloneAdminConsole() {
    standaloneLoginErrorReason = null;
    const checking = document.getElementById("admin-standalone-auth-checking");
    const login = document.getElementById("admin-standalone-login");
    const consoleEl = document.getElementById("admin-standalone-console");
    if (checking) checking.style.display = "none";
    if (login) login.style.display = "none";
    if (consoleEl) consoleEl.style.display = "block";
    isAdminModeActive = true;
    document.body.classList.add("admin-mode-active");
    if (!hasHydratedAdminCloudData && isHttpOrigin()) {
        updateAdminSessionBadge("⏳ Syncing live data...", "#2563eb");
    } else {
        updateAdminSessionBadge("👑 Session Active", "#10b981");
    }
    renderAllAdminPanels();
}

function refreshAllUIViews() {
    const standaloneAdmin = isStandaloneAdminPage();
    if (!standaloneAdmin) {
        if (typeof renderLeaderboardTable === 'function') renderLeaderboardTable();
        if (typeof renderCoreCommitteeMainView === 'function') renderCoreCommitteeMainView();
        if (typeof renderLiveEventsCarousel === 'function') renderLiveEventsCarousel();
        if (typeof renderAllEventsTable === 'function') renderAllEventsTable();
        if (typeof renderMemberVaultTab === 'function') renderMemberVaultTab();
        if (typeof renderPublicLeaderboardLogsBin === 'function') renderPublicLeaderboardLogsBin();
        if (typeof renderMemberLogsBinTab === 'function') renderMemberLogsBinTab();
        if (typeof renderImpactShowcase === 'function') renderImpactShowcase();
    }
    renderAllAdminPanels();
}

function clearPrivateDataFromState() {
    appTeamData.demerits = [];
    appTeamData.warnings = [];
    appTeamData.offerLetterRequests = [];
    appTeamData.peerRatings = [];
    appTeamData.externalMembers = [];
    appTeamData.externalLeaderboard = [];
    appTeamData.externalDemerits = [];
    appTeamData.externalWarnings = [];
    appTeamData.workLogs = [];
    appTeamData.dailyUpdates = [];
    appTeamData.memberLeaves = [];
    appTeamData.memberResponsibilities = [];
    delete appTeamData.dailyCheckinGlobalPaused;
    delete appTeamData.dailyCheckinResumedAt;
    if (appTeamData.vaultContent && typeof appTeamData.vaultContent === 'object') {
        delete appTeamData.vaultContent.customCards;
    }
    window._memberPortalContext = null;
    if (Array.isArray(appTeamData.committeeMembers)) {
        appTeamData.committeeMembers = appTeamData.committeeMembers.map(m => {
            if (!m || typeof m !== 'object') return m;
            const clean = { ...m };
            delete clean.email;
            delete clean.portalHidden;
            delete clean.portalLocked;
            delete clean.offerLetterUrl;
            delete clean.offerLockOverride;
            delete clean.offerMinPointsOverride;
            delete clean.offerLockMessageOverride;
            delete clean.vaultOverrides;
            delete clean.workTimerEnabled;
            delete clean.dailyCheckinEnabled;
            delete clean.dailyCheckinEnabledSince;
            delete clean.dailyCheckinPaused;
            delete clean.monthlyLeaveLimit;
            delete clean.responsibilitiesEnabled;
            delete clean.responsibilitiesSelfFill;
            delete clean.dailyTaskMandatory;
            delete clean.kraEnabled;
            delete clean.kraTitle;
            delete clean.kraSummary;
            delete clean.terminationDemeritLimit;
            return clean;
        });
    }
    try {
        localStorage.setItem("interactup_team_portal_data", JSON.stringify(appTeamData));
    } catch (e) {}
}

function safeCacheTeamDataToLocalStorage(data) {
    try {
        // Strip large embedded base64 photos ONLY from localStorage cache (never from live memory or Firestore)
        // to avoid slow synchronous JSON writes and 5 MB browser quota errors.
        const lite = {
            ...data,
            committeeMembers: Array.isArray(data.committeeMembers)
                ? data.committeeMembers.map(m => (m && typeof m.image === 'string' && m.image.startsWith('data:image/') && m.image.length > 50000)
                    ? { ...m, image: '' } : m)
                : [],
            externalMembers: Array.isArray(data.externalMembers)
                ? data.externalMembers.map(m => (m && typeof m.image === 'string' && m.image.startsWith('data:image/') && m.image.length > 50000)
                    ? { ...m, image: '' } : m)
                : []
        };
        localStorage.setItem("interactup_team_portal_data", JSON.stringify(lite));
    } catch (e) {}
}

function applyCloudData(cloud) {
    if (!cloud || typeof cloud !== 'object') return;
    if (Array.isArray(cloud.tenures) && cloud.tenures.length > 0) {
        appTeamData.tenures = cloud.tenures;
    }
    if (Array.isArray(cloud.leaderboard)) {
        appTeamData.leaderboard = cloud.leaderboard;
    }
    if (Array.isArray(cloud.committeeMembers)) {
        appTeamData.committeeMembers = cloud.committeeMembers;
    }
    if (Array.isArray(cloud.externalMembers)) {
        appTeamData.externalMembers = cloud.externalMembers;
    }
    if (Array.isArray(cloud.externalLeaderboard)) {
        appTeamData.externalLeaderboard = cloud.externalLeaderboard;
    }
    if (Array.isArray(cloud.externalDemerits)) {
        appTeamData.externalDemerits = cloud.externalDemerits;
    }
    if (Array.isArray(cloud.externalWarnings)) {
        appTeamData.externalWarnings = cloud.externalWarnings;
    }
    if (Array.isArray(cloud.competitions) && cloud.competitions.length > 0) {
        appTeamData.competitions = cloud.competitions;
        liveEvents = appTeamData.competitions;
    }
    if (Array.isArray(cloud.peerRatings)) {
        appTeamData.peerRatings = cloud.peerRatings;
    }
    if (Array.isArray(cloud.demerits)) {
        appTeamData.demerits = cloud.demerits;
    }
    if (Array.isArray(cloud.warnings)) {
        appTeamData.warnings = cloud.warnings;
    }
    if (Array.isArray(cloud.offerLetterRequests)) {
        appTeamData.offerLetterRequests = cloud.offerLetterRequests;
    }
    if (Array.isArray(cloud.appreciations)) {
        appTeamData.appreciations = cloud.appreciations;
    }
    if (Array.isArray(cloud.appreciationTasks)) {
        appTeamData.appreciationTasks = cloud.appreciationTasks;
    }
    if (Array.isArray(cloud.workLogs)) {
        appTeamData.workLogs = cloud.workLogs;
    }
    if (Array.isArray(cloud.dailyUpdates)) {
        appTeamData.dailyUpdates = cloud.dailyUpdates;
    }
    if (Array.isArray(cloud.memberLeaves)) {
        appTeamData.memberLeaves = cloud.memberLeaves;
    }
    if (Array.isArray(cloud.memberResponsibilities)) {
        appTeamData.memberResponsibilities = cloud.memberResponsibilities;
    }
    if (cloud.dailyCheckinGlobalPaused !== undefined) {
        appTeamData.dailyCheckinGlobalPaused = Boolean(cloud.dailyCheckinGlobalPaused);
    }
    if (cloud.dailyCheckinResumedAt !== undefined) {
        appTeamData.dailyCheckinResumedAt = cloud.dailyCheckinResumedAt || null;
    }
    if (cloud.impactContent && typeof cloud.impactContent === 'object') {
        appTeamData.impactContent = cloud.impactContent;
    }
    if (cloud.vaultContent && typeof cloud.vaultContent === 'object') {
        appTeamData.vaultContent = cloud.vaultContent;
    }
    // Cloud data is ALWAYS the single source of truth — never resurrect deleted members or overwrite saved fields!
    if (typeof currentLoggedInMember !== 'undefined' && currentLoggedInMember) {
        const updatedSelf = (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []).find(m => m.id === currentLoggedInMember.id);
        if (updatedSelf) currentLoggedInMember = updatedSelf;
        if (typeof renderMemberPortal === 'function') renderMemberPortal();
    }
    safeCacheTeamDataToLocalStorage(appTeamData);
    refreshAllUIViews();
}

async function fetchPublicDataFromBackend() {
    if (!isHttpOrigin() || hasHydratedPortalData) return false;
    try {
        const res = await fetch('/api/public-data', { cache: 'no-store' });
        if (!res.ok) return false;
        const json = await res.json();
        if (hasHydratedPortalData) return true;
        if (json && json.ok && json.data) {
            applyCloudData(json.data);
            return true;
        }
    } catch (e) {
        // Backend not available (e.g. local static server); fall back cleanly
    }
    return false;
}

function fetchPortalDataFromBackend(user) {
    if (!isHttpOrigin() || !user || typeof user.getIdToken !== 'function') {
        return Promise.resolve(null);
    }

    if (portalFetchInFlightPromise && portalFetchInFlightUid === user.uid) {
        return portalFetchInFlightPromise;
    }

    portalFetchInFlightUid = user.uid;
    let hydratedAdminOk = false;
    portalFetchInFlightPromise = (async () => {
        try {
            const token = await user.getIdToken();
            const res = await fetch('/api/portal-data', {
                method: 'GET',
                headers: { 'Authorization': 'Bearer ' + token },
                cache: 'no-store'
            });
            if (res.status === 503 || res.status === 404) {
                return null;
            }
            const json = await res.json();
            if (!res.ok) return { error: json && json.error ? json.error : 'unauthorized' };

            if (json.role === 'admin' && json.data) {
                isServerVerifiedAdmin = true;
                hasHydratedPortalData = true;
                hydratedAdminOk = true;
                applyCloudData(json.data);
                // Defer Streak Arena admin initialization off the critical paint path so Team Portal renders instantly
                if (isStandaloneAdminPage() && window.InteractUpAdminStreak && typeof window.InteractUpAdminStreak.onSessionReady === 'function') {
                    const _streakInit = () => {
                        window.InteractUpAdminStreak.onSessionReady({
                            user,
                            role: 'admin',
                            portalData: json.data,
                            getIdToken: (forceRefresh) => user.getIdToken(Boolean(forceRefresh))
                        });
                    };
                    setTimeout(_streakInit, 0);
                }
                return { role: 'admin', data: json.data };
            }
            if (json.role === 'member' && json.member) {
                isServerVerifiedAdmin = false;
                hasHydratedPortalData = true;
                window._memberPortalContext = {
                    memberGroup: json.memberGroup || (json.privateData && json.privateData.memberGroup) || 'core',
                    memberPoints: (json.privateData && typeof json.privateData.memberPoints === 'number') ? json.privateData.memberPoints : null,
                    vaultPolicies: (json.privateData && json.privateData.vaultPolicies) || null,
                    customVaultCards: (json.privateData && Array.isArray(json.privateData.customVaultCards)) ? json.privateData.customVaultCards : null,
                    workTimerEnabled: Boolean(json.privateData && json.privateData.workTimerEnabled),
                    workLogs: (json.privateData && Array.isArray(json.privateData.workLogs)) ? json.privateData.workLogs : [],
                    dailyCheckinEnabled: Boolean(json.privateData && json.privateData.dailyCheckinEnabled),
                    dailyCheckinPaused: Boolean(json.privateData && json.privateData.dailyCheckinPaused),
                    dailyCheckinGlobalPaused: Boolean(json.privateData && json.privateData.dailyCheckinGlobalPaused),
                    dailyUpdates: (json.privateData && Array.isArray(json.privateData.dailyUpdates)) ? json.privateData.dailyUpdates : [],
                    memberLeaves: (json.privateData && Array.isArray(json.privateData.memberLeaves)) ? json.privateData.memberLeaves : [],
                    monthlyLeaveLimit: (json.privateData && Number.isFinite(Number(json.privateData.monthlyLeaveLimit))) ? Number(json.privateData.monthlyLeaveLimit) : 7,
                    terminationDemeritLimit: (json.privateData && Number.isFinite(Number(json.privateData.terminationDemeritLimit))) ? Number(json.privateData.terminationDemeritLimit) : 32,
                    responsibilitiesEnabled: Boolean(json.privateData && json.privateData.responsibilitiesEnabled),
                    responsibilitiesSelfFill: Boolean(json.privateData && json.privateData.responsibilitiesSelfFill),
                    dailyTaskMandatory: Boolean(json.privateData && json.privateData.dailyTaskMandatory),
                    kraEnabled: Boolean(json.privateData && json.privateData.kraEnabled),
                    kraTitle: (json.privateData && json.privateData.kraTitle) || '',
                    kraSummary: (json.privateData && json.privateData.kraSummary) || '',
                    memberResponsibilities: (json.privateData && Array.isArray(json.privateData.memberResponsibilities)) ? json.privateData.memberResponsibilities : [],
                    todayIst: (json.privateData && json.privateData.todayIst) || '',
                    offerUnlocked: Boolean(json.privateData && json.privateData.offerUnlocked),
                    offerLetterUrl: (json.privateData && json.privateData.offerLetterUrl) || ''
                };
                if (json.privateData) {
                    appTeamData.demerits = Array.isArray(json.privateData.demerits) ? json.privateData.demerits : [];
                    appTeamData.warnings = Array.isArray(json.privateData.warnings) ? json.privateData.warnings : [];
                    appTeamData.offerLetterRequests = Array.isArray(json.privateData.offerLetterRequests) ? json.privateData.offerLetterRequests : [];
                    appTeamData.peerRatings = Array.isArray(json.privateData.peerRatings) ? json.privateData.peerRatings : [];
                    if (Array.isArray(json.privateData.appreciationTasks)) {
                        appTeamData.appreciationTasks = json.privateData.appreciationTasks;
                    }
                    if (Array.isArray(json.privateData.externalLeaderboard)) {
                        appTeamData.externalLeaderboard = json.privateData.externalLeaderboard;
                    }
                }
                return { role: 'member', member: json.member, memberGroup: window._memberPortalContext.memberGroup };
            }
        } catch (e) {
            console.warn('Portal backend fetch skipped:', e);
        }
        return null;
    })().finally(() => {
        if (isServerVerifiedAdmin) {
            if (hydratedAdminOk) {
                hasHydratedAdminCloudData = true;
                updateAdminSessionBadge("👑 Session Active", "#10b981", false);
            } else {
                hasHydratedAdminCloudData = false;
                updateAdminSessionBadge("⚠️ Sync Failed (Retry)", "#ef4444", true);
            }
        }
        if (portalFetchInFlightUid === user.uid) {
            portalFetchInFlightUid = null;
            portalFetchInFlightPromise = null;
        }
    });

    return portalFetchInFlightPromise;
}

async function sendMemberActionToBackend(payload) {
    if (!isHttpOrigin() || !auth || !auth.currentUser) return false;
    try {
        const token = await auth.currentUser.getIdToken();
        const res = await fetch('/api/member-action', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(payload)
        });
        return res.ok;
    } catch (e) {
        return false;
    }
}

try {
    if (typeof firebase !== 'undefined' && firebase.initializeApp) {
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }
        if (typeof firebase.auth === 'function') {
            auth = firebase.auth();
            auth.onAuthStateChanged(async (user) => {
                if (isRedirectingToAdmin || isManualLoginInFlight) return;
                if (user && manualHandledLoginUid === user.uid) return;
                sessionStorage.removeItem("interactup_is_admin");
                sessionStorage.removeItem("interactup_member_id");
                if (user) {
                    if (!isStandaloneAdminPage() && !document.documentElement.classList.contains("iu-team-app-only")) {
                        isServerVerifiedAdmin = false;
                        if (typeof isAdminModeActive !== 'undefined' && isAdminModeActive && typeof deactivateAdminMode === 'function') {
                            isAdminModeActive = false;
                            document.body.classList.remove("admin-mode-active");
                        }
                        const matched = resolveCommitteeMemberFromUser(user);
                        if (matched && !matched.portalLocked) {
                            currentLoggedInMember = matched;
                            const btnTeam = document.getElementById("btn-team-login-trigger");
                            if (btnTeam) {
                                const label = btnTeam.querySelector(".nav-label");
                                if (label) label.textContent = `👤 ${matched.name}`;
                                btnTeam.style.borderColor = "#10b981";
                            }
                            if (typeof renderMemberPortal === 'function') renderMemberPortal();
                        } else if (matched && matched.portalLocked) {
                            auth.signOut().catch(() => {});
                        }
                        if (window.StreakPlayerPortal && typeof window.StreakPlayerPortal.onAuthChanged === 'function') {
                            window.StreakPlayerPortal.onAuthChanged(user);
                        }
                        return;
                    }
                    const backendResult = await fetchPortalDataFromBackend(user);
                    if (backendResult && backendResult.role === 'admin') {
                        isServerVerifiedAdmin = true;
                        if (isStandaloneAdminPage()) {
                            manualHandledLoginUid = user.uid;
                            showStandaloneAdminConsole();
                        } else if (typeof activateAdminMode === 'function') {
                            activateAdminMode();
                        }
                        if (window.StreakPlayerPortal && typeof window.StreakPlayerPortal.onAuthChanged === 'function') {
                            window.StreakPlayerPortal.onAuthChanged(user);
                        }
                        return;
                    }

                    isServerVerifiedAdmin = false;
                    if (isStandaloneAdminPage()) {
                        showStandaloneAdminLogin("non_admin");
                        return;
                    }
                    if (typeof isAdminModeActive !== 'undefined' && isAdminModeActive && typeof deactivateAdminMode === 'function') {
                        isAdminModeActive = false;
                        document.body.classList.remove("admin-mode-active");
                    }
                    const matched = (backendResult && backendResult.member)
                        ? backendResult.member
                        : resolveCommitteeMemberFromUser(user);
                    if (backendResult && backendResult.error === 'portal_locked') {
                        auth.signOut().catch(() => {});
                        if (window.StreakPlayerPortal && typeof window.StreakPlayerPortal.onAuthChanged === 'function') {
                            window.StreakPlayerPortal.onAuthChanged(null);
                        }
                        return;
                    }
                    if (matched && !matched.portalLocked) {
                        currentLoggedInMember = matched;
                        const btnTeam = document.getElementById("btn-team-login-trigger");
                        if (btnTeam) {
                            const label = btnTeam.querySelector(".nav-label");
                            if (label) label.textContent = `👤 ${matched.name}`;
                            btnTeam.style.borderColor = "#10b981";
                        }
                        if (typeof renderMemberPortal === 'function') renderMemberPortal();
                        if (document.documentElement.classList.contains("iu-team-app-only") && typeof openMemberPortal === 'function') {
                            openMemberPortal(matched);
                        }
                    } else if (matched && matched.portalLocked) {
                        auth.signOut().catch(() => {});
                    }
                    if (window.StreakPlayerPortal && typeof window.StreakPlayerPortal.onAuthChanged === 'function') {
                        window.StreakPlayerPortal.onAuthChanged(user);
                    }
                } else {
                    isServerVerifiedAdmin = false;
                    manualHandledLoginUid = null;
                    currentLoggedInMember = null;
                    hasHydratedPortalData = false;
                    hasHydratedAdminCloudData = !isHttpOrigin();
                    clearPrivateDataFromState();
                    if (window.StreakPlayerPortal && typeof window.StreakPlayerPortal.onAuthChanged === 'function') {
                        window.StreakPlayerPortal.onAuthChanged(null);
                    }
                    if (isStandaloneAdminPage()) {
                        if (typeof isAdminModeActive !== 'undefined') isAdminModeActive = false;
                        document.body.classList.remove("admin-mode-active");
                        showStandaloneAdminLogin();
                        return;
                    }
                    if (typeof isAdminModeActive !== 'undefined' && isAdminModeActive) {
                        isAdminModeActive = false;
                        document.body.classList.remove("admin-mode-active");
                        const dock = document.getElementById("admin-persistent-dock");
                        if (dock) dock.classList.remove("active");
                    }
                    const btnTeam = document.getElementById("btn-team-login-trigger");
                    if (btnTeam) {
                        const label = btnTeam.querySelector(".nav-label");
                        if (label) label.textContent = "Team Login";
                        btnTeam.style.borderColor = "";
                    }
                    if (document.documentElement.classList.contains("iu-team-app-only")) {
                        const portalEl = document.getElementById("member-portal-modal");
                        if (portalEl) portalEl.classList.remove("active");
                        document.body.classList.remove("iu-portal-is-open");
                        const loginEl = document.getElementById("team-login-modal");
                        if (loginEl) loginEl.classList.add("active");
                    }
                }
            });
        }
        console.log("🔥 Firebase Auth initialized. Loading public data via backend...");

        if (!isStandaloneAdminPage()) {
            fetchPublicDataFromBackend();
        }
    } else if (isStandaloneAdminPage()) {
        showStandaloneAdminLogin();
    }
} catch (e) {
    console.warn("Firebase initialization skipped or failed:", e);
    if (isStandaloneAdminPage()) {
        showStandaloneAdminLogin();
    }
}

let liveEvents = appTeamData.competitions;
let currentCarouselIndex = 0;
let carouselTimer = null;

function initEventsEngine() {
    liveEvents = appTeamData.competitions;
}

let carouselTotalSlides = 0;

function renderLiveEventsCarousel() {
    const container = document.getElementById("events-carousel-container");
    const dotsContainer = document.getElementById("carousel-dots");
    if (!container || !dotsContainer) return;
    
    container.innerHTML = "";
    dotsContainer.innerHTML = "";
    
    const impactSlide = {
        id: "event-impact-branding",
        title: "National Impact & Achievements Showcase",
        badge: "Brand Impact & Footprint",
        desc: "6,000+ Community Members across 45+ Premier Campuses • 120+ Public Speaking & Debate Showcases. Discover how InteractUp builds real leadership, live projects & national impact across India.",
        link: "#impact-showcase",
        template: "impact",
        icon: "01",
        isImpact: true
    };
    
    const allSlides = [...liveEvents, impactSlide];
    carouselTotalSlides = allSlides.length;
    
    if (allSlides.length === 0) {
        container.innerHTML = `
            <div class="live-event-card active theme-speaking">
                <div class="event-card-header">
                    <span class="event-card-badge badge-speaking">System Status</span>
                </div>
                <h4>No live events at the moment</h4>
                <p>Check back soon for upcoming live competitions and national events.</p>
            </div>
        `;
        return;
    }
    
    allSlides.forEach((ev, idx) => {
        const card = document.createElement("div");
        card.className = `live-event-card theme-${ev.template} ${idx === currentCarouselIndex ? 'active' : ''}`;
        
        let badgeClass = "badge-speaking";
        if (ev.template === "wellness") badgeClass = "badge-wellness";
        if (ev.template === "casing") badgeClass = "badge-casing";
        if (ev.template === "creative") badgeClass = "badge-creative";
        if (ev.template === "impact") badgeClass = "badge-impact";
        
        const safeBadge = escapeHtml(ev.badge || "");
        const safeTitle = escapeHtml(ev.title || "");
        const safeDesc = escapeHtml(ev.desc || "");
        const rawLink = String(ev.link || "#").trim();
        const safeLink = /^https?:\/\//i.test(rawLink) ? escapeHtml(rawLink) : "#";

        if (ev.isImpact) {
            card.innerHTML = `
                <div class="event-card-header">
                    <span class="event-card-badge ${badgeClass}">${safeBadge}</span>
                </div>
                <h4>${safeTitle}</h4>
                <p>${safeDesc}</p>
                <button type="button" class="btn btn-primary btn-open-impact-showcase" style="width: 100%; font-weight: 700;">
                    Explore Impact Report &rarr;
                </button>
            `;
        } else {
            card.innerHTML = `
                <div class="event-card-header">
                    <span class="event-card-badge ${badgeClass}">${safeBadge}</span>
                </div>
                <h4>${safeTitle}</h4>
                <p>${safeDesc}</p>
                <a href="${safeLink}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-apply-event">Apply Now & Register</a>
            `;
        }
        
        container.appendChild(card);
        
        const dot = document.createElement("span");
        dot.className = `indicator ${idx === currentCarouselIndex ? 'active' : ''}`;
        dot.addEventListener("click", () => {
            selectCarouselCard(idx);
            playClickSound();
        });
        dotsContainer.appendChild(dot);
    });
    
    container.querySelectorAll(".btn-open-impact-showcase").forEach(btn => {
        btn.addEventListener("click", () => {
            if (typeof openImpactShowcase === 'function') openImpactShowcase();
        });
    });
    
    startCarouselLoop();
}

function selectCarouselCard(index) {
    if (index < 0 || index >= carouselTotalSlides) return;
    currentCarouselIndex = index;
    stopCarouselLoop();
    
    const cards = document.querySelectorAll(".live-event-card");
    cards.forEach((card, idx) => {
        if (idx === currentCarouselIndex) card.classList.add("active");
        else card.classList.remove("active");
    });
    
    const dots = document.querySelectorAll("#carousel-dots .indicator");
    dots.forEach((dot, idx) => {
        if (idx === currentCarouselIndex) dot.classList.add("active");
        else dot.classList.remove("active");
    });
    
    startCarouselLoop();
}

function nextCarouselCard() {
    let nextIndex = currentCarouselIndex + 1;
    if (nextIndex >= carouselTotalSlides) nextIndex = 0;
    selectCarouselCard(nextIndex);
}

function startCarouselLoop() {
    if (carouselTotalSlides <= 1) return;
    stopCarouselLoop();
    carouselTimer = setInterval(nextCarouselCard, 5000);
}

function stopCarouselLoop() {
    if (carouselTimer) {
        clearInterval(carouselTimer);
        carouselTimer = null;
    }
}

function renderAllEventsTable() {
    const tableBody = document.getElementById("events-table-body");
    if (!tableBody) return;
    
    tableBody.innerHTML = "";
    
    if (liveEvents.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 24px;">No active competitions listed right now. Check back soon!</td></tr>`;
        return;
    }
    
    liveEvents.forEach(ev => {
        const row = document.createElement("tr");
        
        let badgeClass = "badge-speaking";
        if (ev.template === "wellness") badgeClass = "badge-wellness";
        if (ev.template === "casing") badgeClass = "badge-casing";
        if (ev.template === "creative") badgeClass = "badge-creative";
        
        const safeTitle = escapeHtml(ev.title || "");
        const safeBadge = escapeHtml(ev.badge || "");
        const safeDesc = escapeHtml(ev.desc || "");
        const rawLink = String(ev.link || "#").trim();
        const safeLink = /^https?:\/\//i.test(rawLink) ? escapeHtml(rawLink) : "#";

        row.innerHTML = `
            <td><span class="table-event-name">${safeTitle}</span></td>
            <td><span class="event-card-badge ${badgeClass}" style="display:inline-block;">${safeBadge}</span></td>
            <td><div class="table-event-desc">${safeDesc}</div></td>
            <td><a href="${safeLink}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Quick Apply</a></td>
        `;
        tableBody.appendChild(row);
    });
}

function renderAdminEventsList() {
    const list = document.getElementById("admin-current-events-list");
    if (!list) return;
    
    list.innerHTML = "";
    
    if (liveEvents.length === 0) {
        list.innerHTML = `<p style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 20px;">No events are currently published. Create one using the form on the left!</p>`;
        return;
    }
    
    liveEvents.forEach(ev => {
        const item = document.createElement("div");
        item.className = "admin-item-row";
        item.innerHTML = `
            <div class="admin-item-details">
                <span class="admin-item-title">${escapeHtml(ev.title)}</span>
                <span class="admin-item-badge">${escapeHtml(ev.badge)} (${escapeHtml(ev.template)})</span>
            </div>
            <button class="btn-delete-event" data-id="${escapeHtml(ev.id)}">Delete</button>
        `;
        
        item.querySelector(".btn-delete-event").addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            playClickSound();
            deleteEvent(id);
        });
        list.appendChild(item);
    });
}

function deleteEvent(id) {
    appTeamData.competitions = appTeamData.competitions.filter(ev => ev.id !== id);
    liveEvents = appTeamData.competitions;
    saveTeamData();
    if (currentCarouselIndex >= liveEvents.length) {
        currentCarouselIndex = Math.max(0, liveEvents.length - 1);
    }
    renderLiveEventsCarousel();
    renderAllEventsTable();
    renderAdminEventsList();
}

// ==========================================================================
// 🛡️ INTERACTUP TEAM PORTAL, LEADERBOARD & MASTER ADMIN SYSTEM
// ==========================================================================
let currentActiveTenure = (appTeamData.tenures && appTeamData.tenures.includes("Tenure 2026 - 2027")) 
    ? "Tenure 2026 - 2027" 
    : (appTeamData.tenures[0] || "Tenure 2026 - 2027");
let currentCommitteeViewMode = 'orbital'; // 'orbital' | 'grid'
let currentOrbitalIndex = 0;
let adminCommPhotoData = "";
let adminCommPhotoBusy = false;

function compressCommitteePhotoFile(file, maxDim = 320, maxDataUrlLen = 48000) {
    return new Promise((resolve, reject) => {
        if (!file) return resolve("");
        const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
        if (!allowedTypes.has((file.type || "").toLowerCase())) {
            return reject(new Error("Only PNG, JPEG, or WEBP images are allowed."));
        }
        if (file.size > 3 * 1024 * 1024) {
            return reject(new Error("Image file must be 3 MB or smaller."));
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read selected image file."));
        reader.onload = (evt) => {
            const rawDataUrl = evt.target && evt.target.result ? String(evt.target.result) : "";
            if (!rawDataUrl) return reject(new Error("Empty image file."));
            const img = new Image();
            img.onerror = () => reject(new Error("Selected file is not a valid image."));
            img.onload = () => {
                try {
                    const w = img.naturalWidth || img.width || maxDim;
                    const h = img.naturalHeight || img.height || maxDim;
                    const scale = Math.min(1, maxDim / Math.max(w, h));
                    const targetW = Math.max(1, Math.round(w * scale));
                    const targetH = Math.max(1, Math.round(h * scale));
                    const canvas = document.createElement("canvas");
                    canvas.width = targetW;
                    canvas.height = targetH;
                    const ctx = canvas.getContext("2d");
                    if (!ctx) return reject(new Error("Browser image compression is unavailable."));
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, targetW, targetH);
                    ctx.drawImage(img, 0, 0, targetW, targetH);

                    const qualities = [0.82, 0.7, 0.58, 0.45];
                    let out = canvas.toDataURL("image/jpeg", qualities[0]);
                    for (let i = 1; i < qualities.length && out.length > maxDataUrlLen; i++) {
                        out = canvas.toDataURL("image/jpeg", qualities[i]);
                    }
                    resolve(out);
                } catch (err) {
                    reject(err);
                }
            };
            img.src = rawDataUrl;
        };
        reader.readAsDataURL(file);
    });
}

function showAdminSyncFeedback(message, statusType) {
    const colorMap = {
        pending: "#2563eb",
        ok: "#059669",
        error: "#dc2626"
    };
    const bgMap = {
        pending: "rgba(37, 99, 235, 0.1)",
        ok: "rgba(16, 185, 129, 0.12)",
        error: "rgba(239, 68, 68, 0.12)"
    };
    const color = colorMap[statusType] || colorMap.ok;
    const bg = bgMap[statusType] || bgMap.ok;

    const banner = document.getElementById("admin-global-sync-banner");
    if (banner) {
        banner.style.display = "block";
        banner.style.color = color;
        banner.style.background = bg;
        banner.style.border = `1.5px solid ${color}`;
        banner.textContent = message;
        if (statusType === "ok") {
            clearTimeout(banner._hideTimer);
            banner._hideTimer = setTimeout(() => {
                if (banner) banner.style.display = "none";
            }, 4000);
        }
    }

    const cloudSyncStatus = document.getElementById("cloud-sync-status");
    if (cloudSyncStatus) {
        cloudSyncStatus.style.display = "block";
        cloudSyncStatus.style.color = color;
        cloudSyncStatus.textContent = message;
        if (statusType === "ok") {
            clearTimeout(cloudSyncStatus._hideTimer);
            cloudSyncStatus._hideTimer = setTimeout(() => {
                if (cloudSyncStatus) cloudSyncStatus.style.display = "none";
            }, 4000);
        }
    }
}

function saveTeamData() {
    if (READ_ONLY_SHOWCASE_MODE) return false;
    if (isStandaloneAdminPage() && isHttpOrigin() && !hasHydratedAdminCloudData) {
        alert("Still syncing latest cloud data. Please wait a moment and try again.");
        return false;
    }
    safeCacheTeamDataToLocalStorage(appTeamData);
    try {
        localStorage.setItem("interactup_events", JSON.stringify(appTeamData.competitions));
    } catch (e) {
        console.warn("Failed to cache events to localStorage (continuing cloud sync):", e);
    }

    if (auth && auth.currentUser && isServerVerifiedAdmin) {
        const showSyncOk = () => {
            console.log("🔥 Successfully synced to backend cloud database!");
            showAdminSyncFeedback("✓ Auto-saved & Synced to Live Site! 🚀", "ok");
        };

        if (isHttpOrigin()) {
            showAdminSyncFeedback("⏳ Saving changes to live database...", "pending");
            auth.currentUser.getIdToken()
                .then(token => fetch('/api/admin-save', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    },
                    body: JSON.stringify({ data: appTeamData })
                }))
                .then(async (res) => {
                    if (res.ok) {
                        showSyncOk();
                    } else {
                        let detail = "";
                        try {
                            const errJson = await res.json();
                            if (errJson && (errJson.detail || errJson.error)) detail = ` (${errJson.detail || errJson.error})`;
                        } catch (_) {}
                        throw new Error(`HTTP ${res.status}${detail}`);
                    }
                })
                .catch(err => {
                    console.error("Cloud sync error:", err);
                    showAdminSyncFeedback(`❌ Cloud save failed: ${err && err.message ? err.message : "Check connection and retry."}`, "error");
                });
        }
    }
    liveEvents = appTeamData.competitions;
    const standaloneAdmin = isStandaloneAdminPage();
    if (!standaloneAdmin) {
        renderLeaderboardTable();
        renderCoreCommitteeMainView();
        if (typeof renderMemberVaultTab === 'function') renderMemberVaultTab();
        if (typeof renderMemberPortal === 'function' && typeof currentLoggedInMember !== 'undefined' && currentLoggedInMember) renderMemberPortal();
    }
    renderAllAdminPanels();
    return true;
}

function renderCommitteeBenefitsContent() {
    const vc = (appTeamData && appTeamData.vaultContent) || DEFAULT_TEAM_DATA.vaultContent || {};
    const fieldMap = [
        ['promo-benefit-desc-offer', vc.offerSubtitle],
        ['promo-benefit-desc-completion', vc.completionSubtitle],
        ['promo-benefit-desc-lor', vc.lorSubtitle],
        ['promo-benefit-desc-alumni', vc.alumniSubtitle],
        ['promo-benefit-desc-board', vc.boardSubtitle],
        ['promo-benefit-desc-more', vc.moreSubtitle]
    ];
    fieldMap.forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el && val) el.textContent = val;
    });
}

function showCommitteeBenefitsPage(showBenefits, options = {}) {
    const dirCard = document.getElementById("committee-directory-container");
    const benefitsPage = document.getElementById("committee-benefits-page");
    if (!dirCard || !benefitsPage) return;

    if (showBenefits) {
        renderCommitteeBenefitsContent();
        dirCard.style.display = "none";
        benefitsPage.style.display = "block";
        if (!options.skipUrl && typeof updateBrowserRouteUrl === "function") {
            updateBrowserRouteUrl("committee-benefits");
        }
    } else {
        benefitsPage.style.display = "none";
        dirCard.style.display = "flex";
        if (!options.skipUrl && typeof updateBrowserRouteUrl === "function") {
            updateBrowserRouteUrl("committee");
        }
    }

    const viewport = document.getElementById("dashboard-viewport") || document.getElementById("main-viewport") || document.querySelector(".main-viewport");
    if (viewport) viewport.scrollTop = 0;
}

// 1. RENDER MAIN PAGE CORE COMMITTEE DIRECTORY (3D ORBITAL & PLAIN GRID)
function renderCoreCommitteeMainView() {
    const tabsContainer = document.getElementById("committee-tenure-tabs-container");
    const orbitalWrapper = document.getElementById("committee-orbital-wrapper");
    const plainWrapper = document.getElementById("committee-plain-wrapper");
    const emptyState = document.getElementById("committee-empty-state");

    renderCommitteeBenefitsContent();
    if (!tabsContainer) return;
    
    if (!appTeamData.tenures.includes(currentActiveTenure)) {
        currentActiveTenure = (appTeamData.tenures.includes("Tenure 2026 - 2027")) 
            ? "Tenure 2026 - 2027" 
            : (appTeamData.tenures[0] || "");
    }
    
    tabsContainer.innerHTML = appTeamData.tenures.map(tenure => {
        const isActive = tenure === currentActiveTenure ? "active" : "";
        return `<span class="tenure-pill ${isActive}" data-tenure="${escapeHtml(tenure)}">${escapeHtml(tenure)}</span>`;
    }).join("");
    
    tabsContainer.querySelectorAll(".tenure-pill").forEach(pill => {
        pill.addEventListener("click", function() {
            currentActiveTenure = this.getAttribute("data-tenure");
            currentOrbitalIndex = 0;
            renderCoreCommitteeMainView();
            playClickSound();
        });
    });
    
    const members = appTeamData.committeeMembers.filter(m => m.tenure === currentActiveTenure && !m.portalHidden);
    
    if (members.length === 0) {
        if (orbitalWrapper) orbitalWrapper.style.display = "none";
        if (plainWrapper) plainWrapper.style.display = "none";
        if (emptyState) {
            emptyState.style.display = "inline-flex";
            const emptyText = document.getElementById("committee-empty-state-text");
            if (emptyText) emptyText.textContent = `${currentActiveTenure}: Profiles Under Curation`;
        }
        return;
    }
    
    if (emptyState) emptyState.style.display = "none";
    if (currentOrbitalIndex >= members.length) currentOrbitalIndex = 0;
    
    if (currentCommitteeViewMode === 'orbital') {
        if (orbitalWrapper) orbitalWrapper.style.display = "block";
        if (plainWrapper) plainWrapper.style.display = "none";
        renderOrbitalStage(members);
    } else {
        if (orbitalWrapper) orbitalWrapper.style.display = "none";
        if (plainWrapper) plainWrapper.style.display = "block";
        renderPlainGrid(members);
    }
}

function renderOrbitalStage(members) {
    const orbitalStage = document.getElementById("committee-orbital-stage");
    if (!orbitalStage) return;

    orbitalStage.innerHTML = members.map((m, idx) => `
        <div class="orbital-member-card ${isAdminModeActive ? 'admin-card-active' : ''}" data-idx="${idx}" id="orbital-card-${idx}">
            ${isAdminModeActive ? `
                <div class="member-card-admin-bar">
                    <button type="button" class="btn-card-move-prev" data-id="${m.id}" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move Left / Earlier">⬅️</button>
                    <span class="member-order-badge">#${idx + 1}</span>
                    <button type="button" class="btn-card-move-next" data-id="${m.id}" data-idx="${idx}" ${idx === members.length - 1 ? 'disabled' : ''} title="Move Right / Later">➡️</button>
                    <button type="button" class="btn-card-edit-member" data-id="${m.id}" title="Edit Member & Photo">✏️</button>
                    <button type="button" class="btn-card-delete-member" data-id="${m.id}" title="Remove Member">🗑️</button>
                </div>
            ` : ''}
            <div class="comm-card-trait-box">
                ${escapeHtml(m.trait || "Dedicated Student Leader | Empowering Peers")}
            </div>
            <div class="comm-card-photo-wrapper">
                <img src="${safeImgSrc(m.image)}" alt="${escapeHtml(m.name)}" class="comm-card-img" loading="lazy" decoding="async" onerror="this.src='assets/images/logo.png'">
                <div class="comm-card-photo-overlay"></div>
            </div>
            <div class="comm-card-bottom">
                <span class="comm-card-arrow">↗</span>
                <div class="comm-card-name">${escapeHtml(m.name)}</div>
                <div class="comm-card-role">${escapeHtml(m.desc || 'Core Committee Member')}</div>
            </div>
        </div>
    `).join("");

    updateOrbitalPositions(members);
    renderOrbitalIndicators(members);
    attachOrbitalEventListeners(members);
}

function updateOrbitalPositions(members) {
    const N = members.length;
    const isMobile = window.innerWidth <= 768;

    members.forEach((m, idx) => {
        const card = document.getElementById(`orbital-card-${idx}`);
        if (!card) return;

        let offset = idx - currentOrbitalIndex;
        while (offset > N / 2) offset -= N;
        while (offset < -N / 2) offset += N;

        card.classList.remove("is-active", "is-flank");

        if (offset === 0) {
            // Center / Active card
            card.classList.add("is-active");
            const tz = isMobile ? 35 : 70;
            const scale = isMobile ? 1.0 : 1.05;
            card.style.transform = `translateX(0px) translateZ(${tz}px) rotateY(0deg) scale(${scale})`;
            card.style.opacity = "1";
            card.style.filter = "blur(0px)";
            card.style.zIndex = "10";
            card.style.pointerEvents = "auto";
        } else if (offset === -1 || (N === 2 && offset === 1 && currentOrbitalIndex === 1)) {
            // Left Flank
            card.classList.add("is-flank");
            const tx = isMobile ? -145 : -260;
            const tz = isMobile ? -35 : -60;
            const rotY = isMobile ? 18 : 24;
            const scale = isMobile ? 0.78 : 0.82;
            card.style.transform = `translateX(${tx}px) translateZ(${tz}px) rotateY(${rotY}deg) scale(${scale})`;
            card.style.opacity = "0.55";
            card.style.filter = "blur(3.5px)";
            card.style.zIndex = "5";
            card.style.pointerEvents = "auto";
        } else if (offset === 1) {
            // Right Flank
            card.classList.add("is-flank");
            const tx = isMobile ? 145 : 260;
            const tz = isMobile ? -35 : -60;
            const rotY = isMobile ? -18 : -24;
            const scale = isMobile ? 0.78 : 0.82;
            card.style.transform = `translateX(${tx}px) translateZ(${tz}px) rotateY(${rotY}deg) scale(${scale})`;
            card.style.opacity = "0.55";
            card.style.filter = "blur(3.5px)";
            card.style.zIndex = "5";
            card.style.pointerEvents = "auto";
        } else {
            // Background / Far card
            const tx = offset > 0 ? (isMobile ? 240 : 420) : (isMobile ? -240 : -420);
            const tz = -150;
            const scale = 0.65;
            card.style.transform = `translateX(${tx}px) translateZ(${tz}px) scale(${scale})`;
            card.style.opacity = "0";
            card.style.filter = "blur(8px)";
            card.style.zIndex = "1";
            card.style.pointerEvents = "none";
        }
    });
}

function renderOrbitalIndicators(members) {
    const container = document.getElementById("committee-orbital-indicators");
    if (!container) return;
    container.innerHTML = members.map((m, idx) => `
        <span class="orbital-indicator-dot ${idx === currentOrbitalIndex ? 'active' : ''}" data-idx="${idx}" title="${escapeHtml(m.name)}"></span>
    `).join("");

    container.querySelectorAll(".orbital-indicator-dot").forEach(dot => {
        dot.addEventListener("click", function() {
            currentOrbitalIndex = parseInt(this.getAttribute("data-idx"), 10);
            updateOrbitalPositions(members);
            renderOrbitalIndicators(members);
            playClickSound();
        });
    });
}

function attachOrbitalEventListeners(members) {
    const btnPrev = document.getElementById("btn-orbital-prev");
    const btnNext = document.getElementById("btn-orbital-next");
    const btnSeeAll = document.getElementById("btn-orbital-see-all");

    if (btnPrev) {
        btnPrev.onclick = () => {
            currentOrbitalIndex = (currentOrbitalIndex - 1 + members.length) % members.length;
            updateOrbitalPositions(members);
            renderOrbitalIndicators(members);
            playClickSound();
        };
    }

    if (btnNext) {
        btnNext.onclick = () => {
            currentOrbitalIndex = (currentOrbitalIndex + 1) % members.length;
            updateOrbitalPositions(members);
            renderOrbitalIndicators(members);
            playClickSound();
        };
    }

    if (btnSeeAll) {
        btnSeeAll.onclick = () => {
            currentCommitteeViewMode = 'grid';
            renderCoreCommitteeMainView();
            playClickSound();
        };
    }

    // Direct card click: brings card to center
    members.forEach((m, idx) => {
        const card = document.getElementById(`orbital-card-${idx}`);
        if (card) {
            card.onclick = (e) => {
                if (e.target.closest(".member-card-admin-bar")) return;
                if (idx !== currentOrbitalIndex) {
                    currentOrbitalIndex = idx;
                    updateOrbitalPositions(members);
                    renderOrbitalIndicators(members);
                    playClickSound();
                }
            };
        }
    });

    // Touch swipe gestures
    const viewport = document.getElementById("orbital-stage-viewport");
    if (viewport && !viewport._hasTouchListeners) {
        viewport._hasTouchListeners = true;
        let touchStartX = 0;
        viewport.addEventListener("touchstart", (e) => {
            if (e.changedTouches && e.changedTouches[0]) {
                touchStartX = e.changedTouches[0].screenX;
            }
        }, { passive: true });
        viewport.addEventListener("touchend", (e) => {
            if (!e.changedTouches || !e.changedTouches[0]) return;
            const touchEndX = e.changedTouches[0].screenX;
            const diffX = touchEndX - touchStartX;
            const currentMembers = appTeamData.committeeMembers.filter(m => m.tenure === currentActiveTenure);
            if (currentMembers.length > 1 && Math.abs(diffX) > 40) {
                if (diffX < 0) {
                    currentOrbitalIndex = (currentOrbitalIndex + 1) % currentMembers.length;
                } else {
                    currentOrbitalIndex = (currentOrbitalIndex - 1 + currentMembers.length) % currentMembers.length;
                }
                updateOrbitalPositions(currentMembers);
                renderOrbitalIndicators(currentMembers);
                playClickSound();
            }
        }, { passive: true });
    }

    if (isAdminModeActive) {
        attachCommitteeAdminListeners(members);
    }
}

function renderPlainGrid(members) {
    const plainGrid = document.getElementById("committee-plain-grid");
    const btnReturn = document.getElementById("btn-switch-to-orbital");
    if (!plainGrid) return;

    plainGrid.innerHTML = members.map((m, idx) => `
        <div class="plain-member-card ${isAdminModeActive ? 'admin-card-active' : ''}" data-idx="${idx}">
            ${isAdminModeActive ? `
                <div class="member-card-admin-bar">
                    <button type="button" class="btn-card-move-prev" data-id="${m.id}" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move Left / Earlier">⬅️</button>
                    <span class="member-order-badge">#${idx + 1}</span>
                    <button type="button" class="btn-card-move-next" data-id="${m.id}" data-idx="${idx}" ${idx === members.length - 1 ? 'disabled' : ''} title="Move Right / Later">➡️</button>
                    <button type="button" class="btn-card-edit-member" data-id="${m.id}" title="Edit Member & Photo">✏️</button>
                    <button type="button" class="btn-card-delete-member" data-id="${m.id}" title="Remove Member">🗑️</button>
                </div>
            ` : ''}
            <div class="comm-card-trait-box">
                ${escapeHtml(m.trait || "Dedicated Student Leader | Empowering Peers")}
            </div>
            <div class="comm-card-photo-wrapper">
                <img src="${safeImgSrc(m.image)}" alt="${escapeHtml(m.name)}" class="comm-card-img" loading="lazy" decoding="async" onerror="this.src='assets/images/logo.png'">
                <div class="comm-card-photo-overlay"></div>
            </div>
            <div class="comm-card-bottom">
                <span class="comm-card-arrow">↗</span>
                <div class="comm-card-name">${escapeHtml(m.name)}</div>
                <div class="comm-card-role">${escapeHtml(m.desc || 'Core Committee Member')}</div>
            </div>
        </div>
    `).join("");

    if (btnReturn) {
        btnReturn.onclick = () => {
            currentCommitteeViewMode = 'orbital';
            renderCoreCommitteeMainView();
            playClickSound();
        };
    }

    if (isAdminModeActive) {
        attachCommitteeAdminListeners(members);
    }
}

function attachCommitteeAdminListeners(members) {
    document.querySelectorAll(".btn-card-move-prev").forEach(btn => {
        btn.onclick = function(e) {
            e.stopPropagation();
            const idx = parseInt(this.getAttribute("data-idx"), 10);
            if (idx > 0) {
                moveCommitteeMemberOrder(currentActiveTenure, idx, idx - 1);
            }
        };
    });
    document.querySelectorAll(".btn-card-move-next").forEach(btn => {
        btn.onclick = function(e) {
            e.stopPropagation();
            const idx = parseInt(this.getAttribute("data-idx"), 10);
            if (idx < members.length - 1) {
                moveCommitteeMemberOrder(currentActiveTenure, idx, idx + 1);
            }
        };
    });
    document.querySelectorAll(".btn-card-edit-member").forEach(btn => {
        btn.onclick = function(e) {
            e.stopPropagation();
            const id = this.getAttribute("data-id");
            openEditCommitteeMemberModal(id);
        };
    });
    document.querySelectorAll(".btn-card-delete-member").forEach(btn => {
        btn.onclick = function(e) {
            e.stopPropagation();
            const id = this.getAttribute("data-id");
            if (confirm("Remove this member profile and their points/warnings/demerits from " + currentActiveTenure + "?")) {
                const target = (appTeamData.committeeMembers || []).find(x => x && x.id === id);
                removeMemberAcrossSections(target || { id }, "core");
                saveTeamData();
                refreshAllPointsDropdowns();
                playClickSound();
            }
        };
    });
}

// HELPER: REORDER COMMITTEE MEMBERS WITHIN A TENURE
function moveCommitteeMemberOrder(tenure, fromIdx, toIdx) {
    const tenureMembers = appTeamData.committeeMembers.filter(m => m.tenure === tenure);
    if (!tenureMembers[fromIdx] || !tenureMembers[toIdx]) return;
    
    const memberA = tenureMembers[fromIdx];
    const memberB = tenureMembers[toIdx];
    
    const realIndexA = appTeamData.committeeMembers.indexOf(memberA);
    const realIndexB = appTeamData.committeeMembers.indexOf(memberB);
    
    if (realIndexA !== -1 && realIndexB !== -1) {
        appTeamData.committeeMembers[realIndexA] = memberB;
        appTeamData.committeeMembers[realIndexB] = memberA;
        saveTeamData();
        playClickSound();
    }
}

// Window resize listener to keep 3D orbital positions calibrated
window.addEventListener("resize", () => {
    if (currentCommitteeViewMode === 'orbital') {
        const members = appTeamData.committeeMembers.filter(m => m.tenure === currentActiveTenure && !m.portalHidden);
        if (members && members.length > 0) updateOrbitalPositions(members);
    }
});

// 2. RENDER VIEW-ONLY TEAM LEADERBOARD
function renderLeaderboardTable(filterText = "") {
    const tbody = document.getElementById("leaderboard-table-body");
    if (typeof renderPublicLeaderboardLogsBin === 'function') renderPublicLeaderboardLogsBin();
    if (!tbody) return;
    
    const sorted = [...appTeamData.leaderboard].sort((a, b) => (b.points || 0) - (a.points || 0));
    const query = (filterText || "").trim().toLowerCase();
    const filtered = query ? sorted.filter(m => m.name.toLowerCase().includes(query)) : sorted;
    
    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; padding: 24px; color: var(--text-muted);">No members found matching "${escapeHtml(query)}"</td></tr>`;
        return;
    }
    
    tbody.innerHTML = filtered.map(m => {
        const rank = sorted.indexOf(m) + 1;
        return `
            <tr>
                <td class="leaderboard-rank-col">#${rank}</td>
                <td class="leaderboard-name-col">${escapeHtml(m.name)}</td>
                <td class="leaderboard-points-col">${m.points} pts</td>
            </tr>
        `;
    }).join("");
}

function getMemberPointsSummary(memberOrName) {
    const member = typeof memberOrName === 'string' ? { name: memberOrName } : (memberOrName || {});
    const cleanName = (member.name || "").trim().toLowerCase();
    const leaderItem = (appTeamData.leaderboard || []).find(
        l => l && l.name && cleanName && l.name.trim().toLowerCase() === cleanName
    );
    const appreciationPoints = leaderItem ? (Number(leaderItem.points) || 0) : 0;

    const myDemerits = (appTeamData.demerits || []).filter(d =>
        d && (
            (d.memberId && member.id && d.memberId === member.id) ||
            (d.memberName && cleanName && d.memberName.trim().toLowerCase() === cleanName)
        )
    );
    const negativePoints = myDemerits.reduce((acc, d) => acc + (Number(d.points) || 0), 0);

    const myCitations = (appTeamData.appreciations || []).filter(a =>
        a && (
            (a.memberId && member.id && a.memberId === member.id) ||
            (a.memberName && cleanName && a.memberName.trim().toLowerCase() === cleanName)
        )
    );
    const citationPoints = myCitations.reduce((acc, a) => acc + (Number(a.points) || 0), 0);

    const myWarnings = (appTeamData.warnings || []).filter(w =>
        w && (
            (w.memberId && member.id && w.memberId === member.id) ||
            (w.memberName && cleanName && w.memberName.trim().toLowerCase() === cleanName)
        )
    );

    return {
        appreciationPoints,
        negativePoints,
        demeritCount: myDemerits.length,
        citationPoints,
        citationCount: myCitations.length,
        warningCount: myWarnings.length
    };
}

function renderAdminCommitteePointsSummary() {
    const tbody = document.getElementById("admin-committee-points-summary-tbody");
    const countBadge = document.getElementById("admin-comm-points-count-badge");
    const totalsBar = document.getElementById("admin-comm-points-totals-bar");
    const tenureFilter = document.getElementById("admin-comm-points-tenure-filter");
    const searchInput = document.getElementById("admin-comm-points-search");
    if (!tbody) return;

    const tenures = Array.isArray(appTeamData.tenures) ? appTeamData.tenures : [];
    if (tenureFilter) {
        const prevVal = tenureFilter.value || "__all__";
        tenureFilter.innerHTML = `<option value="__all__">All Tenures</option>` +
            tenures.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("");
        if (prevVal === "__all__" || tenures.includes(prevVal)) {
            tenureFilter.value = prevVal;
        }
        if (!tenureFilter.dataset.bound) {
            tenureFilter.dataset.bound = "true";
            tenureFilter.addEventListener("change", renderAdminCommitteePointsSummary);
        }
    }

    if (searchInput && !searchInput.dataset.bound) {
        searchInput.dataset.bound = "true";
        searchInput.addEventListener("input", renderAdminCommitteePointsSummary);
    }

    const selectedTenure = tenureFilter ? tenureFilter.value : "__all__";
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

    const allMembers = Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : [];
    const filtered = allMembers.filter(m => {
        if (!m) return false;
        if (selectedTenure !== "__all__" && m.tenure !== selectedTenure) return false;
        if (query) {
            const hay = `${m.name || ""} ${m.desc || ""} ${m.tenure || ""}`.toLowerCase();
            if (!hay.includes(query)) return false;
        }
        return true;
    });

    if (countBadge) {
        countBadge.textContent = `${filtered.length} Member${filtered.length === 1 ? "" : "s"}`;
    }

    let totalAppreciation = 0;
    let totalNegative = 0;
    const rows = filtered.map(m => {
        const s = getMemberPointsSummary(m);
        totalAppreciation += s.appreciationPoints;
        totalNegative += s.negativePoints;
        return { member: m, summary: s };
    });

    if (totalsBar) {
        totalsBar.innerHTML = `
            <span class="admin-points-pill-pos">🌟 Total Appreciation: ${totalAppreciation} pts</span>
            <span class="${totalNegative < 0 ? 'admin-points-pill-neg' : 'admin-points-pill-zero'}">⚠️ Total Negative: ${totalNegative} pts</span>
        `;
    }

    if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; padding: 18px; color: var(--text-muted); font-size: 0.84rem;">No committee members match the current filter.</td></tr>`;
        return;
    }

    tbody.innerHTML = rows.map(({ member: m, summary: s }) => {
        const negClass = s.negativePoints < 0 ? "admin-points-pill-neg" : "admin-points-pill-zero";
        const negLabel = s.negativePoints < 0
            ? `⚠️ ${s.negativePoints} pts (${s.demeritCount})`
            : `0 pts`;
        return `
            <tr>
                <td>
                    <div style="font-weight: 800; font-size: 0.86rem; color: var(--text-primary);">${escapeHtml(m.name || "")}</div>
                    <div style="font-size: 0.72rem; color: var(--text-muted);">${escapeHtml(m.desc || "Member")} &bull; ${escapeHtml(m.tenure || "")}</div>
                </td>
                <td>
                    <span class="admin-points-pill-pos">🌟 ${s.appreciationPoints} pts</span>
                    ${s.citationCount > 0 ? `<div style="font-size: 0.7rem; color: var(--text-muted); margin-top: 2px;">${s.citationCount} citation${s.citationCount === 1 ? "" : "s"} (+${s.citationPoints} pts)</div>` : ''}
                </td>
                <td>
                    <span class="${negClass}">${negLabel}</span>
                    ${s.warningCount > 0 ? `<div style="font-size: 0.7rem; color: #ea580c; font-weight: 700; margin-top: 2px;">${s.warningCount} warning${s.warningCount === 1 ? "" : "s"}</div>` : ''}
                </td>
            </tr>
        `;
    }).join("");
}

// 3. ADMIN: DIRECT POINTS REWRITER & LEADERBOARD TABLE
function renderAdminLeaderboardList() {
    const tbody = document.getElementById("admin-leaderboard-list");
    if (!tbody) return;
    
    const sorted = [...appTeamData.leaderboard].sort((a, b) => (b.points || 0) - (a.points || 0));
    
    if (sorted.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 20px; color: var(--text-muted);">No members added yet. Add one on the left!</td></tr>`;
        return;
    }
    
    tbody.innerHTML = sorted.map((m, idx) => {
        const commMatch = (appTeamData.committeeMembers || []).find(
            c => c && c.name && m.name && c.name.trim().toLowerCase() === m.name.trim().toLowerCase()
        );
        const s = getMemberPointsSummary(commMatch || m);
        const negClass = s.negativePoints < 0 ? "admin-points-pill-neg" : "admin-points-pill-zero";
        return `
        <tr>
            <td style="font-size: 0.88rem; color: var(--text-primary); font-weight: 700;">
                <span style="color: var(--primary); font-weight: 800; font-size: 0.78rem; margin-right: 4px;">#${idx + 1}</span>
                <button type="button" class="iu-name-link-btn btn-open-ph" data-ph-name="${escapeHtml(m.name)}" data-ph-id="${escapeHtml(commMatch ? commMatch.id : (m.id || ""))}" data-ph-group="core" data-ph-tab="appreciation" title="View all appreciation &amp; demerit history for ${escapeHtml(m.name)}">${escapeHtml(m.name)}</button>
            </td>
            <td>
                <span class="${negClass}">${s.negativePoints < 0 ? `⚠️ ${s.negativePoints} pts` : '0 pts'}</span>
            </td>
            <td>
                <div style="display: flex; align-items: center; gap: 4px;">
                    <input type="number" class="admin-rewrite-input" data-id="${m.id}" value="${m.points}" style="width: 70px; padding: 4px 6px; font-weight: 800; font-size: 0.85rem; border-radius: 6px; border: 1.5px solid var(--border-bold); background: var(--bg-surface); color: #10b981; text-align: center;">
                    <button type="button" class="btn-set-points" data-id="${m.id}" title="Rewrite & Save Exact Points" style="padding: 4px 8px; font-size: 0.72rem; font-weight: 800; border-radius: 6px; background: #10b981; color: #fff; border: none; cursor: pointer;">Set</button>
                </div>
            </td>
            <td>
                <div style="display: flex; align-items: center; gap: 4px;">
                    <input type="number" class="admin-add-delta-input" data-id="${m.id}" placeholder="+/-" style="width: 55px; padding: 4px 4px; font-size: 0.8rem; border-radius: 6px; border: 1px solid var(--border-bold); background: var(--bg-surface); color: var(--text-primary); text-align: center;">
                    <button type="button" class="btn-add-delta-points" data-id="${m.id}" title="Add Custom Points" style="padding: 4px 8px; font-size: 0.72rem; font-weight: 800; border-radius: 6px; background: var(--primary); color: #fff; border: none; cursor: pointer;">Add</button>
                    <button type="button" class="quick-adjust-btn" data-id="${m.id}" data-delta="10" title="Quick +10">+10</button>
                    <button type="button" class="quick-adjust-btn" data-id="${m.id}" data-delta="50" title="Quick +50">+50</button>
                </div>
            </td>
            <td>
                <button type="button" class="btn-delete-row" data-id="${escapeHtml(m.id)}" title="Remove Member">✕</button>
            </td>
        </tr>
    `;
    }).join("");
    
    // Wire Direct Rewrite Set buttons
    tbody.querySelectorAll(".btn-set-points").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const input = tbody.querySelector(`.admin-rewrite-input[data-id="${id}"]`);
            if (!input) return;
            const newPoints = parseInt(input.value, 10);
            if (isNaN(newPoints)) return;
            const mem = appTeamData.leaderboard.find(x => x.id === id);
            if (mem) {
                mem.points = Math.max(0, newPoints);
                saveTeamData();
                playClickSound();
            }
        });
    });
    
    // Wire Enter key in Rewrite inputs
    tbody.querySelectorAll(".admin-rewrite-input").forEach(input => {
        input.addEventListener("keydown", function(e) {
            if (e.key === "Enter") {
                const id = this.getAttribute("data-id");
                const newPoints = parseInt(this.value, 10);
                if (isNaN(newPoints)) return;
                const mem = appTeamData.leaderboard.find(x => x.id === id);
                if (mem) {
                    mem.points = Math.max(0, newPoints);
                    saveTeamData();
                    playClickSound();
                }
            }
        });
    });
    
    // Wire Add Custom Delta buttons
    tbody.querySelectorAll(".btn-add-delta-points").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const input = tbody.querySelector(`.admin-add-delta-input[data-id="${id}"]`);
            if (!input) return;
            const delta = parseInt(input.value, 10);
            if (isNaN(delta) || delta === 0) return;
            const mem = appTeamData.leaderboard.find(x => x.id === id);
            if (mem) {
                mem.points = Math.max(0, (mem.points || 0) + delta);
                saveTeamData();
                playClickSound();
            }
        });
    });
    
    // Quick adjust (+10, +50)
    tbody.querySelectorAll(".quick-adjust-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const delta = parseInt(this.getAttribute("data-delta"), 10);
            const mem = appTeamData.leaderboard.find(x => x.id === id);
            if (mem) {
                mem.points = Math.max(0, (mem.points || 0) + delta);
                saveTeamData();
                playClickSound();
            }
        });
    });
    
    // Delete row
    tbody.querySelectorAll(".btn-delete-row").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            if (confirm("Remove this member from leaderboard?")) {
                appTeamData.leaderboard = appTeamData.leaderboard.filter(x => x.id !== id);
                saveTeamData();
                playClickSound();
            }
        });
    });
}

// 3B. ADMIN: DEMERITS (NEGATIVE POINTS) DROPDOWN & LOG
function renderAdminDemeritDropdown() {
    const select = document.getElementById("admin-demerit-member-select");
    const checklist = document.getElementById("admin-demerit-members-checklist");
    const countBadge = document.getElementById("admin-demerit-selected-count");
    const searchInput = document.getElementById("admin-demerit-member-search");
    const btnSelectAll = document.getElementById("btn-demerit-select-all");
    const btnDeselectAll = document.getElementById("btn-demerit-deselect-all");
    
    if (!checklist) return;

    const memberMap = new Map();
    (appTeamData.committeeMembers || []).forEach(m => {
        if (m && m.name) {
            memberMap.set(m.name.trim().toLowerCase(), { id: m.id, name: m.name, sub: (m.tenure || "Tenure") + " (" + (m.desc || "Member") + ")" });
        }
    });
    (appTeamData.leaderboard || []).forEach(l => {
        if (l && l.name) {
            const key = l.name.trim().toLowerCase();
            if (!memberMap.has(key)) {
                memberMap.set(key, { id: l.id, name: l.name, sub: "Leaderboard Roster" });
            }
        }
    });
    
    const members = Array.from(memberMap.values()).sort((a, b) => a.name.localeCompare(b.name));
    
    // Populate fallback select
    if (select) {
        if (members.length === 0) {
            select.innerHTML = `<option value="">No members available</option>`;
        } else {
            select.innerHTML = members.map(m => `<option value="${m.id}" data-name="${escapeHtml(m.name)}">${escapeHtml(m.name)} — ${escapeHtml(m.sub)}</option>`).join("");
        }
    }
    
    if (members.length === 0) {
        checklist.innerHTML = `<div style="padding: 14px; text-align: center; color: var(--text-muted); font-size: 0.85rem;">No members available. Add members in the leaderboard panel.</div>`;
        if (countBadge) countBadge.textContent = "0 selected";
        return;
    }
    
    // Preserve checked state if re-rendering
    const currentlyChecked = new Set();
    checklist.querySelectorAll(".demerit-chk-input:checked").forEach(chk => {
        currentlyChecked.add(chk.value);
    });

    checklist.innerHTML = members.map(m => {
        const isChecked = currentlyChecked.has(m.id);
        return `
        <label class="demerit-member-card${isChecked ? ' selected' : ''}" for="demerit-chk-${m.id}" data-name="${escapeHtml(m.name.toLowerCase())}">
            <input type="checkbox" class="demerit-chk-input" id="demerit-chk-${m.id}" value="${m.id}" data-name="${escapeHtml(m.name)}"${isChecked ? ' checked' : ''}>
            <div class="demerit-member-info">
                <strong>${escapeHtml(m.name)}</strong>
                <span>${escapeHtml(m.sub)}</span>
            </div>
        </label>
        `;
    }).join("") + `<div id="demerit-search-empty-notice" style="display: none; padding: 12px; text-align: center; color: var(--text-muted); font-size: 0.82rem; grid-column: 1 / -1;">No members found matching your search.</div>`;
    
    function updateSelectedCount() {
        const checked = checklist.querySelectorAll(".demerit-chk-input:checked");
        if (countBadge) countBadge.textContent = `${checked.length} selected`;
        
        checklist.querySelectorAll(".demerit-member-card").forEach(card => {
            const chk = card.querySelector(".demerit-chk-input");
            if (chk && chk.checked) {
                card.classList.add("selected");
            } else {
                card.classList.remove("selected");
            }
        });
    }
    
    checklist.querySelectorAll(".demerit-chk-input").forEach(chk => {
        chk.addEventListener("change", updateSelectedCount);
    });
    
    function filterDemeritMembers(query) {
        query = (query || "").trim().toLowerCase();
        let visibleCount = 0;
        checklist.querySelectorAll(".demerit-member-card").forEach(card => {
            const name = card.getAttribute("data-name") || "";
            const text = card.textContent.toLowerCase();
            if (!query || name.includes(query) || text.includes(query)) {
                card.style.display = "flex";
                visibleCount++;
            } else {
                card.style.display = "none";
            }
        });
        const emptyNotice = document.getElementById("demerit-search-empty-notice");
        if (emptyNotice) {
            emptyNotice.style.display = (visibleCount === 0 && query) ? "block" : "none";
        }
    }

    // Live search filter
    if (searchInput && !searchInput.dataset.bound) {
        searchInput.dataset.bound = "true";
        searchInput.addEventListener("input", function() {
            filterDemeritMembers(this.value);
        });
    }

    if (searchInput && searchInput.value) {
        filterDemeritMembers(searchInput.value);
    }
    
    // Select All button
    if (btnSelectAll && !btnSelectAll.dataset.bound) {
        btnSelectAll.dataset.bound = "true";
        btnSelectAll.addEventListener("click", () => {
            checklist.querySelectorAll(".demerit-member-card").forEach(card => {
                if (card.style.display !== "none") {
                    const chk = card.querySelector(".demerit-chk-input");
                    if (chk) chk.checked = true;
                }
            });
            updateSelectedCount();
        });
    }
    
    // Deselect All button
    if (btnDeselectAll && !btnDeselectAll.dataset.bound) {
        btnDeselectAll.dataset.bound = "true";
        btnDeselectAll.addEventListener("click", () => {
            checklist.querySelectorAll(".demerit-chk-input").forEach(chk => {
                chk.checked = false;
            });
            updateSelectedCount();
        });
    }
    
    updateSelectedCount();
}

function renderAdminDemeritsList() {
    const tbody = document.getElementById("admin-demerits-log-tbody");
    const countBadge = document.getElementById("admin-demerits-count-badge");
    if (!tbody) return;
    
    const demerits = Array.isArray(appTeamData.demerits) ? appTeamData.demerits : [];
    if (countBadge) countBadge.textContent = `${demerits.length} Demerits`;
    
    if (demerits.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 18px; color: var(--text-muted); font-size: 0.84rem;">No system demerits on file. Team compliance is 100%!</td></tr>`;
        return;
    }
    
    tbody.innerHTML = demerits.map(d => `
        <tr>
            <td style="font-weight: 700; font-size: 0.85rem;">
                <button type="button" class="iu-name-link-btn btn-open-ph" data-ph-name="${escapeHtml(d.memberName)}" data-ph-id="${escapeHtml(d.memberId || "")}" data-ph-group="core" data-ph-tab="demerits" title="View all past demerit points for ${escapeHtml(d.memberName)}">${escapeHtml(d.memberName)}</button>
            </td>
            <td><span class="demerit-pill">${d.points} pts</span></td>
            <td>
                <div style="font-size: 0.8rem; color: var(--text-primary); max-width: 240px; word-break: break-word;">${escapeHtml(d.reason)}</div>
                <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">${escapeHtml(d.issuedAt || "Recent")}</div>
            </td>
            <td>
                <button type="button" class="btn-revoke-demerit" data-id="${d.id}" title="Revoke Demerit & Refund Points" style="padding: 3px 8px; font-size: 0.72rem; font-weight: 700; border-radius: 6px; background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); cursor: pointer;">
                    Revoke
                </button>
            </td>
        </tr>
    `).join("");
    
    tbody.querySelectorAll(".btn-revoke-demerit").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            revokeAdminDemerit(id);
        });
    });
}

function revokeAdminDemerit(demeritId) {
    const d = (appTeamData.demerits || []).find(x => x.id === demeritId);
    if (!d) return;
    
    if (confirm(`Revoke this system demerit (${d.points} pts) for ${d.memberName}? This will remove the demerit notice from their portal record.`)) {
        // Demerits are independent - no appreciation point refund needed
        appTeamData.demerits = appTeamData.demerits.filter(x => x.id !== demeritId);
        saveTeamData();
        playClickSound();
        renderAdminDemeritsList();
        
        if (typeof renderMemberPortal === 'function' && typeof currentLoggedInMember !== 'undefined' && currentLoggedInMember) {
            renderMemberPortal();
        }
    }
}


// 3D. ADMIN: WARNINGS DROPDOWN & LOG (v8)
function renderAdminWarningDropdown() {
    const select = document.getElementById("admin-warning-member-select");
    const checklist = document.getElementById("admin-warning-members-checklist");
    const countBadge = document.getElementById("admin-warning-selected-count");
    const searchInput = document.getElementById("admin-warning-member-search");
    const btnSelectAll = document.getElementById("btn-warning-select-all");
    const btnDeselectAll = document.getElementById("btn-warning-deselect-all");
    
    if (!checklist) return;

    const memberMap = new Map();
    (appTeamData.committeeMembers || []).forEach(m => {
        if (m && m.name) {
            memberMap.set(m.name.trim().toLowerCase(), { id: m.id, name: m.name, sub: (m.tenure || "Tenure") + " (" + (m.desc || "Member") + ")" });
        }
    });
    (appTeamData.leaderboard || []).forEach(l => {
        if (l && l.name) {
            const key = l.name.trim().toLowerCase();
            if (!memberMap.has(key)) {
                memberMap.set(key, { id: l.id, name: l.name, sub: "Leaderboard Roster" });
            }
        }
    });
    
    const members = Array.from(memberMap.values()).sort((a, b) => a.name.localeCompare(b.name));
    
    // Populate fallback select
    if (select) {
        if (members.length === 0) {
            select.innerHTML = `<option value="">No members available</option>`;
        } else {
            select.innerHTML = members.map(m => `<option value="${m.id}" data-name="${escapeHtml(m.name)}">${escapeHtml(m.name)} — ${escapeHtml(m.sub)}</option>`).join("");
        }
    }
    
    if (members.length === 0) {
        checklist.innerHTML = `<div style="padding: 14px; text-align: center; color: var(--text-muted); font-size: 0.85rem;">No members available. Add members in the leaderboard panel.</div>`;
        if (countBadge) countBadge.textContent = "0 selected";
        return;
    }

    // Preserve checked state if re-rendering
    const currentlyChecked = new Set();
    checklist.querySelectorAll(".warning-chk-input:checked").forEach(chk => {
        currentlyChecked.add(chk.value);
    });
    
    checklist.innerHTML = members.map(m => {
        const isChecked = currentlyChecked.has(m.id);
        return `
        <label class="warning-member-card${isChecked ? ' selected' : ''}" for="warn-chk-${m.id}" data-name="${escapeHtml(m.name.toLowerCase())}">
            <input type="checkbox" class="warning-chk-input" id="warn-chk-${m.id}" value="${m.id}" data-name="${escapeHtml(m.name)}"${isChecked ? ' checked' : ''}>
            <div class="demerit-member-info">
                <strong>${escapeHtml(m.name)}</strong>
                <span>${escapeHtml(m.sub)}</span>
            </div>
        </label>
        `;
    }).join("") + `<div id="warning-search-empty-notice" style="display: none; padding: 12px; text-align: center; color: var(--text-muted); font-size: 0.82rem; grid-column: 1 / -1;">No members found matching your search.</div>`;
    
    function updateSelectedCount() {
        const checked = checklist.querySelectorAll(".warning-chk-input:checked");
        if (countBadge) countBadge.textContent = `${checked.length} selected`;
        
        checklist.querySelectorAll(".warning-member-card").forEach(card => {
            const chk = card.querySelector(".warning-chk-input");
            if (chk && chk.checked) {
                card.classList.add("selected");
            } else {
                card.classList.remove("selected");
            }
        });
    }
    
    checklist.querySelectorAll(".warning-chk-input").forEach(chk => {
        chk.addEventListener("change", updateSelectedCount);
    });
    
    function filterWarningMembers(query) {
        query = (query || "").trim().toLowerCase();
        let visibleCount = 0;
        checklist.querySelectorAll(".warning-member-card").forEach(card => {
            const name = card.getAttribute("data-name") || "";
            const text = card.textContent.toLowerCase();
            if (!query || name.includes(query) || text.includes(query)) {
                card.style.display = "flex";
                visibleCount++;
            } else {
                card.style.display = "none";
            }
        });
        const emptyNotice = document.getElementById("warning-search-empty-notice");
        if (emptyNotice) {
            emptyNotice.style.display = (visibleCount === 0 && query) ? "block" : "none";
        }
    }

    // Live search filter
    if (searchInput && !searchInput.dataset.bound) {
        searchInput.dataset.bound = "true";
        searchInput.addEventListener("input", function() {
            filterWarningMembers(this.value);
        });
    }

    if (searchInput && searchInput.value) {
        filterWarningMembers(searchInput.value);
    }
    
    // Select All button
    if (btnSelectAll && !btnSelectAll.dataset.bound) {
        btnSelectAll.dataset.bound = "true";
        btnSelectAll.addEventListener("click", () => {
            checklist.querySelectorAll(".warning-member-card").forEach(card => {
                if (card.style.display !== "none") {
                    const chk = card.querySelector(".warning-chk-input");
                    if (chk) chk.checked = true;
                }
            });
            updateSelectedCount();
        });
    }
    
    // Deselect All button
    if (btnDeselectAll && !btnDeselectAll.dataset.bound) {
        btnDeselectAll.dataset.bound = "true";
        btnDeselectAll.addEventListener("click", () => {
            checklist.querySelectorAll(".warning-chk-input").forEach(chk => {
                chk.checked = false;
            });
            updateSelectedCount();
        });
    }
    
    updateSelectedCount();
}

function renderAdminWarningsList() {
    const tbody = document.getElementById("admin-warnings-log-tbody");
    const countBadge = document.getElementById("admin-warnings-count-badge");
    if (!tbody) return;
    
    const warnings = Array.isArray(appTeamData.warnings) ? appTeamData.warnings : [];
    if (countBadge) countBadge.textContent = `${warnings.length} Warning${warnings.length === 1 ? '' : 's'}`;
    
    if (warnings.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 18px; color: var(--text-muted); font-size: 0.84rem;">No official warnings on file. Team compliance is 100%!</td></tr>`;
        return;
    }
    
    tbody.innerHTML = warnings.map(w => `
        <tr>
            <td style="font-weight: 700; font-size: 0.85rem;">${escapeHtml(w.memberName)}</td>
            <td><span class="logs-stat-pill orange" style="font-size: 0.72rem; padding: 2px 8px;">${escapeHtml(w.category || 'Warning')}</span></td>
            <td>
                <div style="font-size: 0.8rem; color: var(--text-primary); max-width: 240px; word-break: break-word;">${escapeHtml(w.message)}</div>
                <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">${escapeHtml(w.issuedAt || "Recent")}</div>
            </td>
            <td>
                <button type="button" class="btn-revoke-warning" data-id="${w.id}" title="Dismiss Warning" style="padding: 3px 8px; font-size: 0.72rem; font-weight: 700; border-radius: 6px; background: rgba(249, 115, 22, 0.15); color: #ea580c; border: 1px solid rgba(249, 115, 22, 0.35); cursor: pointer;">
                    Dismiss
                </button>
            </td>
        </tr>
    `).join("");
    
    tbody.querySelectorAll(".btn-revoke-warning").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            revokeAdminWarning(id);
        });
    });
}

function revokeAdminWarning(warningId) {
    const w = (appTeamData.warnings || []).find(x => x.id === warningId);
    if (!w) return;
    
    if (confirm(`Dismiss this official warning notice for ${w.memberName}? This will remove it from their portal record.`)) {
        appTeamData.warnings = appTeamData.warnings.filter(x => x.id !== warningId);
        saveTeamData();
        playClickSound();
        renderAdminWarningsList();
        
        if (typeof renderMemberPortal === 'function' && typeof currentLoggedInMember !== 'undefined' && currentLoggedInMember) {
            renderMemberPortal();
        }
    }
}

// 3E. ADMIN: OFFER LETTER REQUESTS LOG
function renderAdminOfferLetterRequestsList() {
    const tbody = document.getElementById("admin-offer-requests-tbody");
    const countBadge = document.getElementById("admin-offer-requests-count-badge");
    if (!tbody) return;
    
    const requests = Array.isArray(appTeamData.offerLetterRequests) ? appTeamData.offerLetterRequests : [];
    if (countBadge) countBadge.textContent = `${requests.length} Request${requests.length === 1 ? '' : 's'}`;
    
    if (requests.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 18px; color: var(--text-muted); font-size: 0.84rem;">No offer letter requests received yet.</td></tr>`;
        return;
    }
    
    tbody.innerHTML = requests.map(r => `
        <tr>
            <td style="font-weight: 700; font-size: 0.85rem;">${escapeHtml(r.memberName)}</td>
            <td><a href="mailto:${escapeHtml(r.email)}" style="color: var(--primary); font-weight: 600; font-size: 0.82rem;">${escapeHtml(r.email)}</a></td>
            <td>
                <div style="font-size: 0.78rem; font-weight: 700; color: ${r.status === 'Dispatched / Sent ✓' ? '#10b981' : '#f59e0b'};">
                    ${escapeHtml(r.status || 'Pending Dispatch')}
                </div>
                <div style="font-size: 0.72rem; color: var(--text-muted);">${escapeHtml(r.requestedAt || 'Recent')}</div>
            </td>
            <td>
                <button type="button" class="btn-toggle-offer-status" data-id="${r.id}" style="padding: 3px 8px; font-size: 0.72rem; font-weight: 700; border-radius: 6px; background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.35); cursor: pointer;">
                    ${r.status === 'Dispatched / Sent ✓' ? 'Mark Pending' : '✓ Mark Sent'}
                </button>
            </td>
        </tr>
    `).join("");
    
    tbody.querySelectorAll(".btn-toggle-offer-status").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const req = (appTeamData.offerLetterRequests || []).find(x => x.id === id);
            if (req) {
                req.status = (req.status === 'Dispatched / Sent ✓' ? 'Pending Dispatch' : 'Dispatched / Sent ✓');
                saveTeamData();
                playClickSound();
                renderAdminOfferLetterRequestsList();
                if (typeof renderMemberVaultTab === 'function') renderMemberVaultTab();
            }
        });
    });
}

// 3C. ADMIN: APPRECIATION POINTS CITATIONS DROPDOWN & LOG
function renderAdminAppreciationDropdown() {
    const select = document.getElementById("admin-appreciation-member-select");
    if (!select) return;
    
    const memberMap = new Map();
    (appTeamData.committeeMembers || []).forEach(m => {
        memberMap.set(m.name.trim().toLowerCase(), { id: m.id, name: m.name, sub: m.tenure + " (" + m.desc + ")" });
    });
    (appTeamData.leaderboard || []).forEach(l => {
        const key = l.name.trim().toLowerCase();
        if (!memberMap.has(key)) {
            memberMap.set(key, { id: l.id, name: l.name, sub: "Leaderboard Roster" });
        }
    });
    
    const members = Array.from(memberMap.values());
    if (members.length === 0) {
        select.innerHTML = `<option value="">No members available</option>`;
        return;
    }
    
    select.innerHTML = `<option value="">-- Choose Candidate / Member --</option>` + 
        members.map(m => `<option value="${m.id}" data-name="${escapeHtml(m.name)}">${escapeHtml(m.name)} — ${escapeHtml(m.sub)}</option>`).join("");
}

function renderAdminAppreciationsList() {
    const tbody = document.getElementById("admin-appreciations-log-tbody");
    const countBadge = document.getElementById("admin-appreciations-count-badge");
    if (!tbody) return;
    
    const appreciations = Array.isArray(appTeamData.appreciations) ? appTeamData.appreciations : [];
    if (countBadge) countBadge.textContent = `${appreciations.length} Citations`;
    
    if (appreciations.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 18px; color: var(--text-muted); font-size: 0.84rem;">No appreciation citations issued yet. Use the form on the left to award recognition!</td></tr>`;
        return;
    }
    
    tbody.innerHTML = appreciations.map(a => `
        <tr>
            <td style="font-weight: 700; font-size: 0.85rem;">
                <button type="button" class="iu-name-link-btn btn-open-ph" data-ph-name="${escapeHtml(a.memberName)}" data-ph-id="${escapeHtml(a.memberId || "")}" data-ph-group="core" data-ph-tab="appreciation" title="View all past appreciation points for ${escapeHtml(a.memberName)}">${escapeHtml(a.memberName)}</button>
            </td>
            <td><span class="demerit-pill" style="background: rgba(16, 185, 129, 0.15); color: #10b981; border-color: rgba(16, 185, 129, 0.3);">+${a.points} pts</span></td>
            <td>
                <div style="font-size: 0.8rem; color: var(--text-primary); max-width: 240px; word-break: break-word;">${escapeHtml(a.reason)}</div>
                <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">${escapeHtml(a.issuedAt || "Recent")}</div>
            </td>
            <td>
                <button type="button" class="btn-revoke-appreciation" data-id="${a.id}" title="Revoke Citation & Deduct Points" style="padding: 3px 8px; font-size: 0.72rem; font-weight: 700; border-radius: 6px; background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); cursor: pointer;">
                    Revoke
                </button>
            </td>
        </tr>
    `).join("");
    
    tbody.querySelectorAll(".btn-revoke-appreciation").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            revokeAdminAppreciation(id);
        });
    });
}

function revokeAdminAppreciation(apprId) {
    const a = (appTeamData.appreciations || []).find(x => x.id === apprId);
    if (!a) return;
    
    if (confirm(`Revoke this appreciation citation (+${a.points} pts) for ${a.memberName}? Points will be deducted from their total.`)) {
        const deduct = Math.abs(a.points || 0);
        const leaderMem = (appTeamData.leaderboard || []).find(l => l.name.trim().toLowerCase() === a.memberName.trim().toLowerCase());
        if (leaderMem) {
            leaderMem.points = Math.max(0, (leaderMem.points || 0) - deduct);
        }
        
        appTeamData.appreciations = appTeamData.appreciations.filter(x => x.id !== apprId);
        saveTeamData();
        playClickSound();
        if (typeof renderAdminAppreciationsList === 'function') renderAdminAppreciationsList();
        if (typeof renderPublicLeaderboardLogsBin === 'function') renderPublicLeaderboardLogsBin();
        if (typeof renderMemberLogsBinTab === 'function') renderMemberLogsBinTab();
    }
}

// 4. ADMIN: TENURE CHIPS LIST WITH REORDERING
function renderAdminTenureChips() {
    const chipsContainer = document.getElementById("admin-tenure-chips-list");
    if (!chipsContainer) return;
    
    chipsContainer.innerHTML = appTeamData.tenures.map((tenure, idx) => `
        <div class="tenure-reorder-card">
            <div class="tenure-reorder-info">
                <span class="tenure-order-num">${idx + 1}</span>
                <span class="tenure-order-title">${escapeHtml(tenure)}</span>
            </div>
            <div class="tenure-reorder-actions">
                <button type="button" class="btn-order-move btn-tenure-move-up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move Earlier (Higher)">⬆️</button>
                <button type="button" class="btn-order-move btn-tenure-move-down" data-idx="${idx}" ${idx === appTeamData.tenures.length - 1 ? 'disabled' : ''} title="Move Later (Lower)">⬇️</button>
                <button type="button" class="btn-order-delete btn-remove-tenure" data-tenure="${escapeHtml(tenure)}" title="Delete Tenure">🗑️</button>
            </div>
        </div>
    `).join("");
    
    chipsContainer.querySelectorAll(".btn-tenure-move-up").forEach(btn => {
        btn.addEventListener("click", function() {
            const idx = parseInt(this.getAttribute("data-idx"), 10);
            if (idx > 0) {
                const temp = appTeamData.tenures[idx];
                appTeamData.tenures[idx] = appTeamData.tenures[idx - 1];
                appTeamData.tenures[idx - 1] = temp;
                saveTeamData();
                playClickSound();
            }
        });
    });
    
    chipsContainer.querySelectorAll(".btn-tenure-move-down").forEach(btn => {
        btn.addEventListener("click", function() {
            const idx = parseInt(this.getAttribute("data-idx"), 10);
            if (idx < appTeamData.tenures.length - 1) {
                const temp = appTeamData.tenures[idx];
                appTeamData.tenures[idx] = appTeamData.tenures[idx + 1];
                appTeamData.tenures[idx + 1] = temp;
                saveTeamData();
                playClickSound();
            }
        });
    });
    
    chipsContainer.querySelectorAll(".btn-remove-tenure").forEach(btn => {
        btn.addEventListener("click", function() {
            const t = this.getAttribute("data-tenure");
            if (appTeamData.tenures.length <= 1) {
                alert("You must maintain at least one active tenure.");
                return;
            }
            if (confirm(`Delete '${t}' and its associated committee profiles?`)) {
                appTeamData.tenures = appTeamData.tenures.filter(x => x !== t);
                appTeamData.committeeMembers = appTeamData.committeeMembers.filter(m => m.tenure !== t);
                saveTeamData();
                playClickSound();
            }
        });
    });
}

// 5. ADMIN: COMMITTEE TENURE DROPDOWN
function renderAdminCommitteeTenureDropdown() {
    const select = document.getElementById("admin-comm-tenure-select");
    if (!select) return;
    select.innerHTML = appTeamData.tenures.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("");
}

// 6. ADMIN: COMMITTEE MEMBERS ROSTER WITH REORDERING & TENURE FILTER
let adminSelectedRosterTenure = "";

function renderAdminCommitteeRosterList() {
    const list = document.getElementById("admin-committee-roster-list");
    const filterSelect = document.getElementById("admin-roster-filter-tenure");
    if (!list) return;
    
    if (filterSelect) {
        if (!adminSelectedRosterTenure || !appTeamData.tenures.includes(adminSelectedRosterTenure)) {
            adminSelectedRosterTenure = appTeamData.tenures[0] || "";
        }
        filterSelect.innerHTML = appTeamData.tenures.map(t => `
            <option value="${escapeHtml(t)}" ${t === adminSelectedRosterTenure ? 'selected' : ''}>${escapeHtml(t)}</option>
        `).join("");
        
        filterSelect.onchange = function() {
            adminSelectedRosterTenure = this.value;
            renderAdminCommitteeRosterList();
        };
    }
    
    const members = appTeamData.committeeMembers.filter(m => m.tenure === adminSelectedRosterTenure);
    
    if (members.length === 0) {
        list.innerHTML = `<div style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 0.84rem;">No committee members listed for <strong>${escapeHtml(adminSelectedRosterTenure)}</strong> yet. Add one on the left!</div>`;
        return;
    }
    
    list.innerHTML = members.map((m, idx) => {
        const s = getMemberPointsSummary(m);
        const negClass = s.negativePoints < 0 ? "admin-points-pill-neg" : "admin-points-pill-zero";
        return `
        <div class="admin-comm-item-card" style="${m.portalHidden ? 'opacity: 0.6;' : ''}">
            <div class="admin-comm-item-top">
                <span style="font-weight: 800; font-size: 0.82rem; color: var(--primary); min-width: 24px; padding-top: 12px;">#${idx + 1}</span>
                <img src="${safeImgSrc(m.image)}" alt="${escapeHtml(m.name)}" class="admin-comm-item-img" onerror="this.src='assets/images/logo.png'">
                <div class="admin-comm-item-info">
                    <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                        <span class="admin-comm-item-name">${escapeHtml(m.name)}</span>
                        ${m.kraEnabled && m.kraTitle ? `<span class="member-kra-chip" style="margin-top:0;">🧭 ${escapeHtml(m.kraTitle)}</span>` : ''}
                        <span style="font-size: 0.71rem; background: rgba(37, 99, 235, 0.09); color: var(--primary); padding: 2px 8px; border-radius: 999px; font-weight: 700; word-break: break-all;">
                            ✉️ ${escapeHtml(m.email || ((m.name || 'member').toLowerCase().replace(/[^a-z0-9]/g, '') + '@...'))}
                        </span>
                        ${m.portalLocked ? `<span style="font-size: 0.68rem; background: rgba(239, 68, 68, 0.14); color: #ef4444; padding: 2px 7px; border-radius: 999px; font-weight: 800;">🔒 Locked</span>` : ''}
                        ${m.portalHidden ? `<span style="font-size: 0.68rem; background: rgba(100, 116, 139, 0.18); color: #64748b; padding: 2px 7px; border-radius: 999px; font-weight: 800;">🙈 Hidden</span>` : ''}
                    </div>
                    <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 3px;">
                        <span class="admin-comm-item-tenure">${escapeHtml(m.tenure)}</span>
                        <span style="font-size: 0.78rem; color: var(--text-secondary); font-weight: 600;">${escapeHtml(m.desc)}</span>
                        ${m.trait ? `<span style="font-size: 0.72rem; color: #ea580c; font-weight: 700;">🏷️ ${escapeHtml(m.trait)}</span>` : ''}
                    </div>
                    <div class="admin-comm-points-pills" style="margin-top: 8px;">
                        <span class="admin-points-pill-pos">🌟 Appreciation: ${s.appreciationPoints} pts</span>
                        <span class="${negClass}">⚠️ Negative: ${s.negativePoints} pts${s.demeritCount > 0 ? ` (${s.demeritCount})` : ''}</span>
                    </div>
                </div>
            </div>
            <div class="admin-comm-item-actions">
                <div class="admin-comm-item-actions-left">
                    <button type="button" class="btn-roster-pill is-edit btn-edit-comm-member" data-id="${escapeHtml(m.id)}" title="Edit Member, Email & Photo">✏️ Edit</button>
                    <button type="button" class="btn-roster-pill is-preview btn-preview-comm-member" data-id="${escapeHtml(m.id)}" title="Preview Member Portal">👁️ Preview</button>
                    <button type="button" class="btn-roster-pill btn-guide-comm-member" data-id="${escapeHtml(m.id)}" title="Edit & Download Onboarding Guide">📄 Guide</button>
                    <button type="button" class="btn-roster-pill btn-toggle-timer-member${m.workTimerEnabled ? ' is-active-timer' : ''}" data-id="${escapeHtml(m.id)}" title="${m.workTimerEnabled ? 'Disable Work Timer & Log Tab' : 'Enable Work Timer & Log Tab'}">${m.workTimerEnabled ? '⏱ Timer: ON' : '⏱ Timer: OFF'}</button>
                    <button type="button" class="btn-roster-pill btn-toggle-dc-member${m.dailyCheckinEnabled ? ' is-active-dc' : ''}" data-id="${escapeHtml(m.id)}" title="${m.dailyCheckinEnabled ? 'Disable Daily 24h Check-In & Leave' : 'Enable Daily 24h Check-In & Leave'}">${m.dailyCheckinEnabled ? '📅 Check-In: ON' : '📅 Check-In: OFF'}</button>
                    <button type="button" class="btn-roster-pill btn-toggle-resp-member${m.responsibilitiesEnabled ? ' is-active-timer' : ''}" data-id="${escapeHtml(m.id)}" title="Toggle Weekly & Daily Tasks Tab">${m.responsibilitiesEnabled ? '🎯 Targets: ON' : '🎯 Targets: OFF'}</button>
                    <button type="button" class="btn-roster-pill btn-toggle-lock-member${m.portalLocked ? ' is-locked' : ''}" data-id="${escapeHtml(m.id)}" title="${m.portalLocked ? 'Unlock Member Portal' : 'Lock Member Portal'}">${m.portalLocked ? '🔓 Unlock' : '🔒 Lock'}</button>
                    <button type="button" class="btn-roster-pill btn-toggle-hide-member" data-id="${escapeHtml(m.id)}" title="${m.portalHidden ? 'Show on Public Site' : 'Hide from Public Site'}">${m.portalHidden ? '👁️ Show' : '🙈 Hide'}</button>
                </div>
                <div class="admin-comm-item-actions-right">
                    <button type="button" class="btn-order-move btn-comm-move-up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move Earlier (Higher)">⬆️</button>
                    <button type="button" class="btn-order-move btn-comm-move-down" data-idx="${idx}" ${idx === members.length - 1 ? 'disabled' : ''} title="Move Later (Lower)">⬇️</button>
                    <button type="button" class="btn-order-delete btn-delete-row" data-id="${escapeHtml(m.id)}" title="Delete Member & Portal">🗑️</button>
                </div>
            </div>
        </div>
    `;
    }).join("");
    
    list.querySelectorAll(".btn-edit-comm-member").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            openEditCommitteeMemberModal(id);
        });
    });

    list.querySelectorAll(".btn-preview-comm-member").forEach(btn => {
        btn.addEventListener("click", function() {
            openAdminPortalPreview(this.getAttribute("data-id"), "core");
        });
    });

    list.querySelectorAll(".btn-guide-comm-member").forEach(btn => {
        btn.addEventListener("click", function() {
            openAdminGuideModal(this.getAttribute("data-id"), "core");
        });
    });

    list.querySelectorAll(".btn-toggle-resp-member").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const m = appTeamData.committeeMembers.find(x => x.id === id);
            if (!m) return;
            m.responsibilitiesEnabled = !m.responsibilitiesEnabled;
            saveTeamData();
            renderAdminCommitteeRosterList();
            playClickSound();
        });
    });

    list.querySelectorAll(".btn-toggle-timer-member").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const m = appTeamData.committeeMembers.find(x => x.id === id);
            if (!m) return;
            m.workTimerEnabled = !m.workTimerEnabled;
            saveTeamData();
            renderAdminCommitteeRosterList();
            playClickSound();
        });
    });

    list.querySelectorAll(".btn-toggle-dc-member").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const m = appTeamData.committeeMembers.find(x => x.id === id);
            if (!m) return;
            m.dailyCheckinEnabled = !m.dailyCheckinEnabled;
            if (m.dailyCheckinEnabled) {
                // Always start counting from tomorrow (no -1 on activation/re-activation day)
                m.dailyCheckinEnabledSince = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
                m.dailyCheckinPaused = false;
            } else {
                m.dailyCheckinEnabledSince = null;
            }
            saveTeamData();
            renderAdminCommitteeRosterList();
            playClickSound();
        });
    });

    list.querySelectorAll(".btn-toggle-lock-member").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const m = appTeamData.committeeMembers.find(x => x.id === id);
            if (!m) return;
            m.portalLocked = !m.portalLocked;
            saveTeamData();
            playClickSound();
        });
    });

    list.querySelectorAll(".btn-toggle-hide-member").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const m = appTeamData.committeeMembers.find(x => x.id === id);
            if (!m) return;
            m.portalHidden = !m.portalHidden;
            saveTeamData();
            playClickSound();
        });
    });
    
    list.querySelectorAll(".btn-comm-move-up").forEach(btn => {
        btn.addEventListener("click", function() {
            const idx = parseInt(this.getAttribute("data-idx"), 10);
            if (idx > 0) {
                moveCommitteeMemberOrder(adminSelectedRosterTenure, idx, idx - 1);
            }
        });
    });
    
    list.querySelectorAll(".btn-comm-move-down").forEach(btn => {
        btn.addEventListener("click", function() {
            const idx = parseInt(this.getAttribute("data-idx"), 10);
            if (idx < members.length - 1) {
                moveCommitteeMemberOrder(adminSelectedRosterTenure, idx, idx + 1);
            }
        });
    });
    
    list.querySelectorAll(".btn-delete-row").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const target = (appTeamData.committeeMembers || []).find(x => x && x.id === id);
            const nm = target && target.name ? target.name : "this member";
            if (confirm(`PERMANENTLY delete "${nm}" and ALL of their past appreciation points, demerits, and warnings?\n\nTip: If you want to keep their past points, click Cancel and use "Lock" or "Hide" instead.`)) {
                removeMemberAcrossSections(target || { id }, "core");
                saveTeamData();
                refreshAllPointsDropdowns();
                playClickSound();
            }
        });
    });
}

// 6B. ADMIN EDIT COMMITTEE MEMBER MODAL CONTROLLERS
let editCommPhotoData = "";

async function setMemberAuthPasswordFromAdmin(email, password, displayName) {
    if (!email || !password) return { skipped: true };

    if (isHttpOrigin() && auth && auth.currentUser && typeof auth.currentUser.getIdToken === 'function') {
        const token = await auth.currentUser.getIdToken();
        const res = await fetch('/api/admin-set-member-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ email, password, displayName: displayName || '' })
        });
        let json = null;
        try { json = await res.json(); } catch (_) {}
        if (res.ok && json && json.ok) {
            return { ok: true, mode: json.mode || 'updated' };
        }
        if (res.status !== 404 && res.status !== 503) {
            throw new Error((json && (json.detail || json.error)) || `HTTP ${res.status}`);
        }
    }

    // Fallback when running static/offline without backend service account
    const secondaryApp = getSecondaryAuthApp();
    if (secondaryApp && typeof secondaryApp.auth === 'function') {
        try {
            const secAuth = secondaryApp.auth();
            await secAuth.createUserWithEmailAndPassword(email, password);
            await secAuth.signOut();
            return { ok: true, mode: 'created' };
        } catch (err) {
            if (err && err.code === 'auth/email-already-in-use') {
                throw new Error('Password reset for existing accounts requires the live site backend (/api/admin-set-member-password).');
            }
            throw err;
        }
    }
    throw new Error('Authentication service unavailable.');
}

function openEditCommitteeMemberModal(memberId) {
    if (typeof openUnifiedEditPersonDrawer === "function" && document.getElementById("iu-edit-person-drawer")) {
        openUnifiedEditPersonDrawer(memberId, "core");
        return;
    }
    const m = appTeamData.committeeMembers.find(x => x.id === memberId);
    if (!m) return;
    
    const modal = document.getElementById("modal-edit-committee-member");
    if (!modal) return;
    
    const idInput = document.getElementById("edit-comm-member-id");
    if (idInput) idInput.value = m.id;
    
    const tenureSelect = document.getElementById("edit-comm-tenure");
    if (tenureSelect) {
        tenureSelect.innerHTML = appTeamData.tenures.map(t => `
            <option value="${escapeHtml(t)}" ${t === m.tenure ? 'selected' : ''}>${escapeHtml(t)}</option>
        `).join("");
    }
    
    const nameInput = document.getElementById("edit-comm-name");
    if (nameInput) nameInput.value = m.name || "";
    
    const descInput = document.getElementById("edit-comm-desc");
    if (descInput) descInput.value = m.desc || "";
    
    const traitInput = document.getElementById("edit-comm-trait");
    if (traitInput) traitInput.value = m.trait || "";
    
    const emailInput = document.getElementById("edit-comm-email");
    if (emailInput) emailInput.value = m.email || "";

    const newPasswordInput = document.getElementById("edit-comm-new-password");
    if (newPasswordInput) newPasswordInput.value = "";
    
    editCommPhotoData = m.image || "";
    const preview = document.getElementById("edit-comm-photo-preview");
    if (preview) {
        preview.src = m.image || "assets/images/logo.png";
    }
    const fileInput = document.getElementById("edit-comm-photo-file");
    if (fileInput) fileInput.value = "";
    
    modal.classList.add("active");
    modal.style.display = "flex";
    playClickSound();
}

function closeEditCommitteeMemberModal() {
    const modal = document.getElementById("modal-edit-committee-member");
    if (modal) {
        modal.classList.remove("active");
        modal.style.display = "none";
    }
    editCommPhotoData = "";
}

async function handleSaveEditCommitteeMember() {
    if (isStandaloneAdminPage() && isHttpOrigin() && !hasHydratedAdminCloudData) {
        alert("Cloud data is not synced yet. Click the red 'Sync Failed (Retry)' badge at the top before saving.");
        return;
    }
    const idInput = document.getElementById("edit-comm-member-id");
    if (!idInput) return;
    const id = idInput.value;
    const m = appTeamData.committeeMembers.find(x => x.id === id);
    if (!m) {
        alert("Member profile not found.");
        return;
    }
    
    const tenureSelect = document.getElementById("edit-comm-tenure");
    const nameInput = document.getElementById("edit-comm-name");
    const descInput = document.getElementById("edit-comm-desc");
    const traitInput = document.getElementById("edit-comm-trait");
    const emailInput = document.getElementById("edit-comm-email");
    const newPasswordInput = document.getElementById("edit-comm-new-password");
    
    const tenure = tenureSelect ? tenureSelect.value : m.tenure;
    const name = nameInput ? nameInput.value.trim() : m.name;
    const desc = descInput ? descInput.value.trim() : m.desc;
    const trait = traitInput ? traitInput.value.trim() : m.trait;
    const email = emailInput ? emailInput.value.trim().toLowerCase() : (m.email || "");
    const newPassword = newPasswordInput ? newPasswordInput.value : "";
    
    if (!name || !desc) {
        alert("Please provide both the member name and role title/position.");
        return;
    }

    if (newPassword && !email) {
        alert("Please enter a Linked Login Email to create their Firebase Auth account.");
        return;
    }
    if (email && newPassword && newPassword.length < 8) {
        alert("Firebase Auth password must be at least 8 characters.");
        return;
    }

    if (email && newPassword) {
        const btnSave = document.getElementById("btn-save-edit-comm");
        if (btnSave) {
            btnSave.disabled = true;
            btnSave.textContent = "⏳ Updating Password & Saving...";
        }
        try {
            await setMemberAuthPasswordFromAdmin(email, newPassword, name);
        } catch (err) {
            if (btnSave) {
                btnSave.disabled = false;
                btnSave.textContent = "💾 Save Changes";
            }
            alert("Could not update login password: " + (err && err.message ? err.message : "Unknown error"));
            return;
        }
        if (btnSave) {
            btnSave.disabled = false;
            btnSave.textContent = "💾 Save Changes";
        }
    }
    
    m.tenure = tenure;
    m.name = name;
    m.desc = desc;
    m.trait = trait || "Dedicated Student Leader | Empowering Peers";
    if (email) {
        m.email = email;
    } else {
        delete m.email;
    }
    delete m.passcode;
    if (editCommPhotoData) {
        m.image = editCommPhotoData;
    }
    
    saveTeamData();
    closeEditCommitteeMemberModal();
    playClickSound();
    
    renderCoreCommitteeMainView();
    renderAdminCommitteeRosterList();
    if (typeof renderMemberPortal === 'function' && typeof currentLoggedInMember !== 'undefined' && currentLoggedInMember && currentLoggedInMember.id === m.id) {
        currentLoggedInMember = m;
        renderMemberPortal();
    }
}

// 7. ADMIN: APPRECIATION TASKS & CLAIMS MANAGER
function renderAdminTasksList() {
    const container = document.getElementById("admin-tasks-claims-list");
    if (!container) return;
    
    const tasks = Array.isArray(appTeamData.appreciationTasks) ? appTeamData.appreciationTasks : [];
    if (tasks.length === 0) {
        container.innerHTML = `<div style="text-align: center; padding: 28px 12px; color: var(--text-muted); font-size: 0.85rem;">No tasks created yet. Publish an appreciation task on the left!</div>`;
        return;
    }
    
    container.innerHTML = tasks.map(task => {
        const claims = Array.isArray(task.claims) ? task.claims : [];
        return `
            <div class="admin-task-claim-card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 8px;">
                    <div>
                        <strong style="font-size: 0.98rem; color: var(--text-primary);">${escapeHtml(task.title)}</strong>
                        <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 3px;">
                            Bounty: <strong style="color: #10b981;">+${task.points} pts</strong> &bull; 
                            Collaboration: <em>${task.allowTeam ? '🤝 Teammates Allowed' : '👤 Individual Only'}</em>
                        </div>
                    </div>
                    <button type="button" class="btn-order-delete btn-delete-task" data-id="${task.id}" title="Delete Task">🗑️</button>
                </div>
                <p style="font-size: 0.82rem; color: var(--text-secondary); margin: 6px 0 12px 0;">${escapeHtml(task.desc)}</p>
                
                <div style="border-top: 1px dashed var(--border-light); padding-top: 10px;">
                    <div style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px;">
                        Member Claims (${claims.length}):
                    </div>
                    ${claims.length > 0 ? `
                        <div style="display: flex; flex-direction: column; gap: 8px;">
                            ${claims.map(c => `
                                <div style="background: var(--bg-surface); padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border-light); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
                                    <div>
                                        <div style="font-weight: 800; font-size: 0.88rem; color: var(--text-primary);">
                                            👤 ${escapeHtml(c.memberName)}
                                            <span style="font-size: 0.74rem; font-weight: 500; color: var(--text-muted); margin-left: 6px;">(${escapeHtml(c.claimedAt || 'Recently')})</span>
                                        </div>
                                        ${c.teammateName ? `
                                            <div style="margin-top: 4px; font-size: 0.78rem;">
                                                Partner: <strong>${escapeHtml(c.teammateName)}</strong> &bull; 
                                                ${c.teammateStatus === 'pending' ? '<span class="status-pill status-pill-pending">⏳ Partner Pending</span>' : ''}
                                                ${c.teammateStatus === 'accepted' ? '<span class="status-pill status-pill-accepted">✓ Partner Accepted</span>' : ''}
                                                ${c.teammateStatus === 'declined' ? '<span class="status-pill status-pill-declined">✕ Partner Declined</span>' : ''}
                                            </div>
                                        ` : '<div style="margin-top: 2px; font-size: 0.75rem; color: var(--text-muted);">Solo Applicant</div>'}
                                    </div>
                                    <div>
                                        ${c.isAllotted ? `
                                            <span style="background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); font-size: 0.75rem; font-weight: 800; padding: 4px 10px; border-radius: 999px;">
                                                ✓ Points Awarded
                                            </span>
                                        ` : `
                                            <button type="button" class="btn btn-primary btn-sm btn-award-task-points" data-task-id="${task.id}" data-claim-id="${c.id}" style="font-size: 0.76rem; padding: 5px 12px;">
                                                🏆 Allot & Award +${task.points} pts
                                            </button>
                                        `}
                                    </div>
                                </div>
                            `).join("")}
                        </div>
                    ` : `
                        <div style="font-size: 0.78rem; color: var(--text-muted); font-style: italic;">No members have claimed this task yet. It is visible on all member portals!</div>
                    `}
                </div>
            </div>
        `;
    }).join("");
    
    // Wire delete task
    container.querySelectorAll(".btn-delete-task").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            if (confirm("Delete this appreciation task?")) {
                appTeamData.appreciationTasks = appTeamData.appreciationTasks.filter(t => t.id !== id);
                saveTeamData();
                playClickSound();
            }
        });
    });
    
    // Wire award points
    container.querySelectorAll(".btn-award-task-points").forEach(btn => {
        btn.addEventListener("click", function() {
            const taskId = this.getAttribute("data-task-id");
            const claimId = this.getAttribute("data-claim-id");
            awardTaskPointsToClaim(taskId, claimId);
        });
    });
}

function awardTaskPointsToClaim(taskId, claimId) {
    const task = (appTeamData.appreciationTasks || []).find(t => t.id === taskId);
    if (!task || !Array.isArray(task.claims)) return;
    
    const claim = task.claims.find(c => c.id === claimId);
    if (!claim) return;
    
    claim.isAllotted = true;
    task.status = "allotted";
    
    function creditLeaderboard(name, pts) {
        if (!name) return;
        if (!Array.isArray(appTeamData.leaderboard)) appTeamData.leaderboard = [];
        let item = appTeamData.leaderboard.find(l => l.name.trim().toLowerCase() === name.trim().toLowerCase());
        if (item) {
            item.points = (item.points || 0) + pts;
        } else {
            appTeamData.leaderboard.push({
                id: "mem-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
                name: name.trim(),
                points: pts
            });
        }
    }
    
    creditLeaderboard(claim.memberName, task.points);
    
    let teammateMsg = "";
    if (claim.teammateName && claim.teammateStatus === "accepted") {
        creditLeaderboard(claim.teammateName, task.points);
        teammateMsg = ` and ${claim.teammateName} (Teammate)`;
    }
    
    saveTeamData();
    playClickSound();
    alert(`🎉 Success! Awarded +${task.points} appreciation points to ${claim.memberName}${teammateMsg} on the official Leaderboard!`);
}

// 8. ADMIN: CONFIDENTIAL MEMBER RATINGS FEED
function renderAdminRatingsFeed() {
    const container = document.getElementById("admin-ratings-feed-list");
    const countBadge = document.getElementById("admin-ratings-count-badge");
    if (!container) return;
    
    const ratings = Array.isArray(appTeamData.peerRatings) ? appTeamData.peerRatings : [];
    if (countBadge) countBadge.textContent = `${ratings.length} Reviews`;
    
    if (ratings.length === 0) {
        container.innerHTML = `<div style="text-align: center; padding: 36px 16px; color: var(--text-muted); font-size: 0.88rem;">No confidential peer reviews submitted by committee members yet. When members submit ratings on their portals, they will appear here privately!</div>`;
        return;
    }
    
    container.innerHTML = ratings.map(r => {
        const ratingNum = Math.max(1, Math.min(5, parseInt(r.rating, 10) || 5));
        const starsText = "★".repeat(ratingNum) + "☆".repeat(5 - ratingNum);
        return `
            <div class="rating-review-card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
                    <div>
                        <div style="color: #f59e0b; font-size: 1.15rem; letter-spacing: 2px;">
                            ${starsText}
                            <span style="font-size: 0.85rem; font-weight: 800; color: var(--text-primary); margin-left: 6px;">${ratingNum}/5</span>
                        </div>
                        <div style="margin-top: 6px; font-size: 0.88rem;">
                            Reviewer: <strong>${escapeHtml(r.fromMemberName)}</strong> &rarr; 
                            Rated: <strong style="color: var(--primary);">${escapeHtml(r.toMemberName)}</strong>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 3px;">
                            Project: <strong>${escapeHtml(r.project)}</strong> &bull; Submitted: ${escapeHtml(r.createdAt || 'Recent')}
                        </div>
                    </div>
                    <button type="button" class="btn-order-delete btn-delete-rating" data-id="${r.id}" title="Delete Review">🗑️</button>
                </div>
                <div style="margin-top: 10px; padding: 10px 14px; background: var(--bg-surface); border-radius: 8px; border-left: 3.5px solid var(--primary); font-size: 0.84rem; line-height: 1.5; color: var(--text-primary);">
                    "${escapeHtml(r.description)}"
                </div>
            </div>
        `;
    }).join("");
    
    container.querySelectorAll(".btn-delete-rating").forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            if (confirm("Delete this confidential peer review?")) {
                appTeamData.peerRatings = appTeamData.peerRatings.filter(r => r.id !== id);
                saveTeamData();
                playClickSound();
            }
        });
    });
}

// 9. ADMIN: EXPORT CODE GENERATOR
function renderAdminExportCode(options = {}) {
    const textarea = document.getElementById("admin-export-textarea");
    if (!textarea) return;
    const exportTab = document.getElementById("tab-export");
    if (!options.immediate && isStandaloneAdminPage() && exportTab && !exportTab.classList.contains("active")) {
        return;
    }
    textarea.value = `const DEFAULT_TEAM_DATA = ${JSON.stringify(appTeamData, null, 4)};`;
}

// 10. MASTER SETUP CONTROLLER FOR MODALS & ACCESS
let isAdminModeActive = false;

function openAdminMasterConsole() {
    if (READ_ONLY_SHOWCASE_MODE || !auth || !auth.currentUser || !isServerVerifiedAdmin) return;
    if (!isStandaloneAdminPage()) {
        isRedirectingToAdmin = true;
        window.location.assign(getAdminPageUrl());
        return;
    }
    showStandaloneAdminConsole();
    playClickSound();
}

function activateAdminMode() {
    if (READ_ONLY_SHOWCASE_MODE || !auth || !auth.currentUser || !isServerVerifiedAdmin) {
        sessionStorage.removeItem("interactup_is_admin");
        return;
    }
    isAdminModeActive = true;
    document.body.classList.add("admin-mode-active");
    
    const dock = document.getElementById("admin-persistent-dock");
    if (dock) dock.classList.add("active");
    
    const btnTeam = document.getElementById("btn-team-login-trigger");
    if (btnTeam) {
        const label = btnTeam.querySelector(".nav-label");
        if (label) label.textContent = "👑 Admin Console";
        btnTeam.style.borderColor = "#10b981";
    }
    
    renderCoreCommitteeMainView();
    if (typeof renderImpactShowcase === 'function') renderImpactShowcase();
}

function deactivateAdminMode() {
    isAdminModeActive = false;
    isServerVerifiedAdmin = false;
    isRedirectingToAdmin = false;
    manualHandledLoginUid = null;
    standaloneLoginErrorReason = null;
    sessionStorage.removeItem("interactup_is_admin");
    if (auth && auth.currentUser) {
        auth.signOut().catch(() => {});
    }
    document.body.classList.remove("admin-mode-active");
    
    const dock = document.getElementById("admin-persistent-dock");
    if (dock) dock.classList.remove("active");
    
    const btnTeam = document.getElementById("btn-team-login-trigger");
    if (btnTeam) {
        const label = btnTeam.querySelector(".nav-label");
        if (label) label.textContent = "Team Login";
        btnTeam.style.borderColor = "";
    }
    
    const adminMasterModal = document.getElementById("admin-master-modal");
    if (adminMasterModal) adminMasterModal.classList.remove("active");

    if (isStandaloneAdminPage()) {
        showStandaloneAdminLogin("clear");
    } else {
        renderCoreCommitteeMainView();
        if (typeof renderImpactShowcase === 'function') renderImpactShowcase();
    }
    playClickSound();
}

function setupModalsController() {
    const allEventsModal = document.getElementById("all-events-modal");
    const teamLoginModal = document.getElementById("team-login-modal");
    const teamLeaderboardModal = document.getElementById("team-leaderboard-modal");
    const adminMasterModal = document.getElementById("admin-master-modal");
    
    // Check for existing active admin session (verified strictly via Firebase Auth)
    sessionStorage.removeItem("interactup_is_admin");
    sessionStorage.removeItem("interactup_member_id");
    if (!READ_ONLY_SHOWCASE_MODE && auth && auth.currentUser && isServerVerifiedAdmin) {
        activateAdminMode();
    }
    
    // Competitions Modal open / close
    const btnOpenAll = document.getElementById("btn-open-all-events");
    if (btnOpenAll) {
        btnOpenAll.addEventListener("click", () => {
            renderAllEventsTable();
            if (allEventsModal) allEventsModal.classList.add("active");
        });
    }
    
    const btnCloseAll = document.getElementById("btn-close-all-events");
    if (btnCloseAll) {
        btnCloseAll.addEventListener("click", () => {
            if (allEventsModal) allEventsModal.classList.remove("active");
        });
    }
    
    // Close on backdrop click for all modals
    document.querySelectorAll(".modal-backdrop").forEach(modal => {
        modal.addEventListener("click", function(e) {
            if (e.target === this) {
                this.classList.remove("active");
            }
        });
    });
    
    // Admin Fullscreen, Browse Site & Log Out Buttons
    const btnFullscreen = document.getElementById("btn-admin-fullscreen");
    const adminCardContainer = document.getElementById("admin-master-card-container");
    const fullscreenIcon = document.getElementById("fullscreen-icon");
    if (btnFullscreen && adminCardContainer) {
        btnFullscreen.addEventListener("click", () => {
            const isFull = adminCardContainer.classList.toggle("is-fullscreen");
            if (fullscreenIcon) fullscreenIcon.textContent = isFull ? "🗗" : "⛶";
            playClickSound();
        });
    }
    
    const btnBrowseSite = document.getElementById("btn-admin-browse-site");
    if (btnBrowseSite) {
        btnBrowseSite.addEventListener("click", () => {
            playClickSound();
            if (isStandaloneAdminPage()) {
                window.location.assign(getHomePageUrl());
                return;
            }
            if (adminMasterModal) adminMasterModal.classList.remove("active");
        });
    }
    
    const btnAdminLogout = document.getElementById("btn-admin-logout");
    const btnDockLogout = document.getElementById("btn-dock-logout");
    [btnAdminLogout, btnDockLogout].forEach(btn => {
        if (btn) btn.addEventListener("click", deactivateAdminMode);
    });
    
    const btnDockOpen = document.getElementById("btn-dock-open-admin");
    if (btnDockOpen) {
        btnDockOpen.addEventListener("click", openAdminMasterConsole);
    }
    
    const btnDockSync = document.getElementById("btn-dock-quick-sync");
    if (btnDockSync) {
        btnDockSync.addEventListener("click", () => {
            saveTeamData();
            btnDockSync.textContent = "✓ Synced!";
            setTimeout(() => { btnDockSync.textContent = "☁️ Quick Sync"; }, 3000);
            playClickSound();
        });
    }
    
    // Team Login Trigger (Sidebar Button & Footer Key)
    const btnTeamLoginTrigger = document.getElementById("btn-team-login-trigger");
    if (btnTeamLoginTrigger) {
        btnTeamLoginTrigger.addEventListener("click", () => {
            const sidebar = document.getElementById("main-sidebar");
            const overlay = document.getElementById("sidebar-overlay");
            if (sidebar) sidebar.classList.remove("mobile-open");
            if (overlay) overlay.classList.remove("active");
            openTeamLoginPrompt();
            playClickSound();
        });
    }
    
    const adminTrigger = document.getElementById("footer-admin-trigger");
    if (adminTrigger) {
        adminTrigger.addEventListener("click", (e) => {
            e.preventDefault();
            playClickSound();
            if (typeof currentLoggedInMember !== 'undefined' && currentLoggedInMember && !isServerVerifiedAdmin) {
                openMemberPortal(currentLoggedInMember);
                return;
            }
            if (!isStandaloneAdminPage()) {
                isRedirectingToAdmin = true;
                window.location.assign(getAdminPageUrl());
                return;
            }
            openTeamLoginPrompt();
        });
    }
    
    // Close buttons for Team Login, Leaderboard, Admin Master
    const btnCloseTeamLogin = document.getElementById("btn-close-team-login");
    if (btnCloseTeamLogin) {
        btnCloseTeamLogin.addEventListener("click", () => {
            if (document.documentElement.classList.contains("iu-team-app-only")) return;
            if (teamLoginModal) teamLoginModal.classList.remove("active");
        });
    }
    
    const btnCloseLeaderboard = document.getElementById("btn-close-team-leaderboard");
    if (btnCloseLeaderboard) {
        btnCloseLeaderboard.addEventListener("click", () => {
            if (teamLeaderboardModal) teamLeaderboardModal.classList.remove("active");
        });
    }
    
    const btnCloseAdminMaster = document.getElementById("btn-close-admin-master");
    if (btnCloseAdminMaster) {
        btnCloseAdminMaster.addEventListener("click", () => {
            if (adminMasterModal) adminMasterModal.classList.remove("active");
        });
    }
    
    // FIREBASE AUTHENTICATION LOGIN
    const emailField = document.getElementById("team-login-email");
    const passcodeField = document.getElementById("team-passcode-input");
    const passcodeError = document.getElementById("team-passcode-error");
    const btnValidatePasscode = document.getElementById("btn-validate-team-passcode");
    
    function validateTeamPasscode() {
        if (READ_ONLY_SHOWCASE_MODE || isManualLoginInFlight) return;
        const email = (emailField ? emailField.value : "").trim();
        const password = (passcodeField ? passcodeField.value : "").trim();
        if (!email || !password) {
            if (passcodeError) {
                passcodeError.textContent = "Please enter both your email and password.";
                passcodeError.style.display = "block";
            }
            return;
        }
        if (!auth) {
            if (passcodeError) {
                passcodeError.textContent = "Authentication service unavailable. Please refresh.";
                passcodeError.style.display = "block";
            }
            return;
        }

        isManualLoginInFlight = true;
        if (btnValidatePasscode) {
            btnValidatePasscode.disabled = true;
            btnValidatePasscode.textContent = "Signing in...";
        }
        if (passcodeError) passcodeError.style.display = "none";

        const resetLoginButton = () => {
            isManualLoginInFlight = false;
            if (btnValidatePasscode) {
                btnValidatePasscode.disabled = false;
                btnValidatePasscode.textContent = "Sign In to Portal";
            }
        };

        auth.signInWithEmailAndPassword(email, password)
            .then(async (cred) => {
                const user = cred.user;
                if (passcodeError) passcodeError.style.display = "none";
                if (passcodeField) passcodeField.value = "";
                if (emailField) emailField.value = "";

                if (btnValidatePasscode) btnValidatePasscode.textContent = "Loading your portal...";
                const backendResult = await fetchPortalDataFromBackend(user);

                if (backendResult && backendResult.role === 'admin') {
                    isServerVerifiedAdmin = true;
                    isRedirectingToAdmin = true;
                    isManualLoginInFlight = false;
                    if (teamLoginModal) teamLoginModal.classList.remove("active");
                    window.location.assign(getAdminPageUrl());
                    return;
                }

                const completeMemberLogin = (matchedMember) => {
                    currentLoggedInMember = matchedMember;
                    const btnTeam = document.getElementById("btn-team-login-trigger");
                    if (btnTeam) {
                        const label = btnTeam.querySelector(".nav-label");
                        if (label) label.textContent = `👤 ${matchedMember.name}`;
                        btnTeam.style.borderColor = "#10b981";
                    }
                    if (teamLoginModal) teamLoginModal.classList.remove("active");
                    openMemberPortal(matchedMember);
                };

                if (backendResult && backendResult.error === 'portal_locked') {
                    await auth.signOut().catch(() => {});
                    resetLoginButton();
                    if (passcodeError) {
                        passcodeError.textContent = "Your Member Portal is currently locked by the Master Admin.";
                        passcodeError.style.display = "block";
                    }
                    return;
                }

                const matchedMember = (backendResult && backendResult.member)
                    ? backendResult.member
                    : resolveCommitteeMemberFromUser(user);
                if (matchedMember) {
                    if (matchedMember.portalLocked) {
                        await auth.signOut().catch(() => {});
                        resetLoginButton();
                        if (passcodeError) {
                            passcodeError.textContent = "Your Member Portal is currently locked by the Master Admin.";
                            passcodeError.style.display = "block";
                        }
                        return;
                    }
                    manualHandledLoginUid = user ? user.uid : null;
                    resetLoginButton();
                    completeMemberLogin(matchedMember);
                    return;
                }

                // Authenticated user without a matching committee profile
                await auth.signOut().catch(() => {});
                resetLoginButton();
                if (passcodeError) {
                    passcodeError.textContent = "No committee member profile linked to this email.";
                    passcodeError.style.display = "block";
                }
            })
            .catch((err) => {
                resetLoginButton();
                if (passcodeError) {
                    const code = err && err.code ? err.code : "";
                    if (code === "auth/network-request-failed") {
                        passcodeError.textContent = "Network error while signing in. Please check your connection and try again.";
                    } else if (code === "auth/too-many-requests") {
                        passcodeError.textContent = "Too many failed attempts. Please wait a moment and try again.";
                    } else {
                        passcodeError.textContent = "Invalid email or password. Please verify your credentials.";
                    }
                    passcodeError.style.display = "block";
                    passcodeError.style.animation = 'none';
                    passcodeError.offsetHeight;
                    passcodeError.style.animation = null;
                }
            });
    }
    
    if (btnValidatePasscode) btnValidatePasscode.addEventListener("click", validateTeamPasscode);
    if (emailField) {
        emailField.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                if (passcodeField && !passcodeField.value) {
                    passcodeField.focus();
                } else {
                    validateTeamPasscode();
                }
            }
        });
    }
    if (passcodeField) {
        passcodeField.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                validateTeamPasscode();
            }
        });
    }
    
    // Committee Benefits Promotional Sub-Page Navigation
    const btnOpenBenefits = document.getElementById("btn-open-committee-benefits");
    const btnBackBenefits = document.getElementById("btn-back-to-committee-directory");
    const btnBackBenefitsBottom = document.getElementById("btn-back-to-committee-bottom");
    if (btnOpenBenefits) {
        btnOpenBenefits.addEventListener("click", () => {
            showCommitteeBenefitsPage(true);
            playClickSound();
        });
    }
    [btnBackBenefits, btnBackBenefitsBottom].forEach(btn => {
        if (btn) {
            btn.addEventListener("click", () => {
                showCommitteeBenefitsPage(false);
                playClickSound();
            });
        }
    });

    // Volunteer for NGO & Become Core Committee Member Confirmation Flow
    const btnVolunteerCta = document.getElementById("btn-volunteer-committee-cta");
    const modalVolunteerConfirm = document.getElementById("modal-volunteer-confirm");
    const btnCloseVolunteerConfirm = document.getElementById("btn-close-volunteer-confirm");
    const btnCancelVolunteerConfirm = document.getElementById("btn-cancel-volunteer-confirm");
    const btnConfirmVolunteerWhatsapp = document.getElementById("btn-confirm-volunteer-whatsapp");

    const closeVolunteerConfirmModal = () => {
        if (modalVolunteerConfirm) modalVolunteerConfirm.classList.remove("active");
    };

    if (btnVolunteerCta && modalVolunteerConfirm) {
        btnVolunteerCta.addEventListener("click", () => {
            modalVolunteerConfirm.classList.add("active");
            playClickSound();
        });
    }
    [btnCloseVolunteerConfirm, btnCancelVolunteerConfirm].forEach(btn => {
        if (btn) {
            btn.addEventListener("click", () => {
                closeVolunteerConfirmModal();
                playClickSound();
            });
        }
    });
    if (modalVolunteerConfirm) {
        modalVolunteerConfirm.addEventListener("click", (e) => {
            if (e.target === modalVolunteerConfirm) closeVolunteerConfirmModal();
        });
    }
    if (btnConfirmVolunteerWhatsapp) {
        btnConfirmVolunteerWhatsapp.addEventListener("click", () => {
            const msg = "I want to volunteer for the NGO, please let me know if there is any space and also let me know Round 1 of selection process.";
            const waUrl = `https://wa.me/918383848516?text=${encodeURIComponent(msg)}`;
            closeVolunteerConfirmModal();
            playClickSound();
            window.open(waUrl, "_blank", "noopener,noreferrer");
        });
    }

    // Home Page: Audience Quick-Jump, Live Projects Sub-Boxes, Initiatives Filter, & Partner Modal
    document.querySelectorAll(".audience-pill[data-scroll-target]").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-scroll-target");
            const el = document.getElementById(targetId);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
            playClickSound();
        });
    });

    const LIVE_PROJECT_TRACKS = {
        "mystery-audit": {
            status: "✓ Past Live Project • Pan-India",
            cohort: "Pan-India Multidisciplinary Cohort",
            title: "Mystery Audit",
            desc: "On-ground customer experience evaluations, branch service-quality checks, and compliance reporting executed seamlessly across multiple Indian cities by trained student & campus observers."
        },
        "fixed-asset-audit": {
            status: "✓ Past Live Project • Pan-India",
            cohort: "Pan-India Audit & Operations Taskforce",
            title: "Fixed Asset Audit",
            desc: "Physical asset verification, asset tagging, serial reconciliation, and branch condition reporting executed across distributed corporate offices, clinics, and retail locations."
        },
        "stock-audit": {
            status: "✓ Past Live Project • Pan-India",
            cohort: "Trained Pan-India Field Audit Teams",
            title: "Stock Audit",
            desc: "Physical inventory counting, SKU-level reconciliation, expiry/damage checks, and warehouse verification conducted across regional hubs with disciplined reporting."
        },
        "market-research": {
            status: "★ Pan-India Live Project Track",
            cohort: "45+ Campus Research Network",
            title: "Pan-India Market & Youth Research",
            desc: "Structured primary field surveys, retail shelf-checks, competitor benchmarking, and authentic Gen-Z / campus consumer insights gathered across Tier-1, Tier-2 & Tier-3 cities."
        },
        "campus-activation": {
            status: "★ Pan-India Live Project Track",
            cohort: "National Corporate & Skill Teams",
            title: "Campus Activation & Youth Awareness",
            desc: "High-trust youth awareness campaigns, campus ambassador sprints, product sampling, and interactive workshops reaching 6,000+ community members across premier Indian colleges."
        },
        "managed-competitions": {
            status: "★ Pan-India Live Project Track",
            cohort: "Turnkey Competition Operations",
            title: "Managed Corporate Competitions",
            desc: "End-to-end execution of flagship national case challenges, pitch battles, and talent scouting contests—from problem design and campus outreach to industry jury panels."
        }
    };

    document.querySelectorAll(".lp-sub-box[data-lp-key]").forEach(box => {
        box.addEventListener("click", () => {
            const key = box.getAttribute("data-lp-key");
            const info = LIVE_PROJECT_TRACKS[key];
            if (!info) return;
            document.querySelectorAll(".lp-sub-box").forEach(b => b.classList.remove("active"));
            box.classList.add("active");
            const statusEl = document.getElementById("lp-spotlight-status");
            const cohortEl = document.getElementById("lp-spotlight-cohort");
            const titleEl = document.getElementById("lp-spotlight-title");
            const descEl = document.getElementById("lp-spotlight-desc");
            if (statusEl) statusEl.textContent = info.status;
            if (cohortEl) cohortEl.textContent = info.cohort;
            if (titleEl) titleEl.textContent = info.title;
            if (descEl) descEl.textContent = info.desc;
            playClickSound();
        });
    });

    document.querySelectorAll("#initiatives-filter-bar .init-filter-pill").forEach(pill => {
        pill.addEventListener("click", () => {
            const filter = pill.getAttribute("data-init-filter");
            document.querySelectorAll("#initiatives-filter-bar .init-filter-pill").forEach(p => p.classList.remove("active"));
            pill.classList.add("active");
            document.querySelectorAll("#initiatives-cards-grid .initiative-item-card").forEach(card => {
                const cat = card.getAttribute("data-init-cat");
                const visible = (filter === "all" || cat === filter);
                card.style.display = visible ? "flex" : "none";
                const vid = card.querySelector("video.init-motion-video");
                if (vid) {
                    if (visible) {
                        if (!vid.getAttribute("src") && vid.getAttribute("data-src")) {
                            vid.setAttribute("src", vid.getAttribute("data-src"));
                        }
                        vid.play().catch(() => {});
                    } else {
                        vid.pause();
                    }
                }
            });
            playClickSound();
        });
    });

    // Lazy viewport-driven 5-second motion video playback (zero initial load lag)
    (function setupInitiativeVideos() {
        const vids = document.querySelectorAll("video.init-motion-video");
        if (!vids.length) return;
        const activateVideo = (vid) => {
            if (!vid.getAttribute("src") && vid.getAttribute("data-src")) {
                vid.setAttribute("src", vid.getAttribute("data-src"));
            }
            vid.play().catch(() => {});
        };
        if (typeof IntersectionObserver !== "undefined") {
            const vidObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    const vid = entry.target;
                    const card = vid.closest(".initiative-item-card");
                    if (card && card.style.display === "none") return;
                    if (entry.isIntersecting) {
                        activateVideo(vid);
                    } else {
                        vid.pause();
                    }
                });
            }, { rootMargin: "120px 0px", threshold: 0.1 });
            vids.forEach(v => vidObserver.observe(v));
        } else {
            vids.forEach(activateVideo);
        }
    })();

    const partnerModal = document.getElementById("modal-partner-inquiry");
    const btnClosePartner = document.getElementById("btn-close-partner-modal");
    document.querySelectorAll(".btn-open-partner-modal").forEach(btn => {
        btn.addEventListener("click", () => {
            if (partnerModal) partnerModal.classList.add("active");
            playClickSound();
        });
    });
    if (btnClosePartner) {
        btnClosePartner.addEventListener("click", () => {
            if (partnerModal) partnerModal.classList.remove("active");
            playClickSound();
        });
    }
    if (partnerModal) {
        partnerModal.addEventListener("click", (e) => {
            if (e.target === partnerModal) partnerModal.classList.remove("active");
        });
    }
    document.querySelectorAll(".partner-choice-btn[data-wa-msg]").forEach(btn => {
        btn.addEventListener("click", () => {
            const msg = btn.getAttribute("data-wa-msg");
            if (partnerModal) partnerModal.classList.remove("active");
            playClickSound();
            window.open(`https://wa.me/918383848516?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
        });
    });

    // Unified College Chapter "Benefits That You Cannot Ignore" Slider
    const campusTrack = document.getElementById("campus-benefits-track");
    const btnCampusPrev = document.getElementById("btn-campus-slider-prev");
    const btnCampusNext = document.getElementById("btn-campus-slider-next");
    const campusCounter = document.getElementById("campus-slider-counter");
    const campusDotsWrap = document.getElementById("campus-slider-dots");

    if (campusTrack) {
        const slides = Array.from(campusTrack.querySelectorAll(".campus-benefit-slide"));
        const totalSlides = slides.length;
        let currentSlideIdx = 0;
        let pendingTargetIdx = null;
        let pendingTimer = null;

        if (campusDotsWrap && totalSlides > 0) {
            campusDotsWrap.innerHTML = "";
            slides.forEach((_, idx) => {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = idx === 0 ? "campus-slider-dot active" : "campus-slider-dot";
                dot.setAttribute("role", "tab");
                dot.setAttribute("aria-label", `Go to benefit ${idx + 1} of ${totalSlides}`);
                dot.setAttribute("aria-selected", idx === 0 ? "true" : "false");
                dot.addEventListener("click", () => {
                    scrollToSlideIndex(idx);
                    playClickSound();
                });
                campusDotsWrap.appendChild(dot);
            });
        }

        function getMaxScroll() {
            return Math.max(0, campusTrack.scrollWidth - campusTrack.clientWidth);
        }

        function getSlideTargetLeft(idx) {
            if (totalSlides <= 1) return 0;
            const maxScroll = getMaxScroll();
            if (idx >= totalSlides - 1) return maxScroll;
            const firstLeft = slides[0].offsetLeft;
            return Math.min(maxScroll, Math.max(0, slides[idx].offsetLeft - firstLeft));
        }

        function applyIndicatorState(activeIdx) {
            currentSlideIdx = activeIdx;
            if (campusCounter) {
                campusCounter.textContent = `${activeIdx + 1} / ${totalSlides}`;
            }

            slides.forEach((slide, idx) => {
                slide.classList.toggle("is-current", idx === activeIdx);
            });

            if (campusDotsWrap) {
                campusDotsWrap.querySelectorAll(".campus-slider-dot").forEach((dot, idx) => {
                    const isActive = idx === activeIdx;
                    dot.classList.toggle("active", isActive);
                    dot.setAttribute("aria-selected", isActive ? "true" : "false");
                });
            }

            if (btnCampusPrev) {
                btnCampusPrev.disabled = activeIdx <= 0;
            }
            if (btnCampusNext) {
                btnCampusNext.disabled = activeIdx >= totalSlides - 1;
            }
        }

        function syncSliderFromScroll() {
            if (totalSlides === 0) return;
            const maxScroll = getMaxScroll();
            const currentLeft = campusTrack.scrollLeft;

            if (pendingTargetIdx !== null) {
                const expectedLeft = getSlideTargetLeft(pendingTargetIdx);
                if (Math.abs(currentLeft - expectedLeft) <= 4) {
                    const settled = pendingTargetIdx;
                    pendingTargetIdx = null;
                    if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
                    applyIndicatorState(settled);
                }
                return;
            }

            if (maxScroll <= 2) {
                applyIndicatorState(0);
                return;
            }

            if (currentLeft >= maxScroll - 4) {
                applyIndicatorState(totalSlides - 1);
                return;
            }

            const firstLeft = slides[0].offsetLeft;
            let closestIdx = 0;
            let smallestDist = Infinity;
            slides.forEach((slide, idx) => {
                const slidePos = Math.min(maxScroll, Math.max(0, slide.offsetLeft - firstLeft));
                const dist = Math.abs(slidePos - currentLeft);
                if (dist < smallestDist) {
                    smallestDist = dist;
                    closestIdx = idx;
                }
            });
            applyIndicatorState(closestIdx);
        }

        function scrollToSlideIndex(idx) {
            if (totalSlides <= 1) return;
            const clamped = Math.min(totalSlides - 1, Math.max(0, idx));
            const targetLeft = getSlideTargetLeft(clamped);
            pendingTargetIdx = clamped;
            if (pendingTimer) clearTimeout(pendingTimer);
            pendingTimer = setTimeout(() => {
                pendingTargetIdx = null;
                pendingTimer = null;
            }, 600);
            applyIndicatorState(clamped);
            campusTrack.scrollTo({ left: targetLeft, behavior: "smooth" });
        }

        if (btnCampusPrev) {
            btnCampusPrev.addEventListener("click", () => {
                scrollToSlideIndex(currentSlideIdx - 1);
                playClickSound();
            });
        }

        if (btnCampusNext) {
            btnCampusNext.addEventListener("click", () => {
                scrollToSlideIndex(currentSlideIdx + 1);
                playClickSound();
            });
        }

        campusTrack.addEventListener("keydown", (e) => {
            if (e.key === "ArrowRight") {
                e.preventDefault();
                scrollToSlideIndex(currentSlideIdx + 1);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                scrollToSlideIndex(currentSlideIdx - 1);
            }
        });

        let sliderScrollRaf = null;
        campusTrack.addEventListener("scroll", () => {
            if (sliderScrollRaf) cancelAnimationFrame(sliderScrollRaf);
            sliderScrollRaf = requestAnimationFrame(syncSliderFromScroll);
        }, { passive: true });

        window.addEventListener("resize", () => applyIndicatorState(currentSlideIdx));
        applyIndicatorState(0);
    }

    // Leaderboard search filter
    const searchInput = document.getElementById("leaderboard-search-input");
    if (searchInput) {
        searchInput.addEventListener("input", function() {
            renderLeaderboardTable(this.value);
        });
    }
    
    // Admin Tab Navigation
    document.querySelectorAll(".admin-tab-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            const tabId = this.getAttribute("data-tab");
            document.querySelectorAll(".admin-tab-btn").forEach(b => b.classList.remove("active"));
            document.querySelectorAll(".admin-tab-content").forEach(c => c.classList.remove("active"));
            this.classList.add("active");
            const targetTab = document.getElementById(tabId);
            if (targetTab) targetTab.classList.add("active");
            
            renderAdminPanelForTab(tabId);
            playClickSound();
        });
    });
    
    // Admin Add Leaderboard Member
    const btnAddMember = document.getElementById("btn-admin-add-member");
    if (btnAddMember) {
        btnAddMember.addEventListener("click", () => {
            const nameInput = document.getElementById("admin-member-name");
            const pointsInput = document.getElementById("admin-member-points");
            if (!nameInput.value.trim()) return;
            
            const newMember = {
                id: "mem-" + Date.now(),
                name: nameInput.value.trim(),
                points: parseInt(pointsInput.value, 10) || 0
            };
            
            appTeamData.leaderboard.push(newMember);
            saveTeamData();
            nameInput.value = "";
            pointsInput.value = "50";
            playClickSound();
        });
    }
    
    // Admin Add Tenure
    const btnAddTenure = document.getElementById("btn-admin-add-tenure");
    if (btnAddTenure) {
        btnAddTenure.addEventListener("click", () => {
            const input = document.getElementById("admin-new-tenure-input");
            const val = (input.value || "").trim();
            if (!val) return;
            if (appTeamData.tenures.includes(val)) {
                alert("This tenure already exists.");
                return;
            }
            appTeamData.tenures.push(val);
            input.value = "";
            saveTeamData();
            playClickSound();
        });
    }
    
    // 50-Word limit enforcement on committee description
    const commDesc = document.getElementById("admin-comm-desc");
    const commWordCount = document.getElementById("committee-desc-word-count");
    const commWordBadge = document.getElementById("admin-comm-word-badge");
    
    if (commDesc) {
        commDesc.addEventListener("input", function() {
            const words = this.value.trim().split(/\s+/).filter(Boolean);
            if (words.length > 50) {
                this.value = words.slice(0, 50).join(" ");
            }
            const currentCount = Math.min(50, this.value.trim().split(/\s+/).filter(Boolean).length);
            if (commWordCount) commWordCount.textContent = currentCount;
            if (commWordBadge) {
                if (currentCount >= 50) commWordBadge.classList.add("limit-reached");
                else commWordBadge.classList.remove("limit-reached");
            }
        });
    }
    
    // Photo File Upload to Compressed Base64 (keeps Firestore doc well under 1 MiB)
    const commPhotoFile = document.getElementById("admin-comm-photo-file");
    const commPhotoPreview = document.getElementById("admin-comm-photo-preview");
    const commPhotoPlaceholder = document.getElementById("admin-comm-photo-placeholder");
    
    if (commPhotoFile) {
        commPhotoFile.addEventListener("change", async function(e) {
            const file = e.target.files[0];
            if (!file) return;
            adminCommPhotoBusy = true;
            try {
                adminCommPhotoData = await compressCommitteePhotoFile(file);
                if (commPhotoPreview) {
                    commPhotoPreview.src = adminCommPhotoData;
                    commPhotoPreview.style.display = "block";
                }
                if (commPhotoPlaceholder) commPhotoPlaceholder.style.display = "none";
            } catch (err) {
                adminCommPhotoData = "";
                commPhotoFile.value = "";
                alert("Could not process photo: " + (err && err.message ? err.message : "Invalid image"));
            } finally {
                adminCommPhotoBusy = false;
            }
        });
    }
    
    // Admin Add Committee Member (with optional Firebase Auth account creation)
    const btnAddCommittee = document.getElementById("btn-admin-add-committee");
    let isAddingCommitteeMember = false;
    if (btnAddCommittee) {
        btnAddCommittee.addEventListener("click", async () => {
            if (isAddingCommitteeMember) return;
            if (isStandaloneAdminPage() && isHttpOrigin() && !hasHydratedAdminCloudData) {
                alert("Cloud data is not synced yet. Click the red 'Sync Failed (Retry)' badge at the top before adding a member.");
                return;
            }
            if (adminCommPhotoBusy) {
                alert("Please wait a second for the selected photo to finish processing.");
                return;
            }

            const tenureSelect = document.getElementById("admin-comm-tenure-select");
            const nameInput = document.getElementById("admin-comm-name");
            const descInput = document.getElementById("admin-comm-desc");
            const traitInput = document.getElementById("admin-comm-trait");
            const emailInput = document.getElementById("admin-comm-email");
            const passcodeInput = document.getElementById("admin-comm-passcode");
            
            if (!nameInput || !descInput || !nameInput.value.trim() || !descInput.value.trim()) {
                alert("Please enter both the member name and description.");
                return;
            }

            const targetTenure = (tenureSelect && tenureSelect.value)
                ? tenureSelect.value
                : ((appTeamData.tenures && appTeamData.tenures[0]) || "Tenure 2026 - 2027");

            const memberEmail = emailInput ? emailInput.value.trim().toLowerCase() : "";
            const initialPassword = passcodeInput ? passcodeInput.value : "";

            if (initialPassword && !memberEmail) {
                alert("Please enter a Member Login Email to create their Firebase Auth account.");
                return;
            }
            if (memberEmail && initialPassword && initialPassword.length < 8) {
                alert("Firebase Auth password must be at least 8 characters.");
                return;
            }

            isAddingCommitteeMember = true;
            btnAddCommittee.disabled = true;
            try {
                if (memberEmail && initialPassword) {
                    try {
                        await setMemberAuthPasswordFromAdmin(memberEmail, initialPassword, nameInput.value.trim());
                    } catch (err) {
                        alert("Could not set member login password: " + (err && err.message ? err.message : "Unknown error"));
                        return;
                    }
                }
                
                const offerUrlInput = document.getElementById("admin-comm-offer-url");
                const offerLockInput = document.getElementById("admin-comm-offer-lock");
                const offerMinPtsInput = document.getElementById("admin-comm-offer-min-pts");
                const newOfferUrl = offerUrlInput ? offerUrlInput.value.trim() : "";
                if (newOfferUrl && !/^https:\/\//i.test(newOfferUrl)) {
                    alert("Offer Letter download link must start with https://");
                    return;
                }
                const newComm = {
                    id: "comm-" + Date.now(),
                    name: nameInput.value.trim(),
                    tenure: targetTenure,
                    desc: descInput.value.trim(),
                    trait: (traitInput && traitInput.value.trim()) ? traitInput.value.trim() : "Dedicated Student Leader | Empowering Peers",
                    image: adminCommPhotoData || "assets/images/logo.png",
                    offerLetterUrl: newOfferUrl,
                    offerLockOverride: offerLockInput ? offerLockInput.value : "inherit",
                    offerMinPointsOverride: (offerMinPtsInput && offerMinPtsInput.value !== "") ? Math.max(0, parseInt(offerMinPtsInput.value, 10) || 0) : null,
                    workTimerEnabled: Boolean(document.getElementById("admin-comm-work-timer")?.checked),
                    dailyCheckinEnabled: Boolean(document.getElementById("admin-comm-daily-checkin")?.checked),
                    dailyCheckinEnabledSince: document.getElementById("admin-comm-daily-checkin")?.checked
                        ? new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10)
                        : null,
                    monthlyLeaveLimit: (() => {
                        const v = document.getElementById("admin-comm-leave-limit")?.value;
                        const n = v === "" || v === undefined ? 7 : parseInt(v, 10);
                        return Number.isFinite(n) ? Math.max(0, Math.min(31, n)) : 7;
                    })(),
                    terminationDemeritLimit: (() => {
                        const v = document.getElementById("admin-comm-term-limit")?.value;
                        const n = v === "" || v === undefined ? 32 : parseInt(v, 10);
                        return Number.isFinite(n) ? Math.max(1, Math.min(999, n)) : 32;
                    })()
                };
                if (memberEmail) {
                    newComm.email = memberEmail;
                }
                
                appTeamData.committeeMembers.push(newComm);
                adminSelectedRosterTenure = targetTenure;
                saveTeamData();
                
                nameInput.value = "";
                descInput.value = "";
                if (traitInput) traitInput.value = "";
                if (emailInput) emailInput.value = "";
                if (passcodeInput) passcodeInput.value = "";
                if (offerUrlInput) offerUrlInput.value = "";
                if (offerLockInput) offerLockInput.value = "inherit";
                if (offerMinPtsInput) offerMinPtsInput.value = "";
                if (commWordCount) commWordCount.textContent = "0";
                adminCommPhotoData = "";
                if (commPhotoPreview) commPhotoPreview.style.display = "none";
                if (commPhotoPlaceholder) commPhotoPlaceholder.style.display = "block";
                if (commPhotoFile) commPhotoFile.value = "";
                playClickSound();
            } finally {
                isAddingCommitteeMember = false;
                btnAddCommittee.disabled = false;
            }
        });
    }

    // Admin Edit Committee Member Modal Listeners
    const editCommPhotoFile = document.getElementById("edit-comm-photo-file");
    if (editCommPhotoFile) {
        editCommPhotoFile.addEventListener("change", async function(e) {
            const file = e.target.files[0];
            if (!file) return;
            try {
                editCommPhotoData = await compressCommitteePhotoFile(file);
                const preview = document.getElementById("edit-comm-photo-preview");
                if (preview) preview.src = editCommPhotoData;
            } catch (err) {
                editCommPhotoData = "";
                editCommPhotoFile.value = "";
                alert("Could not process photo: " + (err && err.message ? err.message : "Invalid image"));
            }
        });
    }

    const btnCloseEditCommModal = document.getElementById("btn-close-edit-committee-modal");
    if (btnCloseEditCommModal) {
        btnCloseEditCommModal.addEventListener("click", closeEditCommitteeMemberModal);
    }

    const btnCancelEditComm = document.getElementById("btn-cancel-edit-comm");
    if (btnCancelEditComm) {
        btnCancelEditComm.addEventListener("click", closeEditCommitteeMemberModal);
    }

    const formEditComm = document.getElementById("form-edit-committee-member");
    if (formEditComm) {
        formEditComm.addEventListener("submit", function(e) {
            e.preventDefault();
            handleSaveEditCommitteeMember();
        });
    }

    const btnSaveEditComm = document.getElementById("btn-save-edit-comm");
    if (btnSaveEditComm) {
        btnSaveEditComm.addEventListener("click", function(e) {
            e.preventDefault();
            handleSaveEditCommitteeMember();
        });
    }

    const modalEditComm = document.getElementById("modal-edit-committee-member");
    if (modalEditComm) {
        modalEditComm.addEventListener("click", function(e) {
            if (e.target === modalEditComm) {
                closeEditCommitteeMemberModal();
            }
        });
    }
    
    // Admin Save Passwords
    const btnSavePasswords = document.getElementById("btn-save-passwords");
    if (btnSavePasswords) {
        btnSavePasswords.addEventListener("click", () => {
            alert("Legacy shared passcodes are deprecated. Manage member passwords individually in Core Committee Roster or via Firebase Auth.");
            playClickSound();
        });
    }
    
    // Admin Direct Cloud Sync Button
    const btnSyncCloud = document.getElementById("btn-sync-cloud");
    const cloudSyncStatus = document.getElementById("cloud-sync-status");
    if (btnSyncCloud) {
        btnSyncCloud.addEventListener("click", () => {
            if (isStandaloneAdminPage() && isHttpOrigin() && !hasHydratedAdminCloudData) {
                alert("Still syncing latest cloud data. Please wait a moment and try again.");
                return;
            }
            if (!auth || !auth.currentUser || !isServerVerifiedAdmin) {
                if (cloudSyncStatus) {
                    cloudSyncStatus.style.display = "block";
                    cloudSyncStatus.style.color = "#ef4444";
                    cloudSyncStatus.innerHTML = "❌ Please sign in as Master Admin to sync live data.";
                }
                return;
            }

            if (cloudSyncStatus) {
                cloudSyncStatus.style.display = "block";
                cloudSyncStatus.style.color = "#2563eb";
                cloudSyncStatus.innerHTML = "⏳ Syncing to live cloud database...";
            }

            const onSyncDone = () => {
                if (cloudSyncStatus) {
                    cloudSyncStatus.style.color = "#10b981";
                    cloudSyncStatus.innerHTML = "✓ Synced to Live Site! 🚀 Website is updated!";
                    setTimeout(() => {
                        if (cloudSyncStatus) cloudSyncStatus.style.display = "none";
                    }, 5000);
                }
            };

            if (isHttpOrigin()) {
                auth.currentUser.getIdToken()
                    .then(token => fetch('/api/admin-save', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': 'Bearer ' + token
                        },
                        body: JSON.stringify({ data: appTeamData })
                    }))
                    .then(res => {
                        if (res.ok) {
                            onSyncDone();
                        } else {
                            throw new Error("Admin save returned status " + res.status);
                        }
                    })
                    .catch(err => {
                        console.error("Firebase sync error:", err);
                        if (cloudSyncStatus) {
                            cloudSyncStatus.style.color = "#ef4444";
                            cloudSyncStatus.innerHTML = "❌ Cloud Error: " + (err && err.message ? escapeHtml(err.message) : "Failed to update");
                        }
                    });
            }
        });
    }

    // Admin Copy Export Code
    const btnCopyExport = document.getElementById("btn-copy-export-code");
    if (btnCopyExport) {
        btnCopyExport.addEventListener("click", () => {
            const textarea = document.getElementById("admin-export-textarea");
            const status = document.getElementById("export-copy-status");
            if (textarea) {
                if (!textarea.value && typeof renderAdminExportCode === 'function') {
                    renderAdminExportCode({ immediate: true });
                }
                textarea.focus();
                textarea.select();
                textarea.setSelectionRange(0, 999999);
                
                let success = false;
                try {
                    success = document.execCommand("copy");
                } catch (err) {
                    success = false;
                }
                
                if (success) {
                    if (status) {
                        status.style.display = "inline-block";
                        setTimeout(() => { status.style.display = "none"; }, 3500);
                    }
                } else if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(textarea.value).then(() => {
                        if (status) {
                            status.style.display = "inline-block";
                            setTimeout(() => { status.style.display = "none"; }, 3500);
                        }
                    }).catch(() => {
                        alert("Please select the text in the box and press Ctrl + C to copy.");
                    });
                } else {
                    alert("Please select the text in the box and press Ctrl + C to copy.");
                }
            }
        });
    }

    // Auto-select text on textarea click
    const exportTextarea = document.getElementById("admin-export-textarea");
    if (exportTextarea) {
        exportTextarea.addEventListener("click", function() {
            this.select();
        });
    }
    
    // Live Competitions Save Event
    const btnSaveEvent = document.getElementById("btn-save-new-event");
    if (btnSaveEvent) {
        btnSaveEvent.addEventListener("click", (e) => {
            const titleField = document.getElementById("event-title");
            const badgeField = document.getElementById("event-badge");
            const descField = document.getElementById("event-desc");
            const linkField = document.getElementById("event-link");
            const tempField = document.getElementById("event-image-template");
            
            if (!titleField.value || !descField.value || !linkField.value) return;
            
            e.preventDefault();
            
            const newEv = {
                id: "event-" + Date.now(),
                title: titleField.value.trim(),
                badge: badgeField.value,
                desc: descField.value.trim(),
                link: linkField.value.trim(),
                template: tempField.value,
                icon: "🎙️"
            };
            
            appTeamData.competitions.unshift(newEv);
            liveEvents = appTeamData.competitions;
            saveTeamData();
            
            titleField.value = "";
            descField.value = "";
            linkField.value = "";
            currentCarouselIndex = 0;
            
            renderLiveEventsCarousel();
            renderAllEventsTable();
            renderAdminEventsList();
        });
    }
    
    // Admin Create Appreciation Task Form
    const btnCreateTask = document.getElementById("btn-admin-create-task");
    if (btnCreateTask) {
        btnCreateTask.addEventListener("click", () => {
            const titleField = document.getElementById("admin-task-title");
            const pointsField = document.getElementById("admin-task-points");
            const descField = document.getElementById("admin-task-desc");
            const allowTeamField = document.getElementById("admin-task-allow-team");
            
            if (!titleField || !pointsField || !descField) return;
            if (!titleField.value.trim() || !descField.value.trim()) {
                alert("Please provide both a task title and deliverables description.");
                return;
            }
            
            const newTask = {
                id: "task-" + Date.now(),
                title: titleField.value.trim(),
                points: parseInt(pointsField.value, 10) || 50,
                desc: descField.value.trim(),
                allowTeam: allowTeamField ? allowTeamField.checked : true,
                status: "open",
                createdAt: new Date().toLocaleDateString(),
                claims: []
            };
            
            if (!Array.isArray(appTeamData.appreciationTasks)) appTeamData.appreciationTasks = [];
            appTeamData.appreciationTasks.unshift(newTask);
            saveTeamData();
            
            titleField.value = "";
            descField.value = "";
            pointsField.value = "50";
            if (allowTeamField) allowTeamField.checked = true;
            playClickSound();
        });
    }
    
    // Admin Issue System Demerit (Negative Points to Multiple Members, NO Appreciation Point Deduction)
    const btnIssueDemerit = document.getElementById("btn-admin-issue-demerit");
    if (btnIssueDemerit) {
        btnIssueDemerit.addEventListener("click", (e) => {
            e.preventDefault();
            const pointsInput = document.getElementById("admin-demerit-points");
            const descInput = document.getElementById("admin-demerit-desc");
            const feedback = document.getElementById("admin-demerit-feedback");
            
            // Gather selected members from checklist (or fallback select)
            let selectedMembers = [];
            const checkedBoxes = document.querySelectorAll("#admin-demerit-members-checklist .demerit-chk-input:checked");
            if (checkedBoxes.length > 0) {
                checkedBoxes.forEach(chk => {
                    selectedMembers.push({
                        id: chk.value,
                        name: (chk.getAttribute("data-name") || "Member").trim()
                    });
                });
            } else {
                const memberSelect = document.getElementById("admin-demerit-member-select");
                if (memberSelect && memberSelect.value) {
                    const selectedOpt = memberSelect.options[memberSelect.selectedIndex];
                    const memberName = selectedOpt ? selectedOpt.getAttribute("data-name") || selectedOpt.text.split(" — ")[0] : memberSelect.value;
                    selectedMembers.push({
                        id: memberSelect.value,
                        name: memberName.trim()
                    });
                }
            }
            
            if (selectedMembers.length === 0) {
                alert("Please select at least one member to issue the system demerit to.");
                return;
            }
            
            let pts = parseInt(pointsInput ? pointsInput.value : "-1", 10);
            if (isNaN(pts) || pts === 0) pts = -1;
            if (pts > 0) pts = -pts; // Guarantee negative value
            
            const reason = descInput ? descInput.value.trim() : "";
            if (!reason) {
                alert("Please specify the system notice reason / infraction.");
                return;
            }
            
            if (!Array.isArray(appTeamData.demerits)) appTeamData.demerits = [];
            const nowFormatted = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            
            // Issue individual demerits to all selected members
            // NOTE: Demerits are strictly independent - do NOT deduct from leaderboard appreciation points!
            selectedMembers.forEach((m, idx) => {
                const newDemerit = {
                    id: "demerit-" + Date.now() + "-" + idx + "-" + Math.random().toString(36).substr(2, 4),
                    memberId: m.id,
                    memberName: m.name,
                    points: pts,
                    reason: reason,
                    issuedAt: nowFormatted
                };
                appTeamData.demerits.unshift(newDemerit);
            });
            
            saveTeamData();
            playClickSound();
            
            // Refresh logs and dropdowns
            renderAdminDemeritsList();
            
            // If any affected member is currently viewing their personal portal, refresh their portal
            if (typeof renderMemberPortal === 'function' && typeof currentLoggedInMember !== 'undefined' && currentLoggedInMember) {
                renderMemberPortal();
            }
            
            if (descInput) descInput.value = "";
            if (pointsInput) pointsInput.value = "-1";
            
            // Uncheck all member checkboxes
            document.querySelectorAll("#admin-demerit-members-checklist .demerit-chk-input").forEach(chk => {
                chk.checked = false;
            });
            document.querySelectorAll("#admin-demerit-members-checklist .demerit-member-card").forEach(c => {
                c.classList.remove("selected");
            });
            const countBadge = document.getElementById("admin-demerit-selected-count");
            if (countBadge) countBadge.textContent = "0 selected";
            
            const namesList = selectedMembers.map(m => m.name).join(", ");
            if (feedback) {
                feedback.innerHTML = `✓ Demerit (${pts} pts) issued to ${selectedMembers.length} member(s): ${escapeHtml(namesList)}. Recorded in respective personal portals without altering appreciation points!`;
                feedback.style.display = "block";
                setTimeout(() => { feedback.style.display = "none"; }, 5000);
            }
        });
    }

    
    // Admin Issue Official Warning
    const btnIssueWarning = document.getElementById("btn-admin-issue-warning");
    if (btnIssueWarning) {
        btnIssueWarning.addEventListener("click", (e) => {
            e.preventDefault();
            const categorySelect = document.getElementById("admin-warning-category");
            const descInput = document.getElementById("admin-warning-desc");
            const feedback = document.getElementById("admin-warning-feedback");
            
            // Gather selected members from checklist (or fallback select)
            let selectedMembers = [];
            const checkedBoxes = document.querySelectorAll("#admin-warning-members-checklist .warning-chk-input:checked");
            if (checkedBoxes.length > 0) {
                checkedBoxes.forEach(chk => {
                    selectedMembers.push({
                        id: chk.value,
                        name: (chk.getAttribute("data-name") || "Member").trim()
                    });
                });
            } else {
                const memberSelect = document.getElementById("admin-warning-member-select");
                if (memberSelect && memberSelect.value) {
                    const selectedOpt = memberSelect.options[memberSelect.selectedIndex];
                    const memberName = selectedOpt ? selectedOpt.getAttribute("data-name") || selectedOpt.text.split(" — ")[0] : memberSelect.value;
                    selectedMembers.push({
                        id: memberSelect.value,
                        name: memberName.trim()
                    });
                }
            }
            
            if (selectedMembers.length === 0) {
                alert("Please select at least one member to issue the official warning to.");
                return;
            }
            
            const category = categorySelect ? categorySelect.value : "Operational Advisory";
            const message = descInput ? descInput.value.trim() : "";
            if (!message) {
                alert("Please specify the warning notice message / cause.");
                return;
            }
            
            if (!Array.isArray(appTeamData.warnings)) appTeamData.warnings = [];
            const nowFormatted = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            
            selectedMembers.forEach((m, idx) => {
                const newWarn = {
                    id: "warn-" + Date.now() + "-" + idx + "-" + Math.random().toString(36).substr(2, 4),
                    memberId: m.id,
                    memberName: m.name,
                    category: category,
                    message: message,
                    issuedAt: nowFormatted
                };
                appTeamData.warnings.unshift(newWarn);
            });
            
            saveTeamData();
            playClickSound();
            
            renderAdminWarningsList();
            
            if (typeof renderMemberPortal === 'function' && typeof currentLoggedInMember !== 'undefined' && currentLoggedInMember) {
                renderMemberPortal();
            }
            
            if (descInput) descInput.value = "";
            
            document.querySelectorAll("#admin-warning-members-checklist .warning-chk-input").forEach(chk => {
                chk.checked = false;
            });
            document.querySelectorAll("#admin-warning-members-checklist .warning-member-card").forEach(c => {
                c.classList.remove("selected");
            });
            const countBadge = document.getElementById("admin-warning-selected-count");
            if (countBadge) countBadge.textContent = "0 selected";
            
            const namesList = selectedMembers.map(m => m.name).join(", ");
            if (feedback) {
                feedback.innerHTML = `✓ Warning issued to ${selectedMembers.length} member(s): ${escapeHtml(namesList)}. Visible in orange alert box in their portal!`;
                feedback.style.display = "block";
                setTimeout(() => { feedback.style.display = "none"; }, 5000);
            }
        });
    }

    // Award Appreciation Points Form Submission
    const btnIssueAppreciation = document.getElementById("btn-admin-issue-appreciation");
    const formIssueAppreciation = document.getElementById("admin-appreciation-form");
    if (btnIssueAppreciation && formIssueAppreciation) {
        formIssueAppreciation.addEventListener("submit", function(e) {
            e.preventDefault();
            const memberSelect = document.getElementById("admin-appreciation-member-select");
            const pointsInput = document.getElementById("admin-appreciation-points");
            const descInput = document.getElementById("admin-appreciation-desc");
            const feedback = document.getElementById("admin-appreciation-feedback");

            if (!memberSelect || !memberSelect.value) {
                alert("Please select a candidate / member to award appreciation points to.");
                return;
            }

            let pts = parseInt(pointsInput ? pointsInput.value : "25", 10);
            if (isNaN(pts) || pts <= 0) pts = 25;

            const reason = descInput ? descInput.value.trim() : "";
            if (!reason) {
                alert("Please provide the citation / reason for this appreciation award.");
                return;
            }

            const selectedOpt = memberSelect.options[memberSelect.selectedIndex];
            const memberName = selectedOpt ? selectedOpt.getAttribute("data-name") || selectedOpt.text.split(" — ")[0] : memberSelect.value;
            const memberId = memberSelect.value;

            const newAppr = {
                id: "appr-" + Date.now(),
                memberId: memberId,
                memberName: memberName.trim(),
                points: pts,
                reason: reason,
                issuedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            };

            if (!Array.isArray(appTeamData.appreciations)) appTeamData.appreciations = [];
            appTeamData.appreciations.unshift(newAppr);

            // Add points to member in leaderboard
            if (Array.isArray(appTeamData.leaderboard)) {
                let leaderMem = appTeamData.leaderboard.find(l => l.name.trim().toLowerCase() === memberName.trim().toLowerCase());
                if (!leaderMem) {
                    leaderMem = {
                        id: "mem-" + Date.now(),
                        name: memberName.trim(),
                        points: 0
                    };
                    appTeamData.leaderboard.push(leaderMem);
                }
                leaderMem.points = (leaderMem.points || 0) + pts;
            }

            saveTeamData();
            playClickSound();

            if (descInput) descInput.value = "";
            if (pointsInput) pointsInput.value = "25";

            if (feedback) {
                feedback.style.display = "block";
                setTimeout(() => { feedback.style.display = "none"; }, 3500);
            }

            if (typeof renderAdminAppreciationsList === 'function') renderAdminAppreciationsList();
            if (typeof renderAdminLeaderboardList === 'function') renderAdminLeaderboardList();
            if (typeof renderLeaderboardTable === 'function') renderLeaderboardTable();
            if (typeof renderPublicLeaderboardLogsBin === 'function') renderPublicLeaderboardLogsBin();
            if (typeof renderMemberPortal === 'function' && typeof currentLoggedInMember !== 'undefined' && currentLoggedInMember) {
                renderMemberPortal();
            }
        });
    }

    // Accountability Policy Modal Handlers
    const policyModal = document.getElementById("accountability-policy-modal");
    const btnOpenPolicy = document.getElementById("btn-open-accountability-policy");
    const btnClosePolicy = document.getElementById("btn-close-accountability-policy");
    const btnClosePolicyFooter = document.getElementById("btn-close-accountability-policy-footer");

    function openAccountabilityPolicy() {
        if (policyModal) policyModal.classList.add("active");
        playClickSound();
    }
    function closeAccountabilityPolicy() {
        if (policyModal) policyModal.classList.remove("active");
        playClickSound();
    }

    if (btnOpenPolicy) btnOpenPolicy.addEventListener("click", openAccountabilityPolicy);
    if (btnClosePolicy) btnClosePolicy.addEventListener("click", closeAccountabilityPolicy);
    if (btnClosePolicyFooter) btnClosePolicyFooter.addEventListener("click", closeAccountabilityPolicy);

    // Impact & Brand Showcase Modal Handlers
    const impactModal = document.getElementById("impact-showcase-modal");
    const btnOpenImpactHeader = document.getElementById("btn-open-impact-showcase-btn");
    const btnCloseImpact = document.getElementById("btn-close-impact-modal");
    const sidebarNavImpact = document.getElementById("sidebar-nav-impact");
    
    function openImpactShowcase(options = {}) {
        if (impactModal) impactModal.classList.add("active");
        renderImpactShowcase();
        if (!options.skipUrl && typeof updateBrowserRouteUrl === "function") {
            updateBrowserRouteUrl("impact");
        }
        playClickSound();
    }
    
    function closeImpactShowcase(options = {}) {
        if (impactModal) impactModal.classList.remove("active");
        if (!options.skipUrl && typeof getActiveViewRoute === "function" && typeof updateBrowserRouteUrl === "function") {
            updateBrowserRouteUrl(getActiveViewRoute(), { replace: true });
        }
        playClickSound();
    }
    
    if (btnOpenImpactHeader) btnOpenImpactHeader.addEventListener("click", openImpactShowcase);
    if (btnCloseImpact) btnCloseImpact.addEventListener("click", closeImpactShowcase);
    if (sidebarNavImpact) {
        sidebarNavImpact.addEventListener("click", (e) => {
            e.preventDefault();
            const sidebar = document.getElementById("main-sidebar");
            const overlay = document.getElementById("sidebar-overlay");
            if (sidebar) sidebar.classList.remove("mobile-open");
            if (overlay) overlay.classList.remove("active");
            openImpactShowcase();
        });
    }
    
    window.openImpactShowcase = openImpactShowcase;
    window.closeImpactShowcase = closeImpactShowcase;
    
    // Restore Member Session strictly from Firebase Auth (never sessionStorage)
    const savedMemberId = null;
    if (savedMemberId) {
        const foundMember = (appTeamData.committeeMembers || []).find(m => m.id === savedMemberId);
        if (foundMember) {
            currentLoggedInMember = foundMember;
            const btnTeam = document.getElementById("btn-team-login-trigger");
            if (btnTeam && !isAdminModeActive) {
                const label = btnTeam.querySelector(".nav-label");
                if (label) label.textContent = `👤 ${foundMember.name}`;
                btnTeam.style.borderColor = "#10b981";
            }
        }
    }
    
    // Initial Render of Core Committee & Leaderboard
    renderCoreCommitteeMainView();
    renderLeaderboardTable();
    
    window.addEventListener("hashchange", checkHashAccess);
    checkHashAccess();
}

// ==========================================================================
// 👤 PERSONALIZED MEMBER PORTAL & PEER APPRECIATION ENGINE
// ==========================================================================
let currentLoggedInMember = null;

function openMemberPortal(member) {
    if (READ_ONLY_SHOWCASE_MODE || !auth || !auth.currentUser || !member || member.portalLocked) {
        sessionStorage.removeItem("interactup_member_id");
        return;
    }
    currentLoggedInMember = member;
    
    const btnTeam = document.getElementById("btn-team-login-trigger");
    if (btnTeam && !isAdminModeActive) {
        const label = btnTeam.querySelector(".nav-label");
        if (label) label.textContent = `👤 ${member.name}`;
        btnTeam.style.borderColor = "#10b981";
    }
    
    const portal = document.getElementById("member-portal-modal");
    if (!portal) return;

    const ctx = window._memberPortalContext || {};
    const isExternalMember = ctx.memberGroup === "external" ||
        (Array.isArray(appTeamData.externalMembers) && appTeamData.externalMembers.some(x => x && x.id === member.id));

    // Volunteers / External Roles must NOT see Core Committee's leaderboard or other members' points
    const coreOnlyTabs = new Set([
        "portal-tab-leaderboard",
        "portal-tab-tasks",
        "portal-tab-ratings",
        "portal-tab-activity",
        "portal-tab-logs"
    ]);
    document.querySelectorAll(".portal-nav-tabs .portal-tab-btn").forEach(btn => {
        const t = btn.getAttribute("data-portal-tab");
        if (coreOnlyTabs.has(t)) {
            btn.style.display = isExternalMember ? "none" : "";
        }
    });

    const wtEnabled = Boolean((ctx.workTimerEnabled) || member.workTimerEnabled);
    const dcEnabled = Boolean((ctx.dailyCheckinEnabled) || member.dailyCheckinEnabled);
    const respEnabled = Boolean((ctx.responsibilitiesEnabled) || member.responsibilitiesEnabled);
    const anyTracker = wtEnabled || dcEnabled || respEnabled;

    // Single unified Daily & Weekly Tracker sidebar button (auto-hidden when none enabled)
    const trackerBtn = document.getElementById("btn-portal-tab-tracker");
    if (trackerBtn) trackerBtn.style.display = anyTracker ? "" : "none";
    const grpTracking = document.getElementById("member-sb-group-tracking");
    if (grpTracking) grpTracking.style.display = anyTracker ? "" : "none";
    const grpCommunity = document.getElementById("member-sb-group-community");
    if (grpCommunity) grpCommunity.style.display = isExternalMember ? "none" : "";

    // Show/hide each internal section inside the unified Tracker tab
    const trkWt = document.getElementById("tracker-sec-work-timer");
    if (trkWt) trkWt.style.display = wtEnabled ? "" : "none";
    const trkDc = document.getElementById("tracker-sec-daily-checkin");
    if (trkDc) trkDc.style.display = dcEnabled ? "" : "none";

    // Configure thin Home summary landing page (read-only responsibilities summary + compulsory boxes)
    const compBar = document.getElementById("home-compulsory-bar");
    if (compBar) compBar.style.display = (wtEnabled || dcEnabled) ? "" : "none";
    document.querySelectorAll("#portal-tab-home .home-inline-help, #home-policy-popover").forEach(el => { el.style.display = "none"; });
    document.querySelectorAll("#portal-tab-home [data-home-help-target]").forEach(btn => btn.setAttribute("aria-expanded", "false"));

    const homeWtCard = document.getElementById("home-card-work-timer");
    if (homeWtCard) homeWtCard.style.display = wtEnabled ? "" : "none";
    const homeDcCard = document.getElementById("home-card-daily-checkin");
    if (homeDcCard) homeDcCard.style.display = dcEnabled ? "" : "none";
    const homeGrid = document.getElementById("member-home-widgets-grid");
    if (homeGrid) homeGrid.style.display = (wtEnabled || dcEnabled) ? "" : "none";
    const homeRespSummary = document.getElementById("home-resp-summary-card");
    if (homeRespSummary) homeRespSummary.style.display = respEnabled ? "" : "none";
    const homeRespEditor = document.getElementById("home-card-responsibilities");
    if (homeRespEditor) homeRespEditor.style.display = respEnabled ? "" : "none";
    const homeQuickLb = document.getElementById("home-quick-leaderboard");
    if (homeQuickLb) homeQuickLb.style.display = isExternalMember ? "none" : "";

    // Inject this specific member's termination negative-point threshold (default 32)
    const termLimVal = (ctx.terminationDemeritLimit !== undefined && Number.isFinite(Number(ctx.terminationDemeritLimit)))
        ? Math.max(1, Math.min(999, Math.floor(Number(ctx.terminationDemeritLimit))))
        : (member.terminationDemeritLimit !== undefined && member.terminationDemeritLimit !== null && member.terminationDemeritLimit !== ""
            ? Math.max(1, Math.min(999, Math.floor(Number(member.terminationDemeritLimit))))
            : 32);
    document.querySelectorAll(".iu-term-limit-num").forEach(el => {
        el.textContent = String(termLimVal);
    });
    document.querySelectorAll(".iu-term-limit-minus1").forEach(el => {
        el.textContent = String(Math.max(1, termLimVal - 1));
    });
    const homeGreeting = document.getElementById("member-home-greeting");
    if (homeGreeting) {
        homeGreeting.textContent = (wtEnabled || dcEnabled)
            ? `Welcome back, ${member.name} — quick links:`
            : `Welcome back, ${member.name} (${isExternalMember ? (member.role || "Volunteer") : (member.desc || "Member")})`;
    }

    // Always land on thin Home tab first (never Team Leaderboard first)
    const defaultTabId = "portal-tab-home";
    const defaultTabBtn = document.querySelector(`.portal-nav-tabs .portal-tab-btn[data-portal-tab="${defaultTabId}"]`);
    document.querySelectorAll(".portal-nav-tabs .portal-tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".member-portal-card .portal-tab-content").forEach(c => c.classList.remove("active"));
    if (defaultTabBtn) defaultTabBtn.classList.add("active");
    const defaultContent = document.getElementById(defaultTabId);
    if (defaultContent) defaultContent.classList.add("active");

    renderMemberPortal();
    // Show Volunteer's own role & personal points cleanly (never Core Committee leaderboard)
    if (isExternalMember) {
        const roleEl = document.getElementById("member-portal-role");
        if (roleEl) roleEl.textContent = member.role || "Volunteer";
    }
    const memberCardContainer = document.getElementById("member-portal-card-container");
    if (memberCardContainer) memberCardContainer.classList.add("is-fullscreen");
    const memberFullscreenIcon = document.getElementById("member-fullscreen-icon");
    if (memberFullscreenIcon) memberFullscreenIcon.textContent = "🗗";
    document.body.style.overflow = "hidden";
    portal.classList.add("active");
    document.body.classList.add("iu-portal-is-open");
    const loginOverlay = document.getElementById("team-login-modal");
    if (loginOverlay) loginOverlay.classList.remove("active");
    playClickSound();

    // Auto-launch guided walkthrough on first visit for this member/volunteer
    try {
        const tourKey = "iu_portal_tour_done_" + (member.id || member.email || "user");
        if (!localStorage.getItem(tourKey) && typeof startPortalWalkthrough === "function") {
            setTimeout(() => startPortalWalkthrough(false), 300);
        } else if (typeof window.maybePromptInteractUpNotifications === "function") {
            setTimeout(() => window.maybePromptInteractUpNotifications(false), 450);
        }
    } catch (_) {}
    if (typeof window.startIuUsageTracking === "function") {
        window.startIuUsageTracking(member);
    }
    if (typeof window.syncInteractUpPushSubscription === "function") {
        setTimeout(() => window.syncInteractUpPushSubscription(), 900);
    }
    if (typeof window.loadMemberInAppInbox === "function") {
        setTimeout(() => window.loadMemberInAppInbox(true), 1100);
    }
}

function closeMemberPortal() {
    const portal = document.getElementById("member-portal-modal");
    if (portal) portal.classList.remove("active");
    document.body.classList.remove("iu-portal-is-open");
    const memberCardContainer = document.getElementById("member-portal-card-container");
    if (memberCardContainer) memberCardContainer.classList.remove("is-fullscreen");
    const memberFullscreenIcon = document.getElementById("member-fullscreen-icon");
    if (memberFullscreenIcon) memberFullscreenIcon.textContent = "⛶";
    document.body.style.overflow = "";
    if (typeof _wtTickInterval !== "undefined" && _wtTickInterval) {
        clearInterval(_wtTickInterval);
        _wtTickInterval = null;
    }
    if (typeof window.stopIuUsageTracking === "function") {
        window.stopIuUsageTracking();
    }
    if (typeof _dcTickInterval !== "undefined" && _dcTickInterval) {
        clearInterval(_dcTickInterval);
        _dcTickInterval = null;
    }
    const dcBtnReset = document.getElementById("btn-portal-tab-tracker");
    if (dcBtnReset) dcBtnReset.textContent = "📋 Daily & Weekly Tracker";
    document.querySelectorAll(".iu-term-limit-num").forEach(el => { el.textContent = "32"; });
    document.querySelectorAll(".iu-term-limit-minus1").forEach(el => { el.textContent = "31"; });
    if (typeof _wtPendingStopLog !== "undefined") _wtPendingStopLog = null;
    currentLoggedInMember = null;
    manualHandledLoginUid = null;
    window._memberPortalContext = null;
    sessionStorage.removeItem("interactup_member_id");
    if (typeof clearPrivateDataFromState === "function" && !isServerVerifiedAdmin) {
        clearPrivateDataFromState();
    }
    if (auth && auth.currentUser && !isServerVerifiedAdmin) {
        auth.signOut().catch(() => {});
    }
    
    const btnTeam = document.getElementById("btn-team-login-trigger");
    if (btnTeam && !isAdminModeActive) {
        const label = btnTeam.querySelector(".nav-label");
        if (label) label.textContent = "Team Login";
        btnTeam.style.borderColor = "";
    }
    if (document.documentElement.classList.contains("iu-team-app-only")) {
        const loginModal = document.getElementById("team-login-modal");
        if (loginModal) loginModal.classList.add("active");
    }
    playClickSound();
}

function renderMemberPortal() {
    if (!currentLoggedInMember) return;
    
    // 1. Header Information
    const avatar = document.getElementById("member-portal-avatar");
    const nameEl = document.getElementById("member-portal-name");
    const tenureBadge = document.getElementById("member-portal-tenure-badge");
    const roleEl = document.getElementById("member-portal-role");
    const pointsEl = document.getElementById("member-portal-points-display");
    
    if (avatar) avatar.src = safeImgSrc(currentLoggedInMember.image);
    if (nameEl) nameEl.textContent = currentLoggedInMember.name;

    // Render optional Key Responsibility Area (KRA) right below member name & on Home/Tracker
    const pCtxKra = window._memberPortalContext || {};
    const kraOn = Boolean(pCtxKra.kraEnabled || currentLoggedInMember.kraEnabled);
    const kraTitle = String(pCtxKra.kraTitle || currentLoggedInMember.kraTitle || "").trim();
    const kraSummary = String(pCtxKra.kraSummary || currentLoggedInMember.kraSummary || "").trim();
    const kraChip = document.getElementById("member-portal-kra-line");
    const kraPanel = document.getElementById("member-header-kra-panel");
    const kraPanelTitle = document.getElementById("member-header-kra-title");
    const kraPanelSummary = document.getElementById("member-header-kra-summary");
    if (kraChip) {
        const showKra = kraOn && Boolean(kraTitle || kraSummary);
        kraChip.style.display = showKra ? "inline-flex" : "none";
        kraChip.textContent = showKra ? `🧭 Key Responsibility Area: ${kraTitle || "View Details"} ▾` : "";
        kraChip.setAttribute("aria-expanded", "false");
    }
    if (kraPanel) kraPanel.style.display = "none";
    if (kraPanelTitle) kraPanelTitle.textContent = kraTitle || "Key Responsibility Area";
    if (kraPanelSummary) {
        kraPanelSummary.textContent = kraSummary || "No detailed overall or monthly targets added yet. Contact Admin to add specifics.";
    }
    [["home-kra-card", "home-kra-title", "home-kra-summary"], ["tracker-kra-card", "tracker-kra-title", "tracker-kra-summary"]].forEach(([cId, tId, sId]) => {
        const card = document.getElementById(cId);
        const tEl = document.getElementById(tId);
        const sEl = document.getElementById(sId);
        if (card) card.style.display = (kraOn && (kraTitle || kraSummary)) ? "block" : "none";
        if (tEl) tEl.textContent = kraTitle || "Overall Responsibility";
        if (sEl) {
            sEl.style.display = kraSummary ? "block" : "none";
            sEl.textContent = kraSummary;
        }
    });
    if (tenureBadge) tenureBadge.textContent = currentLoggedInMember.tenure;
    const _pCtx = window._memberPortalContext || {};
    const _isExtPortal = _pCtx.memberGroup === "external" ||
        (Array.isArray(appTeamData.externalMembers) && appTeamData.externalMembers.some(x => x && x.id === currentLoggedInMember.id));
    if (roleEl) roleEl.textContent = _isExtPortal ? (currentLoggedInMember.role || "Volunteer") : (currentLoggedInMember.desc || "Member");
    
    // Calculate points from the matching group (never leak Core Committee leaderboard to Volunteers)
    let myPts = 0;
    if (_isExtPortal) {
        if (typeof _pCtx.memberPoints === "number") {
            myPts = _pCtx.memberPoints;
        } else if (Array.isArray(appTeamData.externalLeaderboard)) {
            const extItem = appTeamData.externalLeaderboard.find(l => l && l.name && l.name.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase());
            if (extItem) myPts = extItem.points || 0;
        }
    } else if (Array.isArray(appTeamData.leaderboard)) {
        const leaderItem = appTeamData.leaderboard.find(l => l.name.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase());
        if (leaderItem) myPts = leaderItem.points || 0;
    }

    // Demerits calculation (system audit notices for this member)
    const myDemerits = (appTeamData.demerits || []).filter(d => 
        (d.memberId && d.memberId === currentLoggedInMember.id) || 
        (d.memberName && d.memberName.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase())
    );
    const totalDemeritPts = myDemerits.reduce((acc, d) => acc + (d.points || 0), 0);

    if (pointsEl) {
        pointsEl.textContent = `${myPts} pts`;
    }
    const demeritsDisplayEl = document.getElementById("member-portal-demerits-display");
    if (demeritsDisplayEl) {
        demeritsDisplayEl.textContent = `${totalDemeritPts} pts`;
        demeritsDisplayEl.style.color = (totalDemeritPts < 0 ? "#ef4444" : "#10b981");
    }
    
    // Volunteers / External Roles must NOT receive Core Committee leaderboard/tasks/ratings/logs DOM
    if (!_isExtPortal) {
        // 2. Pending Teammate Invitations Banner
        renderMemberInvitationsBanner();

        // 2B. Tab 0 (Home): Total Team Leadership & Appreciation Dashboard
        if (typeof renderMemberPortalLeaderboard === 'function') renderMemberPortalLeaderboard();
        
        // 3. Tab 1: Available Appreciation Tasks
        renderMemberAvailableTasks();
        
        // 4. Tab 2: Rate a Teammate Form & Submitted Reviews
        renderMemberRatingsTab();
        
        // 5. Tab 3: My Claimed Tasks
        renderMemberMyClaimsTab();
        
        // 7. Tab 5: Personal Recognition & Accountability Logs Bin
        renderMemberLogsBinTab();
    }
    
    // 6. Tab 4: System Performance & Demerits Log (scoped to member's own group)
    renderMemberDemeritsTab(myDemerits, totalDemeritPts);

    // 8. Tab 6: Career Vault & Privileges
    if (typeof renderMemberVaultTab === 'function') renderMemberVaultTab();
}

function renderMemberInvitationsBanner() {
    const container = document.getElementById("member-invitations-container");
    if (!container || !currentLoggedInMember) return;
    
    const pendingInvites = [];
    (appTeamData.appreciationTasks || []).forEach(task => {
        (task.claims || []).forEach(c => {
            if (c.teammateId === currentLoggedInMember.id && c.teammateStatus === "pending") {
                pendingInvites.push({ task, claim: c });
            }
        });
    });
    
    if (pendingInvites.length === 0) {
        container.style.display = "none";
        container.innerHTML = "";
        return;
    }
    
    container.style.display = "block";
    container.innerHTML = pendingInvites.map(item => `
        <div class="invite-banner-card">
            <div class="invite-banner-info">
                <strong>🤝 Collaboration Invitation!</strong>
                <span style="font-size: 0.84rem;"><strong>${escapeHtml(item.claim.memberName)}</strong> invited you to team up for <em>"${escapeHtml(item.task.title)}"</em> (+${item.task.points} pts bounty).</span>
            </div>
            <div class="invite-banner-actions">
                <button type="button" class="btn-invite-accept" data-task-id="${item.task.id}" data-claim-id="${item.claim.id}">✓ Accept Collaboration</button>
                <button type="button" class="btn-invite-decline" data-task-id="${item.task.id}" data-claim-id="${item.claim.id}">✕ Decline</button>
            </div>
        </div>
    `).join("");
    
    container.querySelectorAll(".btn-invite-accept").forEach(btn => {
        btn.addEventListener("click", function() {
            const tId = this.getAttribute("data-task-id");
            const cId = this.getAttribute("data-claim-id");
            respondToTeammateInvite(tId, cId, "accepted");
        });
    });
    
    container.querySelectorAll(".btn-invite-decline").forEach(btn => {
        btn.addEventListener("click", function() {
            const tId = this.getAttribute("data-task-id");
            const cId = this.getAttribute("data-claim-id");
            respondToTeammateInvite(tId, cId, "declined");
        });
    });
}

function respondToTeammateInvite(taskId, claimId, responseStatus) {
    const task = (appTeamData.appreciationTasks || []).find(t => t.id === taskId);
    if (!task || !Array.isArray(task.claims)) return;
    
    const claim = task.claims.find(c => c.id === claimId);
    if (!claim) return;
    
    claim.teammateStatus = responseStatus;
    saveTeamData();
    playClickSound();
    renderMemberPortal();
}

// ==========================================================================
// MEMBER PORTAL TAB 0 (HOMEPAGE): TOTAL TEAM LEADERSHIP DASHBOARD
// ==========================================================================
function renderMemberPortalLeaderboard(filterText = "") {
    const tbody = document.getElementById("member-portal-leaderboard-table-body");
    const myRankBadge = document.getElementById("member-leaderboard-my-rank-badge");
    const logsContainer = document.getElementById("member-portal-public-logs-bin");
    const logsBadge = document.getElementById("member-portal-logs-count-badge");
    if (!tbody) return;

    const sorted = [...(appTeamData.leaderboard || [])].sort((a, b) => (b.points || 0) - (a.points || 0));

    // Update current member's personal standing badge
    if (myRankBadge && currentLoggedInMember) {
        const myIndex = sorted.findIndex(m => m.name && m.name.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase());
        const myRank = myIndex !== -1 ? myIndex + 1 : "—";
        const myPoints = myIndex !== -1 ? (sorted[myIndex].points || 0) : 0;
        myRankBadge.innerHTML = `
            <span>Your Standing:</span>
            <strong style="color: #5b21b6; font-size: 0.95rem;">Rank #${myRank}</strong>
            <span style="color: var(--text-muted);">•</span>
            <strong style="color: #10b981; font-size: 0.95rem;">${myPoints} pts</strong>
        `;
    }

    // Filter by query
    const query = (filterText || "").trim().toLowerCase();
    const filtered = query ? sorted.filter(m => (m.name || "").toLowerCase().includes(query)) : sorted;

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; padding: 24px; color: var(--text-muted);">No members found matching "${escapeHtml(query)}"</td></tr>`;
    } else {
        tbody.innerHTML = filtered.map(m => {
            const rank = sorted.indexOf(m) + 1;
            const isSelf = currentLoggedInMember && m.name && (m.name.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase());
            let rankDisplay = `#${rank}`;
            if (rank === 1) rankDisplay = `🥇 #${rank}`;
            else if (rank === 2) rankDisplay = `🥈 #${rank}`;
            else if (rank === 3) rankDisplay = `🥉 #${rank}`;

            return `
                <tr class="${isSelf ? 'leaderboard-row-self' : ''}">
                    <td class="leaderboard-rank-col" style="${isSelf ? 'font-weight: 800; color: #5b21b6;' : ''}">${rankDisplay}</td>
                    <td class="leaderboard-name-col">
                        <span>${escapeHtml(m.name || "")}</span>
                        ${isSelf ? '<span class="current-user-tag">⭐ You</span>' : ''}
                    </td>
                    <td class="leaderboard-points-col" style="${isSelf ? 'font-weight: 800; color: #10b981;' : ''}">${m.points || 0} pts</td>
                </tr>
            `;
        }).join("");
    }

    // Render Public Recognition Logs Bin in Member Portal
    if (logsContainer) {
        const appreciations = Array.isArray(appTeamData.appreciations) ? appTeamData.appreciations : [];
        if (logsBadge) logsBadge.textContent = `${appreciations.length} Citations`;

        if (appreciations.length === 0) {
            logsContainer.innerHTML = `
                <div style="text-align: center; padding: 24px 16px; color: var(--text-muted); font-size: 0.84rem;">
                    🌟 No appreciation citations recorded yet. Earn recognition by completing tasks and contributing to the community!
                </div>
            `;
        } else {
            logsContainer.innerHTML = appreciations.map(a => `
                <div class="log-citation-card">
                    <div class="log-citation-header">
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span style="font-size: 1.1rem;">🌟</span>
                            <span class="log-citation-member">${escapeHtml(a.memberName || "")}</span>
                        </div>
                        <span class="log-citation-points">+${a.points || 0} pts</span>
                    </div>
                    <div class="log-citation-quote">
                        "${escapeHtml(a.reason || "")}"
                    </div>
                    <div class="log-citation-meta">
                        <span style="color: #10b981; font-weight: 700;">🌟 Verified Community Citation</span>
                    </div>
                </div>
            `).join("");
        }
    }
}

function renderMemberAvailableTasks() {
    const grid = document.getElementById("member-tasks-grid");
    if (!grid || !currentLoggedInMember) return;
    
    const tasks = Array.isArray(appTeamData.appreciationTasks) ? appTeamData.appreciationTasks : [];
    if (tasks.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 24px; color: var(--text-muted);">No appreciation tasks available right now. Check back soon!</div>`;
        return;
    }
    
    // Other committee members for teammate dropdown
    const otherMembers = (appTeamData.committeeMembers || []).filter(m => m.id !== currentLoggedInMember.id);
    
    grid.innerHTML = tasks.map(task => {
        const myClaim = (task.claims || []).find(c => c.memberId === currentLoggedInMember.id);
        const teammateClaim = (task.claims || []).find(c => c.teammateId === currentLoggedInMember.id && c.teammateStatus === "accepted");
        
        if (myClaim) {
            return `
                <div class="member-task-card claimed">
                    <div class="member-task-card-header">
                        <h4 class="member-task-title">${escapeHtml(task.title)}</h4>
                        <span class="member-task-points-badge">+${task.points} pts</span>
                    </div>
                    <p class="member-task-desc">${escapeHtml(task.desc)}</p>
                    <div style="margin: 12px 0 10px 0;">
                        <span class="claimed-badge">✓ Claimed by You</span>
                        ${myClaim.teammateName ? `
                            <div style="margin-top: 8px; font-size: 0.8rem;">
                                Teammate: <strong>${escapeHtml(myClaim.teammateName)}</strong> &bull; 
                                ${myClaim.teammateStatus === 'pending' ? '<span class="status-pill status-pill-pending">⏳ Partner Pending</span>' : ''}
                                ${myClaim.teammateStatus === 'accepted' ? '<span class="status-pill status-pill-accepted">✓ Partner Accepted</span>' : ''}
                                ${myClaim.teammateStatus === 'declined' ? '<span class="status-pill status-pill-declined">✕ Partner Declined</span>' : ''}
                            </div>
                        ` : ''}
                        ${myClaim.isAllotted ? '<div style="margin-top: 6px; font-weight: 800; color: #10b981; font-size: 0.82rem;">🏆 Task Allotted & Points Awarded!</div>' : ''}
                    </div>
                    <button type="button" class="btn-claim-task" disabled>✓ Claimed (Locked)</button>
                </div>
            `;
        }
        
        if (teammateClaim) {
            return `
                <div class="member-task-card claimed">
                    <div class="member-task-card-header">
                        <h4 class="member-task-title">${escapeHtml(task.title)}</h4>
                        <span class="member-task-points-badge">+${task.points} pts</span>
                    </div>
                    <p class="member-task-desc">${escapeHtml(task.desc)}</p>
                    <div style="margin: 12px 0 10px 0;">
                        <span class="claimed-badge">✓ Teaming up with ${escapeHtml(teammateClaim.memberName)}</span>
                        ${teammateClaim.isAllotted ? '<div style="margin-top: 6px; font-weight: 800; color: #10b981; font-size: 0.82rem;">🏆 Task Allotted & Points Awarded!</div>' : ''}
                    </div>
                    <button type="button" class="btn-claim-task" disabled>✓ Teammate Assigned (Locked)</button>
                </div>
            `;
        }
        
        return `
            <div class="member-task-card">
                <div class="member-task-card-header">
                    <h4 class="member-task-title">${escapeHtml(task.title)}</h4>
                    <span class="member-task-points-badge">+${task.points} pts</span>
                </div>
                <p class="member-task-desc">${escapeHtml(task.desc)}</p>
                <div style="font-size: 0.76rem; color: var(--text-muted); margin-bottom: 12px;">
                    ${task.allowTeam ? '🤝 Teammate Collaboration Allowed' : '👤 Individual Solo Task Only'}
                </div>
                ${task.allowTeam ? `
                    <div style="margin-bottom: 12px;">
                        <label style="display: block; font-size: 0.76rem; font-weight: 700; margin-bottom: 4px; color: var(--text-secondary);">
                            Invite Teammate / Partner (Optional):
                        </label>
                        <select class="task-partner-select" data-task-id="${task.id}" style="width: 100%; font-size: 0.8rem; padding: 6px 10px; border-radius: 6px; border: 1.5px solid var(--border-bold); background: var(--bg-white); color: var(--text-primary);">
                            <option value="">Work Solo (No partner)</option>
                            ${otherMembers.map(m => `<option value="${m.id}">${escapeHtml(m.name)} (${escapeHtml(m.tenure)})</option>`).join("")}
                        </select>
                    </div>
                ` : ''}
                <button type="button" class="btn-claim-task" data-task-id="${task.id}">🎯 Claim Task (+${task.points} pts)</button>
            </div>
        `;
    }).join("");
    
    // Wire Claim buttons
    grid.querySelectorAll(".btn-claim-task:not([disabled])").forEach(btn => {
        btn.addEventListener("click", function() {
            const taskId = this.getAttribute("data-task-id");
            const selectEl = grid.querySelector(`.task-partner-select[data-task-id="${taskId}"]`);
            const partnerId = selectEl ? selectEl.value : null;
            claimAppreciationTask(taskId, partnerId);
        });
    });
}

function claimAppreciationTask(taskId, partnerId) {
    if (!currentLoggedInMember) return;
    const task = (appTeamData.appreciationTasks || []).find(t => t.id === taskId);
    if (!task) return;
    
    if (!Array.isArray(task.claims)) task.claims = [];
    if (task.claims.some(c => c.memberId === currentLoggedInMember.id)) {
        alert("You have already claimed this task!");
        return;
    }
    
    let partnerObj = null;
    if (partnerId) {
        partnerObj = (appTeamData.committeeMembers || []).find(m => m.id === partnerId);
    }
    
    const newClaim = {
        id: "claim-" + Date.now(),
        memberId: currentLoggedInMember.id,
        memberName: currentLoggedInMember.name,
        claimedAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
        teammateId: partnerObj ? partnerObj.id : null,
        teammateName: partnerObj ? partnerObj.name : null,
        teammateStatus: partnerObj ? "pending" : "none",
        isAllotted: false
    };
    
    task.claims.push(newClaim);
    saveTeamData();
    playClickSound();
    renderMemberPortal();
}

function renderMemberRatingsTab() {
    if (!currentLoggedInMember) return;
    
    // Populate teammate dropdown
    const select = document.getElementById("rate-target-member");
    if (select) {
        const others = (appTeamData.committeeMembers || []).filter(m => m.id !== currentLoggedInMember.id);
        if (others.length === 0) {
            select.innerHTML = `<option value="">No other members available</option>`;
        } else {
            select.innerHTML = `<option value="">-- Choose Committee Member --</option>` + 
                others.map(m => `<option value="${m.id}">${escapeHtml(m.name)} (${escapeHtml(m.tenure)} - ${escapeHtml(m.desc)})</option>`).join("");
        }
    }
    
    // Submitted Reviews list for this member
    const list = document.getElementById("member-submitted-ratings-list");
    if (list) {
        const mySubmitted = (appTeamData.peerRatings || []).filter(r => r.fromMemberId === currentLoggedInMember.id);
        if (mySubmitted.length === 0) {
            list.innerHTML = `<div style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 0.84rem;">You haven't submitted any peer reviews yet. Submit your first review on the left!</div>`;
        } else {
            list.innerHTML = mySubmitted.map(r => {
                const ratingNum = Math.max(1, Math.min(5, parseInt(r.rating, 10) || 5));
                const starsText = "★".repeat(ratingNum) + "☆".repeat(5 - ratingNum);
                return `
                    <div class="rating-review-card" style="margin-bottom: 12px;">
                        <div style="color: #f59e0b; font-size: 1rem; letter-spacing: 2px;">
                            ${starsText} <span style="font-size: 0.8rem; font-weight: 800; color: var(--text-primary);">${ratingNum}/5</span>
                        </div>
                        <div style="margin-top: 4px; font-size: 0.84rem;">
                            Rated: <strong style="color: var(--primary);">${escapeHtml(r.toMemberName)}</strong> &bull; 
                            <span style="font-size: 0.76rem; color: var(--text-muted);">${escapeHtml(r.createdAt || 'Recent')}</span>
                        </div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">
                            Project: <strong>${escapeHtml(r.project)}</strong>
                        </div>
                        <div style="margin-top: 6px; padding: 8px 12px; background: var(--bg-surface); border-radius: 6px; border-left: 3px solid var(--primary); font-size: 0.8rem; color: var(--text-primary);">
                            "${escapeHtml(r.description)}"
                        </div>
                    </div>
                `;
            }).join("");
        }
    }
}

function renderMemberMyClaimsTab() {
    const list = document.getElementById("member-my-claims-list");
    if (!list || !currentLoggedInMember) return;
    
    const myTasks = [];
    (appTeamData.appreciationTasks || []).forEach(t => {
        const primary = (t.claims || []).find(c => c.memberId === currentLoggedInMember.id);
        const partner = (t.claims || []).find(c => c.teammateId === currentLoggedInMember.id && c.teammateStatus === "accepted");
        if (primary) myTasks.push({ task: t, claim: primary, role: "Primary Applicant" });
        else if (partner) myTasks.push({ task: t, claim: partner, role: "Teammate / Partner" });
    });
    
    if (myTasks.length === 0) {
        list.innerHTML = `<div style="text-align: center; padding: 28px; color: var(--text-muted); font-size: 0.88rem;">You have not claimed any appreciation tasks yet. Visit the "Claim Appreciation Tasks" tab to get started!</div>`;
        return;
    }
    
    list.innerHTML = myTasks.map(item => `
        <div class="admin-task-claim-card" style="margin-bottom: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
                <div>
                    <strong style="font-size: 0.95rem; color: var(--text-primary);">${escapeHtml(item.task.title)}</strong>
                    <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 3px;">
                        Role: <strong>${item.role}</strong> &bull; Bounty: <strong style="color: #10b981;">+${item.task.points} pts</strong>
                    </div>
                </div>
                <div>
                    ${item.claim.isAllotted ? `
                        <span style="background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); font-size: 0.75rem; font-weight: 800; padding: 4px 10px; border-radius: 999px;">
                            ✓ Allotted & Points Awarded!
                        </span>
                    ` : `
                        <span style="background: rgba(245, 158, 11, 0.15); color: #d97706; border: 1px solid rgba(245, 158, 11, 0.3); font-size: 0.75rem; font-weight: 800; padding: 4px 10px; border-radius: 999px;">
                            ⏳ Claimed &bull; Under Admin Review
                        </span>
                    `}
                </div>
            </div>
            <p style="font-size: 0.82rem; color: var(--text-secondary); margin: 8px 0;">${escapeHtml(item.task.desc)}</p>
            ${item.claim.teammateName ? `
                <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 4px;">
                    Teammate: <strong>${escapeHtml(item.claim.teammateName)}</strong> (${escapeHtml(item.claim.teammateStatus)})
                </div>
            ` : ''}
        </div>
    `).join("");
}


// ==========================================================================
// 📜 PUBLIC RECOGNITION & APPRECIATION LOGS BIN (TEAM LEADERBOARD)
// ==========================================================================
function renderPublicLeaderboardLogsBin() {
    const container = document.getElementById("leaderboard-public-logs-bin");
    const badge = document.getElementById("leaderboard-logs-count-badge");
    if (!container) return;

    const appreciations = Array.isArray(appTeamData.appreciations) ? appTeamData.appreciations : [];
    if (badge) badge.textContent = `${appreciations.length} Citations`;

    if (appreciations.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 24px 16px; color: var(--text-muted); font-size: 0.84rem;">
                🌟 No appreciation citations recorded yet. Earn recognition by completing tasks and contributing to the community!
            </div>
        `;
        return;
    }

    container.innerHTML = appreciations.map(a => `
        <div class="log-citation-card">
            <div class="log-citation-header">
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-size: 1.1rem;">🌟</span>
                    <span class="log-citation-member">${escapeHtml(a.memberName)}</span>
                </div>
                <span class="log-citation-points">+${a.points} pts</span>
            </div>
            <div class="log-citation-quote">
                "${escapeHtml(a.reason)}"
            </div>
            <div class="log-citation-meta">
                <span style="color: #10b981; font-weight: 700;">🌟 Verified Community Citation</span>
                <span style="color: var(--text-muted); font-size: 0.74rem;">Chronological Merit Recognition</span>
            </div>
        </div>
    `).join("");
}
window.renderPublicLeaderboardLogsBin = renderPublicLeaderboardLogsBin;

// ==========================================================================
// 📜 PERSONAL RECOGNITION & AUDIT LOGS BIN (MEMBER PORTAL)
// ==========================================================================
let currentLogsFilter = "all";

function renderMemberLogsBinTab() {
    const container = document.getElementById("member-personal-logs-container");
    const apprTotalBadge = document.getElementById("member-logs-appr-total");
    const demeritTotalBadge = document.getElementById("member-logs-demerit-total");
    const warningTotalBadge = document.getElementById("member-logs-warning-total");
    const countAll = document.getElementById("count-logs-all");
    const countAppr = document.getElementById("count-logs-appr");
    const countDemerit = document.getElementById("count-logs-demerit");
    const countWarning = document.getElementById("count-logs-warning");

    if (!container || !currentLoggedInMember) return;

    // Filter appreciations for this member
    const myAppreciations = (appTeamData.appreciations || []).filter(a =>
        (a.memberId && a.memberId === currentLoggedInMember.id) ||
        (a.memberName && a.memberName.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase())
    );

    // Filter demerits for this member
    const myDemerits = (appTeamData.demerits || []).filter(d =>
        (d.memberId && d.memberId === currentLoggedInMember.id) ||
        (d.memberName && d.memberName.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase())
    );

    // Filter warnings for this member
    const myWarnings = (appTeamData.warnings || []).filter(w =>
        (w.memberId && w.memberId === currentLoggedInMember.id) ||
        (w.memberName && w.memberName.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase())
    );

    const totalApprPts = myAppreciations.reduce((acc, a) => acc + (a.points || 0), 0);
    const totalDemeritPts = myDemerits.reduce((acc, d) => acc + (d.points || 0), 0);

    if (apprTotalBadge) apprTotalBadge.textContent = `+${totalApprPts} pts Earned`;
    if (demeritTotalBadge) demeritTotalBadge.textContent = `${totalDemeritPts} pts Demerits`;
    if (warningTotalBadge) warningTotalBadge.textContent = `${myWarnings.length} Warning${myWarnings.length === 1 ? '' : 's'}`;

    if (countAll) countAll.textContent = myAppreciations.length + myDemerits.length + myWarnings.length;
    if (countAppr) countAppr.textContent = myAppreciations.length;
    if (countDemerit) countDemerit.textContent = myDemerits.length;
    if (countWarning) countWarning.textContent = myWarnings.length;

    // Combine into unified activity feed
    let unified = [];
    myAppreciations.forEach(a => {
        unified.push({
            id: a.id,
            type: "appreciation",
            points: a.points,
            reason: a.reason,
            title: "🌟 Official Appreciation Citation",
            raw: a
        });
    });
    myDemerits.forEach(d => {
        unified.push({
            id: d.id,
            type: "demerit",
            points: d.points,
            reason: d.reason,
            issuedAt: d.issuedAt || "Recent",
            title: `⚙️ System Compliance Audit Record (#${d.id.slice(-6).toUpperCase()})`,
            raw: d
        });
    });
    myWarnings.forEach(w => {
        unified.push({
            id: w.id,
            type: "warning",
            points: 0,
            category: w.category || "Official Operational Warning",
            reason: w.message,
            issuedAt: w.issuedAt || "Recent",
            title: `⚠️ ${w.category || "Official Advisory Notice"} (#${w.id.slice(-6).toUpperCase()})`,
            raw: w
        });
    });

    // Sort by id descending (chronological newest first)
    unified.sort((x, y) => String(y.id).localeCompare(String(x.id)));

    // Apply active filter
    let filtered = unified;
    if (currentLogsFilter === "appreciation") {
        filtered = unified.filter(item => item.type === "appreciation");
    } else if (currentLogsFilter === "demerits") {
        filtered = unified.filter(item => item.type === "demerit");
    } else if (currentLogsFilter === "warning") {
        filtered = unified.filter(item => item.type === "warning");
    }

    // Wire filter buttons
    document.querySelectorAll(".logs-filter-btn").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-filter") === currentLogsFilter);
        btn.onclick = function() {
            currentLogsFilter = this.getAttribute("data-filter");
            renderMemberLogsBinTab();
            playClickSound();
        };
    });

    if (filtered.length === 0) {
        let emptyMsg = "No activity logs recorded yet.";
        if (currentLogsFilter === "appreciation") emptyMsg = "No appreciation citations recorded yet.";
        if (currentLogsFilter === "demerits") emptyMsg = "Clean record! No system accountability notices on file.";
        if (currentLogsFilter === "warning") emptyMsg = "Clean record! No official warnings on file.";

        container.innerHTML = `
            <div style="text-align: center; padding: 36px 20px; background: var(--bg-surface); border-radius: 12px; border: 1px dashed var(--border-light);">
                <div style="font-size: 2rem; margin-bottom: 8px;">${currentLogsFilter === 'demerits' ? '🛡️' : (currentLogsFilter === 'warning' ? '🛡️' : '📜')}</div>
                <strong style="display: block; font-size: 0.95rem; color: var(--text-primary); margin-bottom: 4px;">${emptyMsg}</strong>
                <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0;">Entries appear here automatically in chronological order.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filtered.map(item => {
        if (item.type === "appreciation") {
            // GREEN COLOR BOX FOR APPRECIATION - NO DATES DISPLAYED AS REQUESTED
            return `
                <div class="personal-log-card appreciation">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap;">
                        <div>
                            <span class="log-type-tag green">🌟 Official Merit Recognition</span>
                            <strong style="display: block; font-size: 0.94rem; margin-top: 3px; color: var(--text-primary);">${escapeHtml(item.title)}</strong>
                        </div>
                        <div>
                            <span class="logs-stat-pill green">+${item.points} pts</span>
                        </div>
                    </div>
                    <div style="margin: 8px 0; font-size: 0.86rem; color: var(--text-secondary); line-height: 1.5; background: rgba(16, 185, 129, 0.05); padding: 10px 14px; border-radius: 8px; border-left: 3.5px solid #10b981;">
                        "${escapeHtml(item.reason)}"
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; color: var(--text-muted); flex-wrap: wrap; gap: 6px;">
                        <span>Accreditation: <strong style="color: #10b981;">Verified Community Citation</strong></span>
                        <span style="color: #10b981; font-weight: 700;">Chronological Order</span>
                    </div>
                </div>
            `;
        } else if (item.type === "demerit") {
            // RED COLOR BOX FOR NEGATIVE POINTS - NO DATES DISPLAYED AS REQUESTED
            return `
                <div class="personal-log-card demerit">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap;">
                        <div>
                            <span class="log-type-tag red">⚙️ System Accountability Notice</span>
                            <strong style="display: block; font-size: 0.94rem; margin-top: 3px; color: var(--text-primary);">${escapeHtml(item.title)}</strong>
                        </div>
                        <div>
                            <span class="logs-stat-pill red">${item.points} pts</span>
                        </div>
                    </div>
                    <div style="margin: 8px 0; font-size: 0.86rem; color: var(--text-secondary); line-height: 1.5; background: rgba(239, 68, 68, 0.05); padding: 10px 14px; border-radius: 8px; border-left: 3.5px solid #ef4444;">
                        ${escapeHtml(item.reason)}
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; color: var(--text-muted); flex-wrap: wrap; gap: 6px;">
                        <span>Classification: <strong style="color: #ef4444;">System Demerit</strong></span>
                        <span style="color: #ef4444; font-weight: 700;">Chronological Order</span>
                    </div>
                </div>
            `;
        } else {
            // ORANGE COLOR BOX FOR WARNINGS - NO DATES DISPLAYED AS REQUESTED
            return `
                <div class="personal-log-card warning">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap;">
                        <div>
                            <span class="log-type-tag orange">⚠️ Formal Advisory Notice</span>
                            <strong style="display: block; font-size: 0.94rem; margin-top: 3px; color: var(--text-primary);">${escapeHtml(item.title)}</strong>
                        </div>
                        <div>
                            <span class="logs-stat-pill orange">⚠️ Official Warning</span>
                        </div>
                    </div>
                    <div style="margin: 8px 0; font-size: 0.86rem; color: var(--text-secondary); line-height: 1.5; background: rgba(249, 115, 22, 0.06); padding: 10px 14px; border-radius: 8px; border-left: 3.5px solid #ea580c;">
                        ${escapeHtml(item.reason)}
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; color: var(--text-muted); flex-wrap: wrap; gap: 6px;">
                        <span>Classification: <strong style="color: #ea580c;">Administrative Advisory</strong></span>
                        <span style="color: #ea580c; font-weight: 700;">Chronological Order</span>
                    </div>
                </div>
            `;
        }
    }).join("");
}
window.renderMemberLogsBinTab = renderMemberLogsBinTab;

function renderMemberDemeritsTab(myDemerits, totalDemeritPts) {
    const list = document.getElementById("member-demerits-list");
    const badge = document.getElementById("member-total-demerits-badge");
    if (!list || !currentLoggedInMember) return;
    
    if (badge) {
        if (totalDemeritPts < 0) {
            badge.textContent = `${totalDemeritPts} pts`;
            badge.style.background = "rgba(239, 68, 68, 0.2)";
            badge.style.color = "#ef4444";
            badge.style.borderColor = "rgba(239, 68, 68, 0.4)";
        } else {
            badge.textContent = "0 pts";
            badge.style.background = "rgba(16, 185, 129, 0.15)";
            badge.style.color = "#10b981";
            badge.style.borderColor = "rgba(16, 185, 129, 0.3)";
        }
    }
    
    if (!myDemerits || myDemerits.length === 0) {
        list.innerHTML = `
            <div style="text-align: center; padding: 36px 20px; background: var(--surface-secondary, rgba(255,255,255,0.03)); border-radius: 12px; border: 1px dashed var(--border-color);">
                <div style="font-size: 2.2rem; margin-bottom: 8px;">🛡️</div>
                <strong style="display: block; font-size: 1rem; color: #10b981; margin-bottom: 4px;">Clean Accountability Record!</strong>
                <p style="font-size: 0.84rem; color: var(--text-muted); margin: 0; max-width: 480px; margin-inline: auto;">
                    You have zero active system demerits on file. Keep up the high standard of commitment, punctuality, and community contribution!
                </p>
            </div>
        `;
        return;
    }
    
    list.innerHTML = myDemerits.map(d => `
        <div class="demerit-notice-card">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;">
                <div>
                    <span class="system-audit-tag">⚙️ System Compliance Audit Record</span>
                    <strong style="display: block; font-size: 0.95rem; margin-top: 4px; color: var(--text-primary);">Notice Ref: #${escapeHtml(String(d.id || "").slice(-6).toUpperCase())}</strong>
                </div>
                <div>
                    <span class="demerit-pill" style="font-size: 0.88rem; font-weight: 800; padding: 4px 12px;">${d.points} pts</span>
                </div>
            </div>
            <div style="margin: 10px 0; font-size: 0.86rem; color: var(--text-secondary); line-height: 1.5; background: rgba(0,0,0,0.04); padding: 10px 14px; border-radius: 8px; border-left: 3px solid #ef4444;">
                ${escapeHtml(d.reason)}
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.76rem; color: var(--text-muted); flex-wrap: wrap; gap: 8px;">
                <span>Audit Classification: <strong style="color: #ef4444;">Procedural Demerit</strong></span>
                <span style="color: #ef4444; font-weight: 700;">Chronological Order</span>
            </div>
        </div>
    `).join("");
}


// ==========================================================================
// 🌟 IMPACT & BRAND SHOWCASE - DYNAMIC RENDER + ADMIN INLINE EDITING
// ==========================================================================
function renderImpactShowcase() {
    const body = document.getElementById("impact-modal-scroll-body");
    if (!body) return;
    const ic = appTeamData.impactContent || DEFAULT_TEAM_DATA.impactContent;
    const isAdmin = isAdminModeActive;

    function esc(s) { return escapeHtml(String(s || '')); }

    body.innerHTML = `
        <!-- Hero Banner -->
        <section class="impact-hero-banner">
            ${isAdmin ? `<div class="impact-admin-edit-bar">
                <button type="button" class="btn-impact-edit" id="btn-edit-impact-hero">Edit Hero Copy</button>
            </div>` : ''}
            <span class="impact-hero-tag">${esc(ic.heroTag)}</span>
            <h2 class="impact-hero-title">${esc(ic.heroTitle)}</h2>
            <p class="impact-hero-lead">${esc(ic.heroLead)}</p>
            ${isAdmin ? `<div id="form-edit-impact-hero" class="impact-inline-edit-form" style="display:none;">
                <label style="font-size:0.76rem;font-weight:700;color:var(--text-secondary);">Hero Tag Line</label>
                <input type="text" id="ieh-tag" value="${esc(ic.heroTag)}">
                <label style="font-size:0.76rem;font-weight:700;color:var(--text-secondary);">Hero Title</label>
                <input type="text" id="ieh-title" value="${esc(ic.heroTitle)}">
                <label style="font-size:0.76rem;font-weight:700;color:var(--text-secondary);">Lead Paragraph</label>
                <textarea id="ieh-lead">${esc(ic.heroLead)}</textarea>
                <button type="button" class="impact-inline-save-btn" id="btn-save-impact-hero">Save Hero</button>
            </div>` : ''}
        </section>

        <!-- 01. Scale & Verifiable Impact Metrics -->
        <section class="impact-section">
            <div class="impact-section-head">
                <span class="impact-section-eyebrow">01 / Verifiable Scale</span>
                <h4 class="impact-section-title">National Footprint &amp; Ecosystem Metrics</h4>
            </div>
            <div class="impact-metrics-grid">
                ${(ic.metrics || []).map(m => `
                    <div class="impact-metric-card impact-card-wrap" data-metric-id="${esc(m.id)}">
                        ${isAdmin ? `<button type="button" class="btn-impact-delete btn-delete-metric" data-id="${esc(m.id)}" title="Remove metric">&times;</button>` : ''}
                        <div class="impact-metric-num" contenteditable="${isAdmin}" data-field="num" data-metric-id="${esc(m.id)}">${esc(m.num)}</div>
                        <div class="impact-metric-label" contenteditable="${isAdmin}" data-field="label" data-metric-id="${esc(m.id)}">${esc(m.label)}</div>
                        <div class="impact-metric-sub" contenteditable="${isAdmin}" data-field="sub" data-metric-id="${esc(m.id)}">${esc(m.sub)}</div>
                    </div>
                `).join('')}
            </div>
            ${isAdmin ? `<div style="text-align:center;margin:8px 0 20px;">
                <button type="button" class="btn-impact-add" id="btn-add-metric">+ Add Metric</button>
            </div>` : ''}
        </section>

        <!-- 02. Core Institutional Pillars -->
        <section class="impact-section">
            <div class="impact-section-head">
                <span class="impact-section-eyebrow">02 / Institutional Foundations</span>
                <h4 class="impact-section-title">The Goodwill Pillars of InteractUp</h4>
            </div>
            <div class="impact-pillars-grid">
                ${(ic.pillars || []).map(p => `
                    <div class="impact-pillar-card impact-card-wrap" data-pillar-id="${esc(p.id)}">
                        ${isAdmin ? `<button type="button" class="btn-impact-delete btn-delete-pillar" data-id="${esc(p.id)}" title="Remove pillar">&times;</button>` : ''}
                        <div class="impact-pillar-icon" contenteditable="${isAdmin}" data-field="icon" data-pillar-id="${esc(p.id)}">${esc(p.icon)}</div>
                        <h5 class="impact-pillar-title" contenteditable="${isAdmin}" data-field="title" data-pillar-id="${esc(p.id)}">${esc(p.title)}</h5>
                        <p class="impact-pillar-desc" contenteditable="${isAdmin}" data-field="desc" data-pillar-id="${esc(p.id)}">${esc(p.desc)}</p>
                    </div>
                `).join('')}
            </div>
            ${isAdmin ? `<div style="text-align:center;margin:8px 0 20px;">
                <button type="button" class="btn-impact-add" id="btn-add-pillar">+ Add Pillar</button>
            </div>` : ''}
        </section>

        <!-- 03. Landmark Milestones & Hall of Fame -->
        <section class="impact-section">
            <div class="impact-section-head">
                <span class="impact-section-eyebrow">03 / Institutional Track Record</span>
                <h4 class="impact-section-title">Landmark Milestones &amp; Hall of Fame</h4>
            </div>
            <div class="impact-hall-grid">
                ${(ic.hallOfFame || []).map(h => `
                    <div class="impact-hall-card impact-card-wrap" data-hall-id="${esc(h.id)}">
                        ${isAdmin ? `<button type="button" class="btn-impact-delete btn-delete-hall" data-id="${esc(h.id)}" title="Remove milestone">&times;</button>` : ''}
                        <div class="impact-hall-tag" contenteditable="${isAdmin}" data-field="tag" data-hall-id="${esc(h.id)}">${esc(h.tag)}</div>
                        <h5 class="impact-hall-title" contenteditable="${isAdmin}" data-field="title" data-hall-id="${esc(h.id)}">${esc(h.title)}</h5>
                        <p class="impact-hall-desc" contenteditable="${isAdmin}" data-field="desc" data-hall-id="${esc(h.id)}">${esc(h.desc)}</p>
                    </div>
                `).join('')}
            </div>
            ${isAdmin ? `<div style="text-align:center;margin:8px 0 20px;">
                <button type="button" class="btn-impact-add" id="btn-add-hall">+ Add Milestone</button>
            </div>` : ''}
        </section>

        <!-- 04. Member & Leadership Voices -->
        <section class="impact-section">
            <div class="impact-section-head">
                <span class="impact-section-eyebrow">04 / Member Outcomes</span>
                <h4 class="impact-section-title">Voices of Transformation</h4>
            </div>
            <div class="impact-testimonials-grid">
                ${(ic.testimonials || []).map(t => `
                    <div class="impact-quote-card impact-card-wrap" data-test-id="${esc(t.id)}">
                        ${isAdmin ? `<button type="button" class="btn-impact-delete btn-delete-testimonial" data-id="${esc(t.id)}" title="Remove testimonial">&times;</button>` : ''}
                        <blockquote class="impact-quote-text" contenteditable="${isAdmin}" data-field="quote" data-test-id="${esc(t.id)}">${esc(t.quote)}</blockquote>
                        <div class="impact-quote-author">
                            <div class="impact-quote-avatar" contenteditable="${isAdmin}" data-field="emoji" data-test-id="${esc(t.id)}">${esc(t.emoji)}</div>
                            <div>
                                <strong class="impact-quote-name" contenteditable="${isAdmin}" data-field="name" data-test-id="${esc(t.id)}">${esc(t.name)}</strong>
                                <span class="impact-author-role" contenteditable="${isAdmin}" data-field="role" data-test-id="${esc(t.id)}">${esc(t.role)}</span>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            ${isAdmin ? `<div style="text-align:center;margin:8px 0 20px;">
                <button type="button" class="btn-impact-add" id="btn-add-testimonial">+ Add Testimonial</button>
            </div>` : ''}
        </section>

        <!-- Institutional CTA Banner -->
        <section class="impact-cta-banner">
            ${isAdmin ? `<div class="impact-admin-edit-bar">
                <button type="button" class="btn-impact-edit" id="btn-edit-impact-cta">Edit CTA Section</button>
            </div>` : ''}
            <h3 class="impact-cta-title">${esc(ic.ctaHeading)}</h3>
            <p class="impact-cta-body">${esc(ic.ctaBody)}</p>
            <div class="impact-cta-actions">
                <a href="${esc(safeUrl(ic.ctaWhatsappUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Join WhatsApp Community</a>
                <a href="${esc(safeUrl(ic.ctaPartnerUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">Partner / Start a Chapter</a>
            </div>
            ${isAdmin ? `<div id="form-edit-impact-cta" class="impact-inline-edit-form" style="display:none;margin-top:16px;">
                <label style="font-size:0.76rem;font-weight:700;color:var(--text-secondary);">CTA Heading</label>
                <input type="text" id="icta-heading" value="${esc(ic.ctaHeading)}">
                <label style="font-size:0.76rem;font-weight:700;color:var(--text-secondary);">CTA Body Text</label>
                <textarea id="icta-body">${esc(ic.ctaBody)}</textarea>
                <label style="font-size:0.76rem;font-weight:700;color:var(--text-secondary);">WhatsApp Community URL</label>
                <input type="url" id="icta-wa" value="${esc(ic.ctaWhatsappUrl)}">
                <label style="font-size:0.76rem;font-weight:700;color:var(--text-secondary);">Partner / Chapter URL</label>
                <input type="url" id="icta-partner" value="${esc(ic.ctaPartnerUrl)}">
                <button type="button" class="impact-inline-save-btn" id="btn-save-impact-cta">Save CTA</button>
            </div>` : ''}
        </section>

        ${isAdmin ? `<div style="text-align:center;margin:16px 0;padding:12px;background:rgba(239,68,68,0.06);border-radius:10px;border:1px dashed rgba(239,68,68,0.3);">
            <span style="font-size:0.78rem;color:var(--text-muted);"><strong>Admin Mode:</strong> Click any text block to edit inline. Contenteditable fields auto-save on blur; use the save buttons for hero and CTA forms.</span>
        </div>` : ''}
    `;

    if (!isAdmin) return;

    // --- Wire Hero toggle ---
    const btnEditHero = body.querySelector('#btn-edit-impact-hero');
    const formHero = body.querySelector('#form-edit-impact-hero');
    if (btnEditHero && formHero) {
        btnEditHero.addEventListener('click', () => {
            formHero.style.display = formHero.style.display === 'none' ? 'flex' : 'none';
        });
    }
    body.querySelector('#btn-save-impact-hero')?.addEventListener('click', () => {
        if (!appTeamData.impactContent) appTeamData.impactContent = {};
        const tagEl = document.getElementById('ieh-tag');
        const titleEl = document.getElementById('ieh-title');
        const leadEl = document.getElementById('ieh-lead');
        if (tagEl) appTeamData.impactContent.heroTag = tagEl.value.trim();
        if (titleEl) appTeamData.impactContent.heroTitle = titleEl.value.trim();
        if (leadEl) appTeamData.impactContent.heroLead = leadEl.value.trim();
        saveTeamData();
        playClickSound();
        renderImpactShowcase();
    });

    // --- Wire CTA toggle ---
    const btnEditCTA = body.querySelector('#btn-edit-impact-cta');
    const formCTA = body.querySelector('#form-edit-impact-cta');
    if (btnEditCTA && formCTA) {
        btnEditCTA.addEventListener('click', () => {
            formCTA.style.display = formCTA.style.display === 'none' ? 'flex' : 'none';
        });
    }
    body.querySelector('#btn-save-impact-cta')?.addEventListener('click', () => {
        if (!appTeamData.impactContent) appTeamData.impactContent = {};
        const hEl = document.getElementById('icta-heading');
        const bEl = document.getElementById('icta-body');
        const waEl = document.getElementById('icta-wa');
        const pEl = document.getElementById('icta-partner');
        if (hEl) appTeamData.impactContent.ctaHeading = hEl.value.trim();
        if (bEl) appTeamData.impactContent.ctaBody = bEl.value.trim();
        if (waEl) appTeamData.impactContent.ctaWhatsappUrl = waEl.value.trim();
        if (pEl) appTeamData.impactContent.ctaPartnerUrl = pEl.value.trim();
        saveTeamData();
        playClickSound();
        renderImpactShowcase();
    });

    // --- Wire contenteditable blur-to-save: Metrics ---
    body.querySelectorAll('[contenteditable="true"][data-metric-id]').forEach(el => {
        el.addEventListener('blur', () => {
            if (!appTeamData.impactContent) appTeamData.impactContent = {};
            if (!Array.isArray(appTeamData.impactContent.metrics)) appTeamData.impactContent.metrics = [];
            const id = el.getAttribute('data-metric-id');
            const field = el.getAttribute('data-field');
            const metric = appTeamData.impactContent.metrics.find(m => m.id === id);
            if (metric) { metric[field] = el.textContent.trim(); saveTeamData(); }
        });
    });

    // --- Wire contenteditable blur-to-save: Pillars ---
    body.querySelectorAll('[contenteditable="true"][data-pillar-id]').forEach(el => {
        el.addEventListener('blur', () => {
            if (!appTeamData.impactContent) appTeamData.impactContent = {};
            if (!Array.isArray(appTeamData.impactContent.pillars)) appTeamData.impactContent.pillars = [];
            const id = el.getAttribute('data-pillar-id');
            const field = el.getAttribute('data-field');
            const pillar = appTeamData.impactContent.pillars.find(p => p.id === id);
            if (pillar) { pillar[field] = el.textContent.trim(); saveTeamData(); }
        });
    });

    // --- Wire contenteditable blur-to-save: Hall of Fame ---
    body.querySelectorAll('[contenteditable="true"][data-hall-id]').forEach(el => {
        el.addEventListener('blur', () => {
            if (!appTeamData.impactContent) appTeamData.impactContent = {};
            if (!Array.isArray(appTeamData.impactContent.hallOfFame)) appTeamData.impactContent.hallOfFame = [];
            const id = el.getAttribute('data-hall-id');
            const field = el.getAttribute('data-field');
            const hall = appTeamData.impactContent.hallOfFame.find(h => h.id === id);
            if (hall) { hall[field] = el.textContent.trim(); saveTeamData(); }
        });
    });

    // --- Wire contenteditable blur-to-save: Testimonials ---
    body.querySelectorAll('[contenteditable="true"][data-test-id]').forEach(el => {
        el.addEventListener('blur', () => {
            if (!appTeamData.impactContent) appTeamData.impactContent = {};
            if (!Array.isArray(appTeamData.impactContent.testimonials)) appTeamData.impactContent.testimonials = [];
            const id = el.getAttribute('data-test-id');
            const field = el.getAttribute('data-field');
            const test = appTeamData.impactContent.testimonials.find(t => t.id === id);
            if (test) { test[field] = el.textContent.trim(); saveTeamData(); }
        });
    });

    // --- Wire Delete buttons ---
    body.querySelectorAll('.btn-delete-metric').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!appTeamData.impactContent) return;
            appTeamData.impactContent.metrics = (appTeamData.impactContent.metrics || []).filter(m => m.id !== btn.getAttribute('data-id'));
            saveTeamData(); renderImpactShowcase();
        });
    });
    body.querySelectorAll('.btn-delete-pillar').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!appTeamData.impactContent) return;
            appTeamData.impactContent.pillars = (appTeamData.impactContent.pillars || []).filter(p => p.id !== btn.getAttribute('data-id'));
            saveTeamData(); renderImpactShowcase();
        });
    });
    body.querySelectorAll('.btn-delete-hall').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!appTeamData.impactContent) return;
            appTeamData.impactContent.hallOfFame = (appTeamData.impactContent.hallOfFame || []).filter(h => h.id !== btn.getAttribute('data-id'));
            saveTeamData(); renderImpactShowcase();
        });
    });
    body.querySelectorAll('.btn-delete-testimonial').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!appTeamData.impactContent) return;
            appTeamData.impactContent.testimonials = (appTeamData.impactContent.testimonials || []).filter(t => t.id !== btn.getAttribute('data-id'));
            saveTeamData(); renderImpactShowcase();
        });
    });

    // --- Wire Add buttons ---
    body.querySelector('#btn-add-metric')?.addEventListener('click', () => {
        if (!appTeamData.impactContent) appTeamData.impactContent = {};
        if (!Array.isArray(appTeamData.impactContent.metrics)) appTeamData.impactContent.metrics = [];
        appTeamData.impactContent.metrics.push({ id: 'metric-' + Date.now(), num: 'NEW', label: 'New Metric', sub: 'Sub-label here' });
        saveTeamData(); renderImpactShowcase();
    });
    body.querySelector('#btn-add-pillar')?.addEventListener('click', () => {
        if (!appTeamData.impactContent) appTeamData.impactContent = {};
        if (!Array.isArray(appTeamData.impactContent.pillars)) appTeamData.impactContent.pillars = [];
        const nextNum = String(appTeamData.impactContent.pillars.length + 1).padStart(2, '0');
        appTeamData.impactContent.pillars.push({ id: 'pillar-' + Date.now(), icon: nextNum, title: 'New Pillar', desc: 'Describe this pillar...' });
        saveTeamData(); renderImpactShowcase();
    });
    body.querySelector('#btn-add-hall')?.addEventListener('click', () => {
        if (!appTeamData.impactContent) appTeamData.impactContent = {};
        if (!Array.isArray(appTeamData.impactContent.hallOfFame)) appTeamData.impactContent.hallOfFame = [];
        appTeamData.impactContent.hallOfFame.push({ id: 'hall-' + Date.now(), tag: 'Achievement', title: 'New Milestone', desc: 'Describe the milestone...' });
        saveTeamData(); renderImpactShowcase();
    });
    body.querySelector('#btn-add-testimonial')?.addEventListener('click', () => {
        if (!appTeamData.impactContent) appTeamData.impactContent = {};
        if (!Array.isArray(appTeamData.impactContent.testimonials)) appTeamData.impactContent.testimonials = [];
        appTeamData.impactContent.testimonials.push({ id: 'test-' + Date.now(), emoji: 'IN', quote: 'New testimonial quote here.', name: 'Member Name', role: 'Role & Chapter' });
        saveTeamData(); renderImpactShowcase();
    });
}
window.renderImpactShowcase = renderImpactShowcase;

function initMemberPortal() {
    // Portal Tabs switching
    document.querySelectorAll(".portal-tab-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            const targetId = this.getAttribute("data-portal-tab");
            document.querySelectorAll(".portal-tab-btn").forEach(b => b.classList.remove("active"));
            document.querySelectorAll(".portal-tab-content").forEach(c => c.classList.remove("active"));
            this.classList.add("active");
            const targetEl = document.getElementById(targetId);
            if (targetEl) targetEl.classList.add("active");
            if (targetId === "portal-tab-leaderboard" && typeof renderMemberPortalLeaderboard === 'function') {
                renderMemberPortalLeaderboard();
            }
            if (targetId === "portal-tab-logs" && typeof renderMemberLogsBinTab === 'function') {
                renderMemberLogsBinTab();
            }
            if (targetId === "portal-tab-vault" && typeof renderMemberVaultTab === 'function') {
                renderMemberVaultTab();
            }
            playClickSound();
        });
    });
    
    // Star Rating Click & Label Handlers
    const starSelector = document.getElementById("star-rating-selector");
    const starHiddenInput = document.getElementById("rate-stars-input");
    const starLabel = document.getElementById("star-rating-label");
    const starLabels = {
        1: "1/5 - Needs Improvement",
        2: "2/5 - Fair Contribution",
        3: "3/5 - Good Team Player",
        4: "4/5 - Excellent Impact",
        5: "5/5 - Outstanding Leadership"
    };
    
    function setStars(num) {
        if (starHiddenInput) starHiddenInput.value = num;
        if (starLabel) starLabel.textContent = starLabels[num] || `${num}/5`;
        if (starSelector) {
            starSelector.querySelectorAll(".star-btn").forEach(btn => {
                const val = parseInt(btn.getAttribute("data-stars"), 10);
                if (val <= num) btn.classList.add("active");
                else btn.classList.remove("active");
            });
        }
    }
    
    if (starSelector) {
        starSelector.querySelectorAll(".star-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                const num = parseInt(this.getAttribute("data-stars"), 10);
                setStars(num);
                playClickSound();
            });
        });
    }
    
    // Submit Peer Rating Form
    const rateForm = document.getElementById("member-rate-form");
    if (rateForm) {
        rateForm.addEventListener("submit", function(e) {
            e.preventDefault();
            if (!currentLoggedInMember) return;
            
            const targetSelect = document.getElementById("rate-target-member");
            const projectInput = document.getElementById("rate-project-name");
            const descInput = document.getElementById("rate-description");
            const starsVal = parseInt(starHiddenInput ? starHiddenInput.value : "5", 10) || 5;
            
            if (!targetSelect.value) {
                alert("Please select a committee member to rate.");
                return;
            }
            if (!projectInput.value.trim() || !descInput.value.trim()) {
                alert("Please fill in both the project name and your feedback description.");
                return;
            }
            
            const targetMember = (appTeamData.committeeMembers || []).find(m => m.id === targetSelect.value);
            if (!targetMember) return;
            
            const newReview = {
                id: "review-" + Date.now(),
                fromMemberId: currentLoggedInMember.id,
                fromMemberName: currentLoggedInMember.name,
                toMemberId: targetMember.id,
                toMemberName: targetMember.name,
                project: projectInput.value.trim(),
                rating: starsVal,
                description: descInput.value.trim(),
                createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
            };
            
            if (!Array.isArray(appTeamData.peerRatings)) appTeamData.peerRatings = [];
            appTeamData.peerRatings.unshift(newReview);
            saveTeamData();
            sendMemberActionToBackend({ action: 'peer_rating', review: newReview });
            playClickSound();
            
            projectInput.value = "";
            descInput.value = "";
            setStars(5);
            
            const feedback = document.getElementById("peer-rating-feedback");
            if (feedback) {
                feedback.style.display = "block";
                setTimeout(() => { feedback.style.display = "none"; }, 4000);
            }
            renderMemberRatingsTab();
        });
    }
    
    // Member Portal Leaderboard Search Filter
    const memberLeaderboardSearch = document.getElementById("member-portal-leaderboard-search");
    if (memberLeaderboardSearch) {
        memberLeaderboardSearch.addEventListener("input", function() {
            if (typeof renderMemberPortalLeaderboard === 'function') {
                renderMemberPortalLeaderboard(this.value);
            }
        });
    }

    // Member Portal Fullscreen Toggle
    const btnMemberFullscreen = document.getElementById("btn-member-fullscreen");
    const memberCardContainer = document.getElementById("member-portal-card-container");
    const memberFullscreenIcon = document.getElementById("member-fullscreen-icon");
    if (btnMemberFullscreen && memberCardContainer) {
        btnMemberFullscreen.addEventListener("click", () => {
            const isFull = memberCardContainer.classList.toggle("is-fullscreen");
            if (memberFullscreenIcon) memberFullscreenIcon.textContent = isFull ? "🗗" : "⛶";
            if (isFull) {
                if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                }
            } else {
                if (document.exitFullscreen && document.fullscreenElement) {
                    document.exitFullscreen().catch(() => {});
                }
            }
            playClickSound();
        });

        document.addEventListener("fullscreenchange", () => {
            if (!document.fullscreenElement && memberCardContainer.classList.contains("is-fullscreen")) {
                memberCardContainer.classList.remove("is-fullscreen");
                if (memberFullscreenIcon) memberFullscreenIcon.textContent = "⛶";
            }
        });
    }

    // Close / Logout buttons
    const btnClosePortal = document.getElementById("btn-close-member-portal");
    if (btnClosePortal) btnClosePortal.addEventListener("click", closeMemberPortal);
    
    const btnLogout = document.getElementById("btn-member-logout");
    if (btnLogout) btnLogout.addEventListener("click", closeMemberPortal);
}

async function openTeamLoginPrompt() {
    if (!isStandaloneAdminPage() && auth && auth.currentUser && !hasHydratedPortalData && isHttpOrigin()) {
        const backendResult = await fetchPortalDataFromBackend(auth.currentUser);
        if (backendResult && backendResult.role === 'admin') {
            isServerVerifiedAdmin = true;
            openAdminMasterConsole();
            return;
        }
        if (backendResult && backendResult.error === 'portal_locked') {
            currentLoggedInMember = null;
            await auth.signOut().catch(() => {});
            const btnTeam = document.getElementById("btn-team-login-trigger");
            if (btnTeam) {
                const label = btnTeam.querySelector(".nav-label");
                if (label) label.textContent = "Team Login";
                btnTeam.style.borderColor = "";
            }
        } else if (backendResult && backendResult.member && !backendResult.member.portalLocked) {
            currentLoggedInMember = backendResult.member;
            const btnTeam = document.getElementById("btn-team-login-trigger");
            if (btnTeam) {
                const label = btnTeam.querySelector(".nav-label");
                if (label) label.textContent = `👤 ${backendResult.member.name}`;
                btnTeam.style.borderColor = "#10b981";
            }
            if (typeof renderMemberPortal === 'function') renderMemberPortal();
        }
    }
    if (isAdminModeActive || isServerVerifiedAdmin) {
        openAdminMasterConsole();
        return;
    }
    if (typeof currentLoggedInMember !== 'undefined' && currentLoggedInMember) {
        openMemberPortal(currentLoggedInMember);
        return;
    }
    const teamLoginModal = document.getElementById("team-login-modal");
    if (teamLoginModal) {
        const emailInput = document.getElementById("team-login-email");
        const input = document.getElementById("team-passcode-input");
        const error = document.getElementById("team-passcode-error");
        if (input) input.value = "";
        if (error) error.style.display = "none";
        teamLoginModal.classList.add("active");
        const focusTarget = (emailInput && !emailInput.value.trim()) ? emailInput : input;
        if (focusTarget) {
            setTimeout(() => focusTarget.focus(), 150);
        }
    }
}

function checkHashAccess() {
    if (READ_ONLY_SHOWCASE_MODE) return;
    if (window.location.hash === "#admin" && !isStandaloneAdminPage()) {
        isRedirectingToAdmin = true;
        window.location.assign(getAdminPageUrl());
        return;
    }
    if (window.location.hash === "#team") {
        openTeamLoginPrompt();
        if (window.history && typeof window.history.replaceState === "function") {
            window.history.replaceState(null, null, window.location.pathname + window.location.search);
        }
    }
}

// ==========================================================================
// CERTIFICATE STREAK REWARDS SIMULATOR LADDER
// ==========================================================================
const levels = [
    { name: "Bronze 2", badge: "Bronze Medal Level 2", color: "#cd7f32", class: "bronze" },
    { name: "Bronze 1", badge: "Bronze Medal Level 1", color: "#cd7f32", class: "bronze" },
    { name: "Silver 2", badge: "Silver Medal Level 2", color: "#cbd5e1", class: "silver" },
    { name: "Silver 1", badge: "Silver Medal Level 1", color: "#cbd5e1", class: "silver" },
    { name: "Gold 2", badge: "Gold Medal Level 2", color: "#eab308", class: "gold" },
    { name: "Gold 1", badge: "Gold Medal Level 1 (Max)", color: "#eab308", class: "gold" }
];

let currentLevelIdx = -1; // -1 represents Newcomer
let currentStreak = 0;
let needsReclaim = false;

const ladderVisualizer = document.getElementById("ladder-visualizer");
const btnStreakWin = document.getElementById("btn-streak-win");
const btnStreakLose = document.getElementById("btn-streak-lose");
const btnStreakReset = document.getElementById("btn-streak-reset");
const currLevelName = document.getElementById("curr-level-name");
const streakCount = document.getElementById("streak-count");
const feedEntries = document.getElementById("simulator-feed-entries");

function buildLadder() {
    if (!ladderVisualizer) return;
    ladderVisualizer.innerHTML = "";
    levels.forEach((lvl, idx) => {
        const item = document.createElement("div");
        item.className = `ladder-level ${lvl.class}`;
        item.setAttribute("id", `ladder-lvl-${idx}`);
        item.innerHTML = `
            <div class="level-indicator"></div>
            <span class="level-name">${lvl.name}</span>
            <span class="level-badge">${lvl.badge}</span>
        `;
        
        ladderVisualizer.appendChild(item);
    });
}

function updateLadderUI(actionText, actionType) {
    document.querySelectorAll(".ladder-level").forEach(el => el.classList.remove("active"));
    
    if (currentLevelIdx >= 0) {
        const activeEl = document.getElementById(`ladder-lvl-${currentLevelIdx}`);
        if (activeEl) activeEl.classList.add("active");
        currLevelName.innerText = levels[currentLevelIdx].name;
    } else {
        currLevelName.innerText = "Newcomer";
    }
    
    if (streakCount) streakCount.innerText = currentStreak;
    
    if (actionText && feedEntries) {
        const entry = document.createElement("div");
        entry.className = `feed-entry ${actionType}`;
        entry.innerHTML = `👉 <strong>${actionType.toUpperCase()}:</strong> ${actionText}`;
        feedEntries.appendChild(entry);
        feedEntries.scrollTop = feedEntries.scrollHeight;
    }
}

if (btnStreakWin) {
    btnStreakWin.addEventListener("click", () => {
        if (needsReclaim) {
            needsReclaim = false;
            currentStreak = 1;
            const currentLvl = levels[currentLevelIdx].name;
            updateLadderUI(`Rank reclaimed! You have defended your level: <strong>${currentLvl}</strong>. Streak: ${currentStreak}`, "win");
        } else {
            currentStreak++;
            if (currentLevelIdx < levels.length - 1) {
                currentLevelIdx++;
                const newLvl = levels[currentLevelIdx].name;
                updateLadderUI(`Win streak continues! Promoted to <strong>${newLvl}</strong>. Streak: ${currentStreak}`, "win");
            } else {
                updateLadderUI(`Excellent! Win streak continues at maximum level: <strong>Gold 1</strong>. Streak: ${currentStreak}`, "win");
            }
        }
    });
}

if (btnStreakLose) {
    btnStreakLose.addEventListener("click", () => {
        currentStreak = 0;
        if (currentLevelIdx >= 0) {
            needsReclaim = true;
            const currentLvl = levels[currentLevelIdx].name;
            updateLadderUI(`Defeat! Streak count reset. Win your next match to defend and reclaim your rank of <strong>${currentLvl}</strong>!`, "loss");
        } else {
            updateLadderUI("Challenge lost! Consistent preparation is key. Level remains at Newcomer.", "loss");
        }
    });
}

if (btnStreakReset) {
    btnStreakReset.addEventListener("click", () => {
        currentLevelIdx = -1;
        currentStreak = 0;
        needsReclaim = false;
        if (feedEntries) feedEntries.innerHTML = `<div class="feed-entry init">Welcome to the InteractUp Streak Simulator! Win or lose matches to view our locked progress system in action.</div>`;
        updateLadderUI();
    });
}

// ==========================================================================
// MATCHMAKER INTERACTIVE QUIZ
// ==========================================================================
let quizAnswers = {};

document.querySelectorAll(".quiz-step").forEach(step => {
    const stepNum = step.getAttribute("data-step");
    step.querySelectorAll(".quiz-option-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            const ans = this.getAttribute("data-answer");
            if (stepNum === "1") {
                quizAnswers.profile = ans;
                goToQuizStep(2);
            } else if (stepNum === "2") {
                quizAnswers.priority = ans;
                goToQuizStep(3);
            } else if (stepNum === "3") {
                quizAnswers.commitment = ans;
                quizAnswers.complete = true;
                goToQuizStep("results");
                renderQuizResults();
            }
        });
    });
});

function goToQuizStep(stepId) {
    document.querySelectorAll(".quiz-step").forEach(el => el.classList.remove("active"));
    const nextStep = document.getElementById(`quiz-step-${stepId}`);
    if (nextStep) nextStep.classList.add("active");
    
    const progressEl = document.getElementById("quiz-progress");
    if (progressEl) {
        if (stepId === 1) progressEl.style.width = "0%";
        else if (stepId === 2) progressEl.style.width = "33%";
        else if (stepId === 3) progressEl.style.width = "66%";
        else if (stepId === "results") progressEl.style.width = "100%";
    }
}

function renderQuizResults() {
    const listContainer = document.getElementById("quiz-recommendations-list");
    if (!listContainer) return;
    
    listContainer.innerHTML = "";
    let matchedIds = [];
    
    const profile = quizAnswers.profile;
    const priority = quizAnswers.priority;
    
    if (priority === "speaking") {
        matchedIds = ["fluency-sessions", "weekend-sessions", "theatre-group"];
    } else if (priority === "branding") {
        matchedIds = ["linkedin-branding", "mind-nutrients"];
    } else if (priority === "friendship") {
        matchedIds = ["connect-circle", "interactup-social", "theatre-group"];
    } else {
        if (profile === "student") {
            matchedIds = ["fluency-sessions", "weekend-sessions", "connect-circle"];
        } else if (profile === "mba-ca") {
            matchedIds = ["linkedin-branding", "mind-nutrients"];
        } else if (profile === "founder") {
            matchedIds = ["startup-group", "blueprint-syndicate", "linkedin-branding"];
        } else {
            matchedIds = ["connect-circle", "weekend-sessions"];
        }
    }
    
    const matches = initiativesData.filter(item => matchedIds.includes(item.id));
    
    matches.forEach(item => {
        const itemEl = document.createElement("div");
        itemEl.className = "rec-card glass";
        itemEl.innerHTML = `
            <div class="rec-card-header">
                <h4>${item.name}</h4>
                <span class="init-badge ${item.costType === "free" ? "badge-free" : "badge-paid"}">${item.cost}</span>
            </div>
            <p>${item.desc} (Commitment: ${item.duration})</p>
            <a href="${item.applyUrl}" target="_blank" class="btn btn-secondary btn-sm">Quick Register</a>
        `;
        listContainer.appendChild(itemEl);
    });
    
    attachSoundToButtons();
}

const btnQuizRestart = document.getElementById("btn-quiz-restart");
if (btnQuizRestart) {
    btnQuizRestart.addEventListener("click", () => {
        quizAnswers = {};
        goToQuizStep(1);
    });
}

// ==========================================================================
// CENTRAL APPLICATION PORTAL COMPILER
// ==========================================================================
const portalGrid = document.getElementById("forms-portal-container");

function renderPortal() {
    if (!portalGrid) return;
    portalGrid.innerHTML = "";
    
    const formsList = [
        { name: "InteractUp WhatsApp Official", desc: "Main entry point to communicate, interact and join weekend debates.", icon: "💬", url: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0" },
        { name: "Connect Circle Registration", desc: "Join curated emotional wellness circles of 10-12 peers.", icon: "🤍", url: "https://forms.gle/EJ5njy2RpcLyCZdo7" },
        { name: "Certified Fluency Coaching", desc: "Secure your place in Shweta Shukla's weekly 4-person coaching.", icon: "🗣", url: "https://forms.gle/SZy3e6jAoV2F4b1NA" },
        { name: "LinkedIn Personal Branding", desc: "Paid lifetime access to accelerate reach and network selflessly.", icon: "🚀", url: "https://lnkd.in/dD9iUi76" },
        { name: "Mind Nutrients Peer Network", desc: "Apply to the invite-only weekly hard-skills micro-sharing network.", icon: "🧠", url: "https://forms.gle/HPDf9FKAobU9k91t7" },
        { name: "Blueprint Syndicate Partners", desc: "Apply to co-create business ideas and co-lead startup projects.", icon: "📊", url: "https://forms.gle/HYiU5XBBmQqhFTzx6" },
        { name: "Weirdo Theatre Collective", desc: "Volunteer for writing, script-reading and live acting meetups.", icon: "🎭", url: "https://forms.gle/PW6s6u4vn4RMKpxs8" },
        { name: "Professionals Network (City Meetups)", desc: "Submit details to join local working-professional city networking meetups across all fields.", icon: "💼", url: "https://forms.gle/VrsZXdP883nYTSEh6" },
        { name: "Professionals Network (Corporate & Referrals)", desc: "Submit details to unlock cross-industry corporate chapters and referrals across every domain.", icon: "👔", url: "https://forms.gle/LbWEk6DzjZNLBHP2A" }
    ];
    
    formsList.forEach((frm, idx) => {
        const card = document.createElement("div");
        card.className = "portal-card glass reveal-on-scroll";
        card.innerHTML = `
            <div class="portal-card-header">
                <h3>${frm.name}</h3>
            </div>
            <p>${frm.desc}</p>
            <a href="${frm.url}" target="_blank" class="btn btn-outline btn-sm" id="btn-portal-go-${idx}">Apply / Open Form</a>
        `;
        
        portalGrid.appendChild(card);
    });
}

// ==========================================================================
// 🌟 3D LOADER PARTICLE ENGINE (Spiraling Growth & Happy Hues Visualizer)
// ==========================================================================
const loaderCanvas = document.getElementById("loader-3d-canvas");
const loaderCtx = loaderCanvas ? loaderCanvas.getContext("2d") : null;
let loaderPoints = [];
let loaderTimer = null;
let loaderSpinAngle = 0;

class LoaderNode {
    constructor(id) {
        this.id = id;
        this.theta = (id / 120) * 10 * Math.PI;
        this.heightOffset = (id / 120) * 200 - 100;
        this.radius = 45;
        this.colorType = (id % 2 === 0) ? "gold" : "rose";
    }
}

function initLoaderEngine() {
    if (!loaderCanvas || !loaderCtx) return;
    loaderPoints = [];
    for (let i = 0; i < 120; i++) {
        loaderPoints.push(new LoaderNode(i));
    }
}

function start3DLoaderEngine() {
    if (!loaderCanvas || !loaderCtx) return;
    
    const dpr = window.devicePixelRatio || 1;
    loaderCanvas.width = window.innerWidth * dpr;
    loaderCanvas.height = window.innerHeight * dpr;
    loaderCtx.scale(dpr, dpr);
    
    initLoaderEngine();
    animateLoader3D();
}

function animateLoader3D() {
    const width = loaderCanvas.width / (window.devicePixelRatio || 1);
    const height = loaderCanvas.height / (window.devicePixelRatio || 1);
    
    loaderCtx.clearRect(0, 0, width, height);
    
    const centerX = width / 2;
    const centerY = height / 2;
    
    loaderSpinAngle += 0.015;
    
    const focal = 180;
    
    const sorted = loaderPoints.map(p => {
        const offset = (p.id % 2 === 0) ? 0 : Math.PI;
        const currentAngle = p.theta + loaderSpinAngle + offset;
        
        const x3d = p.radius * Math.cos(currentAngle);
        const y3d = p.heightOffset + Math.sin(loaderSpinAngle * 2.5 + p.id * 0.08) * 12;
        const z3d = p.radius * Math.sin(currentAngle);
        
        const scale = focal / (focal + z3d);
        const projX = x3d * scale + centerX;
        const projY = y3d * scale + centerY;
        
        return {
            x: projX,
            y: projY,
            scale: scale,
            depth: z3d,
            color: p.colorType
        };
    }).sort((a, b) => b.depth - a.depth);
    
    sorted.forEach(p => {
        const size = Math.max(0.8, p.scale * 3.5);
        const opacity = Math.min(1.0, Math.max(0.15, p.scale * 0.8));
        
        let color = `rgba(234, 179, 8, ${opacity})`;
        if (p.color === "rose") {
            color = `rgba(244, 63, 94, ${opacity})`;
        }
        
        loaderCtx.beginPath();
        loaderCtx.arc(p.x, p.y, size, 0, Math.PI * 2);
        loaderCtx.fillStyle = color;
        loaderCtx.fill();
    });
    
    loaderTimer = requestAnimationFrame(animateLoader3D);
}

function stop3DLoaderEngine() {
    if (loaderTimer) {
        cancelAnimationFrame(loaderTimer);
        loaderTimer = null;
    }
}

// ==========================================================================
// 🔮 DYNAMIC 3D HOLOGRAM VIDEO SIMULATOR ENGINE (Hero Interactive Scene)
// ==========================================================================
function initHeroHologramSimulator() {
    const canvas = document.getElementById("hero-hologram-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    const bubble = document.querySelector(".hologram-bubble");
    const questionText = document.getElementById("holo-question");
    const subText = document.getElementById("holo-sub");
    
    if (!canvas || !ctx) return;
    
    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    setTimeout(resizeCanvas, 100);
    
    const slides = [
        { 
            question: "Do you want to make friends? 🤍", 
            sub: "Connect with genuine, supportive student builders in curated wellness circles.", 
            shape: "heart", 
            color: [234, 179, 8] // gold/yellow
        },
        { 
            question: "Want to improve public speaking? 🗣", 
            sub: "Crush stage anxiety and speaking fear in Mrs. Shweta Shukla's small-group fluency sessions.", 
            shape: "wave", 
            color: [6, 182, 212] // cyan
        },
        { 
            question: "Ready to eliminate stage fear? 🔥", 
            sub: "Join our weekend active debates, impromptu games, and certified showcases.", 
            shape: "star", 
            color: [234, 179, 8] // gold
        },
        { 
            question: "Looking for organic networking? 🤝", 
            sub: "Exchange referrals, operations skills, and build zero-ego career alliances.", 
            shape: "grid", 
            color: [6, 182, 212] // cyan
        }
    ];
    
    let currentSlideIdx = 0;
    let currentColor = [234, 179, 8];
    let time = 0;
    
    const particles = [];
    for (let i = 0; i < 40; i++) {
        particles.push({
            x: 0,
            y: 0,
            speedY: Math.random() * 0.7 + 0.4,
            speedX: Math.random() * 0.4 - 0.2,
            size: Math.random() * 2 + 1,
            angle: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.05,
            radDist: Math.random() * 25,
            opacity: Math.random() * 0.6 + 0.4
        });
    }
    
    function transitionToSlide(idx) {
        if (!bubble) return;
        currentSlideIdx = idx;
        
        const bgSlides = document.querySelectorAll(".holo-slide");
        bgSlides.forEach((slide, sIdx) => {
            if (sIdx === idx) slide.classList.add("active");
            else slide.classList.remove("active");
        });
        
        bubble.classList.remove("animate-in");
        
        setTimeout(() => {
            const slide = slides[currentSlideIdx];
            if (questionText) questionText.innerText = slide.question;
            if (subText) subText.innerText = slide.sub;
            bubble.classList.add("animate-in");
        }, 400);
    }
    
    setInterval(() => {
        let nextIdx = currentSlideIdx + 1;
        if (nextIdx >= slides.length) nextIdx = 0;
        transitionToSlide(nextIdx);
    }, 4500);
    
    setTimeout(() => {
        if (bubble) bubble.classList.add("animate-in");
    }, 500);
    
    let mouse = { x: null, y: null };
    canvas.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });
    canvas.addEventListener("mouseleave", () => {
        mouse.x = null;
        mouse.y = null;
    });
    
    function drawScene() {
        const homePanel = document.getElementById("view-home");
        if (document.hidden || (homePanel && !homePanel.classList.contains("active"))) {
            setTimeout(() => requestAnimationFrame(drawScene), 250);
            return;
        }
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.width / dpr;
        const h = canvas.height / dpr;
        
        ctx.clearRect(0, 0, w, h);
        time += 0.015;
        
        const activeSlide = slides[currentSlideIdx];
        const targetColor = activeSlide.color;
        
        currentColor[0] += (targetColor[0] - currentColor[0]) * 0.05;
        currentColor[1] += (targetColor[1] - currentColor[1]) * 0.05;
        currentColor[2] += (targetColor[2] - currentColor[2]) * 0.05;
        
        const colorStr = `rgb(${Math.round(currentColor[0])}, ${Math.round(currentColor[1])}, ${Math.round(currentColor[2])})`;
        const rgbaStr = (op) => `rgba(${Math.round(currentColor[0])}, ${Math.round(currentColor[1])}, ${Math.round(currentColor[2])}, ${op})`;
        
        const centerX = w / 2;
        const centerY = h * 0.52;
        const tableRadiusX = 90;
        const tableRadiusY = 32;
        
        const floorGlow = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, tableRadiusX * 1.5);
        floorGlow.addColorStop(0, rgbaStr(0.15));
        floorGlow.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, tableRadiusX * 1.5, tableRadiusY * 1.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = floorGlow;
        ctx.fill();
        
        const sofaRadiusX = 140;
        const sofaRadiusY = 50;
        
        const peers = [
            { angle: 0, label: "Student" },
            { angle: Math.PI / 3, label: "Founder" },
            { angle: (2 * Math.PI) / 3, label: "Scholar" },
            { angle: Math.PI, label: "Builder" },
            { angle: (4 * Math.PI) / 3, label: "Creative" },
            { angle: (5 * Math.PI) / 3, label: "Peer" }
        ];
        
        peers.forEach((peer, i) => {
            const breathing = Math.sin(time * 2 + i) * 1.5;
            const px = centerX + sofaRadiusX * Math.cos(peer.angle);
            const py = centerY + sofaRadiusY * Math.sin(peer.angle) + breathing;
            
            ctx.beginPath();
            ctx.ellipse(px, py + 8, 16, 8, 0, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(15, 23, 42, 0.4)";
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = "rgba(15, 23, 42, 0.9)";
            ctx.stroke();
            
            ctx.beginPath();
            ctx.arc(px, py - 4, 9, 0, Math.PI * 2);
            ctx.fillStyle = i % 2 === 0 ? "rgba(15, 23, 42, 0.85)" : "#f8fafc";
            ctx.fill();
            ctx.stroke();
            
            ctx.beginPath();
            ctx.ellipse(px, py + 6, 12, 5, 0, 0, Math.PI * 2);
            ctx.fillStyle = i % 2 === 0 ? "rgba(15, 23, 42, 0.85)" : "#cbd5e1";
            ctx.fill();
            ctx.stroke();
            
            ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
            ctx.font = "bold 8px var(--font-heading)";
            ctx.textAlign = "center";
            ctx.fillText(peer.label, px, py - 18);
        });
        
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, tableRadiusX, tableRadiusY, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#1e293b";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "rgba(15, 23, 42, 1)";
        ctx.stroke();
        
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, tableRadiusX * 0.75, tableRadiusY * 0.75, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#0f172a";
        ctx.fill();
        ctx.strokeStyle = colorStr;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        
        const beamHeight = h * 0.38;
        const beamTopWidth = 135;
        
        const beamGrad = ctx.createLinearGradient(centerX, centerY, centerX, centerY - beamHeight);
        beamGrad.addColorStop(0, rgbaStr(0.22));
        beamGrad.addColorStop(0.3, rgbaStr(0.12));
        beamGrad.addColorStop(1, "transparent");
        
        ctx.beginPath();
        ctx.moveTo(centerX - tableRadiusX * 0.6, centerY);
        ctx.lineTo(centerX + tableRadiusX * 0.6, centerY);
        ctx.lineTo(centerX + beamTopWidth, centerY - beamHeight);
        ctx.lineTo(centerX - beamTopWidth, centerY - beamHeight);
        ctx.closePath();
        ctx.fillStyle = beamGrad;
        ctx.fill();
        
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgbaStr(0.08);
        ctx.beginPath();
        ctx.moveTo(centerX - tableRadiusX * 0.6, centerY);
        ctx.lineTo(centerX - beamTopWidth, centerY - beamHeight);
        ctx.moveTo(centerX + tableRadiusX * 0.6, centerY);
        ctx.lineTo(centerX + beamTopWidth, centerY - beamHeight);
        ctx.stroke();
        
        const holoY = centerY - beamHeight * 0.75;
        ctx.save();
        ctx.translate(centerX, holoY);
        
        const floatOffset = Math.sin(time * 3) * 6;
        ctx.translate(0, floatOffset);
        
        ctx.strokeStyle = colorStr;
        ctx.lineWidth = 2.5;
        
        if (activeSlide.shape === "heart") {
            ctx.scale(0.85, 0.85);
            ctx.beginPath();
            for (let angle = 0; angle < Math.PI * 2; angle += 0.05) {
                const x = 16 * Math.pow(Math.sin(angle), 3) * 1.5;
                const y = -(13 * Math.cos(angle) - 5 * Math.cos(2*angle) - 2 * Math.cos(3*angle) - Math.cos(4*angle)) * 1.5;
                if (angle === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fillStyle = rgbaStr(0.1);
            ctx.fill();
            ctx.stroke();
        } else if (activeSlide.shape === "wave") {
            ctx.scale(1.3, 0.55);
            for (let r = 10; r <= 38; r += 9) {
                const currentRadius = (r + time * 15) % 38;
                ctx.beginPath();
                ctx.arc(0, 0, currentRadius, 0, Math.PI * 2);
                ctx.strokeStyle = rgbaStr((1 - currentRadius / 38) * 0.9);
                ctx.stroke();
            }
        } else if (activeSlide.shape === "star") {
            ctx.rotate(time);
            ctx.beginPath();
            const points = 5;
            for (let i = 0; i < points * 2; i++) {
                const r = i % 2 === 0 ? 32 : 14;
                const angle = (i * Math.PI) / points;
                const x = r * Math.cos(angle);
                const y = r * Math.sin(angle);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fillStyle = rgbaStr(0.1);
            ctx.fill();
            ctx.stroke();
        } else if (activeSlide.shape === "grid") {
            ctx.scale(1, 0.8);
            const gridNodes = [];
            const segments = 5;
            for (let i = 0; i < segments; i++) {
                const angle = (i / segments) * Math.PI * 2 + time * 0.5;
                gridNodes.push({
                    x: Math.cos(angle) * 28,
                    y: Math.sin(angle * 1.5) * 18
                });
            }
            
            ctx.lineWidth = 1;
            ctx.strokeStyle = rgbaStr(0.35);
            for (let i = 0; i < gridNodes.length; i++) {
                for (let j = i + 1; j < gridNodes.length; j++) {
                    ctx.beginPath();
                    ctx.moveTo(gridNodes[i].x, gridNodes[i].y);
                    ctx.lineTo(gridNodes[j].x, gridNodes[j].y);
                    ctx.stroke();
                }
            }
            
            ctx.fillStyle = colorStr;
            gridNodes.forEach(node => {
                ctx.beginPath();
                ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 1;
                ctx.stroke();
            });
        }
        
        ctx.restore();
        
        particles.forEach((p, idx) => {
            p.angle += p.rotSpeed;
            const baseY = centerY - (p.opacity * beamHeight);
            let px = centerX + Math.cos(p.angle) * p.radDist * (1.2 * p.opacity);
            let py = baseY + floatOffset * 0.5;
            
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fillStyle = rgbaStr(p.opacity * (1 - (centerY - py) / beamHeight));
            ctx.fill();
            
            p.opacity -= 0.003;
            if (p.opacity <= 0) {
                p.opacity = 1.0;
                p.radDist = Math.random() * 25;
            }
        });
        
        if (mouse.x !== null && mouse.y !== null) {
            ctx.beginPath();
            ctx.arc(mouse.x, mouse.y, 14, 0, Math.PI * 2);
            ctx.fillStyle = rgbaStr(0.08);
            ctx.fill();
        }
        
        requestAnimationFrame(drawScene);
    }
    
    drawScene();
}

// ==========================================================================
// 🎙️ FEATURE 1: 30-SECOND MICRO-SPEAKER BOOTH ENGINE
// ==========================================================================
let speakerBoothTimer = null;
let speakerBoothAudioCtx = null;
let speakerBoothAnalyser = null;
let speakerBoothStream = null;
let speakerBoothWaveTimer = null;

const genZTopics = [
    "Why pineapple on pizza is a masterclass in corporate casing strategy",
    "How to explain LinkedIn personal branding to your traditional grandmother",
    "Should standard university degrees be replaced by startup casing chapter matches?",
    "Why making friends at a wellness lounge beats transactional professional networking",
    "How impromptu public speaking conquered my stage fear in less than 3 days",
    "The operations strategy behind running a viral virtual Gen-Z community hub",
    "Why soft skills and emotional wellness are the ultimate modern hard skills",
    "If you had to launch a startup with the peer sitting next to you, what would you co-create?",
    "Why students across every branch should dump transactional card-swapping for authentic wellness chapter circles",
    "How modern theatre and script-reading help builders overcome speaking anxiety"
];

// Advanced Semantic Coherence & Anti-Parroting Knowledge Engine
const STOP_WORDS_SET = new Set([
    "why", "how", "should", "the", "and", "for", "with", "than", "this", "that", "you", "your", 
    "what", "less", "more", "into", "next", "under", "been", "from", "most", "over", "are", 
    "can", "our", "all", "is", "a", "an", "in", "to", "of", "on", "by", "at", "my", "his", "her",
    "their", "its", "it", "we", "they", "i", "me", "us", "them", "he", "she", "was", "were", 
    "be", "being", "have", "has", "had", "do", "does", "did", "but", "so", "if", "or", "as",
    "because", "very", "just", "now", "then", "there", "here", "also", "too", "any", "some",
    "would", "could", "will", "shall", "about", "above", "below", "between", "both", "each", "few"
]);

const UNIVERSAL_COMMUNICATION_CONCEPTS = [
    "speak", "speaking", "speech", "talk", "talking", "express", "expression", "expressing",
    "communicate", "communication", "communicating", "interpersonal", "confidence", "confident",
    "fear", "anxiety", "nervous", "nervousness", "articulate", "articulation", "voice", "vocal",
    "message", "audience", "conversation", "conversations", "practice", "practicing", "skill", "skills",
    "learn", "learning", "improve", "improving", "improvement", "art", "heart", "mindset", "connect",
    "connection", "relationship", "relationships", "impact", "perspective", "perspectives", "idea", "ideas",
    "share", "sharing", "presentation", "presenting", "pitch", "pitching", "influence", "presence"
];

const COMPREHENSIVE_TOPIC_KNOWLEDGE = {
    "pizza": {
        domainTerms: [
            "customer", "market", "product", "taste", "flavor", "sweet", "savory", "topping", "decision", 
            "polarizing", "risk", "bold", "choice", "divide", "brand", "controversial", "consumer", "opinion", 
            "stand", "differentiate", "segment", "loyalty", "preference", "pineapple", "crust", "strategy", 
            "casing", "consulting", "marketing", "audience", "debate", "positioning", "target"
        ],
        alienKeywords: ["cricket", "football", "gym", "workout", "hospital", "doctor"],
        disconnectPhrases: ["not related", "no sense", "unrelated", "nothing to do", "dont know", "don't know", "makes no sense", "is not related", "are not related"]
    },
    "grandmother": {
        domainTerms: [
            "explain", "family", "elder", "social media", "internet", "profile", "post", "posts", "career", 
            "job", "opportunity", "reputation", "community", "resume", "company", "recruit", "network", 
            "networking", "modern", "workplace", "story", "trust", "generation", "grandma", "relatives", 
            "values", "word of mouth", "digital", "platform", "online", "professional"
        ],
        alienKeywords: ["cooking", "cook", "recipe", "kitchen", "bake", "baking", "eat", "eating", "delicious", "tasty", "resort", "hotel"],
        allowedAnalogyPhrases: ["like", "metaphor", "analogy", "as if", "recipe for success", "secret sauce"],
        disconnectPhrases: ["not related", "no sense", "unrelated", "nothing to do", "dont know", "don't know", "makes no sense", "is not related", "are not related"]
    },
    "university": {
        domainTerms: [
            "practical", "skills", "real world", "job", "career", "learning", "theory", "knowledge", 
            "employment", "industry", "experience", "replace", "curriculum", "traditional", "value", 
            "worth", "waste", "future", "degree", "degrees", "college", "portfolio", "showcase", "hire", 
            "hiring", "talent", "proof of work", "projects", "practicality"
        ],
        alienKeywords: ["cooking", "recipe", "kitchen", "fashion", "makeup"],
        disconnectPhrases: ["not related", "no sense", "unrelated", "nothing to do", "makes no sense", "is not related"]
    },
    "wellness lounge": {
        domainTerms: [
            "authentic", "people", "bonds", "mental", "support", "vulnerable", "genuine", "friend", 
            "friendship", "relationship", "talk", "community", "human", "heart", "safe", "pressure", 
            "judgment", "conversations", "networking", "transactional", "business cards", "burnout", 
            "stress", "empathy", "wellbeing", "listen", "listening", "unwind", "belonging"
        ],
        alienKeywords: ["cryptocurrency", "blockchain", "bitcoin", "trading", "stocks"],
        disconnectPhrases: ["not related", "no sense", "unrelated", "nothing to do", "makes no sense", "is not related"]
    },
    "stage fear": {
        domainTerms: [
            "audience", "voice", "hands", "shaking", "nervous", "anxiety", "butterflies", "mic", 
            "breathe", "breathing", "words", "confidence", "fluent", "practice", "overcome", "scared", 
            "terrified", "shyness", "courage", "mind", "adrenaline", "stage", "freeze", "freezing", 
            "panic", "preparation", "exposure", "comfort zone", "spotlight"
        ],
        alienKeywords: ["cooking", "recipe", "crypto", "coding", "software"],
        disconnectPhrases: ["not related", "no sense", "unrelated", "nothing to do", "makes no sense", "is not related"]
    },
    "viral": {
        domainTerms: [
            "growth", "members", "engagement", "algorithm", "content", "reach", "platform", "online", 
            "retention", "scale", "community", "moderation", "events", "discord", "whatsapp", "culture", 
            "gen-z", "student", "campus", "ambassador", "word of mouth", "hype", "network effect", "funnel"
        ],
        alienKeywords: ["hospital", "surgery", "medicine", "doctor"],
        disconnectPhrases: ["not related", "no sense", "unrelated", "nothing to do", "makes no sense", "is not related"]
    },
    "soft skills": {
        domainTerms: [
            "empathy", "communication", "listening", "leadership", "eq", "interpersonal", "teamwork", 
            "feelings", "human", "negotiation", "collaboration", "workplace", "career", "success", 
            "future", "artificial intelligence", "ai", "moat", "automation", "robots", "uniquely human", 
            "adaptability", "critical thinking", "persuasion"
        ],
        alienKeywords: ["cooking", "football", "cricket", "gaming"],
        disconnectPhrases: ["not related", "no sense", "unrelated", "nothing to do", "makes no sense", "is not related"]
    },
    "co-create": {
        domainTerms: [
            "founder", "company", "problem", "solution", "product", "market", "customer", "build", 
            "money", "revenue", "partner", "team", "app", "service", "solve", "venture", "industry", 
            "prototype", "mvp", "ideation", "startup", "brainstorm", "complimentary", "execution", "pitch"
        ],
        alienKeywords: ["cooking", "cricket", "astrology", "horoscope"],
        disconnectPhrases: ["not related", "no sense", "unrelated", "nothing to do", "makes no sense", "is not related"]
    },
    "card-swapping": {
        domainTerms: [
            "corporate", "career", "human", "authentic", "connections", "network", "friend", "support", 
            "pressure", "exams", "placement", "internship", "business cards", "mental", "wellness", 
            "peers", "engineering", "medical", "law", "management", "hustle", "burnout", "rat race", "sanity", "circle", "balance"
        ],
        alienKeywords: ["cooking", "cricket", "football", "gaming"],
        disconnectPhrases: ["not related", "no sense", "unrelated", "nothing to do", "makes no sense", "is not related"]
    },
    "theatre": {
        domainTerms: [
            "acting", "drama", "voice", "projection", "role", "character", "rehearse", "rehearsal", 
            "stage", "presence", "body language", "expression", "express", "script", "fear", "vocal", 
            "performer", "speak", "speaking", "speech", "talk", "interpersonal", "skills", "skill", 
            "anxiety", "builder", "builders", "confidence", "art", "heart", "dialogue", "improv", 
            "impromptu", "audience", "inculcate", "empathy", "storytelling", "overcome"
        ],
        alienKeywords: ["crypto", "coding", "finance", "accounting"],
        disconnectPhrases: ["not related", "no sense", "unrelated", "nothing to do", "makes no sense", "is not related"]
    }
};

const ABSURD_PATTERNS = [
    { pattern: /\beat\s+(linkedin|software|internet|crypto|ai|algorithm|cloud|corporate|pitch|branding|website|network)\b/i, label: "consuming abstract digital entity" },
    { pattern: /\b(eat|eating|ate|chew|chewing)\s+(linkedin|technology|facebook|twitter|instagram|reddit|google)\b/i, label: "eating technology" },
    { pattern: /\b(i\s+love\s+you|marry\s+me|kiss\s+me|love\s+you)\b/i, label: "inappropriate non-sequitur expression of romance" },
    { pattern: /\b(sauce\s+is\s+masterclass|masterclass\s+is\s+sauce|pizza\s+is\s+corporate)\b/i, label: "absurd circular equating" },
    { pattern: /\b(bla\s+bla|blah\s+blah|yada\s+yada|gibberish|nonsense)\b/i, label: "filler babble" }
];

function analyzeSpeechCoherence(speechText, activeTopic) {
    if (!speechText || speechText.trim().length === 0) {
        return { isCoherent: false, reason: "SILENCE", detail: "No speech detected.", score: 0 };
    }

    const lowerSpeech = speechText.toLowerCase();
    const cleanSpeech = lowerSpeech.replace(/[^\w\s]/g, ' ');
    const speechWords = cleanSpeech.split(/\s+/).filter(w => w.length > 0);
    const wordCount = speechWords.length;

    // Identify topic key
    let knowledge = null;
    for (const [key, data] of Object.entries(COMPREHENSIVE_TOPIC_KNOWLEDGE)) {
        if (activeTopic.toLowerCase().includes(key)) {
            knowledge = data;
            break;
        }
    }

    // Isolate prompt title content words
    const titleContentWords = activeTopic.toLowerCase().replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 2 && !STOP_WORDS_SET.has(w));

    // Parroting analysis
    let titleMatches = 0;
    const nonTitleContentWords = [];
    speechWords.forEach(w => {
        if (titleContentWords.includes(w)) {
            titleMatches++;
        } else if (!STOP_WORDS_SET.has(w) && w.length > 2) {
            nonTitleContentWords.push(w);
        }
    });
    const parrotRatio = wordCount > 0 ? (titleMatches / wordCount) : 0;
    const uniqueNonTitle = new Set(nonTitleContentWords).size;

    // 1. Direct Absurdity / Nonsense Pattern Check
    for (const item of ABSURD_PATTERNS) {
        if (item.pattern.test(lowerSpeech)) {
            const matched = lowerSpeech.match(item.pattern)[0];
            return {
                isCoherent: false,
                reason: "ABSURD_STATEMENT",
                title: "⚠️ ILLOGICAL / NONSENSICAL STATEMENT",
                detail: `Your speech contained an illogical or absurd statement ('${matched}'). Impromptu speaking evaluates genuine reasoning and realistic examples, not nonsensical juxtapositions.`,
                score: 0
            };
        }
    }

    // 2. Disconnect phrases check ("not related", "no sense", etc.)
    const universalDisconnect = ["not related", "no sense", "unrelated", "nothing to do", "dont know", "don't know", "is not related", "are not related", "makes no sense"];
    for (const phrase of universalDisconnect) {
        if (lowerSpeech.includes(phrase)) {
            return {
                isCoherent: false,
                reason: "DISCONNECT_EXPRESSED",
                title: "⚠️ CONFLICT DETECTED: 'NOT RELATED'",
                detail: `You stated that the concepts are '${phrase}', rather than developing an argument that connects them. An impromptu speaker must build a persuasive bridge between the prompt ideas.`,
                score: 0
            };
        }
    }

    // 3. Parroting without substance check
    if (parrotRatio > 0.45 && uniqueNonTitle < 3) {
        return {
            isCoherent: false,
            reason: "PARROTING_WITHOUT_SUBSTANCE",
            title: "⚠️ SURFACE PARROTING DETECTED (NO ARGUMENT)",
            detail: `You repeated prompt keywords (${titleContentWords.slice(0, 4).map(w => `"${w}"`).join(', ')}), but did not provide any substantive reasoning, arguments, or domain insights. Merely echoing the topic does not earn speech points.`,
            score: 0
        };
    }

    // 4. Match Topic Domain Terms + Universal Communication Concepts
    const matchedDomain = new Set();
    const matchedCommunication = new Set();
    const matchedTitle = new Set();

    titleContentWords.forEach(tw => {
        if (speechWords.includes(tw)) matchedTitle.add(tw);
    });

    if (knowledge && knowledge.domainTerms) {
        knowledge.domainTerms.forEach(term => {
            if (term.includes(' ') && lowerSpeech.includes(term)) {
                matchedDomain.add(term);
                return;
            }
            const found = speechWords.some(w => {
                if (w === term) return true;
                if (w.length >= 4 && term.length >= 4) {
                    const root = term.substring(0, 4);
                    if (w.startsWith(root) || term.startsWith(w.substring(0, 4))) return true;
                }
                return false;
            });
            if (found) matchedDomain.add(term);
        });
    }

    UNIVERSAL_COMMUNICATION_CONCEPTS.forEach(term => {
        const found = speechWords.some(w => {
            if (w === term) return true;
            if (w.length >= 4 && term.length >= 4) {
                const root = term.substring(0, 4);
                if (w.startsWith(root) || term.startsWith(w.substring(0, 4))) return true;
            }
            return false;
        });
        if (found) matchedCommunication.add(term);
    });

    const totalSubstantiveMatches = new Set([...matchedDomain, ...matchedCommunication, ...matchedTitle]);
    const substantiveCount = totalSubstantiveMatches.size;

    // 5. Alien Domain Incongruity Check
    if (knowledge && knowledge.alienKeywords) {
        const foundAlien = knowledge.alienKeywords.filter(k => lowerSpeech.includes(k));
        const allowedAnalogy = (knowledge.allowedAnalogyPhrases || []).some(p => lowerSpeech.includes(p));
        if (foundAlien.length >= 2 && !allowedAnalogy) {
            return {
                isCoherent: false,
                reason: "OFF_DOMAIN_INTRUSION",
                title: "⚠️ IRRELEVANT TOPIC DIVERSION",
                detail: `Your speech drifted into unrelated concepts (${foundAlien.slice(0, 3).map(w => `'${w}'`).join(', ')}) without establishing a metaphorical link to the prompt topic.`,
                score: 0
            };
        }
    }

    // 6. Halves / Temporal Drift Check
    const contentWords = speechWords.filter(w => !STOP_WORDS_SET.has(w) && w.length > 2);
    if (contentWords.length >= 8) {
        const mid = Math.floor(contentWords.length / 2);
        const firstHalfContent = contentWords.slice(0, mid);
        const secondHalfContent = contentWords.slice(mid);

        const isWordRelevant = (w) => {
            return totalSubstantiveMatches.has(w) || 
                   Array.from(totalSubstantiveMatches).some(m => m.length >= 4 && (w.startsWith(m.substring(0, 4)) || m.startsWith(w.substring(0, 4))));
        };

        const firstHalfMatches = firstHalfContent.filter(isWordRelevant).length;
        const secondHalfMatches = secondHalfContent.filter(isWordRelevant).length;

        if (firstHalfMatches >= 2 && secondHalfMatches === 0 && secondHalfContent.length >= 4) {
            return {
                isCoherent: false,
                reason: "SECOND_HALF_DRIFT",
                title: "⚠️ PARTIAL DRIFT: SECOND HALF DERAILED",
                detail: `You started with relevant concepts in the first half, but your speech trailed off into completely unrelated territory in the second half (${secondHalfContent.slice(0, 4).map(w => `'${w}'`).join(', ')}). Impromptu speaking requires sustaining your point through to the conclusion.`,
                score: 0
            };
        }
    }

    // 7. Circular repetition check
    let circularRepeats = 0;
    for (let i = 0; i < speechWords.length - 2; i++) {
        const trigram = speechWords[i] + " " + speechWords[i+1] + " " + speechWords[i+2];
        const restOfSpeech = speechWords.slice(i + 3).join(" ");
        if (restOfSpeech.includes(trigram)) {
            circularRepeats++;
        }
    }
    if (circularRepeats >= 2 && substantiveCount < 2) {
        return {
            isCoherent: false,
            reason: "CIRCULAR_NONSENSE",
            title: "⚠️ CIRCULAR GIBBERISH DETECTED",
            detail: "Your speech contained repetitive circular loops without developing real progression or insights.",
            score: 0
        };
    }

    // 8. Completely Off-Topic Check
    const hasTopicAnchor = matchedDomain.size >= 1 || matchedTitle.size >= 1;
    const hasSufficientSubstance = (hasTopicAnchor && (matchedCommunication.size >= 1 || matchedDomain.size >= 2)) || substantiveCount >= 3;

    if (!hasSufficientSubstance) {
        return {
            isCoherent: false,
            reason: "OFF_TOPIC",
            title: "⚠️ OFF-TOPIC SPEECH DETECTED",
            detail: `Your speech did not address the core subject matter of the assigned topic: "${activeTopic}". Please talk about the prompt to receive marks.`,
            score: 0
        };
    }

    // 9. Valid on-topic speech!
    const coherenceScore = Math.min(100, Math.round(65 + (substantiveCount * 5)));
    const sampleTerms = Array.from(totalSubstantiveMatches).slice(0, 5).join(', ');
    return {
        isCoherent: true,
        reason: "COHERENT_ON_TOPIC",
        title: "100% (On-Topic)",
        detail: `Great elaboration! You addressed the prompt with ${substantiveCount} substantive concepts (${sampleTerms}).`,
        score: coherenceScore
    };
}

function initMicroSpeakerBooth() {
    const btnAction = document.getElementById("btn-booth-action");
    const btnReset = document.getElementById("btn-booth-reset");
    const statusText = document.getElementById("console-status");
    const topicText = document.getElementById("booth-topic-text");
    const timerDisplay = document.getElementById("booth-timer");
    const recIndicator = document.getElementById("recording-indicator");
    const eqBars = document.getElementById("booth-eq-bars");
    const waveCanvas = document.getElementById("booth-wave-canvas");
    const waveCtx = waveCanvas ? waveCanvas.getContext("2d") : null;
    const scorecard = document.getElementById("booth-scorecard");
    const liveStreamBox = document.getElementById("booth-live-stream-box");
    const liveStreamText = document.getElementById("booth-live-stream-text");
    const transcriptCard = document.getElementById("score-transcript-card");
    const transcriptBody = document.getElementById("score-transcript-body");
    
    if (!btnAction) return;
    
    let isRecording = false;
    let secondsLeft = 30;
    let currentChallengeTopic = "";
    
    let dataArray = null;
    let bufferLength = 0;

    // Speech-to-Text & Real Acoustic Tracking
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    let recognition = null;
    let recognizedTranscript = "";
    let interimTranscript = "";
    let audibleFramesCount = 0;
    let totalFramesSampled = 0;
    let peakRms = 0;
    
    function drawWave() {
        if (!waveCanvas || !waveCtx) return;
        const w = waveCanvas.width;
        const h = waveCanvas.height;
        
        waveCtx.fillStyle = "#0f172a";
        waveCtx.fillRect(0, 0, w, h);
        waveCtx.lineWidth = 2.5;
        
        if (isRecording && speakerBoothAnalyser) {
            speakerBoothAnalyser.getByteTimeDomainData(dataArray);
            waveCtx.strokeStyle = "rgba(6, 182, 212, 0.85)";
            waveCtx.beginPath();
            
            const sliceWidth = w / bufferLength;
            let x = 0;
            let sumSquares = 0;
            
            for (let i = 0; i < bufferLength; i++) {
                const normalized = (dataArray[i] - 128) / 128.0;
                sumSquares += normalized * normalized;
                const v = dataArray[i] / 128.0;
                const y = v * h / 2;
                if (i === 0) waveCtx.moveTo(x, y);
                else waveCtx.lineTo(x, y);
                x += sliceWidth;
            }
            waveCtx.lineTo(w, h / 2);
            waveCtx.stroke();

            // Real acoustic decibel calculation for silence detection
            const rms = Math.sqrt(sumSquares / bufferLength);
            totalFramesSampled++;
            if (rms > 0.035) { // audible threshold above baseline mic noise
                audibleFramesCount++;
                peakRms = Math.max(peakRms, rms);
            }
        } else {
            waveCtx.strokeStyle = "rgba(91, 33, 182, 0.4)";
            waveCtx.beginPath();
            
            const amplitude = isRecording ? 20 : 6;
            const frequency = isRecording ? 0.08 : 0.03;
            const speed = Date.now() * (isRecording ? 0.015 : 0.005);
            
            waveCtx.moveTo(0, h / 2);
            for (let x = 0; x < w; x++) {
                const y = h / 2 + Math.sin(x * frequency + speed) * amplitude;
                waveCtx.lineTo(x, y);
            }
            waveCtx.stroke();
        }
        speakerBoothWaveTimer = requestAnimationFrame(drawWave);
    }
    
    drawWave();
    
    btnAction.addEventListener("click", () => {
        if (!isRecording) {
            startBoothChallenge();
        } else {
            stopBoothChallenge(true);
        }
    });
    
    if (btnReset) {
        btnReset.addEventListener("click", () => {
            if (scorecard) scorecard.classList.remove("active");
            resetBooth();
        });
    }
    
    function startBoothChallenge() {
        isRecording = true;
        secondsLeft = 30;
        recognizedTranscript = "";
        interimTranscript = "";
        audibleFramesCount = 0;
        totalFramesSampled = 0;
        peakRms = 0;

        btnAction.innerText = "Stop & View Real Score";
        btnAction.classList.remove("btn-primary");
        btnAction.classList.add("btn-accent");
        
        if (recIndicator) recIndicator.classList.add("active");
        if (eqBars) eqBars.classList.add("active");
        if (statusText) statusText.innerText = "REC: SPEECH ANALYSIS LIVE";
        if (timerDisplay) timerDisplay.innerText = "30s";
        
        const randTopic = genZTopics[Math.floor(Math.random() * genZTopics.length)];
        currentChallengeTopic = randTopic;
        if (topicText) topicText.innerText = randTopic;

        // Show live transcript box
        if (liveStreamBox) liveStreamBox.style.display = "block";
        if (liveStreamText) liveStreamText.innerText = "Listening for your voice... Start speaking on your topic!";
        
        // 1. Setup Microphone & Audio Analyzer
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(stream => {
                speakerBoothStream = stream;
                speakerBoothAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
                const source = speakerBoothAudioCtx.createMediaStreamSource(stream);
                speakerBoothAnalyser = speakerBoothAudioCtx.createAnalyser();
                speakerBoothAnalyser.fftSize = 256;
                source.connect(speakerBoothAnalyser);
                
                bufferLength = speakerBoothAnalyser.frequencyBinCount;
                dataArray = new Uint8Array(bufferLength);
            })
            .catch(() => {
                speakerBoothAnalyser = null;
            });

        // 2. Setup Real-Time Web Speech Recognition Engine
        if (SpeechRecognition) {
            try {
                recognition = new SpeechRecognition();
                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.lang = "en-US";
                
                recognition.onresult = (event) => {
                    interimTranscript = "";
                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        if (event.results[i].isFinal) {
                            recognizedTranscript += event.results[i][0].transcript + " ";
                        } else {
                            interimTranscript += event.results[i][0].transcript;
                        }
                    }
                    const liveWords = (recognizedTranscript + " " + interimTranscript).trim();
                    if (liveStreamText && liveWords.length > 0) {
                        liveStreamText.innerText = `"${liveWords}"`;
                    }
                };

                recognition.onerror = (err) => {
                    console.warn("Speech recognition notice:", err.error);
                };

                recognition.onend = () => {
                    if (isRecording) {
                        try { recognition.start(); } catch(e) {}
                    }
                };

                recognition.start();
            } catch(e) {
                console.warn("Could not start SpeechRecognition:", e);
            }
        } else {
            if (liveStreamText) {
                liveStreamText.innerText = "🎙️ Microphone active! (Speech-to-text not available in this browser; measuring vocal energy & timing).";
            }
        }
            
        speakerBoothTimer = setInterval(() => {
            secondsLeft--;
            if (timerDisplay) timerDisplay.innerText = `${secondsLeft}s`;
            if (secondsLeft <= 0) {
                stopBoothChallenge(false);
            }
        }, 1000);
    }
    
    function stopBoothChallenge(early = false) {
        clearInterval(speakerBoothTimer);
        isRecording = false;

        // Stop Speech Recognition
        if (recognition) {
            try { recognition.stop(); } catch(e) {}
            recognition = null;
        }
        
        if (recIndicator) recIndicator.classList.remove("active");
        if (eqBars) eqBars.classList.remove("active");
        if (statusText) statusText.innerText = "Analysis Complete";
        
        if (speakerBoothStream) {
            speakerBoothStream.getTracks().forEach(track => track.stop());
            speakerBoothStream = null;
        }
        if (speakerBoothAudioCtx) {
            speakerBoothAudioCtx.close();
            speakerBoothAudioCtx = null;
        }

        const elapsedSec = Math.max(2, 30 - secondsLeft);
        const fullSpeech = (recognizedTranscript + " " + interimTranscript).trim();
        const words = fullSpeech.length > 0 ? fullSpeech.split(/\s+/).filter(w => w.length > 0) : [];
        const wordCount = words.length;

        // Calculate acoustic energy ratio
        const voiceRatio = totalFramesSampled > 0 ? (audibleFramesCount / totalFramesSampled) : 0;
        const isSilent = (wordCount === 0 && voiceRatio < 0.06);

        const fluencyEl = document.getElementById("score-fluency");
        const relevanceEl = document.getElementById("score-relevance");
        const wpmEl = document.getElementById("score-wpm");
        const fillersEl = document.getElementById("score-fillers");
        const feedbackEl = document.getElementById("score-feedback");

        // CASE 1: USER DID NOT SPEAK / SILENCE DETECTED
        if (isSilent || wordCount === 0) {
            if (fluencyEl) fluencyEl.innerText = "0%";
            if (relevanceEl) relevanceEl.innerHTML = '<span style="color: #ef4444;">0% (Silent)</span>';
            if (wpmEl) wpmEl.innerText = "0 WPM";
            if (fillersEl) fillersEl.innerText = "0";

            if (transcriptCard) transcriptCard.style.display = "block";
            if (transcriptBody) transcriptBody.innerText = "(No audible words detected. Microphone remained quiet.)";

            if (feedbackEl) {
                feedbackEl.innerHTML = `<span style="color: #ef4444; font-weight: 800; font-size: 0.95rem;">⚠️ NO SPEECH DETECTED (0%)</span><br><br>We couldn't hear you speak! Your microphone was quiet or muted for the duration of the challenge.<br>Please ensure your microphone is unmuted and speak clearly into your device. Click <strong>Try Again</strong> to practice!`;
            }
            playChimeMelody([330, 293, 261]);
            if (scorecard) scorecard.classList.add("active");
            return;
        }

        // CASE 2: SPEECH WAS TOO BRIEF (< 5 words)
        if (wordCount < 5) {
            const briefWpm = Math.round((wordCount / elapsedSec) * 60);
            if (fluencyEl) fluencyEl.innerText = "15%";
            if (relevanceEl) relevanceEl.innerHTML = '<span style="color: #f59e0b;">Incomplete</span>';
            if (wpmEl) wpmEl.innerText = `${briefWpm} WPM`;
            if (fillersEl) fillersEl.innerText = "0";

            if (transcriptCard) transcriptCard.style.display = "block";
            if (transcriptBody) transcriptBody.innerText = `"${fullSpeech}"`;

            if (feedbackEl) {
                feedbackEl.innerHTML = `<span style="color: #f59e0b; font-weight: 800; font-size: 0.95rem;">⚠️ SPEECH TOO BRIEF (${wordCount} words)</span><br><br>You only spoke a few words! A 30-second impromptu speech needs at least 25–40 words to properly assess fluency, pacing, and vocabulary. Click <strong>Try Again</strong> and speak continuously on your topic!`;
            }
            playChimeMelody([330, 293, 261]);
            if (scorecard) scorecard.classList.add("active");
            return;
        }

        // 3. SEMANTIC COHERENCE & ANTI-PARROTING CHECK
        const coherenceResult = analyzeSpeechCoherence(fullSpeech, currentChallengeTopic);

        // Calculate WPM & Filler Words
        const wpm = Math.round((wordCount / elapsedSec) * 60);
        const fillerRegex = /\b(um|uh|uhm|er|like|you know|actually|basically|literally|sort of|kind of|i mean|so|right|you see)\b/gi;
        const fillerMatches = fullSpeech.match(fillerRegex) || [];
        const fillerCount = fillerMatches.length;

        const fillerCountsMap = {};
        fillerMatches.forEach(f => {
            const lower = f.toLowerCase();
            fillerCountsMap[lower] = (fillerCountsMap[lower] || 0) + 1;
        });
        const fillerSummary = Object.entries(fillerCountsMap)
            .map(([k, v]) => `"${k}" (${v}x)`)
            .join(', ');

        // CASE 3: INCOHERENT, PARROTING, OR OFF-TOPIC SPEECH DETECTED (0% SCORE)
        if (!coherenceResult.isCoherent) {
            if (fluencyEl) fluencyEl.innerText = "0%";
            if (relevanceEl) relevanceEl.innerHTML = `<span style="color: #ef4444; font-weight: 900;">0% (${coherenceResult.reason.replace(/_/g, ' ')})</span>`;
            if (wpmEl) wpmEl.innerText = `${wpm} WPM`;
            if (fillersEl) fillersEl.innerText = fillerCount;

            if (transcriptCard) transcriptCard.style.display = "block";
            if (transcriptBody) transcriptBody.innerText = `"${fullSpeech}"`;

            if (feedbackEl) {
                feedbackEl.innerHTML = `<div style="background: rgba(239, 68, 68, 0.08); border: 2px solid #ef4444; border-radius: 8px; padding: 14px; text-align: left;">
                    <div style="color: #ef4444; font-weight: 900; font-size: 0.95rem; margin-bottom: 6px;">
                        ${coherenceResult.title}
                    </div>
                    <div style="font-size: 0.84rem; color: var(--text-primary); line-height: 1.5;">
                        ${coherenceResult.detail}<br><br>
                        <strong>Captured Transcript (${wordCount} words):</strong> <em>"${fullSpeech}"</em><br><br>
                        👉 <em>To earn fluency marks and streak achievements, you must present genuine reasoning, arguments, or real-world examples. Click <strong>Try Again</strong> and speak authentically on the topic!</em>
                    </div>
                </div>`;
            }

            playChimeMelody([349, 311, 261]);
            if (scorecard) scorecard.classList.add("active");
            return;
        }

        // CASE 4: RELEVANT, ON-TOPIC SPEECH EVALUATED!
        let baseScore = 75;

        // Pace rating (Ideal conversational speed: 115 - 155 WPM)
        if (wpm >= 115 && wpm <= 155) {
            baseScore += 18;
        } else if ((wpm >= 95 && wpm < 115) || (wpm > 155 && wpm <= 175)) {
            baseScore += 8;
        } else if (wpm < 80) {
            baseScore -= 14;
        } else if (wpm > 180) {
            baseScore -= 14;
        }

        // Word volume stamina
        if (wordCount >= 30) baseScore += 7;
        else if (wordCount < 12) baseScore -= 12;

        // Filler deductions
        if (fillerCount === 0) baseScore += 5;
        else if (fillerCount <= 2) baseScore -= 4;
        else if (fillerCount <= 4) baseScore -= 10;
        else baseScore -= Math.min(22, fillerCount * 3);

        const finalFluency = Math.min(98, Math.max(25, baseScore));

        // Update Scorecard
        if (fluencyEl) fluencyEl.innerText = `${finalFluency}%`;
        if (relevanceEl) relevanceEl.innerHTML = '<span style="color: #10b981; font-weight: 900;">100% (On-Topic)</span>';
        if (wpmEl) wpmEl.innerText = `${wpm} WPM`;
        if (fillersEl) fillersEl.innerText = fillerCount;

        // Display Captured Transcript
        if (transcriptCard) transcriptCard.style.display = "block";
        if (transcriptBody) transcriptBody.innerText = `"${fullSpeech}"`;

        // Contextual Feedback
        let feedbackHtml = "";
        if (finalFluency >= 88) {
            feedbackHtml = `🔥 <strong>Outstanding Delivery!</strong> You spoke <strong>${wordCount} words</strong> on topic at an optimal conversational pace (<strong>${wpm} WPM</strong>) with <strong>${fillerCount === 0 ? 'zero filler words' : `only ${fillerCount} filler word(s)`}</strong>. Your articulation is clear and commanding. Join Mrs. Shukla's weekly chapter to test this under stage spotlight!`;
        } else if (wpm > 165) {
            feedbackHtml = `⚡ <strong>High-Energy Delivery (${wpm} WPM):</strong> You delivered <strong>${wordCount} on-topic words</strong> with great enthusiasm, but you are speaking slightly too fast. Try pacing yourself to ~130 WPM so key arguments sink in.${fillerCount > 0 ? `<br><br>💡 <em>Detected ${fillerCount} filler word(s): ${fillerSummary}. Replace these with a 1-second silent pause.</em>` : ''}`;
        } else if (wpm < 95) {
            feedbackHtml = `🎙️ <strong>Deliberate & Thoughtful (${wpm} WPM):</strong> You spoke <strong>${wordCount} on-topic words</strong>. While relevant, your delivery was hesitant with prolonged pauses. Practice continuous flow of thought without trailing off.${fillerCount > 0 ? `<br><br>💡 <em>Detected ${fillerCount} filler word(s): ${fillerSummary}.</em>` : ''}`;
        } else {
            feedbackHtml = `👏 <strong>Solid Impromptu Attempt!</strong> You delivered <strong>${wordCount} on-topic words</strong> in ${elapsedSec}s (<strong>${wpm} WPM</strong>). ${fillerCount > 0 ? `We caught ${fillerCount} filler word(s) (${fillerSummary})—practice replacing filler vocal crutches with silent breathing pauses to sound more authoritative.` : 'Fantastic discipline cutting out filler words!'}`;
        }

        if (feedbackEl) feedbackEl.innerHTML = feedbackHtml;
        
        playChimeMelody([440, 554, 659, 880]);
        if (scorecard) scorecard.classList.add("active");
    }
    
    function resetBooth() {
        btnAction.innerText = "Start 30s Challenge";
        btnAction.classList.remove("btn-accent");
        btnAction.classList.add("btn-primary");
        if (statusText) statusText.innerText = "Microphone Ready";
        if (timerDisplay) timerDisplay.innerText = "30s";
        if (topicText) topicText.innerText = "Click \"Start Recording\" to generate challenge topic...";
        if (liveStreamBox) liveStreamBox.style.display = "none";
        if (liveStreamText) liveStreamText.innerText = "Listening for your voice... Start speaking on your topic!";
        if (transcriptCard) transcriptCard.style.display = "none";
        isRecording = false;
    }
}

function initCoEdPeerDirectory() {
    const peersContainer = document.getElementById("live-peers-grid-container");
    if (!peersContainer || typeof coEdPeers === "undefined" || !Array.isArray(coEdPeers) || coEdPeers.length === 0) return;

    let currentPeers = selectRandomPeers(Math.min(3, coEdPeers.length));
    renderPeers(currentPeers);
    if (coEdPeers.length <= currentPeers.length) return;

    setInterval(() => {
        const replaceIdx = Math.floor(Math.random() * currentPeers.length);
        let nextPeer = getRandomPeerExcluding(currentPeers);
        if (!nextPeer) return;
        
        const cards = peersContainer.querySelectorAll(".peer-match-card");
        if (cards[replaceIdx]) {
            cards[replaceIdx].style.opacity = 0;
            cards[replaceIdx].style.transform = "translateY(12px)";
            
            setTimeout(() => {
                currentPeers[replaceIdx] = nextPeer;
                renderPeers(currentPeers);
            }, 600);
        }
    }, 7500);
    
    function selectRandomPeers(num) {
        const shuffled = [...coEdPeers].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, num);
    }
    
    function getRandomPeerExcluding(excludeList) {
        const available = coEdPeers.filter(p => !excludeList.some(el => el.name === p.name));
        return available[Math.floor(Math.random() * available.length)];
    }
    
    function renderPeers(peersList) {
        peersContainer.innerHTML = "";
        
        peersList.forEach((peer, i) => {
            const card = document.createElement("div");
            card.className = "peer-match-card glass";
            card.style.opacity = 1;
            card.style.transform = "translateY(0)";
            
            const tagElements = peer.tags.map(t => `<span class="peer-tag">#${t}</span>`).join("");
            const prefilledText = encodeURIComponent(`Hey ${peer.name}! I saw you are active on the InteractUp online matches directory. I'm also upskilling here, let's connect!`);
            
            card.innerHTML = `
                <div class="peer-indicator-group">
                    <div class="peer-match-avatar">${peer.avatar}</div>
                    <div class="peer-status-tag">
                        <span class="status-dot"></span>
                        Active Now
                    </div>
                </div>
                <div class="peer-name">${peer.name}</div>
                <div class="peer-role">${peer.role}</div>
                <div class="peer-desc">"${peer.desc}"</div>
                <div class="peer-tags">${tagElements}</div>
                <a href="https://wa.me/918383848516?text=${prefilledText}" target="_blank" class="btn btn-secondary btn-sm btn-peer-wave">Send Wave & Connect</a>
            `;
            
            peersContainer.appendChild(card);
        });
        
        peersContainer.querySelectorAll(".btn-peer-wave").forEach(btn => {
            btn.addEventListener("click", () => {
                playClickSound();
            });
        });
    }
}

// ==========================================================================
// 📝 FEATURE 3: GAMIFIED LINKEDIN STREAK POST FORMATTER ENGINE
// ==========================================================================
function initLinkedInFormatter() {
    const btnGenerate = document.getElementById("btn-generate-post");
    const btnCopy = document.getElementById("btn-copy-post");
    const winInput = document.getElementById("formatter-win-input");
    const milestoneSelect = document.getElementById("formatter-milestone");
    const previewBody = document.getElementById("post-preview-text");
    const copyIndicator = document.getElementById("copy-indicator");
    
    if (!btnGenerate) return;
    
    const postsTemplates = {
        fluency: (win) => `🚀 UNLOCKED: Impromptu Speaking Milestone at InteractUp!\n\nI used to feel absolute stage anxiety when handed a microphone. Today, I made a breakthrough:\n\n👉 "${win}"\n\nWeekly small-group fluency coaching batches with Mrs. Shweta Shukla are completely transforming my speaking confidence. There are only 4 peers in a batch, allowing personal attention. \n\nBest of all? The community is 100% free and supportive for students, professionals, and creatives across every academic stream.\n\nConsistent upskilling starts here. Upwards! 📈\n\n#InteractUp #PublicSpeaking #StageFear #Confidence #GenZBuilders`,
        streak: (win) => `🎖️ SECURED: Streak Rewards Ladder Milestone verified!\n\nConsistency beats talent. I just locked in a verified certificate rank on the InteractUp Streak Rewards ladder:\n\n👉 "${win}"\n\nThe most unique part? Progress saves on match losses, taking away the fear of reset and encouraging constant practice. \n\nIf you want to join an ego-free, supportive circle to practice soft skills and problem-solving, let's connect! 🤝\n\n#SoftSkills #CareerGrowth #Discipline #Networking #InteractUp`,
        casing: (win) => `📊 CASE STUDY CHALLENGE: Solved!\n\nToday, I collaborated in an inclusive team of student builders to solve a complex casing challenge inside the InteractUp chapter:\n\n👉 "${win}"\n\nNo transactional networking here—just mutual upskilling, operations casework, and friendly interdisciplinary problem-solving. \n\nExchange career plans, CV directories, and raise startup ideation checks with peers across engineering, medical, law, management, and creative streams. 💡\n\n#Casing #Leadership #Collaboration #GenZ #InteractUp`,
        wellness: (win) => `🤍 STRANGERS BECOME FAMILY: Unlocking Mental Wellness Circles\n\nWe talk constantly about CVs and career growth, but emotional support is the ultimate soft skill. Today inside Connect Circle:\n\n👉 "${win}"\n\nCurated virtual groups of 10-12 peers sharing university bottlenecks, career anxieties, and milestones in a safe, judgment-free wellness circle. \n\nNo masks. Just real human support. 🤍\n\n#MentalHealth #SupportCircles #Wellness #StudentLife #InteractUp`,
        startup: (win) => `💡 PITCH INITIATED: Startup chapter check-ins\n\nWe tested, iterated, and pitched our early-stage startup framework to fellow builders inside the InteractUp Startup Check-ins:\n\n👉 "${win}"\n\nFrom marketing strategy check sheets to operational co-founder matchmaker circles, we are turning theories into execution. \n\n100% free and supportive launchpad for Gen-Z builders! 💡\n\n#Startup #Entrepreneurship #Builders #Launchpad #InteractUp`
    };
    
    btnGenerate.addEventListener("click", () => {
        const milestone = milestoneSelect.value;
        const winVal = winInput.value.trim() || "I unlocked a critical soft-skill upskilling milestone!";
        
        const postText = postsTemplates[milestone](winVal);
        if (previewBody) {
            previewBody.innerText = postText;
            previewBody.style.color = "#0f172a";
            previewBody.style.fontWeight = "600";
        }
        playChimeMelody([440, 659]);
    });
    
    if (btnCopy) {
        btnCopy.addEventListener("click", () => {
            const textToCopy = previewBody.innerText;
            if (!textToCopy || textToCopy.startsWith("Click")) return;
            
            navigator.clipboard.writeText(textToCopy).then(() => {
                if (copyIndicator) {
                    copyIndicator.classList.add("active");
                    setTimeout(() => copyIndicator.classList.remove("active"), 2500);
                }
                playChimeMelody([523, 659, 784, 1046]);
            });
        });
    }
}

// ==========================================================================
// 📸📸 COMMUNITY LIVE EXPERIENCE GALLERY DATA & ENGINE 📸📸
// ==========================================================================
const galleryItems = [
    {
        id: "mock_press_samay",
        type: "video",
        src: "assets/gallery/mock_press_samay.mp4",
        category: "videos",
        tag: "Reels & Clips",
        title: "Mock Press: Samay Raina Simulation",
        desc: "A highly entertaining mock press session demonstrating confident humor, body language, and spontaneous speech skills."
    },
    {
        id: "mock_press_rahul",
        type: "video",
        src: "assets/gallery/mock_press_rahul.mp4",
        category: "videos",
        tag: "Reels & Clips",
        title: "Mock Press: Rahul Gandhi Simulation",
        desc: "An incredible mock press event where student builders roleplay press conferences under extreme cross-examination."
    },
    {
        id: "jam_reel_1",
        type: "video",
        src: "assets/gallery/jam_reel_1.mp4",
        category: "videos",
        tag: "Reels & Clips",
        title: "Reel: JAM 2.0 Speaking Clash",
        desc: "High-energy visual recap of student builders crushing stage anxiety in 60-second impromptu games."
    },
    {
        id: "jam_reel_2",
        type: "video",
        src: "assets/gallery/jam_reel_2.mp4",
        category: "videos",
        tag: "Reels & Clips",
        title: "Reel 2: JAM 2.0 Speaking Clash",
        desc: "Fast-paced Just A Minute (JAM) rounds showcasing rapid upskilling and stage presence."
    },
    {
        id: "inspire_agam",
        type: "image",
        src: "assets/gallery/inspire_agam.png",
        category: "talks",
        tag: "Leader Talks",
        title: "Inspire Talk: Agam Agarwal",
        desc: "Tech Lead Agam Agarwal shares keys to scaling operations and cracking software mastermind frameworks."
    },
    {
        id: "inspire_rajeev",
        type: "image",
        src: "assets/gallery/inspire_rajeev.png",
        category: "talks",
        tag: "Leader Talks",
        title: "Inspire Talk: Rajeev Tiwari",
        desc: "VP-level strategic insights on leading teams, driving execution, and launching soft-skill growth hubs."
    },
    {
        id: "cfa_talk",
        type: "image",
        src: "assets/gallery/cfa_talk.png",
        category: "talks",
        tag: "Leader Talks",
        title: "Leader Talk: CA & CFA Elite",
        desc: "An open masterclass exploring operational rigor and structured corporate problem-solving, welcoming learners across every stream."
    },
    {
        id: "volvo_talk",
        type: "image",
        src: "assets/gallery/volvo_talk.png",
        category: "talks",
        tag: "Leader Talks",
        title: "Leader Talk: HR Lead, Volvo India",
        desc: "Deep dive into recruitment psychology, resume casing reviews, and building corporate communication value."
    },
    {
        id: "paytm_talk",
        type: "image",
        src: "assets/gallery/paytm_talk.png",
        category: "talks",
        tag: "Leader Talks",
        title: "Leader Talk: VP, Paytm",
        desc: "Tech operations, scaling customer products, and starting up as early-stage Gen-Z builders."
    },
    {
        id: "darpan_talk",
        type: "image",
        src: "assets/gallery/darpan_talk.png",
        category: "talks",
        tag: "Leader Talks",
        title: "Leader Talk: Darpan Vashishtha",
        desc: "Corporate career blueprints, imposter syndrome elimination, and structured personal branding strategies."
    },
    {
        id: "bain_talk",
        type: "image",
        src: "assets/gallery/bain_talk.png",
        category: "talks",
        tag: "Leader Talks",
        title: "Leader Talk: VP, Bain & Company",
        desc: "Case interview frameworks, casing essentials, and operations mastery from a top-tier consulting leader."
    },
    {
        id: "speaking_battle_intense",
        type: "image",
        src: "assets/gallery/speaking_battle_intense.png",
        category: "battles",
        tag: "Debates & Battles",
        title: "Intense Speaking Battle",
        desc: "A high-energy impromptu debating tournament designed to help students eliminate speaking anxiety."
    },
    {
        id: "speaking_battle",
        type: "image",
        src: "assets/gallery/speaking_battle.png",
        category: "battles",
        tag: "Debates & Battles",
        title: "Weekly Speaking Battle",
        desc: "Weekend active showcases where builders practice impromptu debates under Mrs. Shweta Shukla's coaching."
    },
    {
        id: "orators_arena",
        type: "image",
        src: "assets/gallery/orators_arena.png",
        category: "battles",
        tag: "Debates & Battles",
        title: "The Orator's Arena Tournament",
        desc: "Public speaking battles structured with dynamic topics and peer-evaluated scoring feedback."
    },
    {
        id: "turncoat",
        type: "image",
        src: "assets/gallery/turncoat.png",
        category: "battles",
        tag: "Debates & Battles",
        title: "Turncoat Debate Challenge",
        desc: "Impromptu turncoat round practice to boost mental agility and conquer stage fear in 3 days."
    },
    {
        id: "hustle_market",
        type: "image",
        src: "assets/gallery/hustle_market.png",
        category: "workshops",
        tag: "Workshops & Meetups",
        title: "Hustle & Market Masterclass",
        desc: "Interactive marketing strategies, brand cases, and collaborative startup ideation check sheets."
    },
    {
        id: "cv_review",
        type: "image",
        src: "assets/gallery/cv_review.png",
        category: "workshops",
        tag: "Workshops & Meetups",
        title: "CV Review & Mock Interviews",
        desc: "One-on-one resume feedback directories and casing nutrients to unlock top-tier jobs."
    },
    {
        id: "meetup_bangalore",
        type: "image",
        src: "assets/gallery/meetup_bangalore.png",
        category: "workshops",
        tag: "Workshops & Meetups",
        title: "Professional Meetup Bangalore",
        desc: "Offline city networking mixer bringing students and professionals from every academic and career stream together in Bangalore."
    },
    {
        id: "startup_scaleup",
        type: "image",
        src: "assets/gallery/startup_scaleup.png",
        category: "workshops",
        tag: "Workshops & Meetups",
        title: "StartUp to ScaleUp: Satya Mehta",
        desc: "Founding operations checklists, minimum viable products, and pitch frameworks for early-stage builders."
    }
];

let isGalleryInitialized = false;
function ensureGalleryInitialized() {
    if (isGalleryInitialized) return;
    isGalleryInitialized = true;
    initLiveGallery();
}

function initLiveGallery() {
    const gridContainer = document.getElementById("gallery-grid-container");
    const lightboxModal = document.getElementById("gallery-lightbox-modal");
    const lightboxTitle = document.getElementById("lightbox-title");
    const lightboxDesc = document.getElementById("lightbox-desc");
    const lightboxMedia = document.getElementById("lightbox-media-content");
    const btnCloseLightbox = document.getElementById("btn-close-lightbox");
    const filterBtns = document.querySelectorAll(".gallery-filter-btn");
    
    if (!gridContainer) return;
    
    function renderItems(filterCategory = "all") {
        gridContainer.innerHTML = "";
        
        const filtered = filterCategory === "all" 
            ? galleryItems 
            : galleryItems.filter(item => item.category === filterCategory);
            
        filtered.forEach(item => {
            const card = document.createElement("div");
            card.className = "gallery-item-card reveal-on-scroll";
            card.setAttribute("data-id", item.id);
            
            let mediaContent = "";
            if (item.type === "video") {
                mediaContent = `
                    <div class="video-poster-placeholder" style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); display: flex; align-items: center; justify-content: center; height: 100%;">
                        <div style="text-align: center; color: rgba(255, 255, 255, 0.85); padding: 20px;">
                            <span style="font-size: 2.2rem; display: block; margin-bottom: 6px;">🎬</span>
                            <span style="font-family: var(--font-heading); font-weight: 850; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1.2px;">Click to Play Reel</span>
                        </div>
                    </div>
                    <div class="video-indicator-play">▶</div>
                `;
            } else {
                mediaContent = `<img src="${item.src}" alt="${item.title}" loading="lazy" decoding="async">`;
            }
            
            card.innerHTML = `
                <div class="gallery-media-box">
                    <span class="gallery-media-tag">${item.tag}</span>
                    ${mediaContent}
                </div>
                <div class="gallery-item-info">
                    <h4>${item.title}</h4>
                    <p>${item.desc}</p>
                </div>
            `;
            
            card.addEventListener("click", () => {
                openLightbox(item);
            });
            
            gridContainer.appendChild(card);
        });
        
        attachSoundToButtons();
        initScrollReveals();
    }
    
    function openLightbox(item) {
        if (!lightboxModal || !lightboxMedia || !lightboxTitle || !lightboxDesc) return;
        
        lightboxTitle.innerText = item.title;
        lightboxDesc.innerText = item.desc;
        lightboxMedia.innerHTML = "";
        
        if (item.type === "video") {
            const video = document.createElement("video");
            video.src = item.src;
            video.controls = true;
            video.autoplay = true;
            video.style.maxWidth = "100%";
            video.style.maxHeight = "55vh";
            video.style.outline = "none";
            lightboxMedia.appendChild(video);
        } else {
            const img = document.createElement("img");
            img.src = item.src;
            img.alt = item.title;
            img.style.maxWidth = "100%";
            img.style.maxHeight = "55vh";
            img.style.objectFit = "contain";
            lightboxMedia.appendChild(img);
        }
        
        lightboxModal.classList.add("active");
    }
    
    function closeLightbox() {
        if (!lightboxModal) return;
        lightboxModal.classList.remove("active");
        if (lightboxMedia) {
            const video = lightboxMedia.querySelector("video");
            if (video) {
                video.pause();
                video.src = "";
            }
            lightboxMedia.innerHTML = "";
        }
    }
    
    if (btnCloseLightbox) {
        btnCloseLightbox.addEventListener("click", closeLightbox);
    }
    
    lightboxModal.addEventListener("click", (e) => {
        if (e.target === lightboxModal) {
            closeLightbox();
        }
    });
    
    filterBtns.forEach(btn => {
        btn.addEventListener("click", function() {
            filterBtns.forEach(b => b.classList.remove("active"));
            this.classList.add("active");
            
            const filterVal = this.getAttribute("data-filter");
            renderItems(filterVal);
        });
    });
    
    renderItems("all");
}

// ==========================================================================
// 🎧 FEATURE 5: COZY LO-FI WELLNESS SYNTHESIZED SOUNDBOARD ENGINE
// ==========================================================================
// Lo-fi player retired per user preference
function initWellnessSoundboard() {}

// Helper audio melody sequencer chimes
function playChimeMelody(freqList) {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const now = audioCtx.currentTime;
        
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + freqList.length * 0.15 + 0.4);
        gain.connect(audioCtx.destination);
        
        freqList.forEach((freq, idx) => {
            const osc = audioCtx.createOscillator();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, now + idx * 0.1);
            
            const noteGain = audioCtx.createGain();
            noteGain.gain.setValueAtTime(0.06, now + idx * 0.1);
            noteGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.35);
            
            osc.connect(noteGain);
            noteGain.connect(gain);
            
            osc.start(now + idx * 0.1);
            osc.stop(now + idx * 0.1 + 0.4);
        });
        
        setTimeout(() => {
            audioCtx.close();
        }, (freqList.length * 0.1 + 0.5) * 1000);
    } catch (e) {}
}

// ==========================================================================
// 🚀 IMMERSIVE 3D PERSPECTIVE MORPHING STAGE (WebGL-Style Particle Engine)
// ==========================================================================
const stageCanvas = document.getElementById("particles-canvas"); // Use body BG canvas directly
const stageCtx = stageCanvas ? stageCanvas.getContext("2d") : null;

let points = [];
const numPoints = (typeof window !== 'undefined' && window.innerWidth <= 768) ? 55 : 120;
let targetShape = "sphere";
const focalLength = 220;
let rotateYAngle = 0.005;
let rotateXAngle = 0.003;

if (stageCanvas && stageCtx) {
    function resizeStageCanvas() {
        stageCanvas.width = window.innerWidth;
        stageCanvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resizeStageCanvas);
    resizeStageCanvas();
    
    class Node3D {
        constructor(id) {
            this.id = id;
            this.x = 0;
            this.y = 0;
            this.z = 0;
            this.targetX = 0;
            this.targetY = 0;
            this.targetZ = 0;
            this.setSphereTarget();
            this.x = this.targetX;
            this.y = this.targetY;
            this.z = this.targetZ;
        }
        
        update() {
            this.x += (this.targetX - this.x) * 0.08;
            this.y += (this.targetY - this.y) * 0.08;
            this.z += (this.targetZ - this.z) * 0.08;
        }
        
        setSphereTarget() {
            const phi = Math.acos((Math.random() * 2) - 1);
            const theta = Math.random() * 2 * Math.PI;
            const r = 180;
            this.targetX = r * Math.sin(phi) * Math.cos(theta);
            this.targetY = r * Math.sin(phi) * Math.sin(theta);
            this.targetZ = r * Math.cos(phi);
        }
        
        setHeartTarget() {
            const theta = Math.random() * 2 * Math.PI;
            const r = 9;
            this.targetX = 16 * Math.pow(Math.sin(theta), 3) * r;
            this.targetY = -(13 * Math.cos(theta) - 5 * Math.cos(2*theta) - 2 * Math.cos(3*theta) - Math.cos(4*theta)) * r;
            this.targetZ = (Math.random() - 0.5) * 80;
        }
        
        setSoundwaveTarget() {
            const theta = (this.id / numPoints) * 8 * Math.PI;
            const h = (this.id / numPoints) * 300 - 150;
            const r = 80 + Math.sin(theta * 1.5) * 40;
            this.targetX = r * Math.cos(theta);
            this.targetY = h;
            this.targetZ = r * Math.sin(theta);
        }
        
        setConstellationTarget() {
            const segments = 5;
            const step = 80;
            const idxX = this.id % segments;
            const idxY = Math.floor((this.id / segments) % segments);
            const idxZ = Math.floor(this.id / (segments * segments)) % segments;
            this.targetX = (idxX - 2) * step + (Math.random() - 0.5) * 16;
            this.targetY = (idxY - 2) * step + (Math.random() - 0.5) * 16;
            this.targetZ = (idxZ - 2) * step + (Math.random() - 0.5) * 16;
        }
        
        setRocketTarget() {
            const h = (this.id / numPoints) * 300 - 150;
            const theta = Math.random() * 2 * Math.PI;
            const maxR = 120;
            const r = maxR * ((150 - h) / 300);
            this.targetX = r * Math.cos(theta);
            this.targetY = h;
            this.targetZ = r * Math.sin(theta);
        }
        
        setLadderTarget() {
            const theta = (this.id / numPoints) * 6 * Math.PI;
            const h = (this.id / numPoints) * 280 - 140;
            const r = 90;
            const offset = (this.id % 2 === 0) ? 0 : Math.PI;
            this.targetX = r * Math.cos(theta + offset);
            this.targetY = h;
            this.targetZ = r * Math.sin(theta + offset);
        }
    }
    
    for (let i = 0; i < numPoints; i++) {
        points.push(new Node3D(i));
    }
    
    function morphStageToShape(shape) {
        targetShape = shape;
        if (shape === "heart") {
            points.forEach(p => p.setHeartTarget());
        } else if (shape === "soundwave") {
            points.forEach(p => p.setSoundwaveTarget());
        } else if (shape === "constellation") {
            points.forEach(p => p.setConstellationTarget());
        } else if (shape === "rocket") {
            points.forEach(p => p.setRocketTarget());
        } else if (shape === "ladder") {
            points.forEach(p => p.setLadderTarget());
        } else {
            points.forEach(p => p.setSphereTarget());
        }
    }
    
    let lastStageFrame = 0;
    function render3DStage(ts) {
        const loaderEl = document.getElementById("startup-loader");
        if (document.hidden || (loaderEl && !loaderEl.classList.contains("slide-up"))) {
            setTimeout(() => requestAnimationFrame(render3DStage), 180);
            return;
        }
        if (ts && lastStageFrame && (ts - lastStageFrame) < 32) {
            requestAnimationFrame(render3DStage);
            return;
        }
        lastStageFrame = ts || 0;
        const w = stageCanvas.width;
        const h = stageCanvas.height;
        stageCtx.clearRect(0, 0, w, h);
        
        const centerX = w / 2;
        const centerY = h / 2;
        
        const cosY = Math.cos(rotateYAngle);
        const sinY = Math.sin(rotateYAngle);
        const cosX = Math.cos(rotateXAngle);
        const sinX = Math.sin(rotateXAngle);
        
        const projectedPoints = points.map(p => {
            p.update();
            let ryx = p.x * cosY - p.z * sinY;
            let ryz = p.z * cosY + p.x * sinY;
            let rxx = ryx;
            let rxy = p.y * cosX - ryz * sinX;
            let rxz = ryz * cosX + p.y * sinX;
            
            p.x = ryx;
            p.y = p.y * cosX - ryz * sinX;
            p.z = ryz * cosX + p.y * sinX;
            
            const scale = focalLength / (focalLength + rxz);
            let projX = rxx * scale + centerX;
            let projY = rxy * scale + centerY;
            
            return { x: projX, y: projY, scale: scale, depth: rxz };
        });
        
        projectedPoints.forEach(p => {
            const size = Math.max(0.6, p.scale * 3.5);
            const opacity = Math.min(0.22, Math.max(0.04, p.scale * 0.15));
            
            stageCtx.beginPath();
            stageCtx.arc(p.x, p.y, size, 0, Math.PI * 2);
            stageCtx.fillStyle = `rgba(15, 23, 42, ${opacity})`;
            stageCtx.fill();
        });
        
        requestAnimationFrame(render3DStage);
    }
    render3DStage();
}

// ==========================================================================
// 🛠️ DYNAMIC COLLAPSIBLE SIDEBAR & NAVIGATION SWITCHER
// ==========================================================================
function initDashboardNavigation() {
    const sidebar = document.getElementById("main-sidebar");
    const toggle = document.getElementById("sidebar-toggle");
    const mobileToggle = document.getElementById("mobile-sidebar-toggle");
    const overlay = document.getElementById("sidebar-overlay");
    const navItems = document.querySelectorAll(".nav-item");
    const viewPanels = document.querySelectorAll(".view-panel");
    const viewport = document.getElementById("dashboard-viewport");
    
    if (!sidebar) return;

    const closeMobileSidebar = () => {
        sidebar.classList.remove("mobile-open");
        if (overlay) overlay.classList.remove("active");
    };

    const openMobileSidebar = () => {
        sidebar.classList.add("mobile-open");
        if (overlay) overlay.classList.add("active");
        playClickSound();
    };
    
    // Toggle sidebar collapsed state on click (desktop) or close on mobile
    if (toggle) {
        toggle.addEventListener("click", () => {
            if (window.innerWidth <= 1024) {
                closeMobileSidebar();
            } else {
                sidebar.classList.toggle("collapsed");
            }
            playClickSound();
        });
    }

    // Mobile Hamburger button open/toggle
    if (mobileToggle) {
        mobileToggle.addEventListener("click", () => {
            if (sidebar.classList.contains("mobile-open")) {
                closeMobileSidebar();
            } else {
                openMobileSidebar();
            }
        });
    }

    // Click on overlay backdrop to close mobile drawer
    if (overlay) {
        overlay.addEventListener("click", () => {
            closeMobileSidebar();
            playClickSound();
        });
    }
    
    const SPA_ROUTE_MAP = {
        "home": "/",
        "immersion": "/immersion",
        "booth": "/booth",
        "gallery": "/gallery",
        "streak": "/streak",
        "matchmaker": "/matchmaker",
        "announcements": "/announcements",
        "committee": "/committee",
        "committee-benefits": "/committee-benefits",
        "startup": "/startup",
        "nutrients": "/nutrients",
        "impact": "/impact"
    };

    function getActiveViewRoute() {
        const activePanel = document.querySelector(".view-panel.active");
        const viewId = activePanel ? activePanel.id.replace("view-", "") : "home";
        if (viewId === "committee") {
            const benefitsPage = document.getElementById("committee-benefits-page");
            if (benefitsPage && benefitsPage.style.display === "block") {
                return "committee-benefits";
            }
        }
        return SPA_ROUTE_MAP[viewId] ? viewId : "home";
    }

    const ROUTE_SEO_META = {
        home: {
            title: "InteractUp — Free Global Public Speaking, Debate & Leadership Community",
            desc: "Free global public speaking & leadership community. Overcome stage fear, practice impromptu speaking and live debates online, and grow with 6,000+ speakers worldwide.",
            path: "/"
        },
        booth: {
            title: "30-Second Speaker Booth — Free Impromptu Public Speaking Practice | InteractUp",
            desc: "Practice impromptu public speaking free online with real-time speech pacing, filler-word tracking, and stage confidence diagnostics.",
            path: "/booth"
        },
        immersion: {
            title: "University Immersion Programme — Experiential Leadership | InteractUp",
            desc: "Interactive campus immersion cohorts combining public speaking, case sprints, leadership workshops, and cross-cultural exchange.",
            path: "/immersion"
        },
        gallery: {
            title: "Live Experience Gallery — Public Speaking & Debate Highlights | InteractUp",
            desc: "Watch speakers, Turncoat debaters, Mock Press rounds, and global community sessions across InteractUp.",
            path: "/gallery"
        },
        streak: {
            title: "Certificate Streak System — Public Speaking Consistency | InteractUp",
            desc: "Build daily public speaking momentum, fluency streaks, and verified communication leadership badges.",
            path: "/streak"
        },
        matchmaker: {
            title: "Circle Matchmaker — Find Your Global Speaking & Career Circle | InteractUp",
            desc: "Match into supportive public speaking clubs, Connect Circles, debate teams, and leadership cohorts.",
            path: "/matchmaker"
        },
        announcements: {
            title: "Announcements & Newsletters — Public Speaking Competitions | InteractUp",
            desc: "Latest updates on global public speaking championships, speaker talks, and community initiatives.",
            path: "/announcements"
        },
        committee: {
            title: "National Core Committee — Student & Leadership Directory | InteractUp",
            desc: "Meet the Core Committee driving global public speaking fluency, live corporate projects, and campus chapters.",
            path: "/committee"
        },
        "committee-benefits": {
            title: "Core Committee Benefits & Global Exposure | InteractUp",
            desc: "Explore leadership pathways, international delegation exposure, and verified recognition on InteractUp.",
            path: "/committee-benefits"
        },
        startup: {
            title: "Startup Launchpad & Funding Expos | InteractUp",
            desc: "Pitch decks, startup funding expos, product prototyping, and entrepreneur networking for builders.",
            path: "/startup"
        },
        nutrients: {
            title: "Mind Nutrients — AI Workflows, Valuation & Strategy | InteractUp",
            desc: "High-leverage workshops on AI skills, corporate strategy, valuation, and practical communication.",
            path: "/nutrients"
        },
        impact: {
            title: "Our Impact & Global Reach — 6,000+ Members | InteractUp",
            desc: "Discover InteractUp's measurable community impact across public speaking, social welfare, campus chapters, and live projects.",
            path: "/impact"
        }
    };

    function applySeoForRoute(routeKey) {
        if (isStandaloneAdminPage()) return;
        const meta = ROUTE_SEO_META[routeKey] || ROUTE_SEO_META.home;
        const canonicalUrl = `https://interactup.in${meta.path === "/" ? "/" : meta.path}`;
        document.title = meta.title;
        const descTag = document.querySelector('meta[name="description"]');
        if (descTag) descTag.setAttribute("content", meta.desc);
        const canTag = document.querySelector('link[rel="canonical"]');
        if (canTag) canTag.setAttribute("href", canonicalUrl);
        const ogUrlTag = document.querySelector('meta[property="og:url"]');
        if (ogUrlTag) ogUrlTag.setAttribute("content", canonicalUrl);
        const ogTitleTag = document.querySelector('meta[property="og:title"]');
        if (ogTitleTag) ogTitleTag.setAttribute("content", meta.title);
        const ogDescTag = document.querySelector('meta[property="og:description"]');
        if (ogDescTag) ogDescTag.setAttribute("content", meta.desc);
    }

    function updateBrowserRouteUrl(routeKey, options = {}) {
        if (document.documentElement.classList.contains("iu-team-app-only")) return;
        const targetPath = SPA_ROUTE_MAP[routeKey] || "/";
        applySeoForRoute(routeKey);
        if (isHttpOrigin() && window.history && typeof window.history.pushState === "function") {
            const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
            const normalizedTarget = targetPath === "/" ? "/" : targetPath;
            if (currentPath !== normalizedTarget || options.force) {
                const method = options.replace ? "replaceState" : "pushState";
                window.history[method]({ route: routeKey }, "", targetPath);
            }
        } else {
            const targetHash = routeKey === "home" ? "" : `#${routeKey}`;
            if (window.location.hash !== targetHash) {
                window.location.hash = targetHash;
            }
        }
    }

    window.getActiveViewRoute = getActiveViewRoute;
    window.updateBrowserRouteUrl = updateBrowserRouteUrl;

    function resolveRouteFromLocation() {
        const hash = (window.location.hash || "").replace(/^#/, "").trim().toLowerCase();
        if (hash && SPA_ROUTE_MAP[hash]) {
            return hash;
        }
        if (isHttpOrigin()) {
            const pathSlug = (window.location.pathname || "/").replace(/^\/+|\/+$/g, "").toLowerCase();
            if (pathSlug && SPA_ROUTE_MAP[pathSlug]) {
                return pathSlug;
            }
        }
        return "home";
    }

    function activateRoute(routeKey, options = {}) {
        const normalized = SPA_ROUTE_MAP[routeKey] ? routeKey : "home";
        applySeoForRoute(normalized);

        if (normalized === "impact") {
            if (typeof openImpactShowcase === "function") {
                openImpactShowcase({ skipUrl: true });
            }
            if (!options.skipUrl) {
                updateBrowserRouteUrl("impact", { replace: options.replace });
            }
            return;
        }

        // Ensure Impact modal is closed when navigating to a regular view
        const impactModalEl = document.getElementById("impact-showcase-modal");
        if (impactModalEl && impactModalEl.classList.contains("active")) {
            impactModalEl.classList.remove("active");
        }

        const targetView = normalized === "committee-benefits" ? "committee" : normalized;
        const navItem = document.querySelector(`.nav-item[data-view="${targetView}"]`);
        const targetTheme = navItem ? navItem.getAttribute("data-theme") : "light";

        navItems.forEach(i => i.classList.remove("active"));
        if (navItem) navItem.classList.add("active");

        viewPanels.forEach(p => p.classList.remove("active"));
        const targetPanel = document.getElementById(`view-${targetView}`);
        if (targetPanel) {
            targetPanel.classList.add("active");
            if (viewport) viewport.scrollTop = 0;
        }

        document.body.className = `theme-${targetTheme}`;
        if (isAdminModeActive) {
            document.body.classList.add("admin-mode-active");
        }

        if (targetView === "home") morphStageToShape("sphere");
        else if (targetView === "immersion") {
            morphStageToShape("sphere");
            const immersionFrame = document.getElementById("immersion-frame");
            if (immersionFrame && !immersionFrame.getAttribute("src") && immersionFrame.getAttribute("data-src")) {
                immersionFrame.setAttribute("src", immersionFrame.getAttribute("data-src"));
            }
        }
        else if (targetView === "booth") morphStageToShape("soundwave");
        else if (targetView === "gallery") {
            morphStageToShape("sphere");
            if (typeof ensureGalleryInitialized === "function") ensureGalleryInitialized();
        }
        else if (targetView === "streak") {
            morphStageToShape("ladder");
            if (window.StreakPlayerPortal && typeof window.StreakPlayerPortal.onViewActivated === "function") {
                window.StreakPlayerPortal.onViewActivated();
            }
        }
        else if (targetView === "matchmaker") morphStageToShape("constellation");
        else if (targetView === "announcements") morphStageToShape("sphere");
        else if (targetView === "committee") {
            morphStageToShape("sphere");
            if (typeof showCommitteeBenefitsPage === "function") {
                showCommitteeBenefitsPage(normalized === "committee-benefits", { skipUrl: true });
            }
        }
        else if (targetView === "startup") morphStageToShape("rocket");
        else if (targetView === "nutrients") morphStageToShape("constellation");

        if (targetView !== "streak" && window.StreakPlayerPortal && typeof window.StreakPlayerPortal.onViewDeactivated === "function") {
            window.StreakPlayerPortal.onViewDeactivated();
        }

        if (!options.skipUrl) {
            updateBrowserRouteUrl(normalized, { replace: options.replace });
        }
    }

    // Smooth navigation viewport swap
    navItems.forEach(item => {
        item.addEventListener("click", function(e) {
            e.preventDefault();
            const targetView = this.getAttribute("data-view");
            activateRoute(targetView);

            // Close mobile sidebar drawer after tapping a view
            if (window.innerWidth <= 1024) {
                closeMobileSidebar();
            }

            playClickSound();
        });
    });

    // Apply initial route on page load (Deep Linking)
    const initialRoute = resolveRouteFromLocation();
    if (initialRoute !== "home") {
        activateRoute(initialRoute, { skipUrl: true });
    }

    // Support Browser Back / Forward buttons
    window.addEventListener("popstate", () => {
        const route = resolveRouteFromLocation();
        activateRoute(route, { skipUrl: true });
    });

    window.addEventListener("hashchange", () => {
        const hash = (window.location.hash || "").replace(/^#/, "").trim().toLowerCase();
        if (hash && SPA_ROUTE_MAP[hash]) {
            activateRoute(hash, { skipUrl: true });
        }
    });
    
    // Support intra-view link button jumps
    document.querySelectorAll(".trigger-view-jump").forEach(btn => {
        btn.addEventListener("click", function(e) {
            e.preventDefault();
            const targetView = this.getAttribute("data-target-view");
            const navBtn = document.querySelector(`.nav-item[data-view="${targetView}"]`);
            if (navBtn) navBtn.click();
            if (window.innerWidth <= 1024) {
                closeMobileSidebar();
            }
        });
    });
}

// ==========================================================================
// 🌙 MIDNIGHT NEON / DAYLIGHT THEME ENGINE
// ==========================================================================
function setupStandaloneAdminAuth() {
    if (!isStandaloneAdminPage()) return;

    const form = document.getElementById("admin-standalone-login-form");
    const emailInput = document.getElementById("admin-standalone-email");
    const passInput = document.getElementById("admin-standalone-password");
    const btnLogin = document.getElementById("btn-admin-standalone-login");
    const errEl = document.getElementById("admin-standalone-error");

    if (auth && auth.currentUser) {
        if (manualHandledLoginUid !== auth.currentUser.uid) {
            fetchPortalDataFromBackend(auth.currentUser).then((res) => {
                if (res && res.role === 'admin') {
                    isServerVerifiedAdmin = true;
                    manualHandledLoginUid = auth.currentUser.uid;
                    showStandaloneAdminConsole();
                } else {
                    isServerVerifiedAdmin = false;
                    showStandaloneAdminLogin("non_admin");
                }
            });
        }
    }

    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            if (READ_ONLY_SHOWCASE_MODE || isManualLoginInFlight) return;

            const email = (emailInput ? emailInput.value : "").trim();
            const password = (passInput ? passInput.value : "").trim();
            if (!email || !password) {
                if (errEl) {
                    errEl.textContent = "Please enter both your email and password.";
                    errEl.style.display = "block";
                }
                return;
            }
            if (!auth) {
                if (errEl) {
                    errEl.textContent = "Authentication service unavailable. Please refresh.";
                    errEl.style.display = "block";
                }
                return;
            }

            standaloneLoginErrorReason = null;
            isManualLoginInFlight = true;
            if (btnLogin) {
                btnLogin.disabled = true;
                btnLogin.textContent = "Signing in...";
            }
            if (errEl) errEl.style.display = "none";

            const resetBtn = () => {
                isManualLoginInFlight = false;
                if (btnLogin) {
                    btnLogin.disabled = false;
                    btnLogin.textContent = "Sign In to Admin Console";
                }
            };

            auth.signInWithEmailAndPassword(email, password)
                .then(async (cred) => {
                    const user = cred.user;
                    if (passInput) passInput.value = "";
                    const backendResult = await fetchPortalDataFromBackend(user);
                    if (user && backendResult && backendResult.role === 'admin') {
                        isServerVerifiedAdmin = true;
                        manualHandledLoginUid = user.uid;
                        resetBtn();
                        if (emailInput) emailInput.value = "";
                        showStandaloneAdminConsole();
                    } else {
                        isServerVerifiedAdmin = false;
                        await auth.signOut().catch(() => {});
                        resetBtn();
                        showStandaloneAdminLogin("non_admin");
                    }
                })
                .catch((err) => {
                    resetBtn();
                    if (errEl) {
                        const code = err && err.code ? err.code : "";
                        if (code === "auth/network-request-failed") {
                            errEl.textContent = "Network error while signing in. Please check your connection and try again.";
                        } else if (code === "auth/too-many-requests") {
                            errEl.textContent = "Too many failed attempts. Please wait a moment and try again.";
                        } else {
                            errEl.textContent = "Invalid email or password. Master Admin credentials required.";
                        }
                        errEl.style.display = "block";
                    }
                });
        });
    }
}

function initThemeEngine() {
    const btnToggle = document.getElementById("btn-theme-toggle");
    const mobileBtnToggle = document.getElementById("mobile-theme-toggle");
    const loginBtnToggle = document.getElementById("btn-login-theme-toggle");
    const iconIndicator = document.getElementById("theme-icon-indicator");
    const labelIndicator = document.getElementById("theme-label-indicator");
    const mobileIcon = document.getElementById("mobile-theme-icon");
    
    function applyTheme(theme) {
        if (theme === "dark") {
            document.documentElement.setAttribute("data-theme", "dark");
            if (iconIndicator) iconIndicator.textContent = "☀️";
            if (labelIndicator) labelIndicator.textContent = "Daylight Mode";
            if (mobileIcon) mobileIcon.textContent = "☀️";
            if (loginBtnToggle) loginBtnToggle.textContent = "☀️ Light";
        } else {
            document.documentElement.setAttribute("data-theme", "light");
            if (iconIndicator) iconIndicator.textContent = "🌙";
            if (labelIndicator) labelIndicator.textContent = "Midnight Neon";
            if (mobileIcon) mobileIcon.textContent = "🌙";
            if (loginBtnToggle) loginBtnToggle.textContent = "🌙 Dark";
        }
    }
    
    const savedTheme = localStorage.getItem("interactup_theme") || "light";
    applyTheme(savedTheme);
    
    function toggle() {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        localStorage.setItem("interactup_theme", next);
        playClickSound();
    }
    
    if (btnToggle) btnToggle.addEventListener("click", toggle);
    if (mobileBtnToggle) mobileBtnToggle.addEventListener("click", toggle);
    if (loginBtnToggle) loginBtnToggle.addEventListener("click", toggle);
}

// ==========================================================================
// DOM INITIALIZATION
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
    // Safe execution helper
    const safeInit = (name, fn) => {
        try {
            fn();
        } catch (err) {
            console.error(`Initialization error in ${name}:`, err);
        }
    };

    if (isStandaloneAdminPage()) {
        safeInit("initThemeEngine", initThemeEngine);
        safeInit("setupModalsController", setupModalsController);
        safeInit("setupStandaloneAdminAuth", setupStandaloneAdminAuth);
        try {
            attachSoundToButtons();
        } catch (e) {}
        return;
    }

    // 1. Safe start 3D Loader
    try {
        start3DLoaderEngine();
    } catch (e) {
        console.warn("Loader engine failed to start:", e);
    }
    
    safeInit("initThemeEngine", initThemeEngine);
    safeInit("initHeroHologramSimulator", initHeroHologramSimulator);
    safeInit("initDashboardNavigation", initDashboardNavigation);
    safeInit("initMicroSpeakerBooth", initMicroSpeakerBooth);
    safeInit("initCoEdPeerDirectory", initCoEdPeerDirectory);
    safeInit("initLinkedInFormatter", initLinkedInFormatter);
    if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(() => safeInit("ensureGalleryInitialized", ensureGalleryInitialized), { timeout: 1500 });
    } else {
        setTimeout(() => safeInit("ensureGalleryInitialized", ensureGalleryInitialized), 1200);
    }
    
    safeInit("buildLadder", buildLadder);
    safeInit("updateLadderUI", updateLadderUI);
    safeInit("renderPortal", renderPortal);
    
    safeInit("initScrollReveals", initScrollReveals);
    safeInit("initEventsEngine", initEventsEngine);
    safeInit("renderLiveEventsCarousel", renderLiveEventsCarousel);
    safeInit("setupModalsController", setupModalsController);
    safeInit("initMemberPortal", initMemberPortal);
    
    // 3. Reveal website quickly (short 450ms entrance instead of 3.4s forced block)
    const startupLoader = document.getElementById("startup-loader");
    if (startupLoader) {
        setTimeout(() => {
            try {
                startupLoader.classList.add("slide-up");
                attachSoundToButtons();
            } catch (e) {
                console.error("Error hiding startup loader:", e);
            }
            try {
                stop3DLoaderEngine();
            } catch (e) {}
        }, 450);
    } else {
        try {
            attachSoundToButtons();
        } catch (e) {}
    }
});


// ==========================================================================
// 🏛️ TAB 6: CAREER VAULT & EXECUTIVE PRIVILEGES ENGINE (v8)
// ==========================================================================
function renderMemberVaultTab() {
    // 1. Always apply dynamic vault content titles & subtitles across DOM
    const vc = (appTeamData && appTeamData.vaultContent) ? appTeamData.vaultContent : (DEFAULT_TEAM_DATA.vaultContent || {});
    
    const heroTitle = document.getElementById("vault-hero-title-text");
    if (heroTitle && vc.heroTitle) heroTitle.textContent = vc.heroTitle;

    const heroSub = document.getElementById("vault-hero-sub-text");
    if (heroSub && vc.heroSubtitle) heroSub.textContent = vc.heroSubtitle;
    
    const descOffer = document.getElementById("vault-desc-offer");
    if (descOffer && vc.offerSubtitle) descOffer.textContent = vc.offerSubtitle;
    
    const descCompletion = document.getElementById("vault-desc-completion");
    if (descCompletion && vc.completionSubtitle) descCompletion.textContent = vc.completionSubtitle;
    
    const descLor = document.getElementById("vault-desc-lor");
    if (descLor && vc.lorSubtitle) descLor.textContent = vc.lorSubtitle;
    
    const descAlumni = document.getElementById("vault-desc-alumni");
    if (descAlumni && vc.alumniSubtitle) descAlumni.textContent = vc.alumniSubtitle;
    
    const descBoard = document.getElementById("vault-desc-board");
    if (descBoard && vc.boardSubtitle) descBoard.textContent = vc.boardSubtitle;
    
    const descMore = document.getElementById("vault-desc-more");
    if (descMore && vc.moreSubtitle) descMore.textContent = vc.moreSubtitle;

    if (!currentLoggedInMember) return;
    
    const offerCard = document.getElementById("vault-card-offer-letter");
    const offerBadge = document.getElementById("vault-offer-badge");
    const offerIconFrame = document.getElementById("vault-offer-icon-frame");
    const offerStatusTxt = document.getElementById("vault-offer-status-txt");
    const btnTriggerOffer = document.getElementById("btn-trigger-offer-letter");
    
    const lockMode = vc.offerLockMode || "unlocked";
    const minPoints = (typeof vc.offerMinPoints !== 'undefined') ? parseInt(vc.offerMinPoints, 10) : 100;
    const exemptPastSubmitters = (typeof vc.exemptPastSubmitters !== 'undefined') ? (vc.exemptPastSubmitters === true || vc.exemptPastSubmitters === "true") : true;

    // Calculate current member's appreciation points from leaderboard
    let myPts = 0;
    if (Array.isArray(appTeamData.leaderboard)) {
        const leaderItem = appTeamData.leaderboard.find(l => l.name && l.name.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase());
        if (leaderItem) myPts = leaderItem.points || 0;
    }

    // Check if member has an existing request
    const requests = Array.isArray(appTeamData.offerLetterRequests) ? appTeamData.offerLetterRequests : [];
    const myReq = requests.find(r => 
        (r.memberId && r.memberId === currentLoggedInMember.id) ||
        (r.memberName && r.memberName.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase())
    );
    const hasAlreadyFilled = Boolean(myReq);

    // Determine access
    let isUnlocked = true;
    let lockReason = "";

    if (hasAlreadyFilled && exemptPastSubmitters) {
        // Grandfathered in: member already submitted on time, keep space unlocked
        isUnlocked = true;
    } else if (lockMode === "locked_all") {
        isUnlocked = false;
        lockReason = "";
    } else if (lockMode === "points_required") {
        if (myPts >= minPoints) {
            isUnlocked = true;
        } else {
            isUnlocked = false;
            lockReason = "";
        }
    }

    if (offerStatusTxt && btnTriggerOffer) {
        if (isUnlocked) {
            if (offerCard) {
                offerCard.classList.remove("status-locked");
                offerCard.classList.add("status-unlocked");
            }
            if (offerIconFrame) {
                offerIconFrame.style.borderColor = "rgba(16, 185, 129, 0.4)";
                offerIconFrame.style.color = "#10b981";
            }
            if (offerBadge) {
                offerBadge.className = "vault-badge unlocked";
                if (hasAlreadyFilled) {
                    offerBadge.textContent = "🔓 Unlocked (Request On File)";
                } else if (lockMode === "points_required") {
                    offerBadge.textContent = `🔓 Unlocked (${myPts}/${minPoints} pts)`;
                } else {
                    offerBadge.textContent = "🔓 Available Now";
                }
            }

            btnTriggerOffer.className = "btn-vault-action primary";
            if (myReq) {
                offerStatusTxt.innerHTML = `<span style="color: #10b981;">✓ Requested (${escapeHtml(myReq.email)}) &bull; ${escapeHtml(myReq.status || 'Pending Dispatch')}</span>`;
                btnTriggerOffer.textContent = "Update Email 📨";
            } else {
                if (lockMode === "points_required") {
                    offerStatusTxt.innerHTML = `<span style="color: #10b981; font-weight: 700;">✓ Threshold Met (${myPts}/${minPoints} pts) &bull; Ready</span>`;
                } else {
                    offerStatusTxt.textContent = "Ready to Dispatch";
                }
                btnTriggerOffer.textContent = "Request Letter 📨";
            }
            btnTriggerOffer.onclick = openOfferLetterModal;
        } else {
            if (offerCard) {
                offerCard.classList.remove("status-unlocked");
                offerCard.classList.add("status-locked");
            }
            if (offerIconFrame) {
                offerIconFrame.style.borderColor = "";
                offerIconFrame.style.color = "";
            }
            if (offerBadge) {
                offerBadge.className = "vault-badge locked";
                if (lockMode === "points_required") {
                    offerBadge.textContent = `🔒 ${myPts}/${minPoints} pts`;
                } else {
                    offerBadge.textContent = "🔒 Locked";
                }
            }
            
            if (lockMode === "points_required") {
                offerStatusTxt.innerHTML = `<span style="color: #ef4444; font-weight: 700;">Requires ${minPoints} pts (${myPts}/${minPoints})</span>`;
                btnTriggerOffer.textContent = `🔒 ${myPts}/${minPoints} pts`;
            } else {
                offerStatusTxt.innerHTML = `<span style="color: #ef4444; font-weight: 700;">Locked</span>`;
                btnTriggerOffer.textContent = "🔒 Locked";
            }
            
            btnTriggerOffer.className = "btn-vault-action locked-btn";
            btnTriggerOffer.onclick = () => {
                if (typeof openVaultLockMessageModal === "function" && lockReason) {
                    openVaultLockMessageModal("Official Executive Offer Letter", lockReason);
                }
            };
        }
    }
    // Locked card click popups are handled dynamically by the wrapper using Admin's optional lockMessage.
}

// 🏛️ ADMIN: CAREER VAULT SETTINGS EDITOR
function renderAdminVaultSettings() {
    const vc = (appTeamData && appTeamData.vaultContent) ? appTeamData.vaultContent : (DEFAULT_TEAM_DATA.vaultContent || {});
    
    const inpHeroTitle = document.getElementById("admin-vault-hero-title");
    const inpHeroSub = document.getElementById("admin-vault-hero-sub");
    const inpOffer = document.getElementById("admin-vault-sub-offer");
    const inpCompletion = document.getElementById("admin-vault-sub-completion");
    const inpLor = document.getElementById("admin-vault-sub-lor");
    const inpAlumni = document.getElementById("admin-vault-sub-alumni");
    const inpBoard = document.getElementById("admin-vault-sub-board");
    const inpMore = document.getElementById("admin-vault-sub-more");

    const selLockMode = document.getElementById("admin-vault-offer-lock-mode");
    const inpMinPoints = document.getElementById("admin-vault-offer-min-points");
    const pointsContainer = document.getElementById("admin-vault-offer-points-container");
    const badgePreview = document.getElementById("admin-offer-policy-preview-badge");
    const chkExempt = document.getElementById("admin-vault-offer-exempt-past");
    
    if (inpHeroTitle) inpHeroTitle.value = vc.heroTitle || "Career Vault & Tenure Endowments";
    if (inpHeroSub) inpHeroSub.value = vc.heroSubtitle || "";
    if (inpOffer) inpOffer.value = vc.offerSubtitle || "";
    if (inpCompletion) inpCompletion.value = vc.completionSubtitle || "";
    if (inpLor) inpLor.value = vc.lorSubtitle || "";
    if (inpAlumni) inpAlumni.value = vc.alumniSubtitle || "";
    if (inpBoard) inpBoard.value = vc.boardSubtitle || "";
    if (inpMore) inpMore.value = vc.moreSubtitle || "";

    if (chkExempt) {
        chkExempt.checked = (typeof vc.exemptPastSubmitters !== 'undefined') ? (vc.exemptPastSubmitters === true || vc.exemptPastSubmitters === "true") : true;
    }

    function updateAdminOfferBadge() {
        if (!badgePreview || !selLockMode) return;
        const mode = selLockMode.value;
        const pts = inpMinPoints ? (parseInt(inpMinPoints.value, 10) || 0) : 100;
        if (mode === "unlocked") {
            badgePreview.textContent = "🔓 Currently Unlocked (Open)";
            badgePreview.style.background = "rgba(16, 185, 129, 0.15)";
            badgePreview.style.color = "#10b981";
            badgePreview.style.borderColor = "rgba(16, 185, 129, 0.3)";
        } else if (mode === "points_required") {
            badgePreview.textContent = `🎯 Locked: Requires ${pts} Pts`;
            badgePreview.style.background = "rgba(245, 158, 11, 0.15)";
            badgePreview.style.color = "#b45309";
            badgePreview.style.borderColor = "rgba(245, 158, 11, 0.35)";
        } else {
            badgePreview.textContent = "🔒 Completely Locked";
            badgePreview.style.background = "rgba(239, 68, 68, 0.15)";
            badgePreview.style.color = "#ef4444";
            badgePreview.style.borderColor = "rgba(239, 68, 68, 0.3)";
        }
    }

    if (selLockMode) {
        selLockMode.value = vc.offerLockMode || "unlocked";
        selLockMode.onchange = function() {
            if (pointsContainer) {
                pointsContainer.style.display = (this.value === "points_required") ? "block" : "none";
            }
            updateAdminOfferBadge();
        };
    }
    if (inpMinPoints) {
        inpMinPoints.value = (typeof vc.offerMinPoints !== 'undefined') ? vc.offerMinPoints : 100;
        inpMinPoints.oninput = updateAdminOfferBadge;
    }
    if (pointsContainer && selLockMode) {
        pointsContainer.style.display = (selLockMode.value === "points_required") ? "block" : "none";
    }
    updateAdminOfferBadge();
}

function saveAdminVaultSettings() {
    if (!appTeamData.vaultContent) {
        appTeamData.vaultContent = JSON.parse(JSON.stringify(DEFAULT_TEAM_DATA.vaultContent || {}));
    }
    
    const inpHeroTitle = document.getElementById("admin-vault-hero-title");
    const inpHeroSub = document.getElementById("admin-vault-hero-sub");
    const inpOffer = document.getElementById("admin-vault-sub-offer");
    const inpCompletion = document.getElementById("admin-vault-sub-completion");
    const inpLor = document.getElementById("admin-vault-sub-lor");
    const inpAlumni = document.getElementById("admin-vault-sub-alumni");
    const inpBoard = document.getElementById("admin-vault-sub-board");
    const inpMore = document.getElementById("admin-vault-sub-more");

    const selLockMode = document.getElementById("admin-vault-offer-lock-mode");
    const inpMinPoints = document.getElementById("admin-vault-offer-min-points");
    const chkExempt = document.getElementById("admin-vault-offer-exempt-past");
    
    if (inpHeroTitle && inpHeroTitle.value.trim()) appTeamData.vaultContent.heroTitle = inpHeroTitle.value.trim();
    if (inpHeroSub) appTeamData.vaultContent.heroSubtitle = inpHeroSub.value.trim();
    if (inpOffer) appTeamData.vaultContent.offerSubtitle = inpOffer.value.trim();
    if (inpCompletion) appTeamData.vaultContent.completionSubtitle = inpCompletion.value.trim();
    if (inpLor) appTeamData.vaultContent.lorSubtitle = inpLor.value.trim();
    if (inpAlumni) appTeamData.vaultContent.alumniSubtitle = inpAlumni.value.trim();
    if (inpBoard) appTeamData.vaultContent.boardSubtitle = inpBoard.value.trim();
    if (inpMore) appTeamData.vaultContent.moreSubtitle = inpMore.value.trim();

    if (selLockMode) appTeamData.vaultContent.offerLockMode = selLockMode.value;
    if (inpMinPoints) appTeamData.vaultContent.offerMinPoints = Math.max(0, parseInt(inpMinPoints.value, 10) || 0);
    if (chkExempt) appTeamData.vaultContent.exemptPastSubmitters = chkExempt.checked;
    
    saveTeamData();
    if (typeof renderMemberVaultTab === 'function') renderMemberVaultTab();
    
    const feedback = document.getElementById("vault-admin-feedback");
    if (feedback) {
        feedback.style.display = "block";
        feedback.textContent = "✓ Career Vault settings and offer letter lock policy successfully saved and published!";
        setTimeout(() => { feedback.style.display = "none"; }, 4000);
    }
    playClickSound();
}

function resetAdminVaultSettings() {
    if (!confirm("Reset all Career Vault titles, subtitles, and lock policy back to official defaults?")) return;
    appTeamData.vaultContent = JSON.parse(JSON.stringify(DEFAULT_TEAM_DATA.vaultContent || {}));
    saveTeamData();
    renderAdminVaultSettings();
    if (typeof renderMemberVaultTab === 'function') renderMemberVaultTab();
    
    const feedback = document.getElementById("vault-admin-feedback");
    if (feedback) {
        feedback.style.display = "block";
        feedback.textContent = "✓ Reset to default Career Vault titles, subtitles, and unlocked policy.";
        setTimeout(() => { feedback.style.display = "none"; }, 4000);
    }
    playClickSound();
}

function openOfferLetterModal() {
    const vc = (appTeamData && appTeamData.vaultContent) ? appTeamData.vaultContent : {};
    const lockMode = vc.offerLockMode || "unlocked";
    const minPoints = (typeof vc.offerMinPoints !== 'undefined') ? parseInt(vc.offerMinPoints, 10) : 100;
    const exemptPastSubmitters = (typeof vc.exemptPastSubmitters !== 'undefined') ? (vc.exemptPastSubmitters === true || vc.exemptPastSubmitters === "true") : true;
    
    const requests = Array.isArray(appTeamData.offerLetterRequests) ? appTeamData.offerLetterRequests : [];
    const myReq = (currentLoggedInMember && requests) ? requests.find(r => 
        (r.memberId && r.memberId === currentLoggedInMember.id) ||
        (r.memberName && r.memberName.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase())
    ) : null;
    const isExempt = Boolean(myReq && exemptPastSubmitters);

    let myPts = 0;
    if (currentLoggedInMember && Array.isArray(appTeamData.leaderboard)) {
        const leaderItem = appTeamData.leaderboard.find(l => l.name && l.name.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase());
        if (leaderItem) myPts = leaderItem.points || 0;
    }

    const offerCardPolicy = (vc.cardPolicies && vc.cardPolicies.offer) ? vc.cardPolicies.offer : {};
    const effOfferMode = (currentLoggedInMember && currentLoggedInMember.offerLockOverride && currentLoggedInMember.offerLockOverride !== "inherit")
        ? currentLoggedInMember.offerLockOverride
        : (offerCardPolicy.lockMode || lockMode);
    const effOfferMin = (currentLoggedInMember && currentLoggedInMember.offerMinPointsOverride !== undefined && currentLoggedInMember.offerMinPointsOverride !== null && currentLoggedInMember.offerMinPointsOverride !== "")
        ? Number(currentLoggedInMember.offerMinPointsOverride)
        : (Number.isFinite(Number(offerCardPolicy.minPoints)) ? Number(offerCardPolicy.minPoints) : minPoints);
    const ctxOffer = (window._memberPortalContext && window._memberPortalContext.vaultPolicies && window._memberPortalContext.vaultPolicies.offer) || null;
    const effOfferMsg = ctxOffer
        ? String(ctxOffer.lockMessage || "").trim()
        : String(((currentLoggedInMember && currentLoggedInMember.offerLockOverride && currentLoggedInMember.offerLockOverride !== "inherit" && String(currentLoggedInMember.offerLockMessageOverride || "").trim())
            ? currentLoggedInMember.offerLockMessageOverride
            : (offerCardPolicy.lockMessage || ""))).trim();

    if (!isExempt) {
        if (effOfferMode === "locked_all") {
            if (effOfferMsg && typeof openVaultLockMessageModal === "function") {
                openVaultLockMessageModal("Official Executive Offer Letter", effOfferMsg);
            }
            return;
        }
        if (effOfferMode === "points_required" && myPts < effOfferMin) {
            if (effOfferMsg && typeof openVaultLockMessageModal === "function") {
                openVaultLockMessageModal("Official Executive Offer Letter", effOfferMsg);
            }
            return;
        }
    }

    const modal = document.getElementById("modal-offer-letter-request");
    const inputEmail = document.getElementById("input-offer-letter-email");
    const feedback = document.getElementById("offer-letter-modal-feedback");
    
    if (!modal) return;
    modal.classList.add("active");
    modal.style.display = "flex";
    if (feedback) feedback.style.display = "none";
    
    if (inputEmail) {
        inputEmail.value = myReq ? myReq.email : "";
        setTimeout(() => {
            try { inputEmail.focus(); } catch(e) {}
        }, 100);
    }
    playClickSound();
}

function closeOfferLetterModal() {
    const modal = document.getElementById("modal-offer-letter-request");
    if (modal) {
        modal.classList.remove("active");
        modal.style.display = "none";
    }
    playClickSound();
}

// Wire Offer Letter modal close & form submission, and Vault admin buttons
document.addEventListener("DOMContentLoaded", () => {
    const btnCloseOffer = document.getElementById("btn-close-offer-modal");
    if (btnCloseOffer) btnCloseOffer.addEventListener("click", closeOfferLetterModal);

    // Close when clicking outside on the backdrop
    const modalOffer = document.getElementById("modal-offer-letter-request");
    if (modalOffer) {
        modalOffer.addEventListener("click", (e) => {
            if (e.target === modalOffer) closeOfferLetterModal();
        });
    }

    // Close on Escape key press
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            const m = document.getElementById("modal-offer-letter-request");
            if (m && (m.classList.contains("active") || m.style.display === "flex")) {
                closeOfferLetterModal();
            }
        }
    });
    
    const formOffer = document.getElementById("form-submit-offer-letter");
    if (formOffer) {
        formOffer.addEventListener("submit", (e) => {
            e.preventDefault();
            if (!currentLoggedInMember) return;
            
            const inputEmail = document.getElementById("input-offer-letter-email");
            const feedback = document.getElementById("offer-letter-modal-feedback");
            const emailVal = inputEmail ? inputEmail.value.trim() : "";
            
            if (!emailVal || !emailVal.includes("@")) {
                alert("Please provide a valid email address.");
                return;
            }
            
            if (!Array.isArray(appTeamData.offerLetterRequests)) appTeamData.offerLetterRequests = [];
            
            let existing = appTeamData.offerLetterRequests.find(r => 
                (r.memberId && r.memberId === currentLoggedInMember.id) ||
                (r.memberName && r.memberName.trim().toLowerCase() === currentLoggedInMember.name.trim().toLowerCase())
            );
            
            const nowFormatted = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            
            if (existing) {
                existing.email = emailVal;
                existing.requestedAt = nowFormatted;
                existing.status = "Pending Dispatch";
            } else {
                appTeamData.offerLetterRequests.unshift({
                    id: "req-" + Date.now(),
                    memberId: currentLoggedInMember.id,
                    memberName: currentLoggedInMember.name,
                    email: emailVal,
                    requestedAt: nowFormatted,
                    status: "Pending Dispatch"
                });
            }
            
            saveTeamData();
            sendMemberActionToBackend({ action: 'offer_letter_request', email: emailVal });
            playClickSound();
            
            if (feedback) {
                feedback.style.display = "block";
            }
            
            setTimeout(() => {
                closeOfferLetterModal();
                renderMemberVaultTab();
                if (typeof renderAdminAppreciationDropdown === 'function') renderAdminAppreciationDropdown();
                if (typeof renderAdminAppreciationsList === 'function') renderAdminAppreciationsList();
                if (typeof renderAdminOfferLetterRequestsList === 'function') renderAdminOfferLetterRequestsList();
            }, 1200);
        });
    }

    // Wire Vault Admin settings buttons
    const btnSaveVault = document.getElementById("btn-save-vault-subtitles");
    if (btnSaveVault) btnSaveVault.addEventListener("click", saveAdminVaultSettings);
    
    const btnSaveVaultBottom = document.getElementById("btn-save-vault-subtitles-bottom");
    if (btnSaveVaultBottom) btnSaveVaultBottom.addEventListener("click", saveAdminVaultSettings);
    
    const btnResetVault = document.getElementById("btn-reset-vault-subtitles");
    if (btnResetVault) btnResetVault.addEventListener("click", resetAdminVaultSettings);

    // Initial render of vault components on main site (admin panels render when console opens)
    if (!isStandaloneAdminPage() && typeof renderMemberVaultTab === 'function') {
        renderMemberVaultTab();
    }
});


/* ==========================================================================
   V8 ENHANCEMENT: SUMMARY DASHBOARD, DECLUTTERED POINTS SUB-TABS,
   VOLUNTEERS & EXTERNAL ROLES, 6-CARD CAREER VAULT CONTROLS & OFFER LINKS
   ========================================================================== */
const IU_VAULT_CARDS = [
    { key: "offer",      label: "1. Official Offer Letter",        domId: "vault-card-offer-letter" },
    { key: "completion", label: "2. Certificate of Completion",    domId: "vault-card-completion" },
    { key: "lor",        label: "3. Recommendation Letter (LOR)",  domId: "vault-card-lor" },
    { key: "alumni",     label: "4. Executive Alum Guild",         domId: "vault-card-alumni" },
    { key: "board",      label: "5. Board Share & Endowment",      domId: "vault-card-board-share" },
    { key: "more",       label: "6. Many More Privileges",         domId: "vault-card-many-more" }
];

const IU_DEFAULT_VAULT_POLICIES = {
    offer:      { visibleCore: true, visibleExternal: true,  lockMode: "unlocked",   minPoints: 100 },
    completion: { visibleCore: true, visibleExternal: true,  lockMode: "locked_all", minPoints: 100 },
    lor:        { visibleCore: true, visibleExternal: false, lockMode: "locked_all", minPoints: 100 },
    alumni:     { visibleCore: true, visibleExternal: false, lockMode: "locked_all", minPoints: 100 },
    board:      { visibleCore: true, visibleExternal: false, lockMode: "locked_all", minPoints: 100 },
    more:       { visibleCore: true, visibleExternal: false, lockMode: "locked_all", minPoints: 100 }
};

let adminSummaryGroup = "all";
let adminPointsSubtab = "appreciation";
let adminPointsGroup = "core";

function ensureExternalCollections() {
    if (!Array.isArray(appTeamData.externalMembers)) appTeamData.externalMembers = [];
    if (!Array.isArray(appTeamData.externalLeaderboard)) appTeamData.externalLeaderboard = [];
    if (!Array.isArray(appTeamData.externalDemerits)) appTeamData.externalDemerits = [];
    if (!Array.isArray(appTeamData.externalWarnings)) appTeamData.externalWarnings = [];
    if (!appTeamData.vaultContent || typeof appTeamData.vaultContent !== "object") appTeamData.vaultContent = {};
    if (!appTeamData.vaultContent.cardPolicies || typeof appTeamData.vaultContent.cardPolicies !== "object") {
        appTeamData.vaultContent.cardPolicies = JSON.parse(JSON.stringify(IU_DEFAULT_VAULT_POLICIES));
    }
    for (const c of IU_VAULT_CARDS) {
        if (!appTeamData.vaultContent.cardPolicies[c.key]) {
            appTeamData.vaultContent.cardPolicies[c.key] = { ...IU_DEFAULT_VAULT_POLICIES[c.key] };
        }
    }
}

function removeMemberAcrossSections(member, group) {
    ensureExternalCollections();
    const id = member && member.id ? String(member.id) : "";
    const nameKey = member && member.name ? String(member.name).trim().toLowerCase() : "";
    const matchesRec = (r) => {
        if (!r) return false;
        if (id && (r.memberId === id || r.id === id)) return true;
        if (nameKey) {
            if (r.memberName && String(r.memberName).trim().toLowerCase() === nameKey) return true;
            if (r.name && String(r.name).trim().toLowerCase() === nameKey) return true;
        }
        return false;
    };

    if (group === "external") {
        appTeamData.externalMembers = appTeamData.externalMembers.filter(m => !(m && m.id === id));
        appTeamData.externalLeaderboard = appTeamData.externalLeaderboard.filter(l => !matchesRec(l));
        appTeamData.externalDemerits = appTeamData.externalDemerits.filter(d => !matchesRec(d));
        appTeamData.externalWarnings = appTeamData.externalWarnings.filter(w => !matchesRec(w));
        if (Array.isArray(appTeamData.offerLetterRequests)) {
            appTeamData.offerLetterRequests = appTeamData.offerLetterRequests.filter(o => !matchesRec(o));
        }
    } else {
        // Guard against removing another committee member who shares the exact same name in a different tenure
        appTeamData.committeeMembers = (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : [])
            .filter(m => !(m && m.id === id));
        const stillExistsWithName = nameKey && appTeamData.committeeMembers.some(
            m => m && m.name && String(m.name).trim().toLowerCase() === nameKey
        );
        const dropRecord = (r) => {
            if (!r) return false;
            if (id && r.memberId === id) return true;
            if (id && r.id === id) return true;
            if (!stillExistsWithName && nameKey) {
                if (r.memberName && String(r.memberName).trim().toLowerCase() === nameKey) return true;
                if (r.name && String(r.name).trim().toLowerCase() === nameKey) return true;
            }
            return false;
        };
        if (Array.isArray(appTeamData.leaderboard)) appTeamData.leaderboard = appTeamData.leaderboard.filter(l => !dropRecord(l));
        if (Array.isArray(appTeamData.appreciations)) appTeamData.appreciations = appTeamData.appreciations.filter(a => !dropRecord(a));
        if (Array.isArray(appTeamData.demerits)) appTeamData.demerits = appTeamData.demerits.filter(d => !dropRecord(d));
        if (Array.isArray(appTeamData.warnings)) appTeamData.warnings = appTeamData.warnings.filter(w => !dropRecord(w));
        if (Array.isArray(appTeamData.offerLetterRequests)) appTeamData.offerLetterRequests = appTeamData.offerLetterRequests.filter(o => !dropRecord(o));
    }
}

function refreshAllPointsDropdowns() {
    if (typeof renderAdminAppreciationDropdown === "function") renderAdminAppreciationDropdown();
    if (typeof renderAdminAppreciationsList === "function") renderAdminAppreciationsList();
    if (typeof renderAdminDemeritDropdown === "function") renderAdminDemeritDropdown();
    if (typeof renderAdminDemeritsList === "function") renderAdminDemeritsList();
    if (typeof renderAdminWarningDropdown === "function") renderAdminWarningDropdown();
    if (typeof renderAdminWarningsList === "function") renderAdminWarningsList();
    if (typeof renderAdminLeaderboardList === "function") renderAdminLeaderboardList();
    if (typeof renderAdminCommitteePointsSummary === "function") renderAdminCommitteePointsSummary();
    if (typeof renderAdminOfferLetterRequestsList === "function") renderAdminOfferLetterRequestsList();
    if (typeof renderAdminExternalPointsPanel === "function") renderAdminExternalPointsPanel();
    if (typeof renderAdminSummaryDashboard === "function") renderAdminSummaryDashboard();
}

function getMemberPtsByGroup(memberName, group) {
    ensureExternalCollections();
    const list = group === "external" ? appTeamData.externalLeaderboard : (Array.isArray(appTeamData.leaderboard) ? appTeamData.leaderboard : []);
    const target = String(memberName || "").trim().toLowerCase();
    const hit = list.find(l => l && l.name && String(l.name).trim().toLowerCase() === target);
    return hit && typeof hit.points === "number" ? hit.points : 0;
}

function getMemberDemeritSum(member, group) {
    ensureExternalCollections();
    const list = group === "external" ? appTeamData.externalDemerits : (Array.isArray(appTeamData.demerits) ? appTeamData.demerits : []);
    return list.reduce((sum, d) => {
        if (!d) return sum;
        const match = (d.memberId && member.id && d.memberId === member.id) ||
            (!d.memberId && d.memberName && member.name && String(d.memberName).trim().toLowerCase() === String(member.name).trim().toLowerCase());
        return match ? sum + (Number(d.points) || 0) : sum;
    }, 0);
}

function getMemberWarningCount(member, group) {
    ensureExternalCollections();
    const list = group === "external" ? appTeamData.externalWarnings : (Array.isArray(appTeamData.warnings) ? appTeamData.warnings : []);
    return list.filter(w => {
        if (!w) return false;
        return (w.memberId && member.id && w.memberId === member.id) ||
            (!w.memberId && w.memberName && member.name && String(w.memberName).trim().toLowerCase() === String(member.name).trim().toLowerCase());
    }).length;
}

function resolveOfferStatusLabel(member, group, pts) {
    ensureExternalCollections();
    const offerCfg = appTeamData.vaultContent.cardPolicies.offer || IU_DEFAULT_VAULT_POLICIES.offer;
    const mode = (member.offerLockOverride && member.offerLockOverride !== "inherit")
        ? member.offerLockOverride
        : (offerCfg.lockMode || appTeamData.vaultContent.offerLockMode || "unlocked");
    const minPts = (member.offerMinPointsOverride !== undefined && member.offerMinPointsOverride !== null && member.offerMinPointsOverride !== "")
        ? Number(member.offerMinPointsOverride)
        : Number(offerCfg.minPoints ?? appTeamData.vaultContent.offerMinPoints ?? 100);
    const hasUrl = Boolean(member.offerLetterUrl && /^https:\/\//i.test(String(member.offerLetterUrl).trim()));
    if (mode === "locked_all") return `<span style="color:#ef4444;font-weight:800;font-size:0.75rem;">🔒 Closed</span>`;
    if (mode === "points_required" && pts < minPts) return `<span style="color:#b45309;font-weight:800;font-size:0.75rem;">🔒 ${pts}/${minPts} pts</span>`;
    if (hasUrl) return `<span style="color:#059669;font-weight:800;font-size:0.75rem;">⬇ Download Ready</span>`;
    return `<span style="color:#64748b;font-weight:700;font-size:0.75rem;">📨 Request Only</span>`;
}

function renderAdminSummaryDashboard() {
    ensureExternalCollections();
    const kpiGrid = document.getElementById("admin-summary-kpi-grid");
    const tbody = document.getElementById("admin-summary-tbody");
    if (!kpiGrid || !tbody) return;

    const coreList = (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []).map(m => ({ ...m, _group: "core" }));
    const extList = appTeamData.externalMembers.map(m => ({ ...m, _group: "external" }));
    const pool = adminSummaryGroup === "core" ? coreList : (adminSummaryGroup === "external" ? extList : coreList.concat(extList));
    const q = (document.getElementById("admin-summary-search")?.value || "").trim().toLowerCase();

    let totalPts = 0, totalNeg = 0, totalWarn = 0;
    pool.forEach(m => {
        totalPts += getMemberPtsByGroup(m.name, m._group);
        totalNeg += getMemberDemeritSum(m, m._group);
        totalWarn += getMemberWarningCount(m, m._group);
    });
    const pendingOffers = (Array.isArray(appTeamData.offerLetterRequests) ? appTeamData.offerLetterRequests : [])
        .filter(r => r && (!r.status || String(r.status).toLowerCase().includes("pending"))).length;
    const openClaims = (Array.isArray(appTeamData.appreciationTasks) ? appTeamData.appreciationTasks : [])
        .reduce((acc, t) => acc + (Array.isArray(t && t.claims) ? t.claims.filter(c => c && c.status === "pending").length : 0), 0);

    kpiGrid.innerHTML = `
        <div class="admin-summary-kpi"><span class="kpi-label">Members</span><span class="kpi-val">${pool.length}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Appreciation Pts</span><span class="kpi-val" style="color:#059669;">${totalPts}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Negative Pts</span><span class="kpi-val" style="color:#dc2626;">${totalNeg}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Active Warnings</span><span class="kpi-val" style="color:#ea580c;">${totalWarn}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Pending Offers</span><span class="kpi-val" style="color:#5b21b6;">${pendingOffers}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Open Task Claims</span><span class="kpi-val">${openClaims}</span></div>
    `;

    const filtered = pool.filter(m => {
        if (!q) return true;
        const hay = `${m.name || ""} ${m.role || ""} ${m.desc || ""} ${m.email || ""} ${m.tenure || ""}`.toLowerCase();
        return hay.includes(q);
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:18px;">No members match your filter.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(m => {
        const pts = getMemberPtsByGroup(m.name, m._group);
        const neg = getMemberDemeritSum(m, m._group);
        const warn = getMemberWarningCount(m, m._group);
        const groupChip = m._group === "external"
            ? `<span class="admin-role-chip is-ext">${escapeHtml(m.role || "Volunteer")}</span>`
            : `<span class="admin-role-chip is-core">Core Committee</span>`;
        return `
            <tr>
                <td>
                    <strong>${escapeHtml(m.name || "Unnamed")}</strong>
                    ${m.email ? `<div style="font-size:0.7rem;color:var(--text-muted);">${escapeHtml(m.email)}</div>` : ""}
                </td>
                <td>${groupChip}${m._group === "core" && m.tenure ? `<div style="font-size:0.68rem;color:var(--text-muted);margin-top:2px;">${escapeHtml(m.tenure)}</div>` : ""}</td>
                <td><strong style="color:#059669;">${pts} pts</strong></td>
                <td>${neg < 0 ? `<strong style="color:#dc2626;">${neg}</strong>` : `<span style="color:var(--text-muted);">0</span>`}</td>
                <td>${warn > 0 ? `<strong style="color:#ea580c;">${warn}</strong>` : `<span style="color:var(--text-muted);">0</span>`}</td>
                <td>${resolveOfferStatusLabel(m, m._group, pts)}</td>
                <td style="white-space:nowrap;">
                    <button type="button" class="btn-tiny btn-summary-guide-person" data-id="${escapeHtml(m.id)}" data-group="${m._group}" title="Download Instruction Guide">📄</button>
                    <button type="button" class="btn-tiny btn-summary-preview-person" data-id="${escapeHtml(m.id)}" data-group="${m._group}" title="Preview Portal">👁️</button>
                    <button type="button" class="btn-tiny btn-summary-edit-person" data-id="${escapeHtml(m.id)}" data-group="${m._group}">Edit</button>
                </td>
            </tr>
        `;
    }).join("");

    tbody.querySelectorAll(".btn-summary-guide-person").forEach(btn => {
        btn.addEventListener("click", () => {
            openAdminGuideModal(btn.getAttribute("data-id"), btn.getAttribute("data-group"));
        });
    });

    tbody.querySelectorAll(".btn-summary-preview-person").forEach(btn => {
        btn.addEventListener("click", () => {
            openAdminPortalPreview(btn.getAttribute("data-id"), btn.getAttribute("data-group"));
        });
    });

    tbody.querySelectorAll(".btn-summary-edit-person").forEach(btn => {
        btn.addEventListener("click", () => {
            if (typeof openUnifiedEditPersonDrawer === "function") {
                openUnifiedEditPersonDrawer(btn.getAttribute("data-id"), btn.getAttribute("data-group"));
            }
        });
    });
}

function syncPointsSubtabView() {
    document.querySelectorAll("#admin-points-subtabs .admin-subtab-btn").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-points-subtab") === adminPointsSubtab);
    });
    document.querySelectorAll("#admin-points-group-switch .admin-group-pill").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-points-group") === adminPointsGroup);
    });
    const coreWrap = document.getElementById("admin-points-core-wrap");
    const extWrap = document.getElementById("admin-points-external-wrap");
    if (coreWrap) coreWrap.style.display = adminPointsGroup === "core" ? "block" : "none";
    if (extWrap) extWrap.style.display = adminPointsGroup === "external" ? "block" : "none";

    ["appreciation", "demerits", "warnings"].forEach(k => {
        const panel = document.getElementById("points-subpanel-" + k);
        if (panel) panel.classList.toggle("active", k === adminPointsSubtab);
    });
    if (adminPointsGroup === "external") {
        renderAdminExternalPointsPanel();
    }
}

function renderAdminExternalPointsPanel() {
    ensureExternalCollections();
    const sel = document.getElementById("admin-ext-pts-member");
    const titleEl = document.getElementById("ext-pts-form-title");
    const amountWrap = document.getElementById("ext-pts-amount-wrap");
    const amountLabel = document.getElementById("ext-pts-amount-label");
    const amountInput = document.getElementById("admin-ext-pts-amount");
    const catWrap = document.getElementById("ext-pts-category-wrap");
    const submitBtn = document.getElementById("btn-admin-ext-pts-submit");
    const listTitle = document.getElementById("ext-pts-list-title");
    const thead = document.getElementById("admin-ext-pts-thead");
    const tbody = document.getElementById("admin-ext-pts-tbody");
    if (!sel || !thead || !tbody) return;

    const prev = sel.value;
    sel.innerHTML = appTeamData.externalMembers.length
        ? appTeamData.externalMembers.map(m => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.role || "Volunteer")})</option>`).join("")
        : `<option value="">No volunteers added yet — add one in Volunteers &amp; Roles</option>`;
    if (prev && appTeamData.externalMembers.some(m => m.id === prev)) sel.value = prev;

    if (adminPointsSubtab === "appreciation") {
        if (titleEl) titleEl.textContent = "🌟 Volunteers & Roles — Award Appreciation Points";
        if (amountWrap) amountWrap.style.display = "block";
        if (amountLabel) amountLabel.textContent = "Appreciation Points (+) *";
        if (amountInput) { amountInput.min = "1"; amountInput.removeAttribute("max"); if (Number(amountInput.value) < 1) amountInput.value = "25"; }
        if (catWrap) catWrap.style.display = "none";
        if (submitBtn) { submitBtn.textContent = "🌟 Award Appreciation Points"; submitBtn.style.background = "#10b981"; submitBtn.style.borderColor = "#10b981"; }
        if (listTitle) listTitle.textContent = "📋 Volunteers & Roles Points Ledger";
        thead.innerHTML = `<tr><th>Member</th><th>Role</th><th>Points</th><th>Citations</th></tr>`;
        tbody.innerHTML = appTeamData.externalMembers.length
            ? appTeamData.externalMembers.map(m => {
                const pts = getMemberPtsByGroup(m.name, "external");
                const entry = appTeamData.externalLeaderboard.find(l => l && l.name && l.name.toLowerCase() === m.name.toLowerCase());
                const cnt = entry && Array.isArray(entry.appreciations) ? entry.appreciations.length : 0;
                return `<tr><td><button type="button" class="iu-name-link-btn btn-open-ph" data-ph-name="${escapeHtml(m.name)}" data-ph-id="${escapeHtml(m.id)}" data-ph-group="external" data-ph-tab="appreciation" title="View appreciation history">${escapeHtml(m.name)}</button></td><td>${escapeHtml(m.role || "Volunteer")}</td><td><strong style="color:#059669;">${pts} pts</strong></td><td>${cnt}</td></tr>`;
            }).join("")
            : `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:16px;">No volunteers or external roles yet.</td></tr>`;
    } else if (adminPointsSubtab === "demerits") {
        if (titleEl) titleEl.textContent = "⚠️ Volunteers & Roles — Assign Demerit Points";
        if (amountWrap) amountWrap.style.display = "block";
        if (amountLabel) amountLabel.textContent = "Demerit Points (negative, e.g. -1) *";
        if (amountInput) { amountInput.max = "-1"; amountInput.removeAttribute("min"); if (Number(amountInput.value) >= 0) amountInput.value = "-1"; }
        if (catWrap) catWrap.style.display = "none";
        if (submitBtn) { submitBtn.textContent = "⚡ Issue Demerit"; submitBtn.style.background = "#ef4444"; submitBtn.style.borderColor = "#ef4444"; }
        if (listTitle) listTitle.textContent = "⚠️ Volunteers & Roles Demerits Log";
        thead.innerHTML = `<tr><th>Member</th><th>Penalty</th><th>Reason &amp; Date</th><th>Action</th></tr>`;
        tbody.innerHTML = appTeamData.externalDemerits.length
            ? appTeamData.externalDemerits.map(d => `
                <tr>
                    <td><button type="button" class="iu-name-link-btn btn-open-ph" data-ph-name="${escapeHtml(d.memberName)}" data-ph-id="${escapeHtml(d.memberId || "")}" data-ph-group="external" data-ph-tab="demerits" title="View demerit history">${escapeHtml(d.memberName)}</button></td>
                    <td style="color:#dc2626;font-weight:800;">${d.points}</td>
                    <td>${escapeHtml(d.reason)}<div style="font-size:0.68rem;color:var(--text-muted);">${escapeHtml(d.date || "")}</div></td>
                    <td><button type="button" class="btn-tiny btn-ext-del-demerit" data-id="${escapeHtml(d.id)}">Revoke</button></td>
                </tr>
            `).join("")
            : `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:16px;">No demerits issued.</td></tr>`;
        tbody.querySelectorAll(".btn-ext-del-demerit").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                appTeamData.externalDemerits = appTeamData.externalDemerits.filter(x => x && x.id !== id);
                saveTeamData();
                renderAdminExternalPointsPanel();
                renderAdminSummaryDashboard();
            });
        });
    } else {
        if (titleEl) titleEl.textContent = "🚨 Volunteers & Roles — Issue Official Warning";
        if (amountWrap) amountWrap.style.display = "none";
        if (catWrap) catWrap.style.display = "block";
        if (submitBtn) { submitBtn.textContent = "⚠️ Issue Warning"; submitBtn.style.background = "#ea580c"; submitBtn.style.borderColor = "#ea580c"; }
        if (listTitle) listTitle.textContent = "🚨 Volunteers & Roles Warnings Log";
        thead.innerHTML = `<tr><th>Member</th><th>Category</th><th>Message &amp; Date</th><th>Action</th></tr>`;
        tbody.innerHTML = appTeamData.externalWarnings.length
            ? appTeamData.externalWarnings.map(w => `
                <tr>
                    <td><strong>${escapeHtml(w.memberName)}</strong></td>
                    <td>${escapeHtml(w.category || "Notice")}</td>
                    <td>${escapeHtml(w.message)}<div style="font-size:0.68rem;color:var(--text-muted);">${escapeHtml(w.date || "")}</div></td>
                    <td><button type="button" class="btn-tiny btn-ext-del-warning" data-id="${escapeHtml(w.id)}">Dismiss</button></td>
                </tr>
            `).join("")
            : `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:16px;">No warnings issued.</td></tr>`;
        tbody.querySelectorAll(".btn-ext-del-warning").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                appTeamData.externalWarnings = appTeamData.externalWarnings.filter(x => x && x.id !== id);
                saveTeamData();
                renderAdminExternalPointsPanel();
                renderAdminSummaryDashboard();
            });
        });
    }
}

function renderExtVaultOverridesForm(overrides = {}) {
    const grid = document.getElementById("admin-ext-vault-overrides");
    if (!grid) return;
    grid.innerHTML = IU_VAULT_CARDS.map(c => {
        const val = typeof overrides[c.key] === "boolean" ? (overrides[c.key] ? "show" : "hide") : "inherit";
        return `
            <div class="admin-ext-vault-item">
                <span>${escapeHtml(c.label.replace(/^\d+\.\s*/, ""))}</span>
                <select data-ext-vault-key="${c.key}">
                    <option value="inherit"${val === "inherit" ? " selected" : ""}>Default</option>
                    <option value="show"${val === "show" ? " selected" : ""}>Show</option>
                    <option value="hide"${val === "hide" ? " selected" : ""}>Hide</option>
                </select>
            </div>
        `;
    }).join("");
}

let _adminExtPhotoData = "";

function resetExternalMemberForm() {
    const form = document.getElementById("admin-external-member-form");
    if (form) form.reset();
    _adminExtPhotoData = "";
    const prevImg = document.getElementById("admin-ext-photo-preview");
    if (prevImg) prevImg.src = "assets/images/logo.png";
    const idEl = document.getElementById("admin-ext-edit-id");
    if (idEl) idEl.value = "";
    const heading = document.getElementById("admin-ext-form-heading");
    if (heading) heading.textContent = "🤝 Add Volunteer / External Role";
    const btn = document.getElementById("btn-admin-save-external");
    if (btn) btn.textContent = "+ Save Volunteer / Role";
    const cancelBtn = document.getElementById("btn-admin-cancel-external-edit");
    if (cancelBtn) cancelBtn.style.display = "none";
    renderExtVaultOverridesForm({});
}

function renderAdminExternalMembersTab() {
    ensureExternalCollections();
    const listEl = document.getElementById("admin-ext-directory-list");
    const badge = document.getElementById("admin-ext-count-badge");
    if (badge) badge.textContent = `${appTeamData.externalMembers.length} Members`;
    if (!document.querySelector("#admin-ext-vault-overrides select")) {
        renderExtVaultOverridesForm({});
    }
    if (!listEl) return;

    const q = (document.getElementById("admin-ext-search")?.value || "").trim().toLowerCase();
    const list = appTeamData.externalMembers.filter(m => {
        if (!q) return true;
        return `${m.name || ""} ${m.role || ""} ${m.email || ""} ${m.tenure || ""}`.toLowerCase().includes(q);
    });

    if (list.length === 0) {
        listEl.innerHTML = `<div style="text-align:center;color:var(--text-muted);padding:24px;font-size:0.84rem;">No volunteers or external roles added yet. Add one on the left!</div>`;
        return;
    }

    listEl.innerHTML = list.map(m => {
        const pts = getMemberPtsByGroup(m.name, "external");
        const neg = getMemberDemeritSum(m, "external");
        const warn = getMemberWarningCount(m, "external");
        const initials = String(m.name || "V").trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase() || "V";
        const avatarHtml = m.image
            ? `<img src="${safeImgSrc(m.image)}" alt="${escapeHtml(m.name)}" class="admin-comm-item-img" onerror="this.src='assets/images/logo.png'">`
            : `<div style="width:46px;height:46px;border-radius:50%;background:rgba(16,185,129,0.14);color:#047857;border:1.5px solid rgba(16,185,129,0.4);font-weight:800;font-size:0.9rem;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${escapeHtml(initials)}</div>`;
        return `
            <div class="admin-comm-item-card" style="${m.portalLocked ? "opacity:0.78;" : ""}">
                <div class="admin-comm-item-top">
                    ${avatarHtml}
                    <div class="admin-comm-item-info">
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                            <span class="admin-comm-item-name">${escapeHtml(m.name)}</span>
                            <span class="admin-role-chip is-ext">${escapeHtml(m.role || "Volunteer")}</span>
                            ${m.kraEnabled && m.kraTitle ? `<span class="member-kra-chip" style="margin-top:0;">🧭 ${escapeHtml(m.kraTitle)}</span>` : ""}
                            ${m.tenure ? `<span style="font-size:0.72rem;color:var(--text-muted);font-weight:700;">${escapeHtml(m.tenure)}</span>` : ""}
                            ${m.portalLocked ? `<span style="font-size:0.68rem;background:rgba(239,68,68,0.14);color:#dc2626;padding:2px 7px;border-radius:999px;font-weight:800;">🔒 Blocked</span>` : ""}
                        </div>
                        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:3px;">
                            <span style="font-size:0.71rem;background:rgba(37,99,235,0.09);color:var(--primary);padding:2px 8px;border-radius:999px;font-weight:700;word-break:break-all;">✉️ ${escapeHtml(m.email || "")}</span>
                            ${resolveOfferStatusLabel(m, "external", pts)}
                        </div>
                        <div class="admin-comm-points-pills" style="margin-top:7px;">
                            <span class="admin-points-pill-pos">🌟 ${pts} pts</span>
                            <span class="${neg < 0 ? "admin-points-pill-neg" : "admin-points-pill-zero"}">⚠️ Neg: ${neg}</span>
                            ${warn > 0 ? `<span style="font-size:0.7rem;padding:2px 8px;border-radius:999px;background:rgba(234,88,12,0.12);color:#c2410c;font-weight:800;">🚨 Warn: ${warn}</span>` : ""}
                        </div>
                    </div>
                </div>
                <div class="admin-comm-item-actions">
                    <div class="admin-comm-item-actions-left">
                        <button type="button" class="btn-roster-pill is-edit btn-ext-edit" data-id="${escapeHtml(m.id)}">✏️ Edit</button>
                        <button type="button" class="btn-roster-pill is-preview btn-ext-preview" data-id="${escapeHtml(m.id)}" title="Preview Volunteer Portal">👁️ Preview</button>
                        <button type="button" class="btn-roster-pill btn-ext-guide" data-id="${escapeHtml(m.id)}" title="Edit & Download Onboarding Guide">📄 Guide</button>
                        <button type="button" class="btn-roster-pill btn-ext-timer${m.workTimerEnabled ? " is-active-timer" : ""}" data-id="${escapeHtml(m.id)}">${m.workTimerEnabled ? "⏱ Timer: ON" : "⏱ Timer: OFF"}</button>
                        <button type="button" class="btn-roster-pill btn-ext-dc${m.dailyCheckinEnabled ? " is-active-dc" : ""}" data-id="${escapeHtml(m.id)}">${m.dailyCheckinEnabled ? "📅 Check-In: ON" : "📅 Check-In: OFF"}</button>
                        <button type="button" class="btn-roster-pill btn-ext-resp${m.responsibilitiesEnabled ? " is-active-timer" : ""}" data-id="${escapeHtml(m.id)}" title="Toggle Responsibilities & Weekly Targets Tab">${m.responsibilitiesEnabled ? "🎯 Targets: ON" : "🎯 Targets: OFF"}</button>
                        <button type="button" class="btn-roster-pill btn-ext-lock${m.portalLocked ? " is-locked" : ""}" data-id="${escapeHtml(m.id)}" title="Block or unblock portal sign-in">${m.portalLocked ? "🔓 Unlock" : "🔒 Block"}</button>
                    </div>
                    <div class="admin-comm-item-actions-right">
                        <button type="button" class="btn-order-delete btn-ext-del" data-id="${escapeHtml(m.id)}" title="Delete Volunteer">🗑️</button>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    listEl.querySelectorAll(".btn-ext-edit").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.getAttribute("data-id");
            if (typeof openUnifiedEditPersonDrawer === "function" && document.getElementById("iu-edit-person-drawer")) {
                openUnifiedEditPersonDrawer(id, "external");
                return;
            }
        });
    });

    listEl.querySelectorAll(".btn-ext-preview").forEach(btn => {
        btn.addEventListener("click", () => {
            openAdminPortalPreview(btn.getAttribute("data-id"), "external");
        });
    });

    listEl.querySelectorAll(".btn-ext-guide").forEach(btn => {
        btn.addEventListener("click", () => {
            openAdminGuideModal(btn.getAttribute("data-id"), "external");
        });
    });

    listEl.querySelectorAll(".btn-ext-timer").forEach(btn => {
        btn.addEventListener("click", () => {
            const m = appTeamData.externalMembers.find(x => x.id === btn.getAttribute("data-id"));
            if (!m) return;
            m.workTimerEnabled = !m.workTimerEnabled;
            saveTeamData();
            renderAdminExternalMembersTab();
        });
    });

    listEl.querySelectorAll(".btn-ext-dc").forEach(btn => {
        btn.addEventListener("click", () => {
            const m = appTeamData.externalMembers.find(x => x.id === btn.getAttribute("data-id"));
            if (!m) return;
            m.dailyCheckinEnabled = !m.dailyCheckinEnabled;
            if (m.dailyCheckinEnabled) {
                // Always start counting from tomorrow (no -1 on activation/re-activation day)
                m.dailyCheckinEnabledSince = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
                m.dailyCheckinPaused = false;
            } else {
                m.dailyCheckinEnabledSince = null;
            }
            saveTeamData();
            renderAdminExternalMembersTab();
        });
    });

    listEl.querySelectorAll(".btn-ext-resp").forEach(btn => {
        btn.addEventListener("click", () => {
            const m = appTeamData.externalMembers.find(x => x.id === btn.getAttribute("data-id"));
            if (!m) return;
            m.responsibilitiesEnabled = !m.responsibilitiesEnabled;
            saveTeamData();
            renderAdminExternalMembersTab();
        });
    });

    listEl.querySelectorAll(".btn-ext-lock").forEach(btn => {
        btn.addEventListener("click", () => {
            const m = appTeamData.externalMembers.find(x => x.id === btn.getAttribute("data-id"));
            if (!m) return;
            m.portalLocked = !m.portalLocked;
            saveTeamData();
            renderAdminExternalMembersTab();
        });
    });

    listEl.querySelectorAll(".btn-ext-del").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.getAttribute("data-id");
            const m = appTeamData.externalMembers.find(x => x.id === id);
            if (!m || !confirm(`Remove "${m.name}" and their points/warnings/demerits from Volunteers & External Roles?`)) return;
            removeMemberAcrossSections(m, "external");
            saveTeamData();
            refreshAllPointsDropdowns();
            renderAdminExternalMembersTab();
            renderAdminSummaryDashboard();
        });
    });
}

function openVaultLockMessageModal(title, message) {
    const msg = String(message || "").trim();
    if (!msg) return;
    const modal = document.getElementById("iu-vault-lock-modal");
    const titleEl = document.getElementById("iu-vault-lock-title");
    const msgEl = document.getElementById("iu-vault-lock-msg");
    if (!modal || !msgEl) return;
    if (titleEl) titleEl.textContent = `🔒 ${title || "Locked"}`;
    msgEl.textContent = msg;
    modal.style.display = "flex";
    const close = () => { modal.style.display = "none"; };
    const closeBtn = document.getElementById("iu-vault-lock-close");
    const okBtn = document.getElementById("iu-vault-lock-ok");
    if (closeBtn) closeBtn.onclick = close;
    if (okBtn) okBtn.onclick = close;
    modal.onclick = (e) => { if (e.target === modal) close(); };
    if (typeof playClickSound === "function") playClickSound();
}

function renderAdminVaultCardPoliciesTable() {
    ensureExternalCollections();
    const tbody = document.getElementById("admin-vault-card-policies-tbody");
    if (!tbody) return;
    const policies = appTeamData.vaultContent.cardPolicies;
    tbody.innerHTML = IU_VAULT_CARDS.map(c => {
        const cfg = policies[c.key] || IU_DEFAULT_VAULT_POLICIES[c.key];
        const showMin = cfg.lockMode === "points_required";
        const isLockedMode = cfg.lockMode !== "unlocked";
        const lockMsg = String(cfg.lockMessage || "");
        return `
            <tr data-policy-key="${c.key}">
                <td><strong>${escapeHtml(c.label)}</strong></td>
                <td style="text-align:center;"><input type="checkbox" class="vp-vis-core"${cfg.visibleCore !== false ? " checked" : ""}></td>
                <td style="text-align:center;"><input type="checkbox" class="vp-vis-ext"${cfg.visibleExternal ? " checked" : ""}></td>
                <td>
                    <select class="vp-lock-mode">
                        <option value="unlocked"${cfg.lockMode === "unlocked" ? " selected" : ""}>🔓 Open</option>
                        <option value="points_required"${cfg.lockMode === "points_required" ? " selected" : ""}>🎯 Min X Pts</option>
                        <option value="locked_all"${cfg.lockMode === "locked_all" ? " selected" : ""}>🔒 Locked</option>
                    </select>
                </td>
                <td><input type="number" class="vp-min-pts" min="0" value="${Number.isFinite(Number(cfg.minPoints)) ? Number(cfg.minPoints) : 100}" style="width:82px;opacity:${showMin ? "1" : "0.45"};"${showMin ? "" : " disabled"}></td>
                <td><input type="text" class="vp-lock-msg" maxlength="300" value="${escapeHtml(lockMsg)}" placeholder="Optional message (blank = silent)" style="width:100%;min-width:190px;padding:6px 8px;border-radius:6px;border:1px solid var(--border-bold);background:var(--bg-white);color:var(--text-primary);font-size:0.78rem;opacity:${isLockedMode ? "1" : "0.45"};"${isLockedMode ? "" : " disabled"}></td>
            </tr>
        `;
    }).join("");

    tbody.querySelectorAll(".vp-lock-mode").forEach(sel => {
        sel.addEventListener("change", () => {
            const tr = sel.closest("tr");
            const inp = tr && tr.querySelector(".vp-min-pts");
            if (inp) {
                const isPts = sel.value === "points_required";
                inp.disabled = !isPts;
                inp.style.opacity = isPts ? "1" : "0.45";
            }
            const msgInp = tr && tr.querySelector(".vp-lock-msg");
            if (msgInp) {
                const isLocked = sel.value !== "unlocked";
                msgInp.disabled = !isLocked;
                msgInp.style.opacity = isLocked ? "1" : "0.45";
            }
        });
    });
}

// Wrap renderAdminVaultSettings & saveAdminVaultSettings to include the 6-card table
if (typeof renderAdminVaultSettings === "function") {
    const _origRenderAdminVaultSettings = renderAdminVaultSettings;
    renderAdminVaultSettings = function() {
        _origRenderAdminVaultSettings();
        renderAdminVaultCardPoliciesTable();
    };
}

if (typeof saveAdminVaultSettings === "function") {
    const _origSaveAdminVaultSettings = saveAdminVaultSettings;
    saveAdminVaultSettings = function() {
        ensureExternalCollections();
        const tbody = document.getElementById("admin-vault-card-policies-tbody");
        if (tbody) {
            tbody.querySelectorAll("tr[data-policy-key]").forEach(tr => {
                const key = tr.getAttribute("data-policy-key");
                appTeamData.vaultContent.cardPolicies[key] = {
                    visibleCore: Boolean(tr.querySelector(".vp-vis-core")?.checked),
                    visibleExternal: Boolean(tr.querySelector(".vp-vis-ext")?.checked),
                    lockMode: tr.querySelector(".vp-lock-mode")?.value || "locked_all",
                    minPoints: Math.max(0, parseInt(tr.querySelector(".vp-min-pts")?.value, 10) || 0),
                    lockMessage: String(tr.querySelector(".vp-lock-msg")?.value || "").trim().slice(0, 300)
                };
            });
            // Keep legacy offer fields mirrored with the Offer Letter row
            const offerCfg = appTeamData.vaultContent.cardPolicies.offer;
            if (offerCfg) {
                const selLock = document.getElementById("admin-vault-offer-lock-mode");
                const inpMin = document.getElementById("admin-vault-offer-min-points");
                if (selLock) selLock.value = offerCfg.lockMode;
                if (inpMin) inpMin.value = offerCfg.minPoints;
                appTeamData.vaultContent.offerLockMode = offerCfg.lockMode;
                appTeamData.vaultContent.offerMinPoints = offerCfg.minPoints;
            }
        }
        _origSaveAdminVaultSettings();
    };
}

// Wrap renderMemberVaultTab to enforce visibility, custom-point locks, and direct Offer Letter download link
if (typeof renderMemberVaultTab === "function") {
    const _origRenderMemberVaultTab = renderMemberVaultTab;
    renderMemberVaultTab = function() {
        _origRenderMemberVaultTab();
        ensureExternalCollections();
        if (!currentLoggedInMember) return;

        const ctx = window._memberPortalContext || {};
        const group = ctx.memberGroup || "core";
        const myPts = (typeof ctx.memberPoints === "number")
            ? ctx.memberPoints
            : getMemberPtsByGroup(currentLoggedInMember.name, group);
        const serverPolicies = ctx.vaultPolicies || null;

        IU_VAULT_CARDS.forEach(c => {
            const cardEl = document.getElementById(c.domId);
            if (!cardEl) return;
            const cfg = (serverPolicies && serverPolicies[c.key])
                ? serverPolicies[c.key]
                : (appTeamData.vaultContent.cardPolicies[c.key] || IU_DEFAULT_VAULT_POLICIES[c.key]);
            const overrides = currentLoggedInMember.vaultOverrides || {};
            let visible = serverPolicies
                ? Boolean(cfg.visible)
                : (group === "external" ? Boolean(cfg.visibleExternal) : cfg.visibleCore !== false);
            if (!serverPolicies && typeof overrides[c.key] === "boolean") {
                visible = overrides[c.key];
            }
            cardEl.style.display = visible ? "" : "none";

            if (c.key !== "offer" && visible) {
                const lockMode = cfg.lockMode || "locked_all";
                const minPts = Number(cfg.minPoints ?? 100);
                const lockMsg = String(cfg.lockMessage || "").trim();
                const unlocked = lockMode === "unlocked" || (lockMode === "points_required" && myPts >= minPts);
                const badge = cardEl.querySelector(".vault-badge");
                const actBtn = cardEl.querySelector(".btn-vault-action");
                if (unlocked) {
                    cardEl.classList.remove("status-locked");
                    cardEl.classList.add("status-unlocked");
                    if (badge) { badge.className = "vault-badge unlocked"; badge.textContent = lockMode === "points_required" ? `🔓 Unlocked (${myPts}/${minPts} pts)` : "🔓 Unlocked"; }
                    if (actBtn) { actBtn.classList.remove("locked-btn"); actBtn.classList.add("primary"); actBtn.textContent = "✓ Available"; actBtn.onclick = null; }
                    cardEl.style.cursor = "";
                    cardEl.onclick = null;
                } else {
                    cardEl.classList.remove("status-unlocked");
                    cardEl.classList.add("status-locked");
                    if (badge) {
                        badge.className = "vault-badge locked";
                        badge.textContent = lockMode === "points_required" ? `🔒 ${myPts}/${minPts} pts` : "🔒 Locked";
                    }
                    if (actBtn) {
                        actBtn.classList.remove("primary");
                        actBtn.classList.add("locked-btn");
                        actBtn.textContent = lockMode === "points_required" ? `🔒 ${myPts}/${minPts} pts` : "🔒 Locked";
                        actBtn.style.cursor = lockMsg ? "pointer" : "default";
                    }
                    cardEl.style.cursor = lockMsg ? "pointer" : "default";
                    cardEl.onclick = lockMsg
                        ? () => openVaultLockMessageModal(c.label.replace(/^[^\w]+/, "").trim(), lockMsg)
                        : null;
                }
            }
        });

        // Direct Offer Letter download link (shown ONLY when unlocked + URL present!)
        const dlBtn = document.getElementById("btn-download-offer-letter");
        const reqBtn = document.getElementById("btn-trigger-offer-letter");
        const offerStatusTxt = document.getElementById("vault-offer-status-txt");
        const offerBadge = document.getElementById("vault-offer-badge");
        const offerCard = document.getElementById("vault-card-offer-letter");

        const offerCfg = (serverPolicies && serverPolicies.offer)
            ? serverPolicies.offer
            : (appTeamData.vaultContent.cardPolicies.offer || IU_DEFAULT_VAULT_POLICIES.offer);
        const effMode = (currentLoggedInMember.offerLockOverride && currentLoggedInMember.offerLockOverride !== "inherit")
            ? currentLoggedInMember.offerLockOverride
            : (offerCfg.lockMode || "unlocked");
        const effMin = (currentLoggedInMember.offerMinPointsOverride !== undefined && currentLoggedInMember.offerMinPointsOverride !== null && currentLoggedInMember.offerMinPointsOverride !== "")
            ? Number(currentLoggedInMember.offerMinPointsOverride)
            : Number(offerCfg.minPoints ?? 100);
        const offerLockMsg = serverPolicies
            ? String(offerCfg.lockMessage || "").trim()
            : String((currentLoggedInMember.offerLockOverride && currentLoggedInMember.offerLockOverride !== "inherit" && String(currentLoggedInMember.offerLockMessageOverride || "").trim())
                ? currentLoggedInMember.offerLockMessageOverride
                : (offerCfg.lockMessage || "")).trim();
        const requests = Array.isArray(appTeamData.offerLetterRequests) ? appTeamData.offerLetterRequests : [];
        const meEmail = String(currentLoggedInMember.email || "").trim().toLowerCase();
        const meName = String(currentLoggedInMember.name || "").trim().toLowerCase();
        const myReq = requests.find(r =>
            r && (
                (r.memberId && r.memberId === currentLoggedInMember.id) ||
                (meEmail && r.email && String(r.email).trim().toLowerCase() === meEmail) ||
                (meName && r.memberName && String(r.memberName).trim().toLowerCase() === meName)
            )
        );
        const vcOffer = appTeamData.vaultContent || {};
        const exemptPast = vcOffer.exemptPastSubmitters === undefined
            ? true
            : (vcOffer.exemptPastSubmitters === true || vcOffer.exemptPastSubmitters === "true");
        const offerUnlocked = serverPolicies
            ? Boolean(ctx.offerUnlocked)
            : (effMode === "unlocked" || (effMode === "points_required" && myPts >= effMin) || (exemptPast && Boolean(myReq)));
        const offerUrl = serverPolicies
            ? (ctx.offerLetterUrl || "")
            : (currentLoggedInMember.offerLetterUrl || "");

        if (offerUnlocked && offerUrl && /^https:\/\//i.test(offerUrl)) {
            if (dlBtn) { dlBtn.href = offerUrl; dlBtn.style.display = "inline-flex"; }
            if (reqBtn) reqBtn.style.display = "none";
            if (offerCard) { offerCard.classList.remove("status-locked"); offerCard.classList.add("status-unlocked"); offerCard.style.cursor = ""; offerCard.onclick = null; }
            if (offerBadge) { offerBadge.className = "vault-badge unlocked"; offerBadge.textContent = "🔓 Ready to Download"; }
            if (offerStatusTxt) offerStatusTxt.innerHTML = `<span style="color:#059669;font-weight:700;">Official Offer Letter Ready</span>`;
        } else if (!offerUnlocked) {
            if (dlBtn) { dlBtn.href = "#"; dlBtn.style.display = "none"; }
            if (reqBtn) {
                reqBtn.style.display = "";
                reqBtn.className = "btn-vault-action locked-btn";
                reqBtn.textContent = effMode === "points_required" ? `🔒 ${myPts}/${effMin} pts` : "🔒 Locked";
                reqBtn.style.cursor = offerLockMsg ? "pointer" : "default";
                reqBtn.onclick = offerLockMsg
                    ? () => openVaultLockMessageModal("Official Executive Offer Letter", offerLockMsg)
                    : null;
            }
            if (offerCard) {
                offerCard.classList.remove("status-unlocked");
                offerCard.classList.add("status-locked");
                offerCard.style.cursor = offerLockMsg ? "pointer" : "default";
                offerCard.onclick = offerLockMsg
                    ? (e) => { if (e.target && e.target.closest("#btn-trigger-offer-letter")) return; openVaultLockMessageModal("Official Executive Offer Letter", offerLockMsg); }
                    : null;
            }
            if (offerBadge) { offerBadge.className = "vault-badge locked"; offerBadge.textContent = effMode === "points_required" ? `🔒 ${myPts}/${effMin} pts` : "🔒 Locked"; }
            if (offerStatusTxt) {
                offerStatusTxt.innerHTML = effMode === "points_required"
                    ? `<span style="color:#ef4444;font-weight:700;">Requires ${effMin} pts (${myPts}/${effMin})</span>`
                    : `<span style="color:#ef4444;font-weight:700;">Locked</span>`;
            }
        } else {
            if (dlBtn) { dlBtn.href = "#"; dlBtn.style.display = "none"; }
            if (offerCard) { offerCard.classList.remove("status-locked"); offerCard.classList.add("status-unlocked"); offerCard.style.cursor = ""; offerCard.onclick = null; }
            if (offerBadge) {
                offerBadge.className = "vault-badge unlocked";
                offerBadge.textContent = myReq
                    ? "✓ Requested"
                    : (effMode === "points_required" ? `🔓 Unlocked (${myPts}/${effMin} pts)` : "🔓 Available Now");
            }
            if (offerStatusTxt) {
                offerStatusTxt.innerHTML = myReq
                    ? `<span style="color:#10b981;font-weight:700;">✓ Already Requested (${escapeHtml(myReq.email || "")}) &bull; ${escapeHtml(myReq.status || "Pending Dispatch")}</span>`
                    : (effMode === "points_required"
                        ? `<span style="color:#10b981;font-weight:700;">✓ Threshold Met (${myPts}/${effMin} pts) &bull; Ready</span>`
                        : `<span style="color:#10b981;font-weight:700;">Ready to Dispatch</span>`);
            }
            if (reqBtn) {
                reqBtn.style.display = "";
                reqBtn.className = myReq ? "btn-vault-action locked-btn" : "btn-vault-action primary";
                reqBtn.style.cursor = "pointer";
                reqBtn.textContent = myReq ? "Update Email 📨" : "Request Letter 📨";
                reqBtn.onclick = openOfferLetterModal;
            }
        }
    };
}

document.addEventListener("DOMContentLoaded", () => {
    // Summary Dashboard filter & search
    document.querySelectorAll("#admin-summary-group-filter .admin-group-pill").forEach(btn => {
        btn.addEventListener("click", () => {
            adminSummaryGroup = btn.getAttribute("data-summary-group") || "all";
            document.querySelectorAll("#admin-summary-group-filter .admin-group-pill").forEach(b => b.classList.toggle("active", b === btn));
            renderAdminSummaryDashboard();
        });
    });
    document.getElementById("admin-summary-search")?.addEventListener("input", renderAdminSummaryDashboard);
    document.querySelectorAll("[data-quick-admin-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
            const t = btn.getAttribute("data-quick-admin-tab");
            document.querySelector(`#admin-standalone-nav-tabs .admin-tab-btn[data-tab="${t}"]`)?.click();
        });
    });

    // Decluttered Points Sub-Tabs & Group Switcher
    document.querySelectorAll("#admin-points-subtabs .admin-subtab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            adminPointsSubtab = btn.getAttribute("data-points-subtab") || "appreciation";
            syncPointsSubtabView();
        });
    });
    document.querySelectorAll("#admin-points-group-switch .admin-group-pill").forEach(btn => {
        btn.addEventListener("click", () => {
            adminPointsGroup = btn.getAttribute("data-points-group") || "core";
            syncPointsSubtabView();
        });
    });

    // External Points / Demerits / Warnings Form
    document.getElementById("admin-ext-points-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        ensureExternalCollections();
        const memberId = document.getElementById("admin-ext-pts-member")?.value;
        const member = appTeamData.externalMembers.find(m => m.id === memberId);
        const fb = document.getElementById("admin-ext-pts-feedback");
        if (!member) {
            if (fb) { fb.style.display = "block"; fb.style.color = "#dc2626"; fb.textContent = "Please add a volunteer first."; }
            return;
        }
        const reason = (document.getElementById("admin-ext-pts-reason")?.value || "").trim();
        const dateStr = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        if (!reason) return;

        if (adminPointsSubtab === "appreciation") {
            const pts = Math.max(1, parseInt(document.getElementById("admin-ext-pts-amount")?.value, 10) || 1);
            let entry = appTeamData.externalLeaderboard.find(l => l && l.name && l.name.toLowerCase() === member.name.toLowerCase());
            if (!entry) {
                entry = { name: member.name, points: 0, appreciations: [] };
                appTeamData.externalLeaderboard.push(entry);
            }
            entry.points = (Number(entry.points) || 0) + pts;
            if (!Array.isArray(entry.appreciations)) entry.appreciations = [];
            entry.appreciations.unshift({ id: "extapp-" + Date.now(), points: pts, reason, date: dateStr });
        } else if (adminPointsSubtab === "demerits") {
            const raw = parseInt(document.getElementById("admin-ext-pts-amount")?.value, 10) || -1;
            const pts = raw < 0 ? raw : -Math.abs(raw || 1);
            appTeamData.externalDemerits.unshift({ id: "extdem-" + Date.now(), memberId: member.id, memberName: member.name, points: pts, reason, date: dateStr });
        } else {
            const category = document.getElementById("admin-ext-pts-category")?.value || "Operational Advisory";
            appTeamData.externalWarnings.unshift({ id: "extwrn-" + Date.now(), memberId: member.id, memberName: member.name, category, message: reason, date: dateStr });
        }
        document.getElementById("admin-ext-pts-reason").value = "";
        saveTeamData();
        renderAdminExternalPointsPanel();
        renderAdminSummaryDashboard();
        if (fb) {
            fb.style.display = "block";
            fb.style.color = "#059669";
            fb.textContent = "✓ Saved & synced!";
            setTimeout(() => { fb.style.display = "none"; }, 3000);
        }
    });

    // Volunteers & External Roles Form
    document.getElementById("admin-ext-photo-file")?.addEventListener("change", async function () {
        const file = this.files && this.files[0];
        if (!file) return;
        if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
            alert("Use PNG, JPEG, or WEBP images only.");
            this.value = "";
            return;
        }
        try {
            _adminExtPhotoData = await compressCommitteePhotoFile(file);
            const prev = document.getElementById("admin-ext-photo-preview");
            if (prev && _adminExtPhotoData) prev.src = _adminExtPhotoData;
        } catch (err) {
            alert((err && err.message) || "Could not process selected photo.");
            this.value = "";
        }
    });
    document.getElementById("btn-admin-cancel-external-edit")?.addEventListener("click", resetExternalMemberForm);
    document.getElementById("admin-ext-search")?.addEventListener("input", renderAdminExternalMembersTab);
    document.getElementById("admin-external-member-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        ensureExternalCollections();
        const fb = document.getElementById("admin-ext-form-feedback");
        const editId = (document.getElementById("admin-ext-edit-id")?.value || "").trim();
        const name = (document.getElementById("admin-ext-name")?.value || "").trim();
        const role = (document.getElementById("admin-ext-role")?.value || "").trim() || "Volunteer";
        const tenure = (document.getElementById("admin-ext-tenure")?.value || "").trim() || "2026 - 2027";
        const email = (document.getElementById("admin-ext-email")?.value || "").trim().toLowerCase();
        const password = document.getElementById("admin-ext-password")?.value || "";
        const offerLetterUrl = (document.getElementById("admin-ext-offer-url")?.value || "").trim();
        const offerLockOverride = document.getElementById("admin-ext-offer-lock")?.value || "inherit";
        const rawMinPts = document.getElementById("admin-ext-offer-min-pts")?.value || "";
        const offerMinPointsOverride = rawMinPts !== "" ? Math.max(0, parseInt(rawMinPts, 10) || 0) : null;

        if (!name || !email) return;
        if (offerLetterUrl && !/^https:\/\//i.test(offerLetterUrl)) {
            if (fb) { fb.style.display = "block"; fb.style.color = "#dc2626"; fb.textContent = "Offer Letter URL must start with https://"; }
            return;
        }
        if (password && password.length < 8) {
            if (fb) { fb.style.display = "block"; fb.style.color = "#dc2626"; fb.textContent = "Password must be at least 8 characters."; }
            return;
        }

        const btn = document.getElementById("btn-admin-save-external");
        if (btn) btn.disabled = true;
        try {
            if (password && typeof setMemberAuthPasswordFromAdmin === "function") {
                await setMemberAuthPasswordFromAdmin(email, password, name);
            }
            const vaultOverrides = {};
            document.querySelectorAll("#admin-ext-vault-overrides select[data-ext-vault-key]").forEach(sel => {
                const k = sel.getAttribute("data-ext-vault-key");
                if (sel.value === "show") vaultOverrides[k] = true;
                else if (sel.value === "hide") vaultOverrides[k] = false;
            });

            const dcEnabledVal = Boolean(document.getElementById("admin-ext-daily-checkin")?.checked);
            const respEnabledVal = Boolean(document.getElementById("admin-ext-resp-enabled")?.checked);
            const respSelfFillVal = Boolean(document.getElementById("admin-ext-resp-selffill")?.checked);
            const dailyTaskMandatoryVal = Boolean(document.getElementById("admin-ext-daily-task-mandatory")?.checked);
            const kraEnabledVal = Boolean(document.getElementById("admin-ext-kra-enabled")?.checked);
            const kraTitleVal = (document.getElementById("admin-ext-kra-title")?.value || "").trim().slice(0, 120);
            const kraSummaryVal = (document.getElementById("admin-ext-kra-summary")?.value || "").trim().slice(0, 500);
            const rawLeaveLim = document.getElementById("admin-ext-leave-limit")?.value;
            const parsedLeaveLim = rawLeaveLim === "" || rawLeaveLim === undefined ? 7 : parseInt(rawLeaveLim, 10);
            const monthlyLeaveLimit = Number.isFinite(parsedLeaveLim) ? Math.max(0, Math.min(31, parsedLeaveLim)) : 7;
            const rawTermLim = document.getElementById("admin-ext-term-limit")?.value;
            const parsedTermLim = rawTermLim === "" || rawTermLim === undefined ? 32 : parseInt(rawTermLim, 10);
            const terminationDemeritLimit = Number.isFinite(parsedTermLim) ? Math.max(1, Math.min(999, parsedTermLim)) : 32;
            const todayIstNow = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
            if (editId) {
                const target = appTeamData.externalMembers.find(x => x.id === editId);
                if (target) {
                    const nextSince = dcEnabledVal ? (target.dailyCheckinEnabledSince || todayIstNow) : target.dailyCheckinEnabledSince;
                    Object.assign(target, { name, role, tenure, email, offerLetterUrl, offerLockOverride, offerMinPointsOverride, vaultOverrides, workTimerEnabled: Boolean(document.getElementById("admin-ext-work-timer")?.checked), dailyCheckinEnabled: dcEnabledVal, dailyCheckinEnabledSince: nextSince, monthlyLeaveLimit, terminationDemeritLimit, responsibilitiesEnabled: respEnabledVal, responsibilitiesSelfFill: respSelfFillVal, dailyTaskMandatory: dailyTaskMandatoryVal, kraEnabled: kraEnabledVal, kraTitle: kraTitleVal, kraSummary: kraSummaryVal });
                    if (_adminExtPhotoData) target.image = _adminExtPhotoData;
                }
            } else {
                appTeamData.externalMembers.push({
                    id: "ext-" + Date.now(),
                    name, role, tenure, email, image: _adminExtPhotoData || "",
                    offerLetterUrl, offerLockOverride, offerMinPointsOverride,
                    portalLocked: false,
                    workTimerEnabled: Boolean(document.getElementById("admin-ext-work-timer")?.checked),
                    dailyCheckinEnabled: dcEnabledVal,
                    dailyCheckinEnabledSince: dcEnabledVal ? todayIstNow : null,
                    monthlyLeaveLimit,
                    terminationDemeritLimit,
                    responsibilitiesEnabled: respEnabledVal,
                    responsibilitiesSelfFill: respSelfFillVal,
                    dailyTaskMandatory: dailyTaskMandatoryVal,
                    kraEnabled: kraEnabledVal,
                    kraTitle: kraTitleVal,
                    kraSummary: kraSummaryVal,
                    vaultOverrides
                });
            }
            saveTeamData();
            resetExternalMemberForm();
            renderAdminExternalMembersTab();
            renderAdminSummaryDashboard();
            if (fb) {
                fb.style.display = "block";
                fb.style.color = "#059669";
                fb.textContent = `✓ Saved ${name} (${role})${password ? " & login password set!" : "!"}`;
                setTimeout(() => { fb.style.display = "none"; }, 4000);
            }
        } catch (err) {
            if (fb) { fb.style.display = "block"; fb.style.color = "#dc2626"; fb.textContent = `❌ ${err.message || "Could not save member."}`; }
        } finally {
            if (btn) btn.disabled = false;
        }
    });

    syncPointsSubtabView();
    renderExtVaultOverridesForm({});
    renderAdminSummaryDashboard();
});


/* Two-Portal Admin Workspace Switcher Controller */
function switchAdminWorkspace(workspace, openTabId) {
    const ws = workspace === "players" ? "players" : "team";
    try { sessionStorage.setItem("interactup_admin_workspace", ws); } catch (_) {}

    document.querySelectorAll("#admin-workspace-switcher .admin-workspace-btn").forEach(btn => {
        const isActive = btn.getAttribute("data-workspace-target") === ws;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    const navTabs = document.querySelectorAll("#admin-standalone-nav-tabs .admin-tab-btn");
    navTabs.forEach(btn => {
        const btnWs = btn.getAttribute("data-workspace") || "team";
        btn.style.display = (btnWs === ws || btnWs === "both") ? "" : "none";
    });
    document.querySelectorAll("#admin-standalone-nav-tabs .admin-sidebar-group").forEach(grp => {
        const gWs = grp.getAttribute("data-workspace-group") || "team";
        grp.style.display = (gWs === ws || gWs === "both") ? "" : "none";
    });

    const defaultTab = ws === "players" ? "tab-arena-overview" : "tab-summary";
    const targetTab = openTabId || defaultTab;
    const targetBtn = document.querySelector(`#admin-standalone-nav-tabs .admin-tab-btn[data-tab="${targetTab}"]`);
    if (targetBtn) {
        targetBtn.click();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const switcher = document.getElementById("admin-workspace-switcher");
    if (!switcher) return;
    switcher.querySelectorAll(".admin-workspace-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            switchAdminWorkspace(btn.getAttribute("data-workspace-target"));
        });
    });

    let savedWs = "team";
    try {
        const v = sessionStorage.getItem("interactup_admin_workspace");
        if (v === "players" || v === "team") savedWs = v;
    } catch (_) {}
    switchAdminWorkspace(savedWs);

    // Mobile sidebar drawer toggle
    const sidebar = document.getElementById("admin-sidebar");
    const sbBackdrop = document.getElementById("admin-sidebar-backdrop");
    const menuBtn = document.getElementById("btn-admin-mobile-menu");
    const closeSidebar = () => {
        if (sidebar) sidebar.classList.remove("is-mobile-open");
        if (sbBackdrop) sbBackdrop.classList.remove("is-mobile-open");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    };
    if (menuBtn && sidebar) {
        menuBtn.addEventListener("click", () => {
            const next = !sidebar.classList.contains("is-mobile-open");
            sidebar.classList.toggle("is-mobile-open", next);
            if (sbBackdrop) sbBackdrop.classList.toggle("is-mobile-open", next);
            menuBtn.setAttribute("aria-expanded", next ? "true" : "false");
        });
    }
    document.getElementById("btn-admin-mobile-menu-close")?.addEventListener("click", closeSidebar);
    sbBackdrop?.addEventListener("click", closeSidebar);
    document.querySelectorAll("#admin-standalone-nav-tabs .admin-tab-btn").forEach(btn => {
        btn.addEventListener("click", closeSidebar);
    });
});


/* ==========================================================================
   UNIFIED "EDIT PERSON" SLIDE-OVER DRAWER (CORE COMMITTEE + VOLUNTEERS)
   ========================================================================== */
let _iuEpPhotoData = "";

function renderEpVaultOverrides(overrides = {}) {
    const grid = document.getElementById("iu-ep-vault-overrides");
    if (!grid) return;
    grid.innerHTML = IU_VAULT_CARDS.map(c => {
        const val = typeof overrides[c.key] === "boolean" ? (overrides[c.key] ? "show" : "hide") : "inherit";
        return `
            <div class="admin-ext-vault-item">
                <span>${escapeHtml(c.label.replace(/^\d+\.\s*/, ""))}</span>
                <select data-ep-vault-key="${c.key}">
                    <option value="inherit"${val === "inherit" ? " selected" : ""}>Default</option>
                    <option value="show"${val === "show" ? " selected" : ""}>Show</option>
                    <option value="hide"${val === "hide" ? " selected" : ""}>Hide</option>
                </select>
            </div>
        `;
    }).join("");
}

function setEpFeedback(msg, isErr) {
    const fb = document.getElementById("iu-ep-feedback");
    if (!fb) return;
    if (!msg) { fb.style.display = "none"; return; }
    fb.style.display = "block";
    fb.style.color = isErr ? "#dc2626" : "#059669";
    fb.textContent = msg;
}

function openUnifiedEditPersonDrawer(memberId, group) {
    ensureExternalCollections();
    const g = group === "external" ? "external" : "core";
    const pool = g === "external" ? appTeamData.externalMembers : (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []);
    const m = pool.find(x => x && x.id === memberId);
    if (!m) return;

    const drawer = document.getElementById("iu-edit-person-drawer");
    const backdrop = document.getElementById("iu-edit-person-backdrop");
    if (!drawer || !backdrop) return;

    document.getElementById("iu-ep-id").value = m.id;
    document.getElementById("iu-ep-group").value = g;
    const badge = document.getElementById("iu-ep-group-badge");
    if (badge) {
        badge.textContent = g === "external" ? (m.role || "Volunteer") : "Core Committee";
        badge.classList.toggle("is-ext", g === "external");
    }
    document.getElementById("iu-ep-title").textContent = `Edit ${m.name || "Member"}`;
    document.getElementById("iu-ep-name").value = m.name || "";
    document.getElementById("iu-ep-role").value = g === "external" ? (m.role || "") : (m.desc || "");
    document.getElementById("iu-ep-trait").value = m.trait || "";
    document.getElementById("iu-ep-email").value = m.email || "";
    document.getElementById("iu-ep-password").value = "";
    document.getElementById("iu-ep-locked").checked = Boolean(m.portalLocked);
    document.getElementById("iu-ep-hidden").checked = Boolean(m.portalHidden);
    document.getElementById("iu-ep-offer-url").value = m.offerLetterUrl || "";
    document.getElementById("iu-ep-offer-lock").value = m.offerLockOverride || "inherit";
    document.getElementById("iu-ep-offer-min-pts").value = (m.offerMinPointsOverride !== null && m.offerMinPointsOverride !== undefined) ? m.offerMinPointsOverride : "";
    const epOfferMsgEl = document.getElementById("iu-ep-offer-lock-msg");
    if (epOfferMsgEl) epOfferMsgEl.value = m.offerLockMessageOverride || "";
    document.getElementById("iu-ep-work-timer").checked = Boolean(m.workTimerEnabled);
    document.getElementById("iu-ep-daily-checkin").checked = Boolean(m.dailyCheckinEnabled);
    const epDcPauseChk = document.getElementById("iu-ep-daily-checkin-paused");
    if (epDcPauseChk) epDcPauseChk.checked = Boolean(m.dailyCheckinPaused);
    const epRespChk = document.getElementById("iu-ep-resp-enabled");
    const epSelfChk = document.getElementById("iu-ep-resp-selffill");
    const epDailyMandChk = document.getElementById("iu-ep-daily-task-mandatory");
    const epKraChk = document.getElementById("iu-ep-kra-enabled");
    const epKraWrap = document.getElementById("iu-ep-kra-fields");
    const epKraTitle = document.getElementById("iu-ep-kra-title");
    const epKraSummary = document.getElementById("iu-ep-kra-summary");
    if (epRespChk) epRespChk.checked = Boolean(m.responsibilitiesEnabled);
    if (epSelfChk) epSelfChk.checked = Boolean(m.responsibilitiesSelfFill);
    if (epDailyMandChk) epDailyMandChk.checked = Boolean(m.dailyTaskMandatory);
    if (epKraChk) epKraChk.checked = Boolean(m.kraEnabled);
    if (epKraWrap) epKraWrap.style.display = m.kraEnabled ? "block" : "none";
    if (epKraTitle) epKraTitle.value = m.kraTitle || "";
    if (epKraSummary) epKraSummary.value = m.kraSummary || "";
    document.getElementById("iu-ep-leave-limit").value = (m.monthlyLeaveLimit !== undefined && m.monthlyLeaveLimit !== null && m.monthlyLeaveLimit !== "") ? m.monthlyLeaveLimit : 7;
    const epTermInp = document.getElementById("iu-ep-term-limit");
    if (epTermInp) epTermInp.value = (m.terminationDemeritLimit !== undefined && m.terminationDemeritLimit !== null && m.terminationDemeritLimit !== "") ? m.terminationDemeritLimit : 32;

    // Group-specific fields
    const isCore = g === "core";
    const tSelWrap = document.getElementById("iu-ep-tenure-select-wrap");
    const tTxtWrap = document.getElementById("iu-ep-tenure-text-wrap");
    if (tSelWrap) tSelWrap.style.display = isCore ? "" : "none";
    if (tTxtWrap) tTxtWrap.style.display = isCore ? "none" : "";
    if (isCore) {
        const sel = document.getElementById("iu-ep-tenure-select");
        if (sel) {
            const tenures = Array.isArray(appTeamData.tenures) ? appTeamData.tenures : [];
            sel.innerHTML = tenures.map(t => `<option value="${escapeHtml(t)}"${t === m.tenure ? " selected" : ""}>${escapeHtml(t)}</option>`).join("");
        }
    } else {
        document.getElementById("iu-ep-tenure-text").value = m.tenure || "";
    }
    const photoRow = document.getElementById("iu-ep-photo-row");
    const traitWrap = document.getElementById("iu-ep-trait-wrap");
    const hiddenWrap = document.getElementById("iu-ep-hidden-wrap");
    if (photoRow) photoRow.style.display = "flex";
    if (traitWrap) traitWrap.style.display = isCore ? "" : "none";
    if (hiddenWrap) hiddenWrap.style.display = isCore ? "flex" : "none";

    _iuEpPhotoData = m.image || "";
    const preview = document.getElementById("iu-ep-photo-preview");
    if (preview) preview.src = safeImgSrc(m.image);
    const fileInp = document.getElementById("iu-ep-photo-file");
    if (fileInp) fileInp.value = "";

    renderEpVaultOverrides(m.vaultOverrides || {});
    setEpFeedback("", false);

    backdrop.style.display = "block";
    drawer.style.display = "flex";
    document.body.style.overflow = "hidden";
    if (typeof playClickSound === "function") playClickSound();
}

function closeUnifiedEditPersonDrawer() {
    const drawer = document.getElementById("iu-edit-person-drawer");
    const backdrop = document.getElementById("iu-edit-person-backdrop");
    if (drawer) drawer.style.display = "none";
    if (backdrop) backdrop.style.display = "none";
    document.body.style.overflow = "";
    _iuEpPhotoData = "";
}

async function saveUnifiedEditPersonDrawer() {
    if (isStandaloneAdminPage() && isHttpOrigin() && !hasHydratedAdminCloudData) {
        setEpFeedback("Cloud data is still syncing. Retry in a moment.", true);
        return;
    }
    ensureExternalCollections();
    const id = (document.getElementById("iu-ep-id")?.value || "").trim();
    const g = document.getElementById("iu-ep-group")?.value === "external" ? "external" : "core";
    const pool = g === "external" ? appTeamData.externalMembers : (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []);
    const m = pool.find(x => x && x.id === id);
    if (!m) {
        setEpFeedback("Member record not found.", true);
        return;
    }

    const name = (document.getElementById("iu-ep-name")?.value || "").trim();
    const roleVal = (document.getElementById("iu-ep-role")?.value || "").trim();
    const email = (document.getElementById("iu-ep-email")?.value || "").trim().toLowerCase();
    const password = document.getElementById("iu-ep-password")?.value || "";
    const offerLetterUrl = (document.getElementById("iu-ep-offer-url")?.value || "").trim();
    const offerLockOverride = document.getElementById("iu-ep-offer-lock")?.value || "inherit";
    const rawMinPts = document.getElementById("iu-ep-offer-min-pts")?.value || "";
    const offerMinPointsOverride = rawMinPts !== "" ? Math.max(0, parseInt(rawMinPts, 10) || 0) : null;
    const rawLeaveLim = document.getElementById("iu-ep-leave-limit")?.value;
    const parsedLim = rawLeaveLim === "" || rawLeaveLim === undefined ? 7 : parseInt(rawLeaveLim, 10);
    const monthlyLeaveLimit = Number.isFinite(parsedLim) ? Math.max(0, Math.min(31, parsedLim)) : 7;
    const rawTermLim = document.getElementById("iu-ep-term-limit")?.value;
    const parsedTerm = rawTermLim === "" || rawTermLim === undefined ? 32 : parseInt(rawTermLim, 10);
    const terminationDemeritLimit = Number.isFinite(parsedTerm) ? Math.max(1, Math.min(999, parsedTerm)) : 32;

    if (!name || !roleVal) {
        setEpFeedback("Name and Role Title are required.", true);
        return;
    }
    if (offerLetterUrl && !/^https:\/\//i.test(offerLetterUrl)) {
        setEpFeedback("Offer Letter URL must start with https://", true);
        return;
    }
    if (password && password.length < 8) {
        setEpFeedback("New password must be at least 8 characters.", true);
        return;
    }
    if (password && !email) {
        setEpFeedback("Enter a Login Email before setting a password.", true);
        return;
    }

    const saveBtn = document.getElementById("btn-save-ep-drawer");
    if (saveBtn) saveBtn.disabled = true;
    try {
        if (password && typeof setMemberAuthPasswordFromAdmin === "function") {
            await setMemberAuthPasswordFromAdmin(email, password, name);
        }

        const vaultOverrides = {};
        document.querySelectorAll("#iu-ep-vault-overrides select[data-ep-vault-key]").forEach(sel => {
            const k = sel.getAttribute("data-ep-vault-key");
            if (sel.value === "show") vaultOverrides[k] = true;
            else if (sel.value === "hide") vaultOverrides[k] = false;
        });

        const oldName = String(m.name || "").trim();
        const dcEnabled = Boolean(document.getElementById("iu-ep-daily-checkin")?.checked);
        const todayIstNow = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);

        m.name = name;
        m.email = email;
        m.portalLocked = Boolean(document.getElementById("iu-ep-locked")?.checked);
        m.offerLetterUrl = offerLetterUrl;
        m.offerLockOverride = offerLockOverride;
        m.offerMinPointsOverride = offerMinPointsOverride;
        m.offerLockMessageOverride = String(document.getElementById("iu-ep-offer-lock-msg")?.value || "").trim().slice(0, 300);
        m.vaultOverrides = vaultOverrides;
        m.workTimerEnabled = Boolean(document.getElementById("iu-ep-work-timer")?.checked);
        const prevDcEnabled = Boolean(m.dailyCheckinEnabled);
        const prevDcPaused = Boolean(m.dailyCheckinPaused);
        const nextDcPaused = Boolean(document.getElementById("iu-ep-daily-checkin-paused")?.checked);
        m.dailyCheckinEnabled = dcEnabled;
        m.dailyCheckinPaused = nextDcPaused;
        if (dcEnabled && (!prevDcEnabled || (prevDcPaused && !nextDcPaused) || !m.dailyCheckinEnabledSince)) {
            // Grace day: activating or resuming today starts counting from tomorrow
            m.dailyCheckinEnabledSince = todayIstNow;
        }
        if (!dcEnabled) {
            m.dailyCheckinEnabledSince = null;
        }
        m.responsibilitiesEnabled = Boolean(document.getElementById("iu-ep-resp-enabled")?.checked);
        m.responsibilitiesSelfFill = Boolean(document.getElementById("iu-ep-resp-selffill")?.checked);
        m.dailyTaskMandatory = Boolean(document.getElementById("iu-ep-daily-task-mandatory")?.checked);
        m.kraEnabled = Boolean(document.getElementById("iu-ep-kra-enabled")?.checked);
        m.kraTitle = (document.getElementById("iu-ep-kra-title")?.value || "").trim().slice(0, 120);
        m.kraSummary = (document.getElementById("iu-ep-kra-summary")?.value || "").trim().slice(0, 500);
        m.monthlyLeaveLimit = monthlyLeaveLimit;
        m.terminationDemeritLimit = terminationDemeritLimit;

        if (g === "core") {
            m.tenure = document.getElementById("iu-ep-tenure-select")?.value || m.tenure;
            m.desc = roleVal;
            m.trait = (document.getElementById("iu-ep-trait")?.value || "").trim();
            m.portalHidden = Boolean(document.getElementById("iu-ep-hidden")?.checked);
            if (_iuEpPhotoData) m.image = _iuEpPhotoData;
            if (oldName && oldName.toLowerCase() !== name.toLowerCase() && Array.isArray(appTeamData.leaderboard)) {
                appTeamData.leaderboard.forEach(l => {
                    if (l && l.name && l.name.trim().toLowerCase() === oldName.toLowerCase()) l.name = name;
                });
            }
        } else {
            m.role = roleVal;
            m.tenure = (document.getElementById("iu-ep-tenure-text")?.value || "").trim() || m.tenure || "2026 - 2027";
            if (_iuEpPhotoData) m.image = _iuEpPhotoData;
            if (oldName && oldName.toLowerCase() !== name.toLowerCase() && Array.isArray(appTeamData.externalLeaderboard)) {
                appTeamData.externalLeaderboard.forEach(l => {
                    if (l && l.name && l.name.trim().toLowerCase() === oldName.toLowerCase()) l.name = name;
                });
            }
        }

        saveTeamData();
        renderAllAdminPanels();
        closeUnifiedEditPersonDrawer();
        if (typeof playClickSound === "function") playClickSound();
    } catch (err) {
        setEpFeedback(`❌ ${err && err.message ? err.message : "Could not save changes."}`, true);
    } finally {
        if (saveBtn) saveBtn.disabled = false;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-close-ep-drawer")?.addEventListener("click", closeUnifiedEditPersonDrawer);
    document.getElementById("btn-cancel-ep-drawer")?.addEventListener("click", closeUnifiedEditPersonDrawer);
    document.getElementById("iu-edit-person-backdrop")?.addEventListener("click", closeUnifiedEditPersonDrawer);
    document.getElementById("btn-save-ep-drawer")?.addEventListener("click", saveUnifiedEditPersonDrawer);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            const drawer = document.getElementById("iu-edit-person-drawer");
            if (drawer && drawer.style.display !== "none") closeUnifiedEditPersonDrawer();
        }
    });

    document.getElementById("iu-ep-photo-file")?.addEventListener("change", async function () {
        const file = this.files && this.files[0];
        if (!file) return;
        if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
            setEpFeedback("Use PNG, JPEG, or WEBP images only.", true);
            this.value = "";
            return;
        }
        try {
            _iuEpPhotoData = await compressCommitteePhotoFile(file);
            const prev = document.getElementById("iu-ep-photo-preview");
            if (prev && _iuEpPhotoData) prev.src = _iuEpPhotoData;
            setEpFeedback("✓ Photo compressed & ready — click Save Changes.", false);
        } catch (err) {
            setEpFeedback((err && err.message) || "Could not process selected photo.", true);
            this.value = "";
        }
    });
});


/* ==========================================================================
   CUSTOM CAREER VAULT CARDS (ADMIN CRUD + MEMBER PORTAL RENDERING)
   ========================================================================== */
function ensureCustomVaultCards() {
    ensureExternalCollections();
    if (!Array.isArray(appTeamData.vaultContent.customCards)) {
        appTeamData.vaultContent.customCards = [];
    }
}

function resetCustomVaultForm() {
    const form = document.getElementById("admin-vault-custom-form");
    if (form) form.reset();
    const idEl = document.getElementById("admin-vc-edit-id");
    if (idEl) idEl.value = "";
    const iconEl = document.getElementById("admin-vc-icon");
    if (iconEl) iconEl.value = "🎁";
    const minEl = document.getElementById("admin-vc-min-pts");
    if (minEl) minEl.value = "100";
    const visCore = document.getElementById("admin-vc-vis-core");
    if (visCore) visCore.checked = true;
    const visExt = document.getElementById("admin-vc-vis-ext");
    if (visExt) visExt.checked = false;
    const saveBtn = document.getElementById("btn-admin-vc-save");
    if (saveBtn) saveBtn.textContent = "+ Add Item";
    const cancelBtn = document.getElementById("btn-admin-vc-cancel");
    if (cancelBtn) cancelBtn.style.display = "none";
}

function renderAdminCustomVaultCards() {
    ensureCustomVaultCards();
    const tbody = document.getElementById("admin-vault-custom-tbody");
    if (!tbody) return;
    const cards = appTeamData.vaultContent.customCards;
    if (cards.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:14px;">No custom Career Vault items yet. Use the form above to add new perks or resources anytime.</td></tr>`;
        return;
    }
    tbody.innerHTML = cards.map(c => {
        const vis = [c.visibleCore !== false ? "Core" : "", c.visibleExternal ? "Volunteers" : ""].filter(Boolean).join(", ") || "Hidden";
        const lockTxt = c.lockMode === "unlocked" ? "🔓 Open" : (c.lockMode === "points_required" ? `🎯 ${c.minPoints || 100} pts` : "🔒 Locked");
        const msgHint = (c.lockMode !== "unlocked" && c.lockMessage) ? `<div style="font-size:0.68rem;color:var(--text-muted);margin-top:2px;" title="${escapeHtml(c.lockMessage)}">💬 Message set</div>` : "";
        return `
            <tr>
                <td>
                    <strong>${escapeHtml(c.icon || "🎁")} ${escapeHtml(c.title)}</strong>
                    ${c.subtitle ? `<div style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(c.subtitle)}</div>` : ""}
                </td>
                <td>${escapeHtml(vis)}</td>
                <td>${escapeHtml(lockTxt)}${msgHint}</td>
                <td>
                    <div style="display:flex;gap:5px;">
                        <button type="button" class="btn-tiny btn-vc-edit" data-id="${escapeHtml(c.id)}">Edit</button>
                        <button type="button" class="btn-tiny btn-vc-del" data-id="${escapeHtml(c.id)}" style="color:#dc2626;">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");

    tbody.querySelectorAll(".btn-vc-edit").forEach(btn => {
        btn.addEventListener("click", () => {
            const c = appTeamData.vaultContent.customCards.find(x => x.id === btn.getAttribute("data-id"));
            if (!c) return;
            document.getElementById("admin-vc-edit-id").value = c.id;
            document.getElementById("admin-vc-icon").value = c.icon || "🎁";
            document.getElementById("admin-vc-title").value = c.title || "";
            document.getElementById("admin-vc-action-label").value = c.actionLabel || "";
            document.getElementById("admin-vc-link").value = c.linkUrl || "";
            document.getElementById("admin-vc-sub").value = c.subtitle || "";
            document.getElementById("admin-vc-lock").value = c.lockMode || "unlocked";
            document.getElementById("admin-vc-min-pts").value = Number.isFinite(Number(c.minPoints)) ? c.minPoints : 100;
            const vcMsgEl = document.getElementById("admin-vc-lock-msg");
            if (vcMsgEl) vcMsgEl.value = c.lockMessage || "";
            document.getElementById("admin-vc-vis-core").checked = c.visibleCore !== false;
            document.getElementById("admin-vc-vis-ext").checked = Boolean(c.visibleExternal);
            document.getElementById("btn-admin-vc-save").textContent = "💾 Update";
            document.getElementById("btn-admin-vc-cancel").style.display = "inline-flex";
        });
    });

    tbody.querySelectorAll(".btn-vc-del").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.getAttribute("data-id");
            const c = appTeamData.vaultContent.customCards.find(x => x.id === id);
            if (!c || !confirm(`Delete custom Career Vault item "${c.title}"?`)) return;
            appTeamData.vaultContent.customCards = appTeamData.vaultContent.customCards.filter(x => x.id !== id);
            saveTeamData();
            renderAdminCustomVaultCards();
            if (typeof renderMemberVaultTab === "function") renderMemberVaultTab();
        });
    });
}

function renderMemberCustomVaultCards() {
    const grid = document.querySelector("#portal-tab-vault .career-vault-grid");
    if (!grid || !currentLoggedInMember) return;
    grid.querySelectorAll(".vault-custom-card-dynamic").forEach(el => el.remove());

    const ctx = window._memberPortalContext || {};
    const group = ctx.memberGroup || "core";
    const myPts = (typeof ctx.memberPoints === "number")
        ? ctx.memberPoints
        : getMemberPtsByGroup(currentLoggedInMember.name, group);

    let cards = [];
    if (Array.isArray(ctx.customVaultCards)) {
        cards = ctx.customVaultCards;
    } else {
        ensureCustomVaultCards();
        cards = appTeamData.vaultContent.customCards
            .filter(c => c && (group === "external" ? Boolean(c.visibleExternal) : c.visibleCore !== false))
            .map(c => {
                const mode = c.lockMode || "locked_all";
                const minPts = Number.isFinite(Number(c.minPoints)) ? Number(c.minPoints) : 100;
                const unlocked = mode === "unlocked" || (mode === "points_required" && myPts >= minPts);
                return { ...c, lockMode: mode, minPoints: minPts, unlocked, linkUrl: unlocked ? (c.linkUrl || "") : "" };
            });
    }

    cards.forEach(c => {
        const el = document.createElement("div");
        el.className = `career-vault-banner-card vault-custom-card-dynamic ${c.unlocked ? "status-unlocked" : "status-locked"}`;
        const badgeTxt = c.unlocked
            ? (c.lockMode === "points_required" ? `🔓 Unlocked (${myPts}/${c.minPoints} pts)` : "🔓 Available Now")
            : (c.lockMode === "points_required" ? `🔒 ${myPts}/${c.minPoints} pts` : "🔒 Locked");
        const safeUrl = c.unlocked && c.linkUrl && /^https:\/\//i.test(c.linkUrl) ? c.linkUrl : "";
        const lockMsg = String(c.lockMessage || "").trim();
        const actionHtml = c.unlocked
            ? (safeUrl
                ? `<a class="btn-vault-action download" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">${escapeHtml(c.actionLabel || "Open")} ↗</a>`
                : `<span class="btn-vault-action primary">✓ Available</span>`)
            : `<button type="button" class="btn-vault-action locked-btn" style="cursor:${lockMsg ? "pointer" : "default"};">🔒 Locked</button>`;
        el.style.cursor = (!c.unlocked && lockMsg) ? "pointer" : "";
        el.innerHTML = `
            <div>
                <div class="vault-card-header">
                    <div class="vault-icon-frame"${c.unlocked ? ' style="border-color:rgba(16,185,129,0.4);color:#10b981;"' : ""}>${escapeHtml(c.icon || "🎁")}</div>
                    <span class="vault-badge ${c.unlocked ? "unlocked" : "locked"}">${escapeHtml(badgeTxt)}</span>
                </div>
                <h4 class="vault-title">${escapeHtml(c.title)}</h4>
                <p class="vault-desc">${escapeHtml(c.subtitle || "")}</p>
            </div>
            <div class="vault-action-row">
                <span style="color:${c.unlocked ? "#059669" : "var(--text-muted)"};font-weight:700;">
                    ${c.unlocked ? "Ready" : (c.lockMode === "points_required" ? `Need ${Math.max(0, c.minPoints - myPts)} more pts` : "Locked")}
                </span>
                ${actionHtml}
            </div>
        `;
        if (!c.unlocked && lockMsg) {
            el.addEventListener("click", () => openVaultLockMessageModal(c.title || "Locked", lockMsg));
        }
        grid.appendChild(el);
    });
}

if (typeof renderAdminVaultSettings === "function") {
    const _prevRenderAdminVaultSettings = renderAdminVaultSettings;
    renderAdminVaultSettings = function() {
        _prevRenderAdminVaultSettings();
        renderAdminCustomVaultCards();
    };
}

if (typeof renderMemberVaultTab === "function") {
    const _prevRenderMemberVaultTab = renderMemberVaultTab;
    renderMemberVaultTab = function() {
        _prevRenderMemberVaultTab();
        renderMemberCustomVaultCards();
    };
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-admin-vc-cancel")?.addEventListener("click", resetCustomVaultForm);
    document.getElementById("admin-vault-custom-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        ensureCustomVaultCards();
        const editId = (document.getElementById("admin-vc-edit-id")?.value || "").trim();
        const icon = (document.getElementById("admin-vc-icon")?.value || "").trim() || "🎁";
        const title = (document.getElementById("admin-vc-title")?.value || "").trim();
        const actionLabel = (document.getElementById("admin-vc-action-label")?.value || "").trim() || "Open";
        const linkUrl = (document.getElementById("admin-vc-link")?.value || "").trim();
        const subtitle = (document.getElementById("admin-vc-sub")?.value || "").trim();
        const lockMode = document.getElementById("admin-vc-lock")?.value || "unlocked";
        const minPoints = Math.max(0, parseInt(document.getElementById("admin-vc-min-pts")?.value, 10) || 0);
        const lockMessage = String(document.getElementById("admin-vc-lock-msg")?.value || "").trim().slice(0, 300);
        const visibleCore = Boolean(document.getElementById("admin-vc-vis-core")?.checked);
        const visibleExternal = Boolean(document.getElementById("admin-vc-vis-ext")?.checked);

        if (!title) return;
        if (linkUrl && !/^https:\/\//i.test(linkUrl)) {
            alert("Custom Career Vault link URL must start with https://");
            return;
        }
        const payload = { id: editId || ("vcustom-" + Date.now()), icon, title, subtitle, actionLabel, linkUrl, lockMode, minPoints, lockMessage, visibleCore, visibleExternal };
        if (editId) {
            const idx = appTeamData.vaultContent.customCards.findIndex(x => x.id === editId);
            if (idx >= 0) appTeamData.vaultContent.customCards[idx] = payload;
        } else {
            appTeamData.vaultContent.customCards.push(payload);
        }
        saveTeamData();
        resetCustomVaultForm();
        renderAdminCustomVaultCards();
        if (typeof renderMemberVaultTab === "function") renderMemberVaultTab();
    });
});


/* ==========================================================================
   OPT-IN REAL-TIME WORK TIMER & ADMIN WORK LOG SHEET
   ========================================================================== */
let _wtTickInterval = null;
let _wtPendingStopLog = null;

function formatDurationHuman(mins) {
    const m = Math.max(0, Math.round(Number(mins) || 0));
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem ? `${h}h ${rem}m` : `${h}h`;
}

function formatClockHMS(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
    const s = String(totalSec % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
}

function formatTimeShort(iso) {
    if (!iso) return "—";
    try {
        return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (_) {
        return "—";
    }
}

function getMemberOwnWorkLogs() {
    const ctx = window._memberPortalContext || {};
    if (Array.isArray(ctx.workLogs) && ctx.workLogs.length >= 0 && !isServerVerifiedAdmin) {
        return ctx.workLogs;
    }
    const all = Array.isArray(appTeamData.workLogs) ? appTeamData.workLogs : [];
    if (!currentLoggedInMember) return [];
    const nameKey = String(currentLoggedInMember.name || "").trim().toLowerCase();
    return all.filter(w => w && (
        (w.memberId && w.memberId === currentLoggedInMember.id) ||
        (!w.memberId && w.memberName && String(w.memberName).trim().toLowerCase() === nameKey)
    ));
}

function setWtFeedback(msg, isErr) {
    const fb = document.getElementById("wt-feedback");
    if (!fb) return;
    if (!msg) { fb.style.display = "none"; return; }
    fb.style.display = "block";
    fb.style.color = isErr ? "#dc2626" : "#059669";
    fb.textContent = msg;
}

function renderMemberWorkTimerTab() {
    const clockEl = document.getElementById("wt-live-clock");
    const metaEl = document.getElementById("wt-started-meta");
    const badgeEl = document.getElementById("wt-status-badge");
    const btnStart = document.getElementById("btn-wt-start");
    const btnStop = document.getElementById("btn-wt-stop");
    const stopForm = document.getElementById("wt-stop-summary-form");
    const tbody = document.getElementById("wt-my-logs-tbody");
    if (!clockEl || !tbody) return;

    if (_wtTickInterval) { clearInterval(_wtTickInterval); _wtTickInterval = null; }

    const logs = getMemberOwnWorkLogs();
    const active = logs.find(w => w && w.status === "active") || null;
    const homeClockEl = document.getElementById("home-wt-clock");
    const homeMetaEl = document.getElementById("home-wt-meta");
    const homeBadgeEl = document.getElementById("home-wt-badge");
    const homeBtnStart = document.getElementById("btn-home-wt-start");
    const homeBtnStop = document.getElementById("btn-home-wt-stop");

    if (active) {
        const startMs = new Date(active.startedAt).getTime();
        const updateTick = () => {
            const hms = formatClockHMS(Date.now() - startMs);
            clockEl.textContent = hms;
            if (homeClockEl) homeClockEl.textContent = hms;
        };
        updateTick();
        _wtTickInterval = setInterval(updateTick, 1000);
        const startedTxt = `Started at ${formatTimeShort(active.startedAt)} (${active.date}) — saved on server`;
        if (metaEl) metaEl.textContent = startedTxt;
        if (homeMetaEl) homeMetaEl.textContent = startedTxt;
        if (badgeEl) {
            badgeEl.textContent = "🟢 Working";
            badgeEl.style.background = "rgba(16, 185, 129, 0.16)";
            badgeEl.style.color = "#047857";
        }
        if (homeBadgeEl) { homeBadgeEl.textContent = "🟢 Working"; homeBadgeEl.className = "member-home-pill is-green"; }
        if (btnStart) btnStart.style.display = "none";
        if (btnStop) btnStop.style.display = _wtPendingStopLog ? "none" : "inline-flex";
        if (homeBtnStart) homeBtnStart.style.display = "none";
        if (homeBtnStop) homeBtnStop.style.display = "inline-flex";
    } else {
        clockEl.textContent = "00:00:00";
        if (homeClockEl) homeClockEl.textContent = "00:00:00";
        if (metaEl) metaEl.textContent = "Timer not started yet.";
        if (homeMetaEl) homeMetaEl.textContent = "Ready to clock in";
        if (badgeEl) {
            badgeEl.textContent = "Idle";
            badgeEl.style.background = "rgba(100, 116, 139, 0.14)";
            badgeEl.style.color = "#475569";
        }
        if (homeBadgeEl) { homeBadgeEl.textContent = "Idle"; homeBadgeEl.className = "member-home-pill"; }
        if (btnStart) btnStart.style.display = "inline-flex";
        if (btnStop) btnStop.style.display = "none";
        if (homeBtnStart) homeBtnStart.style.display = "inline-flex";
        if (homeBtnStop) homeBtnStop.style.display = "none";
        if (stopForm) stopForm.style.display = "none";
        _wtPendingStopLog = null;
    }

    if (logs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="padding:14px;text-align:center;color:var(--text-muted);">No work sessions logged yet. Click Start Working when you begin!</td></tr>`;
        return;
    }
    tbody.innerHTML = logs.map(w => {
        const timeRange = w.status === "active"
            ? `${formatTimeShort(w.startedAt)} → Active`
            : `${formatTimeShort(w.startedAt)} → ${formatTimeShort(w.endedAt)}`;
        const dur = w.status === "active"
            ? "In progress"
            : formatDurationHuman(w.durationMinutes);
        return `
            <tr style="border-bottom:1px solid var(--border-light);">
                <td style="padding:8px;white-space:nowrap;"><strong>${escapeHtml(w.date || "")}</strong></td>
                <td style="padding:8px;white-space:nowrap;">${escapeHtml(timeRange)}</td>
                <td style="padding:8px;white-space:nowrap;"><strong>${escapeHtml(dur)}</strong></td>
                <td style="padding:8px;">${escapeHtml(w.summary || (w.status === "active" ? "Session in progress..." : "—"))}</td>
                <td style="padding:8px;">${w.status === "active" ? `<span style="color:#047857;font-weight:800;">🟢 Active</span>` : `<span style="color:#475569;font-weight:700;">✓ Done</span>`}</td>
            </tr>
        `;
    }).join("");
}

let _adminWlSheetGroup = "core";

function buildTrackerMatrixData() {
    ensureExternalCollections();
    const groupFilter = _adminWlSheetGroup === "external" ? "external" : "core";
    const days = Math.max(1, Math.min(60, parseInt(document.getElementById("admin-wl-matrix-days")?.value || "14", 10) || 14));
    const core = (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []).map(m => ({ ...m, _group: "core", _label: m.desc || "Core" }));
    const ext = (Array.isArray(appTeamData.externalMembers) ? appTeamData.externalMembers : []).map(m => ({ ...m, _group: "external", _label: m.role || "Volunteer" }));
    const people = (groupFilter === "external" ? ext : core).filter(p => p && p.id && p.name);

    const todayIso = getTodayIstIso();
    const dates = [];
    const todayMs = Date.parse(todayIso + "T00:00:00Z");
    for (let i = 0; i < days; i++) {
        dates.push(new Date(todayMs - i * 86400000).toISOString().slice(0, 10));
    }

    const updates = Array.isArray(appTeamData.dailyUpdates) ? appTeamData.dailyUpdates : [];
    const leaves = Array.isArray(appTeamData.memberLeaves) ? appTeamData.memberLeaves : [];
    const logs = Array.isArray(appTeamData.workLogs) ? appTeamData.workLogs : [];
    const coreDems = Array.isArray(appTeamData.demerits) ? appTeamData.demerits : [];
    const extDems = Array.isArray(appTeamData.externalDemerits) ? appTeamData.externalDemerits : [];
    const globalPaused = Boolean(appTeamData.dailyCheckinGlobalPaused);

    const formatSlashDate = (iso) => {
        const parts = String(iso || "").split("-");
        return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : iso;
    };

    const getCell = (p, dt) => {
        const upd = updates.find(u => String(u && u.date || "").slice(0, 10) === dt && itemBelongsToAdminPerson(u, p));
        const lv = leaves.find(l => String(l && l.date || "").slice(0, 10) === dt && itemBelongsToAdminPerson(l, p));
        const dayLogs = logs.filter(w => String(w && w.date || "").slice(0, 10) === dt && itemBelongsToAdminPerson(w, p));
        const mins = dayLogs.reduce((s, w) => s + (Number(w.durationMinutes) || 0), 0);
        const demArr = p._group === "external" ? extDems : coreDems;
        const missedDem = demArr.find(d => d && d.isAuto && !d.isOverduePenalty && String(d.date || "").slice(0, 10) === dt && itemBelongsToAdminPerson(d, p));

        if (upd || dayLogs.length) {
            const parts = [];
            if (upd && upd.summary) parts.push(upd.summary);
            dayLogs.forEach(w => { if (w && w.summary && (!upd || w.summary !== upd.summary)) parts.push(w.summary); });
            const rawStatus = (upd && upd.approvalStatus) || (dayLogs[0] && dayLogs[0].approvalStatus) || "pending";
            const approvalStatus = rawStatus === "needs_correction"
                ? "rework"
                : (["approved", "rework", "rejected", "pending"].includes(rawStatus) ? rawStatus : "pending");
            const adminNote = (upd && upd.adminNote) || (dayLogs[0] && dayLogs[0].adminNote) || "";
            return { type: "filled", text: parts.join(" • ") || "Logged work session", mins, approvalStatus, adminNote };
        }
        if (lv) {
            return { type: "leave", text: lv.reason ? `Leave: ${lv.reason}` : "Leave", mins: 0 };
        }
        const enrolledAndDue =
            Boolean(p.dailyCheckinEnabled) &&
            !p.dailyCheckinPaused &&
            !globalPaused &&
            dt < todayIso &&
            (!p.dailyCheckinEnabledSince || String(p.dailyCheckinEnabledSince).slice(0, 10) < dt);
        if (missedDem || enrolledAndDue) {
            return { type: "missed", text: "Missed (-1)", mins: 0 };
        }
        return { type: "empty", text: "—", mins: 0 };
    };

    return { people, dates, groupFilter, formatSlashDate, getCell };
}

function setMatrixEntryApproval(memberId, group, dt, nextStatus, note) {
    ensureExternalCollections();
    const pool = group === "external" ? appTeamData.externalMembers : (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []);
    const p = pool.find(x => x && x.id === memberId);
    if (!p) return;
    const ts = new Date().toISOString();
    const keepNote = nextStatus === "rework" || nextStatus === "rejected" || nextStatus === "needs_correction";
    if (Array.isArray(appTeamData.dailyUpdates)) {
        appTeamData.dailyUpdates.forEach(u => {
            if (u && String(u.date || "").slice(0, 10) === dt && itemBelongsToAdminPerson(u, p)) {
                u.approvalStatus = nextStatus;
                u.adminNote = keepNote ? String(note || "").trim().slice(0, 400) : "";
                if (nextStatus === "approved") u.approvedAt = ts;
                else delete u.approvedAt;
            }
        });
    }
    if (Array.isArray(appTeamData.workLogs)) {
        appTeamData.workLogs.forEach(w => {
            if (w && String(w.date || "").slice(0, 10) === dt && itemBelongsToAdminPerson(w, p)) {
                w.approvalStatus = nextStatus;
                w.adminNote = keepNote ? String(note || "").trim().slice(0, 400) : "";
                if (nextStatus === "approved") w.approvedAt = ts;
                else delete w.approvedAt;
            }
        });
    }
    saveTeamData();
    renderAdminWorkLogsTab();
    if (typeof playClickSound === "function") playClickSound();
}

let _iuCrState = null;

function openCellReviewModal(memberId, group, dt, cellData, memberName, dateSlash) {
    const modal = document.getElementById("iu-cell-review-modal");
    const meta = document.getElementById("iu-cr-meta");
    const textEl = document.getElementById("iu-cr-text");
    const noteEl = document.getElementById("iu-cr-note");
    if (!modal || !textEl || !noteEl) return;
    _iuCrState = { memberId, group, dt };
    if (meta) meta.textContent = `${memberName} • ${dateSlash}`;
    textEl.innerHTML = `${cellData.mins > 0 ? `<div class="iu-matrix-time-pill">⏱ ${escapeHtml(fmtDurationMins(cellData.mins))}</div>` : ""}<div>${escapeHtml(cellData.text)}</div>`;
    noteEl.value = cellData.adminNote || "";
    modal.style.display = "flex";
}

function closeCellReviewModal() {
    const modal = document.getElementById("iu-cell-review-modal");
    if (modal) modal.style.display = "none";
    _iuCrState = null;
}

function renderAdminWorkLogsMatrix() {
    const container = document.getElementById("admin-wl-matrix-container");
    if (!container) return;
    const { people, dates, formatSlashDate, getCell } = buildTrackerMatrixData();
    if (!people.length) {
        container.innerHTML = `<div class="iu-slate-empty" style="text-align:center;padding:24px;">No ${_adminWlSheetGroup === "external" ? "volunteers" : "core committee members"} added yet.</div>`;
        return;
    }

    const numRow = `<tr class="iu-matrix-num-row"><th class="iu-matrix-sticky-col"></th>${people.map((_, i) => `<th>${i + 1}</th>`).join("")}</tr>`;
    const nameRow = `<tr class="iu-matrix-name-row"><th class="iu-matrix-sticky-col">DATE</th>${people.map(p =>
        `<th><button type="button" class="iu-matrix-member-btn" data-mt-id="${escapeHtml(p.id)}" data-mt-group="${p._group}" title="Open ${escapeHtml(p.name)}'s full sheet">${escapeHtml(p.name)}</button></th>`
    ).join("")}</tr>`;

    const cellCache = new Map();
    const bodyRows = dates.map(dt => {
        const dtSlash = formatSlashDate(dt);
        const tds = people.map(p => {
            const cell = getCell(p, dt);
            if (cell.type === "filled") {
                const ck = `${p.id}|${dt}`;
                cellCache.set(ck, { cell, name: p.name, dtSlash });
                const stCls = cell.approvalStatus === "approved"
                    ? " is-approved"
                    : (cell.approvalStatus === "rework" ? " is-rework" : (cell.approvalStatus === "rejected" ? " is-rejected" : ""));
                const noteHtml = (cell.approvalStatus === "rework" || cell.approvalStatus === "rejected") && cell.adminNote
                    ? `<div class="iu-cell-admin-note">${escapeHtml(cell.adminNote)}</div>`
                    : "";
                return `<td class="iu-matrix-cell is-clickable-cell${stCls}" data-cr-id="${escapeHtml(p.id)}" data-cr-group="${p._group}" data-cr-date="${escapeHtml(dt)}" title="Click to review: Approve / Rework / Not Approved">
                    ${cell.mins > 0 ? `<div class="iu-matrix-time-pill">⏱ ${escapeHtml(fmtDurationMins(cell.mins))}</div>` : ""}
                    <div>${escapeHtml(cell.text)}</div>
                    ${noteHtml}
                </td>`;
            }
            if (cell.type === "leave") {
                return `<td class="iu-matrix-cell is-leave">${escapeHtml(cell.text)}</td>`;
            }
            if (cell.type === "missed") {
                return `<td class="iu-matrix-cell is-missed">Missed (-1)</td>`;
            }
            return `<td class="iu-matrix-cell is-empty">—</td>`;
        }).join("");
        return `<tr><td class="iu-matrix-sticky-col">${escapeHtml(dtSlash)}</td>${tds}</tr>`;
    }).join("");

    container.innerHTML = `<table class="iu-matrix-table"><thead>${numRow}${nameRow}</thead><tbody>${bodyRows}</tbody></table>`;
    container.querySelectorAll(".iu-matrix-member-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            if (typeof openAdminMemberTrackerModal === "function") {
                openAdminMemberTrackerModal(btn.getAttribute("data-mt-id"), btn.getAttribute("data-mt-group"));
            }
        });
    });
    container.querySelectorAll(".iu-matrix-cell.is-clickable-cell").forEach(td => {
        td.addEventListener("click", () => {
            const id = td.getAttribute("data-cr-id");
            const group = td.getAttribute("data-cr-group");
            const dt = td.getAttribute("data-cr-date");
            const info = cellCache.get(`${id}|${dt}`);
            if (info) openCellReviewModal(id, group, dt, info.cell, info.name, info.dtSlash);
        });
    });
}

function exportWorkLogsMatrixCsv() {
    const { people, dates, groupFilter, formatSlashDate, getCell } = buildTrackerMatrixData();
    const qCsv = (v) => `"${String(v || "").replace(/"/g, '""')}"`;
    const rows = [["DATE", ...people.map(p => p.name)].map(qCsv).join(",")];
    for (const dt of dates) {
        const line = [formatSlashDate(dt), ...people.map(p => {
            const c = getCell(p, dt);
            if (c.type === "filled") {
                const st = c.approvalStatus === "approved"
                    ? "APPROVED"
                    : (c.approvalStatus === "rework"
                        ? `REWORK${c.adminNote ? ": " + c.adminNote : ""}`
                        : (c.approvalStatus === "rejected" ? `NOT APPROVED${c.adminNote ? ": " + c.adminNote : ""}` : "PENDING"));
                return `[${st}]${c.mins > 0 ? ` [${fmtDurationMins(c.mins)}]` : ""} ${c.text}`;
            }
            if (c.type === "empty") return "";
            return c.text;
        })];
        rows.push(line.map(qCsv).join(","));
    }
    const label = groupFilter === "external" ? "Volunteers" : "Core_Committee";
    const blob = new Blob(["\ufeff" + rows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `InteractUp_${label}_Tracker_${dates.length}d.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
}

document.addEventListener("DOMContentLoaded", () => {
    const btnM = document.getElementById("btn-wl-view-matrix");
    const btnL = document.getElementById("btn-wl-view-list");
    const wrapM = document.getElementById("admin-wl-matrix-wrap");
    const wrapL = document.getElementById("admin-wl-list-wrap");
    btnM?.addEventListener("click", () => {
        btnM.classList.add("active");
        btnL?.classList.remove("active");
        if (wrapM) wrapM.style.display = "block";
        if (wrapL) wrapL.style.display = "none";
        renderAdminWorkLogsMatrix();
    });
    btnL?.addEventListener("click", () => {
        btnL.classList.add("active");
        btnM?.classList.remove("active");
        if (wrapM) wrapM.style.display = "none";
        if (wrapL) wrapL.style.display = "block";
    });
    document.querySelectorAll("[data-wl-sheet]").forEach(btn => {
        btn.addEventListener("click", () => {
            _adminWlSheetGroup = btn.getAttribute("data-wl-sheet") === "external" ? "external" : "core";
            document.querySelectorAll("[data-wl-sheet]").forEach(b => {
                const act = b === btn;
                b.classList.toggle("active", act);
                b.setAttribute("aria-selected", act ? "true" : "false");
            });
            renderAdminWorkLogsTab();
        });
    });
    document.getElementById("admin-wl-matrix-days")?.addEventListener("change", renderAdminWorkLogsTab);
    document.getElementById("btn-wl-export-csv")?.addEventListener("click", exportWorkLogsMatrixCsv);

    // Click-to-review popup actions (Approve -> Green, Rework -> Yellow, Not Approved -> Red, Reset -> White)
    const applyCr = (status) => {
        if (!_iuCrState) return;
        const note = (document.getElementById("iu-cr-note")?.value || "").trim();
        const { memberId, group, dt } = _iuCrState;
        closeCellReviewModal();
        setMatrixEntryApproval(memberId, group, dt, status, note);
    };
    document.getElementById("btn-cr-approve")?.addEventListener("click", () => applyCr("approved"));
    document.getElementById("btn-cr-rework")?.addEventListener("click", () => applyCr("rework"));
    document.getElementById("btn-cr-reject")?.addEventListener("click", () => applyCr("rejected"));
    document.getElementById("btn-cr-reset")?.addEventListener("click", () => applyCr("pending"));
    document.getElementById("btn-cr-cancel")?.addEventListener("click", closeCellReviewModal);
    document.getElementById("btn-close-cr-modal")?.addEventListener("click", closeCellReviewModal);
    document.getElementById("iu-cell-review-modal")?.addEventListener("click", (e) => {
        if (e.target && e.target.id === "iu-cell-review-modal") closeCellReviewModal();
    });
});

function renderAdminWorkLogsTab() {
    renderAdminWorkLogsMatrix();
    const kpiEl = document.getElementById("admin-work-logs-kpis");
    const tbody = document.getElementById("admin-work-logs-tbody");
    const filterSel = document.getElementById("admin-work-logs-member-filter");
    if (!kpiEl || !tbody) return;

    const logs = Array.isArray(appTeamData.workLogs) ? appTeamData.workLogs : [];
    const q = (document.getElementById("admin-work-logs-search")?.value || "").trim().toLowerCase();

    if (filterSel) {
        const prev = filterSel.value || "all";
        const names = [...new Set(logs.map(w => w && w.memberName).filter(Boolean))].sort();
        filterSel.innerHTML = `<option value="all">All Tracked Members</option>` +
            names.map(n => `<option value="${escapeHtml(n)}"${prev === n ? " selected" : ""}>${escapeHtml(n)}</option>`).join("");
    }
    const selMember = filterSel ? filterSel.value : "all";

    const filtered = logs.filter(w => {
        if (!w) return false;
        if (selMember !== "all" && w.memberName !== selMember) return false;
        if (q) {
            const hay = `${w.memberName || ""} ${w.memberRole || ""} ${w.date || ""} ${w.summary || ""}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    const totalMins = filtered.reduce((sum, w) => sum + (Number(w.durationMinutes) || 0), 0);
    const { people: shPeople, dates: shDates, getCell: shGetCell } = buildTrackerMatrixData();
    let appCnt = 0, pendCnt = 0, reworkCnt = 0, rejCnt = 0;
    shPeople.forEach(p => shDates.forEach(dt => {
        const c = shGetCell(p, dt);
        if (c.type === "filled") {
            if (c.approvalStatus === "approved") appCnt++;
            else if (c.approvalStatus === "rework") reworkCnt++;
            else if (c.approvalStatus === "rejected") rejCnt++;
            else pendCnt++;
        }
    }));
    kpiEl.innerHTML = `
        <div class="admin-summary-kpi"><span class="kpi-label">Approved</span><span class="kpi-val" style="color:#16a34a;">${appCnt}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Rework</span><span class="kpi-val" style="color:#ca8a04;">${reworkCnt}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Not Approved</span><span class="kpi-val" style="color:#dc2626;">${rejCnt}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Pending</span><span class="kpi-val">${pendCnt}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Time Logged</span><span class="kpi-val" style="color:#4338ca;">${formatDurationHuman(totalMins)}</span></div>
    `;

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:18px;">No work logs recorded yet. Enable "Work Timer & Log Tab" for a member to let them log sessions.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(w => {
        const range = w.status === "active"
            ? `${formatTimeShort(w.startedAt)} → Active`
            : `${formatTimeShort(w.startedAt)} → ${formatTimeShort(w.endedAt)}`;
        return `
            <tr>
                <td>
                    <strong>${escapeHtml(w.memberName || "")}</strong>
                    <div style="font-size:0.7rem;color:var(--text-muted);">${escapeHtml(w.memberRole || "")}</div>
                </td>
                <td style="white-space:nowrap;">${escapeHtml(w.date || "")}</td>
                <td style="white-space:nowrap;">${escapeHtml(range)}</td>
                <td style="white-space:nowrap;"><strong style="color:#059669;">${w.status === "active" ? "In progress" : escapeHtml(formatDurationHuman(w.durationMinutes))}</strong></td>
                <td>${escapeHtml(w.summary || (w.status === "active" ? "Working..." : "—"))}</td>
                <td>${w.status === "active" ? `<span class="admin-role-chip is-ext">🟢 Active</span>` : `<span style="color:#475569;font-weight:700;font-size:0.75rem;">✓ Done</span>`}</td>
            </tr>
        `;
    }).join("");
}

async function callWorkTimerAction(payload) {
    if (!auth || !auth.currentUser) throw new Error("Please sign in first.");
    const token = await auth.currentUser.getIdToken();
    const res = await fetch("/api/member-action", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify(payload)
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.detail || json.error || `HTTP ${res.status}`);
    return json;
}

if (typeof renderMemberPortal === "function") {
    const _origRenderMemberPortalForWT = renderMemberPortal;
    renderMemberPortal = function() {
        _origRenderMemberPortalForWT();
        renderMemberWorkTimerTab();
    };
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("admin-work-logs-search")?.addEventListener("input", renderAdminWorkLogsTab);
    document.getElementById("admin-work-logs-member-filter")?.addEventListener("change", renderAdminWorkLogsTab);

    document.getElementById("btn-wt-start")?.addEventListener("click", async () => {
        const btn = document.getElementById("btn-wt-start");
        if (btn) btn.disabled = true;
        setWtFeedback("", false);
        try {
            const json = await callWorkTimerAction({ action: "work_timer_start" });
            const ctx = window._memberPortalContext || (window._memberPortalContext = {});
            if (!Array.isArray(ctx.workLogs)) ctx.workLogs = [];
            if (json.log && !ctx.workLogs.some(w => w && w.id === json.log.id)) {
                ctx.workLogs.unshift(json.log);
            }
            setWtFeedback("✓ Work timer started & recorded on the server!", false);
            renderMemberWorkTimerTab();
        } catch (err) {
            setWtFeedback(`❌ ${err.message}`, true);
        } finally {
            if (btn) btn.disabled = false;
        }
    });

    document.getElementById("btn-wt-stop")?.addEventListener("click", () => {
        const logs = getMemberOwnWorkLogs();
        const active = logs.find(w => w && w.status === "active");
        if (!active) return;
        _wtPendingStopLog = active;
        const mins = Math.max(1, Math.round((Date.now() - new Date(active.startedAt).getTime()) / 60000));
        const callout = document.getElementById("wt-elapsed-callout");
        if (callout) callout.textContent = `You worked for ${formatDurationHuman(mins)} — tell us what you completed:`;
        const stopForm = document.getElementById("wt-stop-summary-form");
        if (stopForm) stopForm.style.display = "block";
        const btnStop = document.getElementById("btn-wt-stop");
        if (btnStop) btnStop.style.display = "none";
        document.getElementById("wt-summary-input")?.focus();
    });

    document.getElementById("btn-wt-cancel-stop")?.addEventListener("click", () => {
        _wtPendingStopLog = null;
        const stopForm = document.getElementById("wt-stop-summary-form");
        if (stopForm) stopForm.style.display = "none";
        const btnStop = document.getElementById("btn-wt-stop");
        if (btnStop) btnStop.style.display = "inline-flex";
    });

    document.getElementById("wt-stop-summary-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!_wtPendingStopLog) return;
        const summary = (document.getElementById("wt-summary-input")?.value || "").trim();
        if (!summary) {
            setWtFeedback("Please enter what you worked on before saving.", true);
            return;
        }
        const btn = document.getElementById("btn-wt-submit-log");
        if (btn) btn.disabled = true;
        setWtFeedback("", false);
        try {
            const json = await callWorkTimerAction({
                action: "work_timer_stop",
                logId: _wtPendingStopLog.id,
                summary
            });
            const ctx = window._memberPortalContext || (window._memberPortalContext = {});
            if (!Array.isArray(ctx.workLogs)) ctx.workLogs = [];
            if (json.log) {
                const idx = ctx.workLogs.findIndex(w => w && w.id === json.log.id);
                if (idx >= 0) ctx.workLogs[idx] = json.log;
                else ctx.workLogs.unshift(json.log);
            }
            _wtPendingStopLog = null;
            document.getElementById("wt-summary-input").value = "";
            setWtFeedback(`✓ Saved ${formatDurationHuman(json.log?.durationMinutes || 1)} work session to the backend log sheet!`, false);
            renderMemberWorkTimerTab();
        } catch (err) {
            setWtFeedback(`❌ ${err.message}`, true);
        } finally {
            if (btn) btn.disabled = false;
        }
    });
});


/* ==========================================================================
   OPT-IN DAILY 24H CHECK-IN, LEAVE CALENDAR (MAX 7/MONTH) & ADMIN DASHBOARD
   ========================================================================== */
function getClientIstToday() {
    const ctx = window._memberPortalContext || {};
    if (ctx.todayIst) return ctx.todayIst;
    return new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
}

function getMemberOwnDailyData() {
    const ctx = window._memberPortalContext || {};
    if (!isServerVerifiedAdmin && Array.isArray(ctx.dailyUpdates) && Array.isArray(ctx.memberLeaves)) {
        return { updates: ctx.dailyUpdates, leaves: ctx.memberLeaves };
    }
    if (!currentLoggedInMember) return { updates: [], leaves: [] };
    const nameKey = String(currentLoggedInMember.name || "").trim().toLowerCase();
    const match = (r) => r && ((r.memberId && r.memberId === currentLoggedInMember.id) || (!r.memberId && r.memberName && String(r.memberName).trim().toLowerCase() === nameKey));
    return {
        updates: (Array.isArray(appTeamData.dailyUpdates) ? appTeamData.dailyUpdates : []).filter(match),
        leaves: (Array.isArray(appTeamData.memberLeaves) ? appTeamData.memberLeaves : []).filter(match)
    };
}

let _dcTickInterval = null;

function formatIstDeadlineLabel(isoDateStr) {
    // Returns e.g. "30 December, 12:00 AM IST" for the midnight IST closing the given day
    const parts = String(isoDateStr || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return "12:00 AM IST";
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const nextUtc = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + 1));
    return `${nextUtc.getUTCDate()} ${months[nextUtc.getUTCMonth()]}, 12:00 AM IST`;
}

function getIstMidnightEndMs(isoDateStr) {
    // Midnight IST (00:00 IST) at the END of isoDateStr (= next day 00:00 IST = UTC-5.5h)
    const parts = String(isoDateStr || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return Date.now();
    const nextUtcMidnight = Date.UTC(parts[0], parts[1] - 1, parts[2] + 1, 0, 0, 0, 0);
    return nextUtcMidnight - (5.5 * 60 * 60 * 1000);
}

function updateDailyCheckinCountdownUi(todayIso, isSubmitted, isOnLeave) {
    const banner = document.getElementById("dc-deadline-banner");
    const titleEl = document.getElementById("dc-deadline-title");
    const subEl = document.getElementById("dc-deadline-sub");
    const cdEl = document.getElementById("dc-deadline-countdown");
    const tabBtn = document.getElementById("btn-portal-tab-tracker");
    if (!banner || !titleEl || !subEl || !cdEl) return;

    const nowMs = Date.now();
    const endOfTodayMs = getIstMidnightEndMs(todayIso);
    const todayDeadlineLabel = formatIstDeadlineLabel(todayIso);
    const parts = todayIso.split("-").map(Number);
    const tomorrowIso = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + 1)).toISOString().slice(0, 10);
    const nextDeadlineLabel = formatIstDeadlineLabel(tomorrowIso);

    const homeDcDeadline = document.getElementById("home-dc-deadline");
    const homeDcCd = document.getElementById("home-dc-countdown");
    const homeDcForm = document.getElementById("home-dc-quick-form");

    if (isSubmitted) {
        banner.style.borderColor = "rgba(16, 185, 129, 0.45)";
        banner.style.background = "rgba(16, 185, 129, 0.1)";
        titleEl.style.color = "#047857";
        titleEl.textContent = `✅ Today's Update Submitted!`;
        subEl.innerHTML = `You're safe from any automatic demerit today. Next deadline: <strong>${escapeHtml(nextDeadlineLabel)}</strong>.`;
        cdEl.style.color = "#047857";
        cdEl.style.borderColor = "rgba(16, 185, 129, 0.4)";
        cdEl.textContent = "✓ Done for today";
        if (tabBtn) tabBtn.textContent = "📋 Daily & Weekly Tracker ✓";
        if (homeDcDeadline) homeDcDeadline.textContent = `Next deadline: ${nextDeadlineLabel}`;
        if (homeDcCd) { homeDcCd.textContent = "✓ Submitted"; homeDcCd.className = "member-home-pill is-green"; }
        if (homeDcForm) homeDcForm.style.display = "none";
        return;
    }

    if (isOnLeave) {
        banner.style.borderColor = "rgba(91, 33, 182, 0.4)";
        banner.style.background = "rgba(91, 33, 182, 0.1)";
        titleEl.style.color = "#5b21b6";
        titleEl.textContent = `🏖️ Approved Leave Today`;
        subEl.innerHTML = `No daily update needed today (auto-demerit skipped). Next deadline: <strong>${escapeHtml(nextDeadlineLabel)}</strong>.`;
        cdEl.style.color = "#5b21b6";
        cdEl.style.borderColor = "rgba(91, 33, 182, 0.35)";
        cdEl.textContent = "On Leave";
        if (tabBtn) tabBtn.textContent = "📋 Daily & Weekly Tracker (Leave)";
        if (homeDcDeadline) homeDcDeadline.textContent = `Approved leave today • Next: ${nextDeadlineLabel}`;
        if (homeDcCd) { homeDcCd.textContent = "On Leave"; homeDcCd.className = "member-home-pill is-purple"; }
        if (homeDcForm) homeDcForm.style.display = "none";
        return;
    }

    const remMs = Math.max(0, endOfTodayMs - nowMs);
    const pCtxPause = window._memberPortalContext || {};
    const isDcPaused = Boolean(pCtxPause.dailyCheckinPaused || pCtxPause.dailyCheckinGlobalPaused || (currentLoggedInMember && currentLoggedInMember.dailyCheckinPaused));
    if (isDcPaused) {
        banner.style.borderColor = "rgba(100, 116, 139, 0.4)";
        banner.style.background = "rgba(100, 116, 139, 0.1)";
        titleEl.style.color = "#475569";
        titleEl.textContent = "⏸ Daily -1 Auto-Demerit Paused by Admin";
        subEl.innerHTML = "Automatic daily penalties are temporarily paused. You can still submit updates if you wish.";
        cdEl.style.color = "#475569";
        cdEl.style.borderColor = "rgba(100, 116, 139, 0.35)";
        cdEl.textContent = "Paused";
        if (tabBtn) tabBtn.textContent = "📋 Daily & Weekly Tracker";
        if (homeDcDeadline) homeDcDeadline.textContent = "Auto -1 paused by Admin";
        if (homeDcCd) { homeDcCd.textContent = "⏸ Paused"; homeDcCd.className = "member-home-pill"; }
        if (homeDcForm) homeDcForm.style.display = "block";
        return;
    }
    const totalSec = Math.floor(remMs / 1000);
    const hh = String(Math.floor(totalSec / 3600)).padStart(2, "0");
    const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
    const ss = String(totalSec % 60).padStart(2, "0");
    const isUrgent = remMs < (2 * 60 * 60 * 1000);

    banner.style.borderColor = isUrgent ? "rgba(220, 38, 38, 0.55)" : "rgba(245, 158, 11, 0.5)";
    banner.style.background = isUrgent ? "rgba(239, 68, 68, 0.1)" : "rgba(245, 158, 11, 0.12)";
    titleEl.style.color = isUrgent ? "#b91c1c" : "#92400e";
    titleEl.textContent = `⏰ 24-Hour Deadline: ${todayDeadlineLabel}`;
    subEl.innerHTML = `Submit what you worked on before <strong>${escapeHtml(todayDeadlineLabel)}</strong>, else an automatic <strong>-1 demerit</strong> will be recorded.`;
    cdEl.style.color = isUrgent ? "#dc2626" : "#b45309";
    cdEl.style.borderColor = isUrgent ? "rgba(220, 38, 38, 0.45)" : "rgba(245, 158, 11, 0.45)";
    cdEl.textContent = remMs > 0 ? `${hh}h ${mm}m ${ss}s left` : "Deadline passed";
    if (tabBtn) tabBtn.textContent = remMs > 0 ? `📋 Tracker · ${Number(hh)}h ${mm}m left` : "📋 Tracker !";
    if (homeDcDeadline) homeDcDeadline.textContent = `Deadline: ${todayDeadlineLabel} (-1 if missed)`;
    if (homeDcCd) {
        homeDcCd.textContent = remMs > 0 ? `${hh}h ${mm}m ${ss}s left` : "Deadline passed";
        homeDcCd.className = `member-home-pill ${isUrgent ? "is-red" : "is-amber"}`;
    }
    if (homeDcForm) homeDcForm.style.display = "block";
}

function renderMemberDailyCheckinTab() {
    const badgeEl = document.getElementById("dc-today-badge");
    const quotaEl = document.getElementById("dc-leave-quota-badge");
    const leavesEl = document.getElementById("dc-my-leaves-list");
    const tbody = document.getElementById("dc-my-updates-tbody");
    const summaryInp = document.getElementById("dc-summary-input");
    if (!badgeEl || !tbody) return;

    if (_dcTickInterval) { clearInterval(_dcTickInterval); _dcTickInterval = null; }

    const today = getClientIstToday();
    const curMonth = today.slice(0, 7);
    const { updates, leaves } = getMemberOwnDailyData();
    const todayUpd = updates.find(u => u && u.date === today) || null;
    const todayLeave = leaves.find(l => l && l.date === today) || null;
    const monthLeaves = leaves.filter(l => l && String(l.date || "").startsWith(curMonth));

    const dcEnabledFlag = Boolean((window._memberPortalContext && window._memberPortalContext.dailyCheckinEnabled) || (currentLoggedInMember && currentLoggedInMember.dailyCheckinEnabled));
    if (dcEnabledFlag) {
        updateDailyCheckinCountdownUi(today, Boolean(todayUpd), Boolean(todayLeave));
        if (!todayUpd && !todayLeave) {
            _dcTickInterval = setInterval(() => {
                if (!currentLoggedInMember) { clearInterval(_dcTickInterval); _dcTickInterval = null; return; }
                updateDailyCheckinCountdownUi(today, false, false);
            }, 1000);
        }
    }

    if (todayUpd) {
        badgeEl.textContent = "✓ Submitted Today";
        badgeEl.style.background = "rgba(16, 185, 129, 0.16)";
        badgeEl.style.color = "#047857";
        if (summaryInp && !summaryInp.value) summaryInp.value = todayUpd.summary || "";
    } else if (todayLeave) {
        badgeEl.textContent = "🏖️ On Leave Today";
        badgeEl.style.background = "rgba(91, 33, 182, 0.14)";
        badgeEl.style.color = "#5b21b6";
    } else {
        badgeEl.textContent = "⏳ Pending Today";
        badgeEl.style.background = "rgba(245, 158, 11, 0.16)";
        badgeEl.style.color = "#b45309";
    }

    const ctxDc = window._memberPortalContext || {};
    const maxDays = (ctxDc.monthlyLeaveLimit !== undefined && ctxDc.monthlyLeaveLimit !== null && Number.isFinite(Number(ctxDc.monthlyLeaveLimit)))
        ? Math.max(0, Math.min(31, Math.floor(Number(ctxDc.monthlyLeaveLimit))))
        : (currentLoggedInMember && currentLoggedInMember.monthlyLeaveLimit !== undefined && currentLoggedInMember.monthlyLeaveLimit !== null && currentLoggedInMember.monthlyLeaveLimit !== ""
            ? Math.max(0, Math.min(31, Math.floor(Number(currentLoggedInMember.monthlyLeaveLimit))))
            : 7);
    if (quotaEl) quotaEl.textContent = `${monthLeaves.length} / ${maxDays} days this month`;
    const limitTxtEl = document.getElementById("dc-leave-limit-text");
    if (limitTxtEl) limitTxtEl.textContent = `${maxDays} day${maxDays === 1 ? "" : "s"} per month`;

    if (leavesEl) {
        const sortedLeaves = leaves.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
        leavesEl.innerHTML = sortedLeaves.length
            ? sortedLeaves.slice(0, 10).map(l => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:8px;border:1px solid var(--border-light);font-size:0.78rem;">
                    <span><strong>${escapeHtml(l.date)}</strong>${l.reason ? ` — ${escapeHtml(l.reason)}` : ""}</span>
                    ${l.date >= today ? `<button type="button" class="btn-tiny btn-dc-cancel-leave" data-date="${escapeHtml(l.date)}" style="color:#dc2626;">Cancel</button>` : `<span style="color:var(--text-muted);font-size:0.7rem;">Past</span>`}
                </div>
            `).join("")
            : `<div style="font-size:0.76rem;color:var(--text-muted);">No leave dates marked yet.</div>`;

        leavesEl.querySelectorAll(".btn-dc-cancel-leave").forEach(btn => {
            btn.addEventListener("click", async () => {
                const dateStr = btn.getAttribute("data-date");
                try {
                    const json = await callWorkTimerAction({ action: "leave_remove", date: dateStr });
                    const ctx = window._memberPortalContext || (window._memberPortalContext = {});
                    if (Array.isArray(json.leaves)) ctx.memberLeaves = json.leaves;
                    renderMemberDailyCheckinTab();
                } catch (err) {
                    const fb = document.getElementById("dc-leave-feedback");
                    if (fb) { fb.style.display = "block"; fb.style.color = "#dc2626"; fb.textContent = `❌ ${err.message}`; }
                }
            });
        });
    }

    const sortedUpdates = updates.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    tbody.innerHTML = sortedUpdates.length
        ? sortedUpdates.map(u => {
            const raw = u.approvalStatus || "pending";
            const st = raw === "needs_correction" ? "rework" : raw;
            const badge = st === "approved"
                ? `<span class="iu-cell-status-tag is-approved">✓ Approved</span>`
                : (st === "rework"
                    ? `<span class="iu-cell-status-tag is-rework">↺ Rework Required</span>`
                    : (st === "rejected" ? `<span class="iu-cell-status-tag is-rejected">✕ Not Approved</span>` : `<span class="iu-cell-status-tag is-pending">⏳ Pending Review</span>`));
            const noteHtml = (st === "rework" || st === "rejected") && u.adminNote
                ? `<div class="iu-cell-admin-note">Admin Note: ${escapeHtml(u.adminNote)}</div>`
                : "";
            return `<tr style="border-bottom:1px solid var(--border-light);"><td style="padding:8px;white-space:nowrap;"><strong>${escapeHtml(u.date)}</strong></td><td style="padding:8px;"><div>${badge}</div><div>${escapeHtml(u.summary)}</div>${noteHtml}</td></tr>`;
        }).join("")
        : `<tr><td colspan="2" style="padding:14px;text-align:center;color:var(--text-muted);">No daily updates submitted yet.</td></tr>`;
}

function renderAdminDailyCheckinsTab() {
    const kpiEl = document.getElementById("admin-dc-kpis");
    const statusTbody = document.getElementById("admin-dc-status-tbody");
    const logTbody = document.getElementById("admin-dc-log-tbody");
    if (!kpiEl || !statusTbody || !logTbody) return;

    const today = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
    const curMonth = today.slice(0, 7);
    const updates = Array.isArray(appTeamData.dailyUpdates) ? appTeamData.dailyUpdates : [];
    const leaves = Array.isArray(appTeamData.memberLeaves) ? appTeamData.memberLeaves : [];
    const autoDemerits = [
        ...(Array.isArray(appTeamData.demerits) ? appTeamData.demerits : []),
        ...(Array.isArray(appTeamData.externalDemerits) ? appTeamData.externalDemerits : [])
    ].filter(d => d && d.isAuto);

    const tracked = [
        ...(Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []).map(m => ({ ...m, _group: "Core Committee", _pool: "core" })),
        ...(Array.isArray(appTeamData.externalMembers) ? appTeamData.externalMembers : []).map(m => ({ ...m, _group: m.role || "Volunteer", _pool: "external" }))
    ].filter(m => m && m.dailyCheckinEnabled === true);

    const globalPaused = Boolean(appTeamData.dailyCheckinGlobalPaused);
    const pauseBtn = document.getElementById("btn-admin-dc-global-pause");
    const pausedBanner = document.getElementById("admin-dc-paused-banner");
    if (pauseBtn) {
        pauseBtn.textContent = globalPaused ? "▶ Resume Daily -1" : "⏸ Pause All Daily -1";
        pauseBtn.style.background = globalPaused ? "#059669" : "";
        pauseBtn.style.borderColor = globalPaused ? "#059669" : "";
        pauseBtn.style.color = globalPaused ? "#fff" : "";
    }
    if (pausedBanner) pausedBanner.style.display = globalPaused ? "block" : "none";

    let subToday = 0, onLeaveToday = 0;
    const rowsHtml = tracked.map(m => {
        const hasU = updates.some(u => u && u.date === today && (u.memberId === m.id || u.memberName === m.name));
        const hasL = leaves.some(l => l && l.date === today && (l.memberId === m.id || l.memberName === m.name));
        const monthCnt = leaves.filter(l => l && String(l.date || "").startsWith(curMonth) && (l.memberId === m.id || l.memberName === m.name)).length;
        const limitVal = (m.monthlyLeaveLimit !== undefined && m.monthlyLeaveLimit !== null && m.monthlyLeaveLimit !== "" && Number.isFinite(Number(m.monthlyLeaveLimit)))
            ? Math.max(0, Math.min(31, Math.floor(Number(m.monthlyLeaveLimit))))
            : 7;
        if (hasU) subToday++;
        else if (hasL) onLeaveToday++;
        const badge = (m.dailyCheckinPaused || globalPaused)
            ? `<span style="color:#64748b;font-weight:800;">⏸ Paused</span>`
            : (hasU
                ? `<span style="color:#047857;font-weight:800;">✓ Submitted</span>`
                : (hasL ? `<span style="color:#5b21b6;font-weight:800;">🏖️ Leave</span>` : `<span style="color:#b45309;font-weight:800;">⏳ Pending</span>`));
        return `<tr><td><strong>${escapeHtml(m.name)}</strong><div style="font-size:0.7rem;color:var(--text-muted);">${escapeHtml(m._group)}</div></td><td>${badge}</td><td style="white-space:nowrap;"><strong>${monthCnt}</strong> / <input type="number" class="admin-dc-limit-input" data-id="${escapeHtml(m.id)}" data-pool="${m._pool}" min="0" max="31" value="${limitVal}" title="Max holidays allowed per month (0–31)" style="width:52px;padding:3px 5px;border-radius:6px;border:1.5px solid var(--border-bold);font-weight:700;font-size:0.78rem;text-align:center;"></td></tr>`;
    }).join("");

    statusTbody.innerHTML = tracked.length
        ? rowsHtml
        : `<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:16px;">No members enrolled yet. Click "📅 Check-In: ON" on any Core or Volunteer card.</td></tr>`;

    statusTbody.querySelectorAll(".admin-dc-limit-input").forEach(inp => {
        inp.addEventListener("change", () => {
            const id = inp.getAttribute("data-id");
            const pool = inp.getAttribute("data-pool");
            const raw = parseInt(inp.value, 10);
            const val = Number.isFinite(raw) ? Math.max(0, Math.min(31, raw)) : 7;
            inp.value = String(val);
            const arr = pool === "external" ? appTeamData.externalMembers : appTeamData.committeeMembers;
            const target = Array.isArray(arr) ? arr.find(x => x && x.id === id) : null;
            if (target) {
                target.monthlyLeaveLimit = val;
                saveTeamData();
            }
        });
    });

    kpiEl.innerHTML = `
        <div class="admin-summary-kpi"><span class="kpi-label">Opt-In Members</span><span class="kpi-val">${tracked.length}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Submitted Today</span><span class="kpi-val" style="color:#059669;">${subToday}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">On Leave Today</span><span class="kpi-val" style="color:#5b21b6;">${onLeaveToday}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Pending Today</span><span class="kpi-val" style="color:#b45309;">${Math.max(0, tracked.length - subToday - onLeaveToday)}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Auto-Demerits</span><span class="kpi-val" style="color:#dc2626;">${autoDemerits.length}</span></div>
    `;

    const combined = [
        ...updates.map(u => ({ memberName: u.memberName, date: u.date, text: `✓ ${u.summary}`, sortKey: u.submittedAt || u.date })),
        ...leaves.map(l => ({ memberName: l.memberName, date: l.date, text: `🏖️ Leave${l.reason ? `: ${l.reason}` : ""}`, sortKey: l.createdAt || l.date }))
    ].sort((a, b) => String(b.sortKey || "").localeCompare(String(a.sortKey || "")));

    logTbody.innerHTML = combined.length
        ? combined.slice(0, 60).map(item => `<tr><td><strong>${escapeHtml(item.memberName)}</strong></td><td style="white-space:nowrap;">${escapeHtml(item.date)}</td><td>${escapeHtml(item.text)}</td></tr>`).join("")
        : `<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:16px;">No updates or leaves recorded yet.</td></tr>`;
}

if (typeof renderMemberPortal === "function") {
    const _prevRenderMemberPortalDC = renderMemberPortal;
    renderMemberPortal = function() {
        _prevRenderMemberPortalDC();
        renderMemberDailyCheckinTab();
    };
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("dc-update-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fb = document.getElementById("dc-update-feedback");
        const summary = (document.getElementById("dc-summary-input")?.value || "").trim();
        if (!summary) return;
        const btn = document.getElementById("btn-dc-submit-update");
        if (btn) btn.disabled = true;
        try {
            const json = await callWorkTimerAction({ action: "daily_update_submit", summary });
            const ctx = window._memberPortalContext || (window._memberPortalContext = {});
            if (!Array.isArray(ctx.dailyUpdates)) ctx.dailyUpdates = [];
            if (json.update) {
                const idx = ctx.dailyUpdates.findIndex(u => u && u.date === json.update.date);
                if (idx >= 0) ctx.dailyUpdates[idx] = json.update;
                else ctx.dailyUpdates.unshift(json.update);
            }
            if (fb) { fb.style.display = "block"; fb.style.color = "#059669"; fb.textContent = "✓ Today's update saved!"; }
            renderMemberDailyCheckinTab();
        } catch (err) {
            if (fb) { fb.style.display = "block"; fb.style.color = "#dc2626"; fb.textContent = `❌ ${err.message}`; }
        } finally {
            if (btn) btn.disabled = false;
        }
    });

    document.getElementById("dc-leave-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fb = document.getElementById("dc-leave-feedback");
        const dateVal = document.getElementById("dc-leave-date")?.value || "";
        const reason = (document.getElementById("dc-leave-reason")?.value || "").trim();
        if (!dateVal) return;
        const btn = document.getElementById("btn-dc-apply-leave");
        if (btn) btn.disabled = true;
        try {
            const json = await callWorkTimerAction({ action: "leave_apply", dates: [dateVal], reason });
            const ctx = window._memberPortalContext || (window._memberPortalContext = {});
            if (Array.isArray(json.leaves)) ctx.memberLeaves = json.leaves;
            document.getElementById("dc-leave-reason").value = "";
            if (fb) { fb.style.display = "block"; fb.style.color = "#059669"; fb.textContent = `✓ Marked unavailable on ${dateVal}.`; }
            renderMemberDailyCheckinTab();
        } catch (err) {
            if (fb) { fb.style.display = "block"; fb.style.color = "#dc2626"; fb.textContent = `❌ ${err.message}`; }
        } finally {
            if (btn) btn.disabled = false;
        }
    });
});


/* ==========================================================================
   KEY RESPONSIBILITIES & WEEKLY OBJECTIVES (ADMIN + MEMBER PORTAL)
   ========================================================================== */
function getAllAdminPeopleList() {
    ensureExternalCollections();
    const core = (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []).map(m => ({ ...m, _group: "core", _label: m.desc || "Core Committee" }));
    const ext = appTeamData.externalMembers.map(m => ({ ...m, _group: "external", _label: m.role || "Volunteer" }));
    return core.concat(ext).filter(m => m && m.id && m.name);
}

function getMemberOwnResponsibilities() {
    const ctx = window._memberPortalContext || {};
    if (!isServerVerifiedAdmin && Array.isArray(ctx.memberResponsibilities)) {
        return ctx.memberResponsibilities;
    }
    if (!currentLoggedInMember) return [];
    const all = Array.isArray(appTeamData.memberResponsibilities) ? appTeamData.memberResponsibilities : [];
    const nameKey = String(currentLoggedInMember.name || "").trim().toLowerCase();
    return all.filter(r => r && (
        (r.memberId && r.memberId === currentLoggedInMember.id) ||
        (!r.memberId && r.memberName && String(r.memberName).trim().toLowerCase() === nameKey)
    ));
}

const IU_DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const IU_MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getTaskIsoDate(item) {
    if (item && /^\d{4}-\d{2}-\d{2}$/.test(String(item.taskDate || "").trim())) {
        return String(item.taskDate).trim();
    }
    if (item && item.createdAt) {
        const ms = new Date(item.createdAt).getTime();
        if (Number.isFinite(ms)) return new Date(ms + 5.5 * 3600000).toISOString().slice(0, 10);
    }
    return new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
}

function formatTaskDateParts(isoDate) {
    const m = String(isoDate || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return { dateLabel: isoDate || "—", dayLabel: "—" };
    const y = Number(m[1]), mo = Number(m[2]) - 1, d = Number(m[3]);
    const utc = new Date(Date.UTC(y, mo, d));
    return {
        dateLabel: `${String(d).padStart(2, "0")} ${IU_MONTH_SHORT[mo] || ""} ${y}`,
        dayLabel: IU_DAY_SHORT[utc.getUTCDay()] || "—"
    };
}

function getTodayIstIso() {
    return new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
}

function isRespItemOverdue(item, todayIso) {
    if (!item || item.status === "done") return false;
    if (item.overdueFlag === true) return true;
    const today = todayIso || getTodayIstIso();
    const td = String(item.targetDate || "").trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(td) && td < today;
}

function renderSlateRowHtml(item, opts) {
    const isDone = item.status === "done";
    const todayIso = opts.todayIst || getTodayIstIso();
    const isOverdue = isRespItemOverdue(item, todayIso);
    const hasTarget = /^\d{4}-\d{2}-\d{2}$/.test(String(item.targetDate || "").trim());
    const dueLabel = hasTarget ? formatTaskDateParts(String(item.targetDate).trim()).dateLabel : "";
    const canDel = !opts.readOnly && (opts.isAdmin || (opts.canSelfFill && item.createdBy === "member"));
    const adminDueControls = (opts.isAdmin && !opts.readOnly)
        ? `<input type="date" class="iu-admin-due-input resp-admin-due" data-id="${escapeHtml(item.id)}" value="${hasTarget ? escapeHtml(String(item.targetDate).trim()) : ""}" title="Target / Due date">
           <button type="button" class="iu-admin-overdue-btn resp-admin-overdue-toggle${item.overdueFlag ? " is-active" : ""}" data-id="${escapeHtml(item.id)}" title="Mark or unmark Overdue manually">${item.overdueFlag ? "Overdue ✓" : "Mark Overdue"}</button>`
        : "";
    const controls = opts.readOnly
        ? `<span class="iu-slate-status-dot">${isDone ? "✅" : item.status === "in_progress" ? "🔄" : "⏳"}</span>`
        : `<div class="iu-slate-controls" style="flex-wrap:wrap;justify-content:${opts.isAdmin ? "flex-start" : "flex-end"};">
            ${adminDueControls}
            <select class="resp-status-select ${opts.statusCls}" data-id="${escapeHtml(item.id)}" aria-label="Task status">
                <option value="pending"${item.status === "pending" ? " selected" : ""}>Pending</option>
                <option value="in_progress"${item.status === "in_progress" ? " selected" : ""}>In Progress</option>
                <option value="done"${item.status === "done" ? " selected" : ""}>Done</option>
            </select>
            ${canDel ? `<button type="button" class="iu-slate-del-btn ${opts.delCls}" data-id="${escapeHtml(item.id)}" title="Delete">&times;</button>` : ""}
           </div>`;
    return `
        <div class="iu-slate-row${isDone ? " is-done" : ""}${isOverdue ? " is-overdue" : ""}${opts.isAdmin && !opts.readOnly ? " is-admin-row" : ""}">
            <div class="iu-slate-row-main">
                ${opts.showOwner && item.memberName ? `<span class="iu-slate-owner">${escapeHtml(item.memberName)}</span>` : ""}
                ${isOverdue ? `<span class="iu-overdue-pill">OVERDUE</span>` : ""}
                <span class="iu-slate-row-text">${escapeHtml(item.title)}</span>
                ${item.weekLabel ? `<span class="iu-slate-week">${escapeHtml(item.weekLabel)}</span>` : ""}
                ${dueLabel && !opts.isAdmin ? `<span class="iu-due-pill${isOverdue ? " is-overdue" : ""}">Due ${escapeHtml(dueLabel)}</span>` : ""}
            </div>
            ${controls}
        </div>
    `;
}

function renderDailyTableRowsHtml(dailyItems, opts) {
    if (!dailyItems.length) {
        return `<tr><td colspan="3" class="iu-slate-empty">No daily tasks recorded yet.</td></tr>`;
    }
    const todayIso = opts.todayIst || getTodayIstIso();
    const sorted = [...dailyItems].sort((a, b) => getTaskIsoDate(b).localeCompare(getTaskIsoDate(a)));
    return sorted.map(item => {
        const isDone = item.status === "done";
        const isOverdue = isRespItemOverdue(item, todayIso);
        const hasTarget = /^\d{4}-\d{2}-\d{2}$/.test(String(item.targetDate || "").trim());
        const { dateLabel, dayLabel } = formatTaskDateParts(getTaskIsoDate(item));
        const canDel = !opts.readOnly && (opts.isAdmin || (opts.canSelfFill && item.createdBy === "member"));
        const adminDueControls = (opts.isAdmin && !opts.readOnly)
            ? `<input type="date" class="iu-admin-due-input resp-admin-due" data-id="${escapeHtml(item.id)}" value="${hasTarget ? escapeHtml(String(item.targetDate).trim()) : ""}" title="Target / Due date">
               <button type="button" class="iu-admin-overdue-btn resp-admin-overdue-toggle${item.overdueFlag ? " is-active" : ""}" data-id="${escapeHtml(item.id)}" title="Mark or unmark Overdue manually">${item.overdueFlag ? "Overdue ✓" : "Overdue"}</button>`
            : "";
        const controls = opts.readOnly
            ? `<span class="iu-slate-status-dot">${isDone ? "✅" : item.status === "in_progress" ? "🔄" : "⏳"}</span>`
            : `<div class="iu-slate-controls" style="flex-wrap:wrap;justify-content:${opts.isAdmin ? "flex-start" : "flex-end"};">
                ${adminDueControls}
                <select class="resp-status-select ${opts.statusCls}" data-id="${escapeHtml(item.id)}" aria-label="Task status">
                    <option value="pending"${item.status === "pending" ? " selected" : ""}>Pending</option>
                    <option value="in_progress"${item.status === "in_progress" ? " selected" : ""}>In Progress</option>
                    <option value="done"${item.status === "done" ? " selected" : ""}>Done</option>
                </select>
                ${canDel ? `<button type="button" class="iu-slate-del-btn ${opts.delCls}" data-id="${escapeHtml(item.id)}" title="Delete">&times;</button>` : ""}
               </div>`;
        return `
            <tr class="${isDone ? "is-done" : ""}${isOverdue ? " is-overdue" : ""}">
                <td class="iu-slate-date">${escapeHtml(dateLabel)}</td>
                <td class="iu-slate-day">${escapeHtml(dayLabel)}</td>
                <td class="iu-slate-task-td">
                    <div class="iu-slate-task-cell${opts.isAdmin && !opts.readOnly ? " is-stacked" : ""}">
                        <div class="iu-slate-row-main">
                            ${opts.showOwner && item.memberName ? `<span class="iu-slate-owner">${escapeHtml(item.memberName)}</span>` : ""}
                            ${isOverdue ? `<span class="iu-overdue-pill">OVERDUE</span>` : ""}
                            <span class="iu-slate-row-text">${escapeHtml(item.title)}</span>
                        </div>
                        ${controls}
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

function renderRespCardHtml(item, opts) {
    return renderSlateRowHtml(item, opts);
}

function renderMemberResponsibilitiesTab() {
    const badgeEl = document.getElementById("resp-portal-progress-badge");
    const subEl = document.getElementById("resp-portal-subtitle");
    const selfForm = document.getElementById("resp-self-form");
    const dailyForm = document.getElementById("resp-daily-form");
    const dailyDateInp = document.getElementById("resp-daily-date");
    const weeklyList = document.getElementById("resp-portal-weekly-list");
    const weeklyCount = document.getElementById("resp-weekly-count");
    const keyWrap = document.getElementById("resp-portal-key-wrap");
    const keyList = document.getElementById("resp-portal-key-list");
    const dailyTbody = document.getElementById("resp-portal-daily-tbody");
    const dailyCount = document.getElementById("resp-daily-count");
    const dailyBadge = document.getElementById("resp-daily-req-badge");
    if (!weeklyList || !dailyTbody || !currentLoggedInMember) return;

    const ctx = window._memberPortalContext || {};
    const canSelfFill = Boolean(ctx.responsibilitiesSelfFill || currentLoggedInMember.responsibilitiesSelfFill);
    const dailyMandatory = Boolean(ctx.dailyTaskMandatory || currentLoggedInMember.dailyTaskMandatory);

    if (selfForm) selfForm.style.display = canSelfFill ? "flex" : "none";
    if (dailyForm) dailyForm.style.display = canSelfFill ? "flex" : "none";
    if (dailyDateInp && !dailyDateInp.value) dailyDateInp.value = ctx.todayIst || getTodayIstIso();

    if (subEl) {
        const dailyNote = dailyMandatory ? "Daily tasks are mandatory for your account." : "Daily tasks are optional.";
        subEl.textContent = canSelfFill
            ? `Weekly tasks are mandatory. ${dailyNote} Use the quick-add rows below to update your slate.`
            : `Weekly tasks are mandatory. ${dailyNote} Mark progress status as you complete each item.`;
    }
    if (dailyBadge) {
        dailyBadge.textContent = dailyMandatory ? "MANDATORY" : "OPTIONAL";
        dailyBadge.className = `iu-req-badge ${dailyMandatory ? "is-mandatory" : "is-optional"}`;
    }

    const items = getMemberOwnResponsibilities();
    const todayIso = ctx.todayIst || getTodayIstIso();
    const doneCnt = items.filter(x => x && x.status === "done").length;
    const overdueItems = items.filter(x => isRespItemOverdue(x, todayIso));
    if (badgeEl) badgeEl.textContent = `${doneCnt} / ${items.length} Done`;

    // Populate Overdue Things clickable header chip & expandable panel
    const hdrOvChip = document.getElementById("member-portal-overdue-chip");
    const hdrOvPanel = document.getElementById("member-header-overdue-panel");
    const hdrOvBadge = document.getElementById("member-header-overdue-badge");
    const hdrOvList = document.getElementById("member-header-overdue-list");
    if (hdrOvChip) {
        hdrOvChip.style.display = overdueItems.length ? "inline-flex" : "none";
        hdrOvChip.textContent = overdueItems.length ? `⚠️ Overdue Things (${overdueItems.length}) · -1 Daily ▾` : "";
        hdrOvChip.setAttribute("aria-expanded", "false");
    }
    if (hdrOvPanel && overdueItems.length === 0) hdrOvPanel.style.display = "none";
    if (hdrOvBadge) hdrOvBadge.textContent = `${overdueItems.length} OVERDUE`;
    if (hdrOvList) {
        hdrOvList.innerHTML = overdueItems.length
            ? overdueItems.map(i => renderSlateRowHtml(i, { readOnly: true, showOwner: false, todayIst: todayIso })).join("")
            : "";
    }

    // Populate Overdue Tasks slate on Home (read-only) & Tracker (status updatable)
    const homeOvBox = document.getElementById("home-resp-overdue-box");
    const homeOvCnt = document.getElementById("home-overdue-count");
    const homeOvList = document.getElementById("home-resp-overdue-list");
    if (homeOvBox && homeOvList) {
        homeOvBox.style.display = overdueItems.length ? "block" : "none";
        if (homeOvCnt) homeOvCnt.textContent = String(overdueItems.length);
        homeOvList.innerHTML = overdueItems.map(i => renderSlateRowHtml(i, { readOnly: true, showOwner: false, todayIst: todayIso })).join("");
    }
    const trkOvBox = document.getElementById("resp-overdue-box");
    const trkOvCnt = document.getElementById("resp-overdue-count");
    const trkOvList = document.getElementById("resp-portal-overdue-list");
    if (trkOvBox && trkOvList) {
        trkOvBox.style.display = overdueItems.length ? "block" : "none";
        if (trkOvCnt) trkOvCnt.textContent = String(overdueItems.length);
        trkOvList.innerHTML = overdueItems.map(i => renderSlateRowHtml(i, { isAdmin: false, canSelfFill, readOnly: false, showOwner: false, todayIst: todayIso, statusCls: "resp-member-status", delCls: "resp-member-del" })).join("");
    }

    const keys = items.filter(x => x && x.periodType === "key");
    const weeklies = items.filter(x => x && (!x.periodType || x.periodType === "weekly"));
    const dailies = items.filter(x => x && x.periodType === "daily");

    if (weeklyCount) weeklyCount.textContent = `${weeklies.length} ${weeklies.length === 1 ? "task" : "tasks"}`;
    if (dailyCount) dailyCount.textContent = `${dailies.length} ${dailies.length === 1 ? "row" : "rows"}`;

    // Populate clean READ-ONLY plain-slate summary on Today & Home
    const sumBadge = document.getElementById("home-resp-summary-badge");
    const sumWeekly = document.getElementById("home-resp-summary-weekly");
    const sumDailyTbody = document.getElementById("home-resp-summary-daily-tbody");
    const sumDailyBadge = document.getElementById("home-resp-daily-req-badge");
    if (sumBadge) sumBadge.textContent = `${doneCnt} / ${items.length} Done`;
    if (sumDailyBadge) {
        sumDailyBadge.textContent = dailyMandatory ? "MANDATORY" : "OPTIONAL";
        sumDailyBadge.className = `iu-req-badge ${dailyMandatory ? "is-mandatory" : "is-optional"}`;
    }
    if (sumWeekly) {
        const homeWeeklyAll = weeklies.concat(keys);
        sumWeekly.innerHTML = homeWeeklyAll.length
            ? homeWeeklyAll.map(i => renderSlateRowHtml(i, { readOnly: true, showOwner: false })).join("")
            : `<div class="iu-slate-empty">No weekly tasks added yet.</div>`;
    }
    if (sumDailyTbody) {
        sumDailyTbody.innerHTML = renderDailyTableRowsHtml(dailies, { readOnly: true, showOwner: false });
    }

    const opts = { isAdmin: false, canSelfFill, readOnly: false, showOwner: false, statusCls: "resp-member-status", delCls: "resp-member-del" };
    weeklyList.innerHTML = weeklies.length
        ? weeklies.map(i => renderSlateRowHtml(i, opts)).join("")
        : `<div class="iu-slate-empty">No weekly tasks added yet.${canSelfFill ? " Add your mandatory weekly task below." : ""}</div>`;
    if (keyWrap && keyList) {
        keyWrap.style.display = keys.length ? "block" : "none";
        keyList.innerHTML = keys.map(i => renderSlateRowHtml(i, opts)).join("");
    }
    dailyTbody.innerHTML = renderDailyTableRowsHtml(dailies, opts);

    document.querySelectorAll("#home-card-responsibilities .resp-member-status").forEach(sel => {
        sel.addEventListener("change", async () => {
            try {
                const json = await callWorkTimerAction({ action: "responsibility_save", id: sel.getAttribute("data-id"), status: sel.value });
                const pCtx = window._memberPortalContext || (window._memberPortalContext = {});
                if (Array.isArray(json.items)) pCtx.memberResponsibilities = json.items;
                renderMemberResponsibilitiesTab();
            } catch (err) {
                alert(err.message || "Could not update status.");
                renderMemberResponsibilitiesTab();
            }
        });
    });

    document.querySelectorAll("#home-card-responsibilities .resp-member-del").forEach(btn => {
        btn.addEventListener("click", async () => {
            if (!confirm("Delete this task?")) return;
            try {
                const json = await callWorkTimerAction({ action: "responsibility_delete", id: btn.getAttribute("data-id") });
                const pCtx = window._memberPortalContext || (window._memberPortalContext = {});
                if (Array.isArray(json.items)) pCtx.memberResponsibilities = json.items;
                renderMemberResponsibilitiesTab();
            } catch (err) {
                alert(err.message || "Could not delete task.");
            }
        });
    });
}

let _iuMtState = { memberId: null, group: "core" };

function fmtClockTimeIst(isoStr) {
    if (!isoStr) return "—";
    const ms = new Date(isoStr).getTime();
    if (!Number.isFinite(ms)) return "—";
    try {
        return new Date(ms).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true });
    } catch {
        return new Date(ms + 5.5 * 3600000).toISOString().slice(11, 16);
    }
}

function fmtDateTimeIstShort(isoStr) {
    if (!isoStr) return "—";
    const ms = new Date(isoStr).getTime();
    if (!Number.isFinite(ms)) return "—";
    const istIso = new Date(ms + 5.5 * 3600000).toISOString();
    const { dateLabel } = formatTaskDateParts(istIso.slice(0, 10));
    return `${dateLabel.slice(0, 6)}, ${fmtClockTimeIst(isoStr)}`;
}

function fmtDurationMins(mins) {
    const m = Math.max(0, Math.round(Number(mins) || 0));
    if (!m) return "0 min";
    const h = Math.floor(m / 60);
    const r = m % 60;
    return h ? (r ? `${h}h ${r}m` : `${h}h`) : `${r} min`;
}

function itemBelongsToAdminPerson(rec, person) {
    if (!rec || !person) return false;
    if (rec.memberId && rec.memberId === person.id) return true;
    const nm = String(person.name || "").trim().toLowerCase();
    return Boolean(!rec.memberId && nm && String(rec.memberName || "").trim().toLowerCase() === nm);
}

function renderAdminResponsibilitiesTab() {
    const kpiEl = document.getElementById("admin-resp-kpis");
    const memSel = document.getElementById("admin-resp-member");
    const filterMem = document.getElementById("admin-resp-filter-member");
    const listEl = document.getElementById("admin-resp-list");
    const dateInp = document.getElementById("admin-resp-date");
    if (!kpiEl || !listEl) return;
    if (dateInp && !dateInp.value) dateInp.value = getTodayIstIso();

    const people = getAllAdminPeopleList();
    if (memSel) {
        const prev = memSel.value;
        memSel.innerHTML = people.length
            ? people.map(p => `<option value="${escapeHtml(p.id)}" data-group="${p._group}">${escapeHtml(p.name)} (${escapeHtml(p._label)})</option>`).join("")
            : `<option value="">Add a member or volunteer first</option>`;
        if (prev && people.some(p => p.id === prev)) memSel.value = prev;
    }
    if (filterMem) {
        const prevF = filterMem.value || "all";
        filterMem.innerHTML = `<option value="all">All People</option>` +
            people.map(p => `<option value="${escapeHtml(p.id)}"${prevF === p.id ? " selected" : ""}>${escapeHtml(p.name)}</option>`).join("");
    }

    const items = Array.isArray(appTeamData.memberResponsibilities) ? appTeamData.memberResponsibilities : [];
    const q = (document.getElementById("admin-resp-search")?.value || "").trim().toLowerCase();
    const selMem = filterMem ? filterMem.value : "all";
    const selSt = document.getElementById("admin-resp-filter-status")?.value || "all";
    const todayIso = getTodayIstIso();

    const totalOverdueAll = items.filter(r => isRespItemOverdue(r, todayIso)).length;
    const totalWeeklyAll = items.filter(r => r && (!r.periodType || r.periodType === "weekly")).length;
    const weeklyDoneAll = items.filter(r => r && (!r.periodType || r.periodType === "weekly") && r.status === "done").length;
    const kraCountAll = people.filter(p => p.kraEnabled && p.kraTitle).length;

    kpiEl.innerHTML = `
        <div class="admin-summary-kpi"><span class="kpi-label">Team Members</span><span class="kpi-val">${people.length}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">With KRA Set</span><span class="kpi-val" style="color:#4338ca;">${kraCountAll}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Weekly Achieved</span><span class="kpi-val" style="color:#0f766e;">${weeklyDoneAll} / ${totalWeeklyAll}</span></div>
        <div class="admin-summary-kpi"><span class="kpi-label">Overdue Tasks</span><span class="kpi-val" style="color:#dc2626;">${totalOverdueAll}</span></div>
    `;

    const filteredPeople = people.filter(p => {
        if (selMem !== "all" && p.id !== selMem) return false;
        const pTasks = items.filter(r => itemBelongsToAdminPerson(r, p));
        const pWeeklies = pTasks.filter(r => !r.periodType || r.periodType === "weekly");
        const pOverdue = pTasks.filter(r => isRespItemOverdue(r, todayIso));
        if (selSt === "overdue" && pOverdue.length === 0) return false;
        if (selSt === "has_weekly" && pWeeklies.length === 0) return false;
        if (selSt === "has_kra" && !(p.kraEnabled && p.kraTitle)) return false;
        if (q) {
            const hay = `${p.name || ""} ${p._label || ""} ${p.kraTitle || ""} ${pTasks.map(t => t.title || "").join(" ")}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    const rowsHtml = filteredPeople.map(p => {
        const pTasks = items.filter(r => itemBelongsToAdminPerson(r, p));
        const pWeeklies = pTasks.filter(r => !r.periodType || r.periodType === "weekly");
        const pWkDone = pWeeklies.filter(r => r.status === "done").length;
        const pOverdue = pTasks.filter(r => isRespItemOverdue(r, todayIso));
        const kraCell = (p.kraEnabled && p.kraTitle)
            ? `<span class="member-kra-chip" style="margin-top:0;">🧭 ${escapeHtml(p.kraTitle)}</span>`
            : `<span class="iu-ov-cell-muted">—</span>`;
        const wkCell = pWeeklies.length
            ? `<div class="iu-ov-wk-summary">
                <span class="iu-ov-wk-pill${pWkDone === pWeeklies.length ? " is-done" : ""}">${pWkDone}/${pWeeklies.length} done</span>
                <span class="iu-ov-wk-preview" title="${escapeHtml(pWeeklies[0].title || "")}">${escapeHtml(pWeeklies[0].title || "")}${pWeeklies.length > 1 ? ` (+${pWeeklies.length - 1})` : ""}</span>
               </div>`
            : `<span class="iu-ov-cell-muted">No weekly tasks</span>`;
        const ovCell = pOverdue.length
            ? `<span class="iu-overdue-pill">${pOverdue.length} OVERDUE</span>`
            : `<span class="iu-ov-cell-muted">0</span>`;
        return `
            <tr class="iu-member-ov-row" data-mt-id="${escapeHtml(p.id)}" data-mt-group="${p._group}">
                <td>
                    <div class="iu-ov-name">${escapeHtml(p.name)}</div>
                    <div class="iu-ov-sub">${escapeHtml(p._label)}${p._group === "external" ? " • Volunteer" : " • Core"}</div>
                </td>
                <td>${kraCell}</td>
                <td>${wkCell}</td>
                <td>${ovCell}</td>
                <td style="text-align:right;white-space:nowrap;"><span style="font-size:0.74rem;font-weight:800;color:var(--primary);">Open →</span></td>
            </tr>
        `;
    }).join("");

    listEl.innerHTML = `
        <div class="iu-slate-box">
            <div class="iu-slate-table-wrap">
                <table class="iu-member-ov-table">
                    <thead>
                        <tr>
                            <th>Member</th>
                            <th>Key Responsibility Area</th>
                            <th>Weekly Tasks</th>
                            <th>Overdue Tasks</th>
                            <th style="text-align:right;">Sheet</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filteredPeople.length ? rowsHtml : `<tr><td colspan="5" class="iu-slate-empty" style="text-align:center;padding:22px;">No members match your filter.</td></tr>`}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    listEl.querySelectorAll(".iu-member-ov-row").forEach(tr => {
        tr.addEventListener("click", () => {
            openAdminMemberTrackerModal(tr.getAttribute("data-mt-id"), tr.getAttribute("data-mt-group"));
        });
    });

    // If drill-down modal is open for a member, keep it live-synced
    const mtModal = document.getElementById("iu-member-tracker-modal");
    if (mtModal && mtModal.style.display === "flex" && _iuMtState.memberId) {
        renderAdminMemberTrackerBody();
    }
}

function openAdminMemberTrackerModal(memberId, group) {
    ensureExternalCollections();
    const g = group === "external" ? "external" : "core";
    const pool = g === "external" ? appTeamData.externalMembers : (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []);
    const m = pool.find(x => x && x.id === memberId);
    const modal = document.getElementById("iu-member-tracker-modal");
    if (!m || !modal) return;

    _iuMtState = { memberId: m.id, group: g };
    renderAdminMemberTrackerBody();
    modal.style.display = "flex";
    if (typeof playClickSound === "function") playClickSound();
}

function closeAdminMemberTrackerModal() {
    const modal = document.getElementById("iu-member-tracker-modal");
    if (modal) modal.style.display = "none";
}

function renderAdminMemberTrackerBody() {
    const bodyEl = document.getElementById("iu-mt-body");
    const g = _iuMtState.group;
    const pool = g === "external" ? appTeamData.externalMembers : (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []);
    const m = pool.find(x => x && x.id === _iuMtState.memberId);
    if (!bodyEl || !m) return;

    const av = document.getElementById("iu-mt-avatar");
    if (av) {
        av.innerHTML = m.image ? `<img src="${escapeHtml(safeImgSrc(m.image))}" alt="${escapeHtml(m.name || "")}">` : (String(m.name || "?").trim().charAt(0).toUpperCase() || "?");
    }
    const titleEl = document.getElementById("iu-mt-title");
    if (titleEl) titleEl.textContent = m.name || "Member";
    const roleBadge = document.getElementById("iu-mt-role-badge");
    if (roleBadge) {
        roleBadge.textContent = g === "external" ? (m.role || "Volunteer") : "Core Committee";
        roleBadge.classList.toggle("is-ext", g === "external");
    }
    const kraChip = document.getElementById("iu-mt-kra-chip");
    if (kraChip) {
        const showKra = Boolean(m.kraEnabled && m.kraTitle);
        kraChip.style.display = showKra ? "inline-flex" : "none";
        kraChip.textContent = showKra ? `🧭 ${m.kraTitle}` : "";
    }

    const todayIso = getTodayIstIso();
    const allTasks = (Array.isArray(appTeamData.memberResponsibilities) ? appTeamData.memberResponsibilities : []).filter(r => itemBelongsToAdminPerson(r, m));
    const weeklies = allTasks.filter(r => !r.periodType || r.periodType === "weekly");
    const keys = allTasks.filter(r => r.periodType === "key");
    const dailies = allTasks.filter(r => r.periodType === "daily");
    const overdues = allTasks.filter(r => isRespItemOverdue(r, todayIso));
    const wkDone = weeklies.filter(r => r.status === "done").length;

    const wLogs = (Array.isArray(appTeamData.workLogs) ? appTeamData.workLogs : []).filter(w => itemBelongsToAdminPerson(w, m));
    const dUpdates = (Array.isArray(appTeamData.dailyUpdates) ? appTeamData.dailyUpdates : []).filter(u => itemBelongsToAdminPerson(u, m));
    const leaves = (Array.isArray(appTeamData.memberLeaves) ? appTeamData.memberLeaves : []).filter(l => itemBelongsToAdminPerson(l, m));
    const demPool = g === "external" ? appTeamData.externalDemerits : appTeamData.demerits;
    const autoDems = (Array.isArray(demPool) ? demPool : []).filter(d => d && d.isAuto && itemBelongsToAdminPerson(d, m));

    const dateSet = new Set();
    wLogs.forEach(w => { if (w && w.date) dateSet.add(String(w.date).slice(0, 10)); });
    dUpdates.forEach(u => { if (u && u.date) dateSet.add(String(u.date).slice(0, 10)); });
    leaves.forEach(l => { if (l && l.date) dateSet.add(String(l.date).slice(0, 10)); });
    dailies.forEach(d => dateSet.add(getTaskIsoDate(d)));
    autoDems.forEach(d => { if (d && d.date) dateSet.add(String(d.date).slice(0, 10)); });
    const dates = [...dateSet].filter(Boolean).sort((a, b) => b.localeCompare(a));

    const dayRowsHtml = dates.length ? dates.map(dt => {
        const { dateLabel, dayLabel } = formatTaskDateParts(dt);
        const dayTargets = dailies.filter(d => getTaskIsoDate(d) === dt);
        const dayLogs = wLogs.filter(w => String(w.date || "").slice(0, 10) === dt);
        const dayUpd = dUpdates.find(u => String(u.date || "").slice(0, 10) === dt) || null;
        const dayLeave = leaves.find(l => String(l.date || "").slice(0, 10) === dt) || null;
        const dayAutos = autoDems.filter(d => String(d.date || "").slice(0, 10) === dt);

        const targetCell = dayTargets.length
            ? dayTargets.map(t => `<div style="margin-bottom:3px;"><strong>${escapeHtml(t.title)}</strong> <span class="${t.status === "done" ? "iu-mt-badge-achieved" : (isRespItemOverdue(t, todayIso) ? "iu-overdue-pill" : "iu-mt-badge-pending")}">${t.status === "done" ? "Done" : (isRespItemOverdue(t, todayIso) ? "OVERDUE" : "Pending")}</span></div>`).join("")
            : `<span class="iu-ov-cell-muted">—</span>`;

        const clockCell = dayLogs.length
            ? dayLogs.map(w => `<div style="white-space:nowrap;">${escapeHtml(fmtClockTimeIst(w.startedAt))} → ${w.endedAt ? escapeHtml(fmtClockTimeIst(w.endedAt)) : "<em>Active</em>"}</div>`).join("")
            : `<span class="iu-ov-cell-muted">—</span>`;

        const totalMins = dayLogs.reduce((acc, w) => acc + (Number(w.durationMinutes) || 0), 0);
        const timeCell = dayLogs.length ? `<strong>${escapeHtml(fmtDurationMins(totalMins))}</strong>` : `<span class="iu-ov-cell-muted">—</span>`;

        const workParts = [];
        if (dayLeave) workParts.push(`<span class="iu-mt-badge-leave">🏖️ Leave${dayLeave.reason ? `: ${escapeHtml(dayLeave.reason)}` : ""}</span>`);
        if (dayUpd && dayUpd.summary) workParts.push(`<div><strong>Daily Update:</strong> ${escapeHtml(dayUpd.summary)}</div>`);
        dayLogs.forEach(w => { if (w.summary) workParts.push(`<div style="color:var(--text-secondary);"><strong>Timer Note:</strong> ${escapeHtml(w.summary)}</div>`); });
        dayAutos.forEach(d => workParts.push(`<div class="iu-mt-badge-auto">-1 Auto: ${escapeHtml(d.isOverduePenalty ? "Overdue task" : "Missed 24h update")}</div>`));
        const workCell = workParts.length ? workParts.join("") : `<span class="iu-ov-cell-muted">—</span>`;

        const subAt = dayUpd && dayUpd.submittedAt
            ? escapeHtml(fmtDateTimeIstShort(dayUpd.submittedAt))
            : (dayLogs[0] && dayLogs[0].endedAt ? escapeHtml(fmtDateTimeIstShort(dayLogs[0].endedAt)) : "—");

        return `
            <tr>
                <td style="white-space:nowrap;"><strong>${escapeHtml(dateLabel)}</strong><div style="font-size:0.7rem;color:var(--text-muted);">${escapeHtml(dayLabel)}</div></td>
                <td>${targetCell}</td>
                <td>${clockCell}</td>
                <td style="white-space:nowrap;">${timeCell}</td>
                <td style="min-width:210px;">${workCell}</td>
                <td style="white-space:nowrap;font-size:0.74rem;color:var(--text-muted);">${subAt}</td>
            </tr>
        `;
    }).join("") : `<tr><td colspan="6" class="iu-slate-empty" style="text-align:center;padding:18px;">No daily logs, updates, leaves, or daily tasks recorded yet.</td></tr>`;

    const weeklyRowsHtml = weeklies.concat(keys).length ? weeklies.concat(keys).map(r => {
        const isOv = isRespItemOverdue(r, todayIso);
        const hasTd = /^\d{4}-\d{2}-\d{2}$/.test(String(r.targetDate || "").trim());
        const typeLbl = r.periodType === "key" ? "Key" : (r.weekLabel || "Weekly");
        return `
            <tr>
                <td style="white-space:nowrap;font-size:0.74rem;font-weight:700;color:#0f766e;">${escapeHtml(typeLbl)}</td>
                <td>
                    ${isOv ? `<span class="iu-overdue-pill" style="margin-right:4px;">OVERDUE</span>` : ""}
                    <strong style="${r.status === "done" ? "text-decoration:line-through;opacity:0.65;" : ""}">${escapeHtml(r.title)}</strong>
                </td>
                <td style="white-space:nowrap;"><input type="date" class="iu-admin-due-input mt-due-inp" data-id="${escapeHtml(r.id)}" value="${hasTd ? escapeHtml(String(r.targetDate).trim()) : ""}"></td>
                <td style="white-space:nowrap;">
                    <div style="display:flex;align-items:center;gap:5px;">
                        <select class="resp-status-select mt-status-sel" data-id="${escapeHtml(r.id)}">
                            <option value="pending"${r.status === "pending" ? " selected" : ""}>Pending</option>
                            <option value="in_progress"${r.status === "in_progress" ? " selected" : ""}>In Progress</option>
                            <option value="done"${r.status === "done" ? " selected" : ""}>Achieved ✓</option>
                        </select>
                        <button type="button" class="iu-admin-overdue-btn mt-overdue-btn${r.overdueFlag ? " is-active" : ""}" data-id="${escapeHtml(r.id)}">${r.overdueFlag ? "Overdue ✓" : "Overdue"}</button>
                        <button type="button" class="iu-slate-del-btn mt-del-btn" data-id="${escapeHtml(r.id)}" title="Delete">&times;</button>
                    </div>
                </td>
            </tr>
        `;
    }).join("") : `<tr><td colspan="4" class="iu-slate-empty">No weekly goals assigned yet.</td></tr>`;

    bodyEl.innerHTML = `
        ${m.kraEnabled && (m.kraTitle || m.kraSummary) ? `
            <div class="iu-kra-card">
                <div class="iu-kra-head"><span class="iu-kra-badge">KEY RESPONSIBILITY AREA</span><strong class="iu-kra-title">${escapeHtml(m.kraTitle || "Overall Responsibility")}</strong></div>
                ${m.kraSummary ? `<p class="iu-kra-summary">${escapeHtml(m.kraSummary)}</p>` : ""}
            </div>` : ""}

        ${overdues.length ? `
            <div class="iu-slate-box iu-overdue-box">
                <div class="iu-slate-head iu-overdue-head">
                    <div style="display:flex;align-items:center;gap:7px;">
                        <span class="iu-slate-title" style="color:#dc2626;">⚠️ Overdue Tasks (${overdues.length})</span>
                        <button type="button" class="iu-info-i-btn" id="btn-mt-ov-info" title="Overdue penalty policy">i</button>
                    </div>
                    <span class="iu-slate-meta" style="color:#dc2626;">-1 Daily per task</span>
                </div>
                <div id="mt-ov-info-pop" class="home-inline-help iu-overdue-info-pop" style="display:none;margin:8px 10px;">
                    Each additional day overdue adds <strong>-1 negative point</strong> (separate from the daily 24-hour update). Mark <strong>Achieved</strong> or extend the <strong>Due Date</strong> below to stop it.
                </div>
                <div class="iu-slate-rows">${overdues.map(o => `<div class="iu-slate-row"><div class="iu-slate-row-main"><span class="iu-overdue-pill">OVERDUE</span><span class="iu-slate-row-text">${escapeHtml(o.title)}</span></div><span class="iu-slate-meta">${o.targetDate ? `Due ${escapeHtml(formatTaskDateParts(o.targetDate).dateLabel)}` : "Flagged manually"}</span></div>`).join("")}</div>
            </div>` : ""}

        <!-- Week-Wise Goals -->
        <div class="iu-slate-box">
            <div class="iu-slate-head">
                <div style="display:flex;align-items:center;gap:8px;">
                    <span class="iu-slate-title">📅 Week-Wise Goals</span>
                    <span class="iu-ov-wk-pill${weeklies.length && wkDone === weeklies.length ? " is-done" : ""}">${wkDone} / ${weeklies.length} Achieved</span>
                </div>
            </div>
            <div class="iu-slate-table-wrap">
                <table class="iu-mt-daily-table">
                    <thead><tr><th>Week / Type</th><th>Goal / Target</th><th>Due Date</th><th>Achieved?</th></tr></thead>
                    <tbody>${weeklyRowsHtml}</tbody>
                </table>
            </div>
            <form id="mt-quick-add-form" onsubmit="return false;" class="iu-slate-quickadd">
                <select id="mt-qa-type" class="iu-slate-inp is-sel"><option value="weekly">Weekly</option><option value="daily">Daily</option><option value="key">Key</option></select>
                <input type="text" id="mt-qa-week" class="iu-slate-inp is-sm" placeholder="Week (opt.)">
                <input type="date" id="mt-qa-date" class="iu-slate-inp is-date" style="display:none;" value="${todayIso}">
                <input type="text" id="mt-qa-title" class="iu-slate-inp is-grow" placeholder="Add task for ${escapeHtml(m.name)}..." required>
                <input type="date" id="mt-qa-due" class="iu-slate-inp is-date" title="Optional due date">
                <button type="submit" class="btn btn-primary btn-sm" style="background:#0f766e;border-color:#0f766e;font-weight:800;">+ Add</button>
            </form>
        </div>

        <!-- Day-to-Day Sheet -->
        <div class="iu-slate-box">
            <div class="iu-slate-head">
                <span class="iu-slate-title">📆 Day-to-Day Sheet (Clock-In/Out, Time, Work Done &amp; Target)</span>
                <span class="iu-slate-meta">${dates.length} ${dates.length === 1 ? "day" : "days"}</span>
            </div>
            <div class="iu-slate-table-wrap">
                <table class="iu-mt-daily-table">
                    <thead>
                        <tr>
                            <th>Date &amp; Day</th>
                            <th>Assigned Target</th>
                            <th>Clock-In / Out</th>
                            <th>Total Time</th>
                            <th>Work Done / Daily Update</th>
                            <th>Submitted At</th>
                        </tr>
                    </thead>
                    <tbody>${dayRowsHtml}</tbody>
                </table>
            </div>
        </div>
    `;

    bodyEl.querySelector("#btn-mt-ov-info")?.addEventListener("click", () => {
        const p = bodyEl.querySelector("#mt-ov-info-pop");
        if (p) p.style.display = p.style.display === "none" ? "block" : "none";
    });
    const qaType = bodyEl.querySelector("#mt-qa-type");
    qaType?.addEventListener("change", () => {
        const isD = qaType.value === "daily";
        bodyEl.querySelector("#mt-qa-date").style.display = isD ? "" : "none";
        bodyEl.querySelector("#mt-qa-week").style.display = isD ? "none" : "";
    });
    bodyEl.querySelector("#mt-quick-add-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = (bodyEl.querySelector("#mt-qa-title")?.value || "").trim();
        if (!title) return;
        const pType = qaType?.value || "weekly";
        const ts = new Date().toISOString();
        if (!Array.isArray(appTeamData.memberResponsibilities)) appTeamData.memberResponsibilities = [];
        appTeamData.memberResponsibilities.unshift({
            id: "resp-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
            memberId: m.id,
            memberName: m.name,
            memberGroup: g,
            title,
            periodType: pType,
            weekLabel: pType === "daily" ? "" : (bodyEl.querySelector("#mt-qa-week")?.value || "").trim(),
            ...(pType === "daily" ? { taskDate: (bodyEl.querySelector("#mt-qa-date")?.value || todayIso) } : {}),
            ...((bodyEl.querySelector("#mt-qa-due")?.value || "").trim() ? { targetDate: bodyEl.querySelector("#mt-qa-due").value.trim() } : {}),
            status: "pending",
            createdBy: "admin",
            createdAt: ts,
            updatedAt: ts
        });
        m.responsibilitiesEnabled = true;
        saveTeamData();
        renderAdminResponsibilitiesTab();
    });
    bodyEl.querySelectorAll(".mt-status-sel").forEach(sel => {
        sel.addEventListener("change", () => {
            const t = appTeamData.memberResponsibilities.find(x => x && x.id === sel.getAttribute("data-id"));
            if (!t) return;
            t.status = sel.value;
            t.updatedAt = new Date().toISOString();
            saveTeamData();
            renderAdminResponsibilitiesTab();
        });
    });
    bodyEl.querySelectorAll(".mt-due-inp").forEach(inp => {
        inp.addEventListener("change", () => {
            const t = appTeamData.memberResponsibilities.find(x => x && x.id === inp.getAttribute("data-id"));
            if (!t) return;
            t.targetDate = (inp.value || "").trim();
            if (t.targetDate && t.targetDate >= todayIso) { t.overdueFlag = false; t.overdueSince = ""; }
            t.updatedAt = new Date().toISOString();
            saveTeamData();
            renderAdminResponsibilitiesTab();
        });
    });
    bodyEl.querySelectorAll(".mt-overdue-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const t = appTeamData.memberResponsibilities.find(x => x && x.id === btn.getAttribute("data-id"));
            if (!t) return;
            t.overdueFlag = !t.overdueFlag;
            t.overdueSince = t.overdueFlag ? todayIso : "";
            t.updatedAt = new Date().toISOString();
            saveTeamData();
            renderAdminResponsibilitiesTab();
        });
    });
    bodyEl.querySelectorAll(".mt-del-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            if (!confirm("Delete this task?")) return;
            const id = btn.getAttribute("data-id");
            appTeamData.memberResponsibilities = appTeamData.memberResponsibilities.filter(x => !(x && x.id === id));
            saveTeamData();
            renderAdminResponsibilitiesTab();
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-toggle-resp-assign")?.addEventListener("click", () => {
        const p = document.getElementById("admin-resp-assign-panel");
        if (p) p.style.display = p.style.display === "none" ? "block" : "none";
    });
    document.getElementById("btn-close-resp-assign")?.addEventListener("click", () => {
        const p = document.getElementById("admin-resp-assign-panel");
        if (p) p.style.display = "none";
    });
    document.getElementById("btn-close-mt-modal")?.addEventListener("click", closeAdminMemberTrackerModal);
    document.getElementById("iu-member-tracker-modal")?.addEventListener("click", (e) => {
        if (e.target && e.target.id === "iu-member-tracker-modal") closeAdminMemberTrackerModal();
    });
    document.getElementById("btn-mt-edit-person")?.addEventListener("click", () => {
        if (_iuMtState.memberId && typeof openUnifiedEditPersonDrawer === "function") {
            openUnifiedEditPersonDrawer(_iuMtState.memberId, _iuMtState.group);
        }
    });
    document.getElementById("btn-mt-preview-portal")?.addEventListener("click", () => {
        if (_iuMtState.memberId) openAdminPortalPreview(_iuMtState.memberId, _iuMtState.group);
    });
    document.getElementById("btn-mt-guide-doc")?.addEventListener("click", () => {
        if (_iuMtState.memberId) openAdminGuideModal(_iuMtState.memberId, _iuMtState.group);
    });
});

if (typeof renderMemberPortal === "function") {
    const _prevRenderMemberPortalResp = renderMemberPortal;
    renderMemberPortal = function() {
        _prevRenderMemberPortalResp();
        renderMemberResponsibilitiesTab();
    };
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-admin-dc-global-pause")?.addEventListener("click", () => {
        const nextPaused = !Boolean(appTeamData.dailyCheckinGlobalPaused);
        appTeamData.dailyCheckinGlobalPaused = nextPaused;
        if (!nextPaused) {
            // Grace day: resuming today starts counting from tomorrow
            appTeamData.dailyCheckinResumedAt = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
        }
        saveTeamData();
        renderAdminDailyCheckinsTab();
        if (typeof playClickSound === "function") playClickSound();
    });

    document.getElementById("admin-resp-search")?.addEventListener("input", renderAdminResponsibilitiesTab);
    document.getElementById("admin-resp-filter-member")?.addEventListener("change", renderAdminResponsibilitiesTab);
    document.getElementById("admin-resp-filter-status")?.addEventListener("change", renderAdminResponsibilitiesTab);

    const adminRespTypeSel = document.getElementById("admin-resp-type");
    const syncAdminRespTypeFields = () => {
        const isDaily = adminRespTypeSel && adminRespTypeSel.value === "daily";
        const dWrap = document.getElementById("admin-resp-date-wrap");
        const wWrap = document.getElementById("admin-resp-week-wrap");
        if (dWrap) dWrap.style.display = isDaily ? "" : "none";
        if (wWrap) wWrap.style.display = isDaily ? "none" : "";
    };
    adminRespTypeSel?.addEventListener("change", syncAdminRespTypeFields);
    syncAdminRespTypeFields();

    document.getElementById("admin-resp-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const memId = document.getElementById("admin-resp-member")?.value || "";
        const person = getAllAdminPeopleList().find(p => p.id === memId);
        const title = (document.getElementById("admin-resp-title")?.value || "").trim();
        const fb = document.getElementById("admin-resp-feedback");
        if (!person || !title) return;
        const rawType = document.getElementById("admin-resp-type")?.value || "weekly";
        const periodType = ["weekly", "daily", "key"].includes(rawType) ? rawType : "weekly";
        const weekLabel = periodType === "daily" ? "" : (document.getElementById("admin-resp-week")?.value || "").trim();
        const taskDate = periodType === "daily" ? ((document.getElementById("admin-resp-date")?.value || "").trim() || getTodayIstIso()) : "";
        const targetDate = (document.getElementById("admin-resp-target-date")?.value || "").trim();
        const notes = (document.getElementById("admin-resp-notes")?.value || "").trim();
        const autoEnable = Boolean(document.getElementById("admin-resp-auto-enable")?.checked);
        const ts = new Date().toISOString();

        if (!Array.isArray(appTeamData.memberResponsibilities)) appTeamData.memberResponsibilities = [];
        appTeamData.memberResponsibilities.unshift({
            id: "resp-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
            memberId: person.id,
            memberName: person.name,
            memberGroup: person._group,
            title,
            periodType,
            weekLabel,
            ...(taskDate ? { taskDate } : {}),
            ...(targetDate ? { targetDate } : {}),
            notes,
            status: "pending",
            createdBy: "admin",
            createdAt: ts,
            updatedAt: ts
        });

        if (autoEnable) {
            const arr = person._group === "external" ? appTeamData.externalMembers : appTeamData.committeeMembers;
            const rawMem = Array.isArray(arr) ? arr.find(x => x && x.id === person.id) : null;
            if (rawMem) rawMem.responsibilitiesEnabled = true;
        }

        document.getElementById("admin-resp-title").value = "";
        const notesInp = document.getElementById("admin-resp-notes");
        if (notesInp) notesInp.value = "";
        const tdInp = document.getElementById("admin-resp-target-date");
        if (tdInp) tdInp.value = "";
        saveTeamData();
        renderAdminResponsibilitiesTab();
        if (fb) {
            fb.style.display = "block";
            fb.style.color = "#059669";
            fb.textContent = `✓ Assigned to ${person.name}!`;
            setTimeout(() => { fb.style.display = "none"; }, 3000);
        }
    });

    document.getElementById("resp-self-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = (document.getElementById("resp-self-title")?.value || "").trim();
        const fb = document.getElementById("resp-self-feedback");
        if (!title) return;
        const btn = document.getElementById("btn-resp-self-add");
        if (btn) btn.disabled = true;
        try {
            const json = await callWorkTimerAction({
                action: "responsibility_save",
                title,
                periodType: document.getElementById("resp-self-type")?.value || "weekly",
                weekLabel: (document.getElementById("resp-self-week")?.value || "").trim(),
                status: "pending"
            });
            const ctx = window._memberPortalContext || (window._memberPortalContext = {});
            if (Array.isArray(json.items)) ctx.memberResponsibilities = json.items;
            document.getElementById("resp-self-title").value = "";
            if (fb) { fb.style.display = "block"; fb.style.color = "#059669"; fb.textContent = "✓ Added to weekly slate!"; setTimeout(() => { fb.style.display = "none"; }, 3000); }
            renderMemberResponsibilitiesTab();
        } catch (err) {
            if (fb) { fb.style.display = "block"; fb.style.color = "#dc2626"; fb.textContent = `❌ ${err.message}`; }
        } finally {
            if (btn) btn.disabled = false;
        }
    });

    document.getElementById("resp-daily-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = (document.getElementById("resp-daily-title")?.value || "").trim();
        const taskDate = (document.getElementById("resp-daily-date")?.value || "").trim() || getTodayIstIso();
        const fb = document.getElementById("resp-self-feedback");
        if (!title) return;
        const btn = document.getElementById("btn-resp-daily-add");
        if (btn) btn.disabled = true;
        try {
            const json = await callWorkTimerAction({
                action: "responsibility_save",
                title,
                periodType: "daily",
                taskDate,
                status: "pending"
            });
            const ctx = window._memberPortalContext || (window._memberPortalContext = {});
            if (Array.isArray(json.items)) ctx.memberResponsibilities = json.items;
            document.getElementById("resp-daily-title").value = "";
            if (fb) { fb.style.display = "block"; fb.style.color = "#059669"; fb.textContent = "✓ Added to daily task table!"; setTimeout(() => { fb.style.display = "none"; }, 3000); }
            renderMemberResponsibilitiesTab();
        } catch (err) {
            if (fb) { fb.style.display = "block"; fb.style.color = "#dc2626"; fb.textContent = `❌ ${err.message}`; }
        } finally {
            if (btn) btn.disabled = false;
        }
    });
});


/* ==========================================================================
   ADMIN READ-ONLY MEMBER / VOLUNTEER PORTAL PREVIEW MODAL
   ========================================================================== */
let _iuPvState = { member: null, group: "core", activeTab: "home" };

function buildPreviewMemberDraftFromDrawer() {
    const id = (document.getElementById("iu-ep-id")?.value || "").trim();
    const g = document.getElementById("iu-ep-group")?.value === "external" ? "external" : "core";
    const pool = g === "external" ? appTeamData.externalMembers : (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []);
    const base = pool.find(x => x && x.id === id);
    if (!base) return null;
    const vaultOverrides = {};
    document.querySelectorAll("#iu-ep-vault-overrides select[data-ep-vault-key]").forEach(sel => {
        const k = sel.getAttribute("data-ep-vault-key");
        if (sel.value === "show") vaultOverrides[k] = true;
        else if (sel.value === "hide") vaultOverrides[k] = false;
    });
    const rawLeave = document.getElementById("iu-ep-leave-limit")?.value;
    const rawTerm = document.getElementById("iu-ep-term-limit")?.value;
    return {
        ...base,
        name: (document.getElementById("iu-ep-name")?.value || "").trim() || base.name,
        role: g === "external" ? ((document.getElementById("iu-ep-role")?.value || "").trim() || base.role) : base.role,
        desc: g === "core" ? ((document.getElementById("iu-ep-role")?.value || "").trim() || base.desc) : base.desc,
        offerLetterUrl: (document.getElementById("iu-ep-offer-url")?.value || "").trim(),
        offerLockOverride: document.getElementById("iu-ep-offer-lock")?.value || "inherit",
        offerMinPointsOverride: (document.getElementById("iu-ep-offer-min-pts")?.value || "") !== "" ? Math.max(0, parseInt(document.getElementById("iu-ep-offer-min-pts").value, 10) || 0) : null,
        vaultOverrides,
        workTimerEnabled: Boolean(document.getElementById("iu-ep-work-timer")?.checked),
        dailyCheckinEnabled: Boolean(document.getElementById("iu-ep-daily-checkin")?.checked),
        responsibilitiesEnabled: Boolean(document.getElementById("iu-ep-resp-enabled")?.checked),
        responsibilitiesSelfFill: Boolean(document.getElementById("iu-ep-resp-selffill")?.checked),
        dailyTaskMandatory: Boolean(document.getElementById("iu-ep-daily-task-mandatory")?.checked),
        kraEnabled: Boolean(document.getElementById("iu-ep-kra-enabled")?.checked),
        kraTitle: (document.getElementById("iu-ep-kra-title")?.value || "").trim().slice(0, 120),
        kraSummary: (document.getElementById("iu-ep-kra-summary")?.value || "").trim().slice(0, 500),
        monthlyLeaveLimit: Number.isFinite(parseInt(rawLeave, 10)) ? Math.max(0, Math.min(31, parseInt(rawLeave, 10))) : 7,
        terminationDemeritLimit: Number.isFinite(parseInt(rawTerm, 10)) ? Math.max(1, Math.min(999, parseInt(rawTerm, 10))) : 32
    };
}

function renderAdminPortalPreviewContent() {
    const sb = document.getElementById("iu-pv-sidebar");
    const main = document.getElementById("iu-pv-main");
    const m = _iuPvState.member;
    const g = _iuPvState.group;
    if (!sb || !main || !m) return;

    const isExt = g === "external";
    const wtOn = Boolean(m.workTimerEnabled);
    const dcOn = Boolean(m.dailyCheckinEnabled);
    const respOn = Boolean(m.responsibilitiesEnabled);
    const selfFill = Boolean(m.responsibilitiesSelfFill);
    const dailyMand = Boolean(m.dailyTaskMandatory);
    const anyTracker = wtOn || dcOn || respOn;
    const leaveMax = Number.isFinite(Number(m.monthlyLeaveLimit)) ? Number(m.monthlyLeaveLimit) : 7;
    const termLim = Number.isFinite(Number(m.terminationDemeritLimit)) && Number(m.terminationDemeritLimit) >= 1 ? Number(m.terminationDemeritLimit) : 32;
    const pts = typeof getMemberPointsForGroup === "function" ? getMemberPointsForGroup(m, g) : 0;
    const neg = typeof getMemberNegativeTotal === "function" ? getMemberNegativeTotal(m, g) : 0;
    const warn = typeof getMemberWarningCount === "function" ? getMemberWarningCount(m, g) : 0;

    if (!anyTracker && _iuPvState.activeTab === "tracker") _iuPvState.activeTab = "home";
    if (isExt && _iuPvState.activeTab === "leaderboard") _iuPvState.activeTab = "home";

    const items = (Array.isArray(appTeamData.memberResponsibilities) ? appTeamData.memberResponsibilities : [])
        .filter(r => r && (r.memberId === m.id || (!r.memberId && String(r.memberName || "").trim().toLowerCase() === String(m.name || "").trim().toLowerCase())));
    const weeklies = items.filter(x => !x.periodType || x.periodType === "weekly");
    const keys = items.filter(x => x.periodType === "key");
    const dailies = items.filter(x => x.periodType === "daily");
    const overdues = items.filter(x => isRespItemOverdue(x));
    const doneCnt = items.filter(x => x.status === "done").length;
    const kraHtml = (m.kraEnabled && (m.kraTitle || m.kraSummary))
        ? `<div class="iu-kra-card"><div class="iu-kra-head"><span class="iu-kra-badge">KEY RESPONSIBILITY AREA</span><strong class="iu-kra-title">${escapeHtml(m.kraTitle || "Overall Responsibility")}</strong></div>${m.kraSummary ? `<p class="iu-kra-summary">${escapeHtml(m.kraSummary)}</p>` : ""}</div>`
        : "";
    const pvHeaderChips = (m.kraEnabled && (m.kraTitle || m.kraSummary)) || overdues.length
        ? `<div class="member-header-chips-row" style="margin-bottom:2px;">
            ${(m.kraEnabled && (m.kraTitle || m.kraSummary)) ? `<button type="button" class="member-kra-chip is-clickable" id="iu-pv-kra-chip" aria-expanded="false">🧭 Key Responsibility Area: ${escapeHtml(m.kraTitle || "View Details")} ▾</button>` : ""}
            ${overdues.length ? `<button type="button" class="member-overdue-chip is-clickable" id="iu-pv-ov-chip" aria-expanded="false">⚠️ Overdue Things (${overdues.length}) · -1 Daily ▾</button>` : ""}
           </div>
           <div id="iu-pv-kra-panel" class="member-header-expand-panel is-kra" style="display:none;margin-top:4px;">${kraHtml}</div>
           <div id="iu-pv-ov-panel" class="member-header-expand-panel is-overdue" style="display:none;margin-top:4px;">
             <div style="font-size:0.76rem;color:#7f1d1d;margin-bottom:6px;"><strong>-1 Daily:</strong> Separate from the daily 24-hour activity log. Complete the task and/or contact Admin to set a new target date.</div>
             <div class="iu-slate-rows" style="background:var(--bg-white);border-radius:8px;overflow:hidden;border:1px solid rgba(220,38,38,0.22);">${overdues.map(i => renderSlateRowHtml(i, { readOnly: true })).join("")}</div>
           </div>`
        : "";
    const overdueHtml = overdues.length
        ? `<div class="iu-slate-box iu-overdue-box"><div class="iu-slate-head iu-overdue-head"><div style="display:flex;align-items:center;gap:7px;"><span class="iu-slate-title" style="color:#dc2626;">⚠️ Overdue Tasks</span><span class="iu-req-badge is-mandatory">${overdues.length}</span><span class="iu-info-i-btn" title="Each extra day overdue adds -1 (separate from daily activity log). Complete or ask Admin to update target date.">i</span></div></div><div class="iu-slate-rows">${overdues.map(i => renderSlateRowHtml(i, { readOnly: true })).join("")}</div></div>`
        : "";

    const btnCls = (t) => `iu-pv-sb-btn${_iuPvState.activeTab === t ? " active" : ""}`;
    sb.innerHTML = `
        <div class="iu-pv-sb-group">Home</div>
        <button type="button" class="${btnCls("home")}" data-pv-tab="home">🏠 Today &amp; Home</button>
        ${anyTracker ? `<div class="iu-pv-sb-group">Work &amp; Tracking</div><button type="button" class="${btnCls("tracker")}" data-pv-tab="tracker">📋 Daily &amp; Weekly Tracker</button>` : ""}
        ${!isExt ? `<div class="iu-pv-sb-group">Community</div><button type="button" class="${btnCls("leaderboard")}" data-pv-tab="leaderboard">🏆 Team Leaderboard</button>` : ""}
        <div class="iu-pv-sb-group">Account</div>
        <button type="button" class="${btnCls("vault")}" data-pv-tab="vault">💎 Career Vault</button>
        <button type="button" class="${btnCls("accountability")}" data-pv-tab="accountability">⚖️ Accountability</button>
    `;
    sb.querySelectorAll("[data-pv-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
            _iuPvState.activeTab = btn.getAttribute("data-pv-tab");
            renderAdminPortalPreviewContent();
        });
    });

    if (_iuPvState.activeTab === "home") {
        main.innerHTML = `
            ${pvHeaderChips}
            ${(wtOn || dcOn) ? `<div class="iu-pv-comp-bar"><strong>COMPULSORY:</strong> Complete enabled tracking actions daily. Missing costs <strong>-1</strong> negative point. Full guidelines are under <strong>Accountability</strong>.</div>` : ""}
            ${overdueHtml}
            ${(wtOn || dcOn) ? `
                <div class="iu-slate-grid" style="margin-top:0;">
                    ${wtOn ? `<div class="iu-pv-card"><div style="display:flex;justify-content:space-between;align-items:center;"><strong>⏱ Clock-In / Clock-Out</strong><span class="iu-req-badge is-mandatory">COMPULSORY</span></div><div style="font-size:1.35rem;font-weight:900;font-variant-numeric:tabular-nums;margin:8px 0;">00:00:00</div><span style="font-size:0.74rem;color:var(--text-muted);">Live session timer button visible here.</span></div>` : ""}
                    ${dcOn ? `<div class="iu-pv-card"><div style="display:flex;justify-content:space-between;align-items:center;"><strong>📅 24-Hour Work Update</strong><span class="iu-req-badge is-mandatory">COMPULSORY</span></div><div style="font-size:0.78rem;font-weight:800;color:#b45309;margin:6px 0;">Deadline: 12:00 AM IST tonight</div><span style="font-size:0.74rem;color:var(--text-muted);">Quick submit box &amp; live countdown shown here.</span></div>` : ""}
                </div>
            ` : ""}
            ${respOn ? `
                <div class="iu-pv-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                        <strong>🎯 Tasks Summary (Read-Only on Home)</strong>
                        <span style="font-size:0.72rem;font-weight:800;color:#0f766e;">${doneCnt} / ${items.length} Done</span>
                    </div>
                    <div class="iu-slate-grid" style="margin-top:0;">
                        <div class="iu-slate-box">
                            <div class="iu-slate-head"><span class="iu-slate-title">Weekly Tasks</span><span class="iu-req-badge is-mandatory">MANDATORY</span></div>
                            <div class="iu-slate-rows">${weeklies.concat(keys).length ? weeklies.concat(keys).map(i => renderSlateRowHtml(i, { readOnly: true })).join("") : `<div class="iu-slate-empty">No weekly tasks yet.</div>`}</div>
                        </div>
                        <div class="iu-slate-box">
                            <div class="iu-slate-head"><span class="iu-slate-title">Daily Tasks</span><span class="iu-req-badge ${dailyMand ? "is-mandatory" : "is-optional"}">${dailyMand ? "MANDATORY" : "OPTIONAL"}</span></div>
                            <div class="iu-slate-table-wrap"><table class="iu-slate-table"><thead><tr><th>Date</th><th>Day</th><th>Task</th></tr></thead><tbody>${renderDailyTableRowsHtml(dailies, { readOnly: true })}</tbody></table></div>
                        </div>
                    </div>
                </div>
            ` : ""}
            <div class="iu-pv-card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <span style="font-size:0.8rem;color:var(--text-secondary);font-weight:600;">Signed in as <strong>${escapeHtml(m.name)}</strong> (${escapeHtml(isExt ? (m.role || "Volunteer") : (m.desc || "Core Committee"))})</span>
                <div style="display:flex;gap:6px;">
                    <span class="btn-roster-pill">💎 Career Vault</span>
                    ${!isExt ? `<span class="btn-roster-pill">🏆 Team Leaderboard</span>` : `<span style="font-size:0.7rem;color:var(--text-muted);font-style:italic;">Leaderboard hidden for Volunteers</span>`}
                </div>
            </div>
        `;
        main.querySelector("#iu-pv-kra-chip")?.addEventListener("click", (e) => {
            const p = main.querySelector("#iu-pv-kra-panel");
            const o = main.querySelector("#iu-pv-ov-panel");
            if (o) o.style.display = "none";
            main.querySelector("#iu-pv-ov-chip")?.setAttribute("aria-expanded", "false");
            if (p) {
                const open = p.style.display === "none" || !p.style.display;
                p.style.display = open ? "block" : "none";
                e.currentTarget.setAttribute("aria-expanded", open ? "true" : "false");
            }
        });
        main.querySelector("#iu-pv-ov-chip")?.addEventListener("click", (e) => {
            const p = main.querySelector("#iu-pv-ov-panel");
            const k = main.querySelector("#iu-pv-kra-panel");
            if (k) k.style.display = "none";
            main.querySelector("#iu-pv-kra-chip")?.setAttribute("aria-expanded", "false");
            if (p) {
                const open = p.style.display === "none" || !p.style.display;
                p.style.display = open ? "block" : "none";
                e.currentTarget.setAttribute("aria-expanded", open ? "true" : "false");
            }
        });
        return;
    }

    if (_iuPvState.activeTab === "tracker") {
        main.innerHTML = `
            ${wtOn ? `<div class="iu-pv-card"><strong>⏱ Work Timer &amp; Session Log</strong><div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">Enabled — records server start/end timestamps &amp; completed work summary.</div></div>` : ""}
            ${dcOn ? `<div class="iu-pv-card"><strong>📅 Daily 24h Check-In &amp; Leave Calendar</strong><div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">Enabled — monthly holiday limit: <strong>${leaveMax} days / month</strong>.</div></div>` : ""}
            ${respOn ? `
                <div class="iu-slate-box">
                    <div class="iu-slate-head"><div style="display:flex;align-items:center;gap:8px;"><span class="iu-slate-title">📅 Weekly Tasks</span><span class="iu-req-badge is-mandatory">MANDATORY</span></div><span class="iu-slate-meta">${selfFill ? "Self-Fill ON" : "Admin-Only"}</span></div>
                    <div class="iu-slate-rows">${weeklies.length ? weeklies.map(i => renderSlateRowHtml(i, { readOnly: true })).join("") : `<div class="iu-slate-empty">No weekly tasks yet.</div>`}</div>
                    ${selfFill ? `<div class="iu-slate-quickadd" style="opacity:0.75;"><span style="font-size:0.74rem;color:var(--text-muted);">Quick-add row: <code>[ Week ] [ Add weekly task... ] [ + Add ]</code></span></div>` : ""}
                </div>
                <div class="iu-slate-box">
                    <div class="iu-slate-head"><div style="display:flex;align-items:center;gap:8px;"><span class="iu-slate-title">📆 Daily Tasks</span><span class="iu-req-badge ${dailyMand ? "is-mandatory" : "is-optional"}">${dailyMand ? "MANDATORY" : "OPTIONAL"}</span></div><span class="iu-slate-meta">${dailies.length} rows</span></div>
                    <div class="iu-slate-table-wrap"><table class="iu-slate-table"><thead><tr><th style="width:118px;">Date</th><th style="width:76px;">Day</th><th>Task</th></tr></thead><tbody>${renderDailyTableRowsHtml(dailies, { readOnly: true })}</tbody></table></div>
                    ${selfFill ? `<div class="iu-slate-quickadd" style="opacity:0.75;"><span style="font-size:0.74rem;color:var(--text-muted);">Quick-add row: <code>[ Date ] [ Add daily task... ] [ + Add Row ]</code></span></div>` : ""}
                </div>
            ` : ""}
        `;
        return;
    }

    if (_iuPvState.activeTab === "leaderboard") {
        main.innerHTML = `<div class="iu-pv-card"><strong>🏆 Team Leaderboard (Core Committee Only)</strong><div style="font-size:0.8rem;color:var(--text-muted);margin-top:6px;">Core members see full peer standings. Volunteers and External Roles never see this tab.</div></div>`;
        return;
    }

    if (_iuPvState.activeTab === "vault") {
        const offerStatus = typeof resolveOfferStatusLabel === "function" ? resolveOfferStatusLabel(m, g, pts) : `${pts} pts`;
        const vc = (appTeamData.vaultContent && typeof appTeamData.vaultContent === "object") ? appTeamData.vaultContent : {};
        const defs = [
            ["offer", "Offer Letter"],
            ["lor", "Letter of Recommendation"],
            ["certs", "Verified Certificates"],
            ["stipend", "Stipend & Perks"],
            ["mentor", "Mentorship Access"],
            ["alum", "Alumni Network"]
        ];
        const overrides = (m.vaultOverrides && typeof m.vaultOverrides === "object") ? m.vaultOverrides : {};
        const policyRows = defs.map(([k, label]) => {
            const ov = overrides[k];
            const state = ov === true ? "Visible (Override)" : ov === false ? "Hidden (Override)" : (k === "offer" ? "Active Policy" : (isExt ? "Hidden (Default)" : "Visible (Default)"));
            return `<div class="iu-slate-row"><span class="iu-slate-row-text">${escapeHtml(label)}</span><span class="iu-slate-meta">${escapeHtml(state)}</span></div>`;
        }).join("");
        const customRows = (Array.isArray(vc.customCards) ? vc.customCards : [])
            .filter(c => c && (isExt ? Boolean(c.visibleExternal) : c.visibleCore !== false))
            .map(c => `<div class="iu-slate-row"><span class="iu-slate-row-text">${escapeHtml(c.icon || "🎁")} ${escapeHtml(c.title || "Custom Card")}</span><span class="iu-slate-meta">${escapeHtml(c.lockMode || "locked_all")}</span></div>`).join("");
        main.innerHTML = `
            <div class="iu-pv-card"><strong>💎 Career Vault &amp; Offer Letter</strong><div style="margin-top:6px;font-size:0.8rem;">Current Points: <strong>${pts} pts</strong> • Offer Letter: ${offerStatus}</div></div>
            <div class="iu-slate-box"><div class="iu-slate-head"><span class="iu-slate-title">Card Visibility for ${escapeHtml(m.name)}</span></div><div class="iu-slate-rows">${policyRows}${customRows}</div></div>
        `;
        return;
    }

    main.innerHTML = `
        <div class="iu-pv-card">
            <strong>⚖️ Accountability Summary</strong>
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;">
                <span class="admin-points-pill-pos">🌟 Appreciation: ${pts} pts</span>
                <span class="${neg < 0 ? "admin-points-pill-neg" : "admin-points-pill-zero"}">⚠️ Negative: ${neg} pts</span>
                <span style="font-size:0.74rem;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(234,88,12,0.12);color:#c2410c;">🚨 Warnings: ${warn}</span>
            </div>
            <div style="margin-top:12px;padding:10px 12px;border-radius:9px;background:rgba(220,38,38,0.07);border:1px solid rgba(220,38,38,0.22);font-size:0.8rem;">
                <strong>Account Termination Policy Threshold:</strong> <strong>${termLim} negative points</strong> (Tier 3: 16 to ${Math.max(16, termLim - 1)} pts • Tier 4: ${termLim}+ pts).
            </div>
        </div>
    `;
}

function openAdminPortalPreview(memberId, group, draftOverride) {
    ensureExternalCollections();
    const g = group === "external" ? "external" : "core";
    const pool = g === "external" ? appTeamData.externalMembers : (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []);
    const m = draftOverride || pool.find(x => x && x.id === memberId);
    const modal = document.getElementById("iu-portal-preview-modal");
    if (!m || !modal) return;

    _iuPvState = { member: m, group: g, activeTab: "home" };
    const av = document.getElementById("iu-pv-avatar");
    if (av) {
        if (m.image) {
            av.innerHTML = `<img src="${escapeHtml(safeImgSrc(m.image))}" alt="${escapeHtml(m.name || "")}">`;
        } else {
            av.textContent = String(m.name || "?").trim().charAt(0).toUpperCase() || "?";
        }
    }
    const titleEl = document.getElementById("iu-pv-title");
    if (titleEl) titleEl.textContent = `${m.name || "Member"} — Portal Preview`;
    const badge = document.getElementById("iu-pv-role-badge");
    if (badge) {
        badge.textContent = g === "external" ? (m.role || "Volunteer") : "Core Committee";
        badge.classList.toggle("is-ext", g === "external");
    }
    renderAdminPortalPreviewContent();
    modal.style.display = "flex";
}

function closeAdminPortalPreview() {
    const modal = document.getElementById("iu-portal-preview-modal");
    if (modal) modal.style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-close-pv-modal")?.addEventListener("click", closeAdminPortalPreview);
    document.getElementById("iu-portal-preview-modal")?.addEventListener("click", (e) => {
        if (e.target && e.target.id === "iu-portal-preview-modal") closeAdminPortalPreview();
    });
    document.querySelectorAll(".iu-pv-dev-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const w = btn.getAttribute("data-pv-width") || "desktop";
            document.querySelectorAll(".iu-pv-dev-btn").forEach(b => b.classList.toggle("active", b === btn));
            const frame = document.getElementById("iu-pv-frame");
            if (frame) {
                frame.classList.toggle("is-tablet", w === "tablet");
                frame.classList.toggle("is-mobile", w === "mobile");
            }
        });
    });
    document.getElementById("btn-ep-preview-portal")?.addEventListener("click", () => {
        const draft = buildPreviewMemberDraftFromDrawer();
        const g = document.getElementById("iu-ep-group")?.value === "external" ? "external" : "core";
        if (draft) openAdminPortalPreview(draft.id, g, draft);
    });
    document.getElementById("btn-ep-guide-doc")?.addEventListener("click", () => {
        const draft = buildPreviewMemberDraftFromDrawer();
        const g = document.getElementById("iu-ep-group")?.value === "external" ? "external" : "core";
        if (draft) openAdminGuideModal(draft.id, g, draft);
    });
    document.getElementById("iu-ep-kra-enabled")?.addEventListener("change", (e) => {
        const wrap = document.getElementById("iu-ep-kra-fields");
        if (wrap) wrap.style.display = e.target.checked ? "block" : "none";
    });

    // Clickable expandable header chips for Key Responsibility Area & Overdue Things (-1 Daily)
    const toggleHeaderChipPanel = (chipId, panelId, otherChipId, otherPanelId) => {
        const chip = document.getElementById(chipId);
        const panel = document.getElementById(panelId);
        const otherChip = document.getElementById(otherChipId);
        const otherPanel = document.getElementById(otherPanelId);
        if (!chip || !panel) return;
        const willOpen = panel.style.display === "none" || !panel.style.display;
        if (otherPanel) otherPanel.style.display = "none";
        if (otherChip) otherChip.setAttribute("aria-expanded", "false");
        panel.style.display = willOpen ? "block" : "none";
        chip.setAttribute("aria-expanded", willOpen ? "true" : "false");
    };
    document.getElementById("member-portal-kra-line")?.addEventListener("click", () => {
        toggleHeaderChipPanel("member-portal-kra-line", "member-header-kra-panel", "member-portal-overdue-chip", "member-header-overdue-panel");
    });
    document.getElementById("member-portal-overdue-chip")?.addEventListener("click", () => {
        toggleHeaderChipPanel("member-portal-overdue-chip", "member-header-overdue-panel", "member-portal-kra-line", "member-header-kra-panel");
    });
    document.querySelectorAll("[data-close-header-panel]").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-close-header-panel");
            const panel = targetId ? document.getElementById(targetId) : null;
            if (panel) panel.style.display = "none";
            if (targetId === "member-header-kra-panel") {
                document.getElementById("member-portal-kra-line")?.setAttribute("aria-expanded", "false");
            } else if (targetId === "member-header-overdue-panel") {
                document.getElementById("member-portal-overdue-chip")?.setAttribute("aria-expanded", "false");
            }
        });
    });
});


/* ==========================================================================
   1-CLICK PHOTO OPTIMIZER (SHRINKS EXISTING OVERSIZED BASE64 PHOTOS)
   ========================================================================== */
function compressDataUrlImage(dataUrl, maxDim = 260, quality = 0.72) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            try {
                let w = img.naturalWidth || img.width || maxDim;
                let h = img.naturalHeight || img.height || maxDim;
                if (w > maxDim || h > maxDim) {
                    const scale = Math.min(maxDim / w, maxDim / h);
                    w = Math.max(1, Math.round(w * scale));
                    h = Math.max(1, Math.round(h * scale));
                }
                const canvas = document.createElement("canvas");
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext("2d");
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, w, h);
                ctx.drawImage(img, 0, 0, w, h);
                const out = canvas.toDataURL("image/jpeg", quality);
                resolve(out && out.length < dataUrl.length ? out : dataUrl);
            } catch {
                resolve(dataUrl);
            }
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
    });
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-optimize-all-photos")?.addEventListener("click", async () => {
        const btn = document.getElementById("btn-optimize-all-photos");
        const statusEl = document.getElementById("admin-optimize-photos-status");
        const pools = [
            ...(Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []),
            ...(Array.isArray(appTeamData.externalMembers) ? appTeamData.externalMembers : [])
        ];
        const targets = pools.filter(m => m && typeof m.image === "string" && m.image.startsWith("data:image/") && m.image.length > 45000);
        if (!targets.length) {
            if (statusEl) {
                statusEl.style.display = "block";
                statusEl.textContent = "✓ All saved photos are already optimized & lightweight!";
                setTimeout(() => { statusEl.style.display = "none"; }, 4000);
            }
            return;
        }
        if (btn) btn.disabled = true;
        if (statusEl) { statusEl.style.display = "block"; statusEl.textContent = `⏳ Optimizing ${targets.length} large photo(s)...`; }
        let savedChars = 0;
        let optimized = 0;
        try {
            for (const m of targets) {
                const before = m.image.length;
                const next = await compressDataUrlImage(m.image, 260, 0.72);
                if (next.length < before) {
                    m.image = next;
                    savedChars += (before - next.length);
                    optimized++;
                }
            }
            const savedKb = Math.round((savedChars * 0.75) / 1024);
            saveTeamData();
            renderAllAdminPanels();
            if (statusEl) {
                statusEl.style.display = "block";
                statusEl.textContent = `✓ Optimized ${optimized} photo(s) — saved ~${savedKb} KB! Future loads will be much faster.`;
                setTimeout(() => { statusEl.style.display = "none"; }, 6000);
            }
        } finally {
            if (btn) btn.disabled = false;
        }
    });
});

/* ==========================================================================
   ADMIN-ONLY INDIVIDUAL DEMERIT & APPRECIATION HISTORY POPUP (WITH DATES)
   ========================================================================== */
let _iuPhState = { name: "", id: "", group: "core", tab: "demerits" };

function matchPointsHistoryRecord(rec, state) {
    if (!rec) return false;
    if (state.id && rec.memberId && rec.memberId === state.id) return true;
    const targetNm = String(state.name || "").trim().toLowerCase();
    const recNm = String(rec.memberName || "").trim().toLowerCase();
    return Boolean(targetNm && recNm && recNm === targetNm);
}

function getIssuedDateLabel(rec) {
    const raw = (rec && (rec.issuedAt || rec.date)) ? String(rec.issuedAt || rec.date).trim() : "";
    if (!raw) return "—";
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        return formatTaskDateParts(raw).dateLabel;
    }
    return raw;
}

function renderAdminPointsHistoryBody() {
    const body = document.getElementById("iu-ph-body");
    const tabDem = document.getElementById("btn-ph-tab-demerits");
    const tabAppr = document.getElementById("btn-ph-tab-appreciation");
    if (!body) return;

    const isExt = _iuPhState.group === "external";
    const demPool = isExt
        ? (Array.isArray(appTeamData.externalDemerits) ? appTeamData.externalDemerits : [])
        : (Array.isArray(appTeamData.demerits) ? appTeamData.demerits : []);
    const demItems = demPool.filter(d => matchPointsHistoryRecord(d, _iuPhState));
    const demTotal = demItems.reduce((sum, d) => sum + (Number(d.points) || 0), 0);

    let apprItems = [];
    if (isExt) {
        const entry = (Array.isArray(appTeamData.externalLeaderboard) ? appTeamData.externalLeaderboard : [])
            .find(l => l && String(l.name || "").trim().toLowerCase() === String(_iuPhState.name || "").trim().toLowerCase());
        apprItems = entry && Array.isArray(entry.appreciations) ? entry.appreciations : [];
    } else {
        apprItems = (Array.isArray(appTeamData.appreciations) ? appTeamData.appreciations : [])
            .filter(a => matchPointsHistoryRecord(a, _iuPhState));
    }
    const apprTotal = apprItems.reduce((sum, a) => sum + (Number(a.points) || 0), 0);

    if (tabDem) {
        tabDem.textContent = `⚠️ Demerit History (${demItems.length} • ${demTotal} pts)`;
        tabDem.classList.toggle("active", _iuPhState.tab === "demerits");
    }
    if (tabAppr) {
        tabAppr.textContent = `🌟 Appreciation History (${apprItems.length} • +${apprTotal} pts)`;
        tabAppr.classList.toggle("active", _iuPhState.tab === "appreciation");
    }

    if (_iuPhState.tab === "demerits") {
        if (!demItems.length) {
            body.innerHTML = `<div class="iu-slate-empty" style="text-align:center;padding:24px;">No demerit points issued for ${escapeHtml(_iuPhState.name)}.</div>`;
            return;
        }
        body.innerHTML = `
            <div class="iu-slate-table-wrap">
                <table class="iu-mt-daily-table">
                    <thead><tr><th style="width:116px;">Issued Date</th><th style="width:76px;">Points</th><th>Reason</th><th style="width:74px;">Action</th></tr></thead>
                    <tbody>
                        ${demItems.map(d => `
                            <tr>
                                <td style="white-space:nowrap;font-weight:700;font-size:0.76rem;font-variant-numeric:tabular-nums;">${escapeHtml(getIssuedDateLabel(d))}</td>
                                <td><span class="demerit-pill" style="white-space:nowrap;">${Number(d.points) || 0} pts</span></td>
                                <td>
                                    ${d.isAuto ? `<span class="iu-mt-badge-auto" style="margin:0 4px 0 0;">${d.isOverduePenalty ? "Auto: Overdue" : "Auto: 24h Log"}</span>` : ""}
                                    <span>${escapeHtml(d.reason || "—")}</span>
                                </td>
                                <td><button type="button" class="btn-tiny btn-ph-revoke-dem" data-id="${escapeHtml(d.id)}" style="color:#dc2626;">Revoke</button></td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
        body.querySelectorAll(".btn-ph-revoke-dem").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                if (isExt) {
                    appTeamData.externalDemerits = appTeamData.externalDemerits.filter(x => !(x && x.id === id));
                    saveTeamData();
                    renderAdminExternalPointsPanel();
                    renderAdminSummaryDashboard();
                } else if (typeof revokeAdminDemerit === "function") {
                    revokeAdminDemerit(id);
                }
                renderAdminPointsHistoryBody();
            });
        });
        return;
    }

    if (!apprItems.length) {
        body.innerHTML = `<div class="iu-slate-empty" style="text-align:center;padding:24px;">No appreciation citations recorded for ${escapeHtml(_iuPhState.name)}.</div>`;
        return;
    }
    body.innerHTML = `
        <div class="iu-slate-table-wrap">
            <table class="iu-mt-daily-table">
                <thead><tr><th style="width:116px;">Issued Date</th><th style="width:76px;">Points</th><th>Reason / Citation</th>${!isExt ? `<th style="width:74px;">Action</th>` : ""}</tr></thead>
                <tbody>
                    ${apprItems.map(a => `
                        <tr>
                            <td style="white-space:nowrap;font-weight:700;font-size:0.76rem;font-variant-numeric:tabular-nums;">${escapeHtml(getIssuedDateLabel(a))}</td>
                            <td><span class="iu-mt-badge-achieved">+${Number(a.points) || 0} pts</span></td>
                            <td>${escapeHtml(a.reason || "—")}</td>
                            ${!isExt ? `<td><button type="button" class="btn-tiny btn-ph-revoke-appr" data-id="${escapeHtml(a.id)}" style="color:#dc2626;">Revoke</button></td>` : ""}
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
    body.querySelectorAll(".btn-ph-revoke-appr").forEach(btn => {
        btn.addEventListener("click", () => {
            if (typeof revokeAdminAppreciation === "function") {
                revokeAdminAppreciation(btn.getAttribute("data-id"));
            }
            renderAdminPointsHistoryBody();
        });
    });
}

function openAdminPointsHistoryModal(memberName, memberId, group, tab) {
    const modal = document.getElementById("iu-points-history-modal");
    const titleEl = document.getElementById("iu-ph-title");
    const badge = document.getElementById("iu-ph-role-badge");
    if (!modal || !memberName) return;
    _iuPhState = {
        name: String(memberName).trim(),
        id: String(memberId || "").trim(),
        group: group === "external" ? "external" : "core",
        tab: tab === "appreciation" ? "appreciation" : "demerits"
    };
    if (titleEl) titleEl.textContent = `${_iuPhState.name} — Points History`;
    if (badge) {
        badge.textContent = _iuPhState.group === "external" ? "Volunteer" : "Core Committee";
        badge.classList.toggle("is-ext", _iuPhState.group === "external");
    }
    renderAdminPointsHistoryBody();
    modal.style.display = "flex";
    if (typeof playClickSound === "function") playClickSound();
}

function closeAdminPointsHistoryModal() {
    const modal = document.getElementById("iu-points-history-modal");
    if (modal) modal.style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
    document.addEventListener("click", (e) => {
        const btn = e.target && e.target.closest ? e.target.closest(".btn-open-ph") : null;
        if (!btn) return;
        openAdminPointsHistoryModal(
            btn.getAttribute("data-ph-name") || "",
            btn.getAttribute("data-ph-id") || "",
            btn.getAttribute("data-ph-group") || "core",
            btn.getAttribute("data-ph-tab") || "demerits"
        );
    });
    document.querySelectorAll("[data-ph-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
            _iuPhState.tab = btn.getAttribute("data-ph-tab") === "appreciation" ? "appreciation" : "demerits";
            renderAdminPointsHistoryBody();
        });
    });
    document.getElementById("btn-close-ph-modal")?.addEventListener("click", closeAdminPointsHistoryModal);
    document.getElementById("iu-points-history-modal")?.addEventListener("click", (e) => {
        if (e.target && e.target.id === "iu-points-history-modal") closeAdminPointsHistoryModal();
    });
});

/* ==========================================================================
   ADMIN-ONLY EDITABLE PERSONALIZED PORTAL INSTRUCTION GUIDE (.doc EXPORT)
   ========================================================================== */
let _iuGuideState = { member: null, group: "core" };

function resolveOfferRuleTextForGuide(m, g) {
    const ov = m.offerLockOverride || "inherit";
    const vc = (appTeamData.vaultContent && typeof appTeamData.vaultContent === "object") ? appTeamData.vaultContent : {};
    const globalPolicy = (vc.cardPolicies && vc.cardPolicies.offer) || {};
    const mode = ov === "inherit" ? (globalPolicy.lockMode || vc.offerLockMode || "points_required") : ov;
    const minPts = (m.offerMinPointsOverride !== null && m.offerMinPointsOverride !== undefined)
        ? Number(m.offerMinPointsOverride)
        : (Number.isFinite(Number(globalPolicy.minPoints)) ? Number(globalPolicy.minPoints) : 100);
    if (mode === "unlocked") return "Always downloadable from Career Vault.";
    if (mode === "locked_all") return "Locked.";
    return `Unlocks automatically once you reach ${minPts} appreciation points.`;
}

function buildTailoredGuideText(m, group) {
    const isExt = group === "external";
    const roleLabel = isExt ? (m.role || "Volunteer") : (m.desc || "Core Committee");
    const wtOn = Boolean(m.workTimerEnabled);
    const dcOn = Boolean(m.dailyCheckinEnabled);
    const dcPaused = Boolean(m.dailyCheckinPaused || appTeamData.dailyCheckinGlobalPaused);
    const respOn = Boolean(m.responsibilitiesEnabled);
    const selfFill = Boolean(m.responsibilitiesSelfFill);
    const dailyMand = Boolean(m.dailyTaskMandatory);
    const kraOn = Boolean(m.kraEnabled && (m.kraTitle || m.kraSummary));
    const leaveMax = Number.isFinite(Number(m.monthlyLeaveLimit)) ? Math.max(0, Math.min(31, Number(m.monthlyLeaveLimit))) : 7;
    const termLim = Number.isFinite(Number(m.terminationDemeritLimit)) && Number(m.terminationDemeritLimit) >= 1 ? Number(m.terminationDemeritLimit) : 32;

    const lines = [
        `INTERACTUP PORTAL GUIDE — ${m.name || "Team Member"}`,
        `Role: ${roleLabel} (${isExt ? "Volunteer / External Role" : "Core Committee"})`,
        ``,
        `1. LOGIN DETAILS`,
        `• Portal Link: https://interactup.in/committee`,
        `• Email: ${m.email || "[add email]"}`,
        `• Password: [shared separately by Admin]`,
        ``
    ];

    let sec = 2;
    if (kraOn) {
        lines.push(`${sec++}. KEY RESPONSIBILITY AREA (KRA)`);
        lines.push(`• Your Area: ${m.kraTitle || "Overall Responsibility"}`);
        if (m.kraSummary) lines.push(`• Key Focus: ${m.kraSummary}`);
        lines.push(`• Click the KRA pill below your name in the portal header anytime to expand full details.`);
        lines.push(``);
    }

    if (wtOn) {
        lines.push(`${sec++}. CLOCK-IN / CLOCK-OUT (WORK TIMER)`);
        lines.push(`• Whenever you start working on any InteractUp task, click "Clock In (Start)" inside Today & Home or Daily & Weekly Tracker.`);
        lines.push(`• When you finish, click "Clock Out (End)" and write a short note on what you completed.`);
        lines.push(`• This tracks daily time dedicated and helps measure work efficiency fairly across the team.`);
        lines.push(`• Note: Missing a timer session does not trigger a separate automatic -1.`);
        lines.push(``);
    }

    if (dcOn) {
        lines.push(`${sec++}. DAILY 24-HOUR WORK UPDATE (MANDATORY)`);
        lines.push(`• Submit your daily update directly in the portal before 12:00 AM IST every day (no need to message your lead separately).`);
        lines.push(`• Even if you did nothing that day, simply write "No work today" and submit — leaving it blank automatically records -1 negative point.`);
        lines.push(`• Need a day off? Mark Leave inside Daily & Weekly Tracker (your limit: ${leaveMax} days/month). Approved leave skips the penalty.`);
        if (dcPaused) {
            lines.push(`• Current Status: Daily -1 auto-demerits are currently PAUSED by Admin and will start once resumed.`);
        } else {
            lines.push(`• Activation Grace Day: Today is ignored — daily tracking counts starting from tomorrow.`);
        }
        lines.push(``);
    }

    if (respOn) {
        lines.push(`${sec++}. WEEKLY & DAILY TASKS`);
        lines.push(`• Open "Daily & Weekly Tracker" in the left menu to see your Weekly Tasks (MANDATORY) and Daily Tasks table (Date | Day | Task — ${dailyMand ? "MANDATORY" : "OPTIONAL"}).`);
        lines.push(selfFill
            ? `• Self-Fill is ON: You can add your own weekly/daily tasks and update status (Pending / In Progress / Done).`
            : `• Admin assigns your tasks: Just update progress status as you complete each item.`);
        lines.push(`• Overdue Tasks (-1 Daily): If a task passes its target date without being completed, click "Overdue Things" below your name. Each extra day overdue adds a separate -1 (independent of the daily 24-hour update). To stop it, complete the task or ask Admin to set a new target date.`);
        lines.push(``);
    }

    lines.push(`${sec++}. CAREER VAULT & OFFER LETTER`);
    lines.push(`• Open "Career Vault" in the left menu to view your perks and Offer Letter.`);
    lines.push(`• Offer Letter rule: ${resolveOfferRuleTextForGuide(m, group)}`);
    lines.push(``);

    lines.push(`${sec++}. ACCOUNTABILITY & SUPPORT`);
    lines.push(`• Check "Accountability" anytime for your appreciation points, negative points, and policy details.`);
    lines.push(`• Review Threshold: Accumulating ${termLim}+ negative points triggers a formal review.`);
    if (!isExt) {
        lines.push(`• Community tabs (Team Leaderboard, Appreciation Tasks, Peer Ratings) are available in your left menu.`);
    }
    lines.push(`• If you ever spot a technical error or unfair auto-demerit, message the Admin directly.`);

    return lines.join("\n");
}

function xmlEscDocx(str) {
    return String(str || "")
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function iuCrc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
        crc ^= bytes[i];
        for (let j = 0; j < 8; j++) {
            crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
        }
    }
    return (crc ^ 0xffffffff) >>> 0;
}

function iuBuildStoredZip(files) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const file of files) {
        const nameBytes = enc.encode(file.name);
        const dataBytes = enc.encode(file.content);
        const crc = iuCrc32(dataBytes);

        // Local file header (30 + nameBytes.length)
        const lh = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(lh.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);      // version needed
        lv.setUint16(6, 0x0800, true);  // UTF-8 flag
        lv.setUint16(8, 0, true);       // STORE (no compression)
        lv.setUint16(10, 0, true);      // mod time
        lv.setUint16(12, 0x599f, true); // mod date
        lv.setUint32(14, crc, true);
        lv.setUint32(18, dataBytes.length, true);
        lv.setUint32(22, dataBytes.length, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        lh.set(nameBytes, 30);

        localParts.push(lh, dataBytes);

        // Central directory header (46 + nameBytes.length)
        const ch = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(ch.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, 0, true);
        cv.setUint16(14, 0x599f, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, dataBytes.length, true);
        cv.setUint32(24, dataBytes.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        ch.set(nameBytes, 46);

        centralParts.push(ch);
        offset += lh.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    });
}

function buildGuideDocxBlob(text, memberName) {
    const lines = String(text || "").split(/\r?\n/);
    const paras = [];
    const makePara = (txt, opts = {}) => {
        const sizeHalfPt = opts.size ? Math.round(opts.size * 2) : 20;
        const color = opts.color || "1E293B";
        const bold = opts.bold ? "<w:b/>" : "";
        const before = opts.before || 0;
        const after = opts.after !== undefined ? opts.after : 60;
        const indent = opts.bullet ? `<w:ind w:left="360" w:hanging="180"/>` : "";
        const borderBottom = opts.bottomBorder
            ? `<w:pBdr><w:bottom w:val="single" w:sz="${opts.borderSz || 12}" w:space="4" w:color="${opts.bottomBorder}"/></w:pBdr>`
            : "";
        const borderTop = opts.topBorder
            ? `<w:pBdr><w:top w:val="single" w:sz="6" w:space="6" w:color="${opts.topBorder}"/></w:pBdr>`
            : "";
        return `<w:p><w:pPr><w:spacing w:before="${before}" w:after="${after}" w:line="276" w:lineRule="auto"/>${indent}${borderBottom}${borderTop}</w:pPr>` +
            `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>${bold}<w:color w:val="${color}"/><w:sz w:val="${sizeHalfPt}"/><w:szCs w:val="${sizeHalfPt}"/></w:rPr>` +
            `<w:t xml:space="preserve">${xmlEscDocx(txt)}</w:t></w:r></w:p>`;
    };

    for (const raw of lines) {
        const line = raw.trim();
        if (!line) {
            paras.push(`<w:p><w:pPr><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>`);
            continue;
        }
        if (/^INTERACTUP PORTAL GUIDE/i.test(line)) {
            paras.push(makePara(line, { size: 17, bold: true, color: "0F172A", before: 0, after: 100, bottomBorder: "4F46E5", borderSz: 18 }));
        } else if (/^Role:/i.test(line)) {
            paras.push(makePara(line, { size: 10.5, bold: true, color: "475569", before: 60, after: 160 }));
        } else if (/^\d+\.\s+[A-Z]/.test(line)) {
            paras.push(makePara(line, { size: 11.5, bold: true, color: "0F766E", before: 200, after: 70 }));
        } else if (line.startsWith("•") || line.startsWith("- ")) {
            paras.push(makePara(line, { size: 10, color: "1E293B", before: 20, after: 40, bullet: true }));
        } else {
            paras.push(makePara(line, { size: 10, color: "1E293B", before: 20, after: 50 }));
        }
    }
    paras.push(makePara(
        `InteractUp Official Portal Onboarding Guide — ${memberName || "Team Member"} • Keep this file confidential.`,
        { size: 8.5, color: "64748B", before: 260, after: 0, topBorder: "CBD5E1" }
    ));

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
        `<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>` +
        `</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
        `</Relationships>`;

    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
        `</Relationships>`;

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
        `<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:rPrDefault></w:docDefaults>` +
        `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>` +
        `</w:styles>`;

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
        `<w:body>${paras.join("")}` +
        `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>` +
        `</w:body></w:document>`;

    return iuBuildStoredZip([
        { name: "[Content_Types].xml", content: contentTypes },
        { name: "_rels/.rels", content: rootRels },
        { name: "word/_rels/document.xml.rels", content: docRels },
        { name: "word/styles.xml", content: stylesXml },
        { name: "word/document.xml", content: documentXml }
    ]);
}

function openAdminGuideModal(memberId, group, draftOverride) {
    ensureExternalCollections();
    const g = group === "external" ? "external" : "core";
    const pool = g === "external" ? appTeamData.externalMembers : (Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers : []);
    const m = draftOverride || pool.find(x => x && x.id === memberId);
    const modal = document.getElementById("iu-guide-modal");
    const editor = document.getElementById("iu-guide-editor");
    if (!m || !modal || !editor) return;

    _iuGuideState = { member: m, group: g };
    const titleEl = document.getElementById("iu-guide-title");
    if (titleEl) titleEl.textContent = `📄 ${m.name || "Member"} — Instruction Guide`;
    const badge = document.getElementById("iu-guide-role-badge");
    if (badge) {
        badge.textContent = g === "external" ? (m.role || "Volunteer") : "Core Committee";
        badge.classList.toggle("is-ext", g === "external");
    }
    editor.value = buildTailoredGuideText(m, g);
    const fb = document.getElementById("iu-guide-feedback");
    if (fb) fb.style.display = "none";
    modal.style.display = "flex";
}

function closeAdminGuideModal() {
    const modal = document.getElementById("iu-guide-modal");
    if (modal) modal.style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-close-guide-modal")?.addEventListener("click", closeAdminGuideModal);
    document.getElementById("iu-guide-modal")?.addEventListener("click", (e) => {
        if (e.target && e.target.id === "iu-guide-modal") closeAdminGuideModal();
    });
    document.getElementById("btn-guide-regenerate")?.addEventListener("click", () => {
        const editor = document.getElementById("iu-guide-editor");
        const fb = document.getElementById("iu-guide-feedback");
        if (!editor || !_iuGuideState.member) return;
        editor.value = buildTailoredGuideText(_iuGuideState.member, _iuGuideState.group);
        if (fb) { fb.style.display = "block"; fb.style.color = "#0f766e"; fb.textContent = "↺ Regenerated from current enabled toggles."; setTimeout(() => { fb.style.display = "none"; }, 2500); }
    });
    document.getElementById("btn-guide-copy")?.addEventListener("click", async () => {
        const editor = document.getElementById("iu-guide-editor");
        const fb = document.getElementById("iu-guide-feedback");
        if (!editor) return;
        try {
            await navigator.clipboard.writeText(editor.value);
            if (fb) { fb.style.display = "block"; fb.style.color = "#059669"; fb.textContent = "✓ Copied! Ready to paste into WhatsApp or Email."; setTimeout(() => { fb.style.display = "none"; }, 3000); }
        } catch {
            editor.select();
            document.execCommand("copy");
            if (fb) { fb.style.display = "block"; fb.style.color = "#059669"; fb.textContent = "✓ Copied!"; setTimeout(() => { fb.style.display = "none"; }, 2500); }
        }
    });
    document.getElementById("btn-guide-download-doc")?.addEventListener("click", () => {
        const editor = document.getElementById("iu-guide-editor");
        const fb = document.getElementById("iu-guide-feedback");
        if (!editor || !_iuGuideState.member) return;
        const safeName = String(_iuGuideState.member.name || "Member").trim().replace(/[^a-zA-Z0-9_-]+/g, "_") || "Member";
        const blob = buildGuideDocxBlob(editor.value, _iuGuideState.member.name);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `InteractUp_Guide_${safeName}.docx`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        if (fb) { fb.style.display = "block"; fb.style.color = "#059669"; fb.textContent = `✓ Downloaded InteractUp_Guide_${safeName}.docx`; setTimeout(() => { fb.style.display = "none"; }, 3000); }
    });
});

/* ==========================================================================
   ADMIN WORKFLOW GUIDE & OFFLINE SMART QUERY / Q&A PORTAL
   ========================================================================== */
const IU_ADMIN_HELP_KB = [
    {
        q: "How do I edit any member or volunteer's details?",
        tags: ["edit", "member", "volunteer", "drawer", "profile", "update", "core", "change", "photo", "email", "password"],
        tab: "tab-summary", tabLabel: "Team Dashboard", workspace: "team",
        summary: "Everything for a person now lives inside ONE Unified Edit slide-over panel.",
        steps: [
            "Open Team Dashboard, Tenures & Committee, or Volunteers & Roles.",
            "Click Edit next to any Core Committee member or Volunteer.",
            "Update Identity, Login/Password, Offer Letter URL & Lock Rule, Career Vault visibility, Work Timer, Daily Check-In, Responsibilities, or Holiday Limit.",
            "Click Save Changes — everything updates and syncs automatically."
        ]
    },
    {
        q: "Where do I add Offer Letter links and lock rules?",
        tags: ["offer", "letter", "link", "url", "download", "lock", "100", "points", "drive", "pdf"],
        tab: "tab-summary", tabLabel: "Team Dashboard", workspace: "team",
        summary: "Attach an https:// Offer Letter link (e.g., Google Drive) per person, and set global or per-member lock rules.",
        steps: [
            "Click Edit on the member or volunteer in Team Dashboard, Tenures & Committee, or Volunteers & Roles.",
            "Scroll to Section 3: Offer Letter & Career Vault.",
            "Paste the https:// download URL and choose the Lock Rule (Use Global Rule / Always Downloadable / Locked Min Pts / Closed).",
            "To change defaults for everyone, go to Career Vault Settings. Locked links are automatically hidden by the backend."
        ]
    },
    {
        q: "How do Key Responsibilities & Weekly Objectives work?",
        tags: ["responsibility", "responsibilities", "weekly", "target", "targets", "objective", "objectives", "kpi", "self", "fill", "goal"],
        tab: "tab-responsibilities", tabLabel: "Responsibilities", workspace: "team",
        summary: "Assign ongoing Key Responsibilities or Weekly Targets per person — with optional self-fill.",
        steps: [
            "Go to Tracking → Responsibilities to assign a Key Responsibility or Weekly Target to any Core member or Volunteer (auto-enables the tab on their portal).",
            "To let a person add/edit their own weekly targets, click Edit on them → Section 4 → check 'Allow Self-Fill Weekly Targets'.",
            "On their portal, they can update progress status (Pending / In Progress / Done) anytime, and add/delete their own items if self-fill is enabled.",
            "Leave it turned OFF for senior members who don't need it."
        ]
    },
    {
        q: "How does the Daily 24h Check-In & auto -1 demerit work?",
        tags: ["daily", "checkin", "check-in", "24", "24h", "demerit", "auto", "missed", "update", "midnight", "ist", "leave"],
        tab: "tab-daily-checkins", tabLabel: "Daily Check-Ins", workspace: "team",
        summary: "Opt-in daily check-in gives members until midnight IST to submit what they did (or mark leave) — otherwise the system automatically records -1 demerit.",
        steps: [
            "Enable Daily Check-In per person via Edit → Section 4 (or the Check-In toggle on their card). Disabled by default for seniors.",
            "Never penalizes past days before the date you turned it ON.",
            "Runs automatically and idempotently on backend reads/submissions (zero paid cron job needed).",
            "Members on marked leave skip the penalty automatically."
        ]
    },
    {
        q: "How do I change how many holidays/leaves someone gets per month?",
        tags: ["holiday", "holidays", "leave", "leaves", "limit", "month", "days", "7", "quota", "max", "absent"],
        tab: "tab-daily-checkins", tabLabel: "Daily Check-Ins", workspace: "team",
        summary: "Each member has their own monthly holiday limit (0–31 days, default 7), enforced server-side.",
        steps: [
            "Fastest way: Open Tracking → Daily Check-Ins and change the number box in the 'Leaves / Max' column (auto-saves immediately).",
            "Or click Edit on any person → Section 4 → change 'Monthly Holiday Limit (days, 0–31)'.",
            "Setting 0 disables self-service leaves; past-date leaves are blocked for non-admins."
        ]
    },
    {
        q: "How does the real-time Work Timer & Log Sheet work?",
        tags: ["timer", "work", "log", "logs", "hours", "minutes", "session", "time", "start", "stop", "clock"],
        tab: "tab-work-logs", tabLabel: "Work Logs", workspace: "team",
        summary: "Opt-in live timer for members or volunteers who promised specific hours. Timestamps are recorded server-side.",
        steps: [
            "Enable Work Timer for a person via Edit → Section 4 (or the Timer toggle on their card). Hidden for seniors.",
            "When they click Start Working, the backend records the exact start timestamp.",
            "When they click End Working, it calculates elapsed minutes and asks what they completed.",
            "View every session, date, duration, and work summary inside Tracking → Work Logs."
        ]
    },
    {
        q: "What is the difference between Block/Lock and Hide?",
        tags: ["lock", "block", "unlock", "hide", "show", "delete", "login", "access", "portal"],
        tab: "tab-committee", tabLabel: "Tenures & Committee", workspace: "team",
        summary: "Block/Lock controls login access; Hide controls the public website; Delete removes their record.",
        steps: [
            "Block / Lock Portal Login: Stops them from signing into their portal (backend returns 403) without deleting their points, work logs, or history. Re-enable anytime.",
            "Hide from Public Website (Core only): Removes them from the public committee page while keeping their internal login intact.",
            "Delete: Permanently removes them and cleans them out of Appreciation, Demerit, Warning, and Offer Letter lists."
        ]
    },
    {
        q: "Why can't Volunteers see the Core Committee leaderboard or points?",
        tags: ["volunteer", "volunteers", "external", "leaderboard", "points", "separate", "isolated", "see", "privacy", "priya"],
        tab: "tab-external-members", tabLabel: "Volunteers & Roles", workspace: "team",
        summary: "Volunteers & External Roles are strictly isolated from Core Committee data.",
        steps: [
            "Volunteers only see their own role, own points (tracked separately in Leaderboard & Points → Volunteers & Roles), Career Vault (only cards enabled for them), and any opt-in tabs you turn on (Timer, Check-In, Responsibilities).",
            "They do NOT see Core Committee leaderboard, tasks, peer ratings, or other members' points — enforced both on backend and frontend."
        ]
    },
    {
        q: "How do I add custom items to Career Vault?",
        tags: ["vault", "career", "custom", "card", "perk", "resource", "add", "visibility", "more"],
        tab: "tab-vault-admin", tabLabel: "Career Vault Settings", workspace: "team",
        summary: "Control all 6 built-in Career Vault cards AND add unlimited custom perks/resources anytime.",
        steps: [
            "Open Site & Settings → Career Vault Settings.",
            "Use the 6-card policy table to set Core visibility, Volunteer visibility, and Open / Min X Pts / Locked rules.",
            "Scroll to 'Add Custom Career Vault Items' to add new cards with title, icon, https:// link, visibility, and point threshold."
        ]
    },
    {
        q: "How do I add a new Streak Arena player and activate their ID?",
        tags: ["player", "arena", "streak", "activate", "activation", "new", "certificate", "cert", "code", "temp", "password", "event", "winner"],
        tab: "tab-arena-players", tabLabel: "Players & Audit", workspace: "players",
        summary: "Only certified Central Event winners can activate a Streak Arena player account using your manual Certificate Code + Temporary Password.",
        steps: [
            "Switch to Players Portal → Players & Audit (or Central Events).",
            "Create the winner with their Name, Temporary Password, and one or more manual Certificate IDs (linking existing or new past Central Events; Position is optional).",
            "Give the player any one Certificate Code + Temporary Password.",
            "On their first sign-in at /streak, they enter their email, create their own permanent password, and old unused activation codes auto-revoke. Their email then appears in Admin."
        ]
    },
    {
        q: "How does HR verify a player's certificate?",
        tags: ["hr", "verify", "verification", "certificate", "public", "id", "code", "check"],
        tab: "tab-arena-certificates", tabLabel: "Certificates", workspace: "players",
        summary: "Verification is strictly by exact Certificate ID — never by name (to avoid name collisions).",
        steps: [
            "Any HR or visitor opens /streak and pastes the exact Certificate ID into the verification box.",
            "The server checks live records and displays whether the certificate is Valid or Revoked, showing the winner, event, position, and clean Navy & Gold InteractUp certificate preview."
        ]
    },
    {
        q: "How does the 10,000-block map & 1v1 challenge system work?",
        tags: ["block", "blocks", "map", "10000", "challenge", "reclaim", "transfer", "mint", "conquest", "arena"],
        tab: "tab-arena-matches", tabLabel: "Challenges & Matches", workspace: "players",
        summary: "Progressive conquest map: only minted blocks appear (up to 10,000 max). Challenges transfer existing blocks — they never create new ones.",
        steps: [
            "Central Event win: Mints exactly 1 new sequential block and expands the map.",
            "1v1 Challenge win: Transfers 1 existing opponent block after admin confirms the official match result. Zero new blocks are created.",
            "Reclamation: If a player loses a block, they can challenge again to win the exact same block back.",
            "Players with 0 blocks stay eligible to challenge and appear on the leaderboard."
        ]
    },
    {
        q: "What about security, passwords, and Vercel limits?",
        tags: ["security", "safe", "vercel", "limit", "10", "12", "serverless", "firestore", "rules", "password", "plaintext", "hobby"],
        tab: "tab-export", tabLabel: "Save & Export", workspace: "team",
        summary: "Your backend stays within Vercel Hobby's free limits with strict backend-only security.",
        steps: [
            "Vercel Hobby serverless functions: 10 / 12 used (2 slots still free — all new features run inside existing API routes).",
            "Firestore & Storage rules are deny-all: direct browser reads/writes are blocked.",
            "Passwords are never stored in plaintext or exposed to any API/browser. Only Firebase Auth handles password hashes.",
            "All private arrays (Volunteers, Work Logs, Daily Check-Ins, Leaves, Responsibilities, Custom Vault URLs) are stripped from public /api/public-data."
        ]
    }
];

const IU_ADMIN_WORKFLOWS = [
    {
        title: "🏛️ Core Committee Member Lifecycle",
        steps: [
            "Add in Tenures & Committee (or edit anytime via unified Edit drawer).",
            "Set Firebase Auth email + initial password so they can sign in at /committee.",
            "Track Appreciation Points, Demerits, Warnings, Tasks & Peer Ratings.",
            "Optionally enable Work Timer, Daily 24h Check-In, Holiday Limit, & Weekly Responsibilities.",
            "Add Offer Letter https:// URL & lock rule; control Career Vault card access."
        ]
    },
    {
        title: "🤝 Volunteer & External Roles Lifecycle",
        steps: [
            "Add in Volunteers & Roles with custom role title (Intern, Campus Lead, etc.).",
            "Create their login email & password — their portal is strictly isolated from Core Committee.",
            "Control their exact Career Vault cards (default or per-person override) and Offer Letter lock.",
            "Optionally enable Work Timer, Daily Check-In (custom monthly holiday limit), or Responsibilities.",
            "Points/Demerits/Warnings are tracked separately under Leaderboard & Points → Volunteers & Roles."
        ]
    },
    {
        title: "⚔️ Streak Arena Player & Block Lifecycle",
        steps: [
            "Admin creates a Central Event (or links a past event inline while onboarding a winner).",
            "Admin assigns manual Certificate Code + Temporary Password (no open public signup).",
            "Winner activates their ID at /streak, sets their own password & email.",
            "Confirmed Central Event win mints 1 sequential block (max 10,000); 1v1 challenge transfers an existing block.",
            "HRs verify any certificate strictly by exact Certificate ID on the public /streak page."
        ]
    },
    {
        title: "💎 Career Vault & Offer Letter Rules",
        steps: [
            "Set global defaults for all 6 built-in cards in Career Vault Settings (Core/Vol visibility + Open/Min Pts/Locked).",
            "Add custom perks/links anytime via Custom Career Vault Items.",
            "Override any individual person inside their unified Edit drawer (Section 3).",
            "Backend hides Offer Letter & Custom Card URLs whenever a card is locked for that user."
        ]
    }
];

function renderAdminHelpAnswer(queryText) {
    const area = document.getElementById("admin-help-answer-area");
    if (!area) return;
    const raw = String(queryText || "").trim();
    const q = raw.toLowerCase();

    if (!q) {
        area.innerHTML = "";
        return;
    }

    const words = q.replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(w => w.length >= 2);
    const scored = IU_ADMIN_HELP_KB.map(entry => {
        let score = 0;
        const haystack = (entry.q + " " + entry.summary + " " + entry.steps.join(" ")).toLowerCase();
        for (const w of words) {
            if (entry.tags.includes(w)) score += 5;
            else if (entry.tags.some(t => t.includes(w) || w.includes(t))) score += 3;
            if (entry.q.toLowerCase().includes(w)) score += 3;
            if (haystack.includes(w)) score += 1;
        }
        return { entry, score };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);

    if (scored.length === 0) {
        area.innerHTML = `
            <div class="admin-help-answer-card">
                <h5>🤔 No exact match found for "${escapeHtml(raw)}"</h5>
                <p style="margin:0;">Try keywords like <strong>offer letter</strong>, <strong>weekly target</strong>, <strong>holiday limit</strong>, <strong>daily check-in</strong>, <strong>work timer</strong>, <strong>volunteer</strong>, <strong>lock vs hide</strong>, <strong>new player</strong>, <strong>HR verify</strong>, or <strong>Vercel limit</strong> — or browse the complete workflows below.</p>
            </div>
        `;
        return;
    }

    area.innerHTML = scored.map(({ entry }) => `
        <div class="admin-help-answer-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                <h5>${escapeHtml(entry.q)}</h5>
                <button type="button" class="btn btn-secondary btn-sm btn-help-jump-tab" data-ws="${entry.workspace}" data-tab="${entry.tab}" style="white-space:nowrap;">Go to ${escapeHtml(entry.tabLabel)} →</button>
            </div>
            <p style="margin:0 0 6px 0;font-weight:600;">${escapeHtml(entry.summary)}</p>
            <ol>${entry.steps.map(s => `<li>${escapeHtml(s)}</li>`).join("")}</ol>
        </div>
    `).join("");

    area.querySelectorAll(".btn-help-jump-tab").forEach(btn => {
        btn.addEventListener("click", () => {
            if (typeof switchAdminWorkspace === "function") {
                switchAdminWorkspace(btn.getAttribute("data-ws"), btn.getAttribute("data-tab"));
            }
        });
    });
}

function renderAdminHelpPortal() {
    const chipsEl = document.getElementById("admin-help-quick-chips");
    const gridEl = document.getElementById("admin-help-workflow-grid");
    if (chipsEl && !chipsEl.dataset.built) {
        chipsEl.dataset.built = "true";
        const quickPrompts = [
            "Where do I add Offer Letter links?",
            "How do Weekly Responsibilities work?",
            "How to change holiday limit?",
            "How does Daily 24h Check-In work?",
            "What is Block vs Hide?",
            "How do I add a new player?",
            "Why can't volunteers see leaderboard?",
            "Vercel limit & security"
        ];
        chipsEl.innerHTML = quickPrompts.map(p => `<button type="button" class="admin-help-chip" data-q="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join("");
        chipsEl.querySelectorAll(".admin-help-chip").forEach(btn => {
            btn.addEventListener("click", () => {
                const q = btn.getAttribute("data-q");
                const inp = document.getElementById("admin-help-query-input");
                if (inp) inp.value = q;
                renderAdminHelpAnswer(q);
            });
        });
    }
    if (gridEl && !gridEl.dataset.built) {
        gridEl.dataset.built = "true";
        gridEl.innerHTML = IU_ADMIN_WORKFLOWS.map(wf => `
            <div class="admin-workflow-card">
                <h6>${escapeHtml(wf.title)}</h6>
                <ol class="admin-workflow-steps">${wf.steps.map(s => `<li>${escapeHtml(s)}</li>`).join("")}</ol>
            </div>
        `).join("");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    renderAdminHelpPortal();
    document.getElementById("admin-help-query-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        renderAdminHelpAnswer(document.getElementById("admin-help-query-input")?.value || "");
    });
    document.getElementById("admin-help-query-input")?.addEventListener("input", function () {
        if (!this.value.trim()) renderAdminHelpAnswer("");
    });

    // Member Portal Left Sidebar (Mobile Drawer) + Home Widget Wiring
    const mSidebar = document.getElementById("member-sidebar");
    const mBackdrop = document.getElementById("member-sidebar-backdrop");
    const mMenuBtn = document.getElementById("btn-member-mobile-menu");
    const closeMemberSidebar = () => {
        if (mSidebar) mSidebar.classList.remove("is-mobile-open");
        if (mBackdrop) mBackdrop.classList.remove("is-mobile-open");
        if (mMenuBtn) mMenuBtn.setAttribute("aria-expanded", "false");
    };
    if (mMenuBtn && mSidebar) {
        mMenuBtn.addEventListener("click", () => {
            const next = !mSidebar.classList.contains("is-mobile-open");
            mSidebar.classList.toggle("is-mobile-open", next);
            if (mBackdrop) mBackdrop.classList.toggle("is-mobile-open", next);
            mMenuBtn.setAttribute("aria-expanded", next ? "true" : "false");
        });
    }
    document.getElementById("btn-member-mobile-menu-close")?.addEventListener("click", closeMemberSidebar);
    mBackdrop?.addEventListener("click", closeMemberSidebar);
    document.querySelectorAll("#member-portal-nav-tabs .portal-tab-btn").forEach(btn => {
        btn.addEventListener("click", closeMemberSidebar);
    });

    // Quick jump buttons on thin Home tab
    document.querySelectorAll("[data-jump-portal-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
            const t = btn.getAttribute("data-jump-portal-tab");
            document.querySelector(`#member-portal-nav-tabs .portal-tab-btn[data-portal-tab="${t}"]`)?.click();
        });
    });

    // Unified per-box ? help popover toggles on Today & Home
    document.querySelectorAll("#portal-tab-home [data-home-help-target]").forEach(btn => {
        btn.addEventListener("click", function () {
            const targetId = this.getAttribute("data-home-help-target");
            const pop = targetId ? document.getElementById(targetId) : null;
            if (!pop) return;
            const nextOpen = pop.style.display === "none" || !pop.style.display;
            pop.style.display = nextOpen ? "block" : "none";
            this.setAttribute("aria-expanded", nextOpen ? "true" : "false");
        });
    });

    // Home Clock-In / Clock-Out buttons mirror the main Work Timer section inside Tracker
    document.getElementById("btn-home-wt-start")?.addEventListener("click", () => {
        document.getElementById("btn-wt-start")?.click();
    });
    document.getElementById("btn-home-wt-stop")?.addEventListener("click", () => {
        document.querySelector('#member-portal-nav-tabs .portal-tab-btn[data-portal-tab="portal-tab-tracker"]')?.click();
        setTimeout(() => document.getElementById("btn-wt-stop")?.click(), 60);
    });

    // Home Quick 24-Hour Work Update Submit
    document.getElementById("home-dc-quick-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const inp = document.getElementById("home-dc-input");
        const fb = document.getElementById("home-dc-feedback");
        const summary = (inp?.value || "").trim();
        if (!summary) return;
        const btn = document.getElementById("btn-home-dc-submit");
        if (btn) btn.disabled = true;
        try {
            const json = await callWorkTimerAction({ action: "daily_update_submit", summary });
            const ctx = window._memberPortalContext || (window._memberPortalContext = {});
            if (!Array.isArray(ctx.dailyUpdates)) ctx.dailyUpdates = [];
            if (json.update) {
                const idx = ctx.dailyUpdates.findIndex(u => u && u.date === json.update.date);
                if (idx >= 0) ctx.dailyUpdates[idx] = json.update;
                else ctx.dailyUpdates.unshift(json.update);
            }
            if (inp) inp.value = "";
            if (fb) { fb.style.display = "inline"; fb.style.color = "#059669"; fb.textContent = "✓ Saved!"; }
            renderMemberDailyCheckinTab();
        } catch (err) {
            if (fb) { fb.style.display = "inline"; fb.style.color = "#dc2626"; fb.textContent = `❌ ${err.message}`; }
        } finally {
            if (btn) btn.disabled = false;
        }
    });
});


/* ==========================================================================
   FIRST-TIME GUIDED PORTAL WALKTHROUGH TOUR (VOLUNTEERS & CORE MEMBERS)
   ========================================================================== */
let _iuTourSteps = [];
let _iuTourIdx = 0;

function clearIuTourHighlight() {
    document.querySelectorAll(".iu-tour-highlight").forEach(el => el.classList.remove("iu-tour-highlight"));
}

function buildPortalTourSteps() {
    const ctx = window._memberPortalContext || {};
    const isExt = ctx.memberGroup === "external" ||
        (currentLoggedInMember && Array.isArray(appTeamData.externalMembers) && appTeamData.externalMembers.some(x => x && x.id === currentLoggedInMember.id));
    const hasTracker = Boolean(
        ctx.workTimerEnabled || ctx.dailyCheckinEnabled || ctx.responsibilitiesEnabled ||
        (currentLoggedInMember && (currentLoggedInMember.workTimerEnabled || currentLoggedInMember.dailyCheckinEnabled || currentLoggedInMember.responsibilitiesEnabled))
    );

    const steps = [
        {
            selector: "#member-sidebar",
            title: isExt ? "Welcome to your Volunteer Portal!" : "Welcome to your Core Committee Portal!",
            body: isExt
                ? "Use this left menu to move around your portal: Today & Home, Daily & Weekly Tracker (if assigned), Career Vault, and Accountability. Your portal stays private and focused on your own role."
                : "Use this left menu to switch cleanly between Today & Home, Daily & Weekly Tracker, Community (Leaderboard, Tasks, Peer Ratings), and your Account (Career Vault & Accountability)."
        },
        {
            selector: "#portal-tab-home",
            title: "🏠 Today & Home — Your Quick Summary",
            body: "This home page gives you only what matters today: compulsory Clock-In / Clock-Out, your 24-hour work update countdown, and a read-only summary of your tasks. Tap any ? button on a box for quick rules (-1 negative point if missed). Full penalty guidelines are inside Accountability."
        }
    ];

    if (hasTracker) {
        steps.push({
            selector: "#btn-portal-tab-tracker",
            title: "📋 Daily & Weekly Tracker (All-in-One)",
            body: "Click here to view your full Work Timer log sheet, submit daily updates, mark Leave/Unavailability dates, and update or add your Key & Weekly Responsibilities — everything in one single tab instead of scattered menus."
        });
    }

    steps.push({
        selector: '#member-portal-nav-tabs .portal-tab-btn[data-portal-tab="portal-tab-vault"]',
        title: "💎 Career Vault & Offer Letter",
        body: "Open Career Vault to view or download your official Offer Letter (once unlocked) and any perks or onboarding resources enabled for you. You can replay this tour anytime using the ❓ Tour button at the top."
    });

    return steps;
}

function renderIuTourStep() {
    const overlay = document.getElementById("iu-portal-tour-overlay");
    const badge = document.getElementById("iu-tour-step-badge");
    const title = document.getElementById("iu-tour-title");
    const body = document.getElementById("iu-tour-body");
    const dots = document.getElementById("iu-tour-dots");
    const btnBack = document.getElementById("btn-iu-tour-back");
    const btnNext = document.getElementById("btn-iu-tour-next");
    if (!overlay || !_iuTourSteps.length) return;

    clearIuTourHighlight();
    const step = _iuTourSteps[_iuTourIdx];
    const target = step.selector ? document.querySelector(step.selector) : null;
    if (target && target.offsetParent !== null) {
        target.classList.add("iu-tour-highlight");
    }

    if (badge) badge.textContent = `Step ${_iuTourIdx + 1} of ${_iuTourSteps.length}`;
    if (title) title.textContent = step.title;
    if (body) body.textContent = step.body;
    if (dots) {
        dots.innerHTML = _iuTourSteps.map((_, i) => `<span class="iu-tour-dot${i === _iuTourIdx ? " active" : ""}"></span>`).join("");
    }
    if (btnBack) btnBack.style.visibility = _iuTourIdx === 0 ? "hidden" : "visible";
    if (btnNext) btnNext.textContent = _iuTourIdx === _iuTourSteps.length - 1 ? "Got It ✓" : "Next →";
    overlay.style.display = "flex";
}

function startPortalWalkthrough(forceReset) {
    if (!currentLoggedInMember) return;
    _iuTourSteps = buildPortalTourSteps();
    if (!_iuTourSteps.length) return;
    _iuTourIdx = 0;
    // Always jump to Home first so spotlights match cleanly
    document.querySelector('#member-portal-nav-tabs .portal-tab-btn[data-portal-tab="portal-tab-home"]')?.click();
    if (forceReset) {
        try { localStorage.removeItem("iu_portal_tour_done_" + (currentLoggedInMember.id || currentLoggedInMember.email || "user")); } catch (_) {}
    }
    renderIuTourStep();
}

function closePortalWalkthrough() {
    clearIuTourHighlight();
    const overlay = document.getElementById("iu-portal-tour-overlay");
    if (overlay) overlay.style.display = "none";
    if (currentLoggedInMember) {
        try {
            localStorage.setItem("iu_portal_tour_done_" + (currentLoggedInMember.id || currentLoggedInMember.email || "user"), "1");
        } catch (_) {}
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-member-tour")?.addEventListener("click", () => startPortalWalkthrough(true));
    document.getElementById("btn-iu-tour-skip")?.addEventListener("click", closePortalWalkthrough);
    document.getElementById("btn-iu-tour-back")?.addEventListener("click", () => {
        if (_iuTourIdx > 0) {
            _iuTourIdx--;
            renderIuTourStep();
        }
    });
    document.getElementById("btn-iu-tour-next")?.addEventListener("click", () => {
        if (_iuTourIdx < _iuTourSteps.length - 1) {
            _iuTourIdx++;
            renderIuTourStep();
        } else {
            closePortalWalkthrough();
        }
    });
});


/* ==========================================================================
   INTERACTUP TEAM PORTAL — INSTALLABLE PWA (ZERO STALE DATA, AUTO-UPDATE)
   ========================================================================== */
(function initInteractUpPwa() {
    if (typeof window === "undefined") return;

    const isStandalone =
        (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
        window.navigator.standalone === true;
    if (isStandalone) {
        document.documentElement.classList.add("iu-pwa-standalone");
    }

    const ua = String(navigator.userAgent || "");
    const isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    let deferredPrompt = null;
    let refreshing = false;

    function getInstallBtn() {
        return document.getElementById("btn-member-install-app");
    }

    function syncInstallBtnVisibility() {
        const btn = getInstallBtn();
        if (!btn) return;
        const isNativeApp = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform());
        const isAppLink = document.documentElement.classList.contains("iu-team-app-only");
        if (isStandalone || isNativeApp || !isAppLink) {
            btn.style.display = "none";
            return;
        }
        if (deferredPrompt || isIos) {
            btn.style.display = "inline-flex";
        } else {
            btn.style.display = "none";
        }
    }

    function showIosInstallModal() {
        const modal = document.getElementById("iu-pwa-ios-modal");
        if (!modal) return;
        modal.style.display = "flex";
        const close = () => { modal.style.display = "none"; };
        document.getElementById("iu-pwa-ios-close")?.addEventListener("click", close, { once: true });
        document.getElementById("iu-pwa-ios-ok")?.addEventListener("click", close, { once: true });
        modal.onclick = (e) => { if (e.target === modal) close(); };
    }

    function showUpdateToast(worker) {
        const toast = document.getElementById("iu-pwa-update-toast");
        const btn = document.getElementById("iu-pwa-update-btn");
        if (!toast || !btn || !worker) return;
        toast.style.display = "flex";
        btn.onclick = () => {
            btn.disabled = true;
            btn.textContent = "Updating...";
            worker.postMessage({ type: "SKIP_WAITING" });
        };
    }

    function getNotifPermissionState() {
        if (typeof Notification === "undefined" || typeof Notification.requestPermission !== "function") {
            return "unsupported";
        }
        return Notification.permission || "default";
    }

    function isNativeCapacitorApp() {
        return Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform());
    }

    function syncNotifBellBtn() {
        const bell = document.getElementById("btn-member-notif-bell");
        if (!bell) return;
        const st = getNotifPermissionState();
        if (isNativeCapacitorApp() || (st === "unsupported" && !isIos)) {
            bell.style.display = "none";
            return;
        }
        bell.style.display = "inline-flex";
        if (st === "granted") {
            bell.textContent = "🔔 On";
            bell.title = "InteractUp reminders enabled";
            bell.style.background = "rgba(16, 185, 129, 0.14)";
            bell.style.borderColor = "rgba(16, 185, 129, 0.45)";
            bell.style.color = "#047857";
        } else if (st === "denied") {
            bell.textContent = "🔕 Blocked";
            bell.title = "Notifications blocked — tap for instructions";
            bell.style.background = "rgba(239, 68, 68, 0.1)";
            bell.style.borderColor = "rgba(239, 68, 68, 0.35)";
            bell.style.color = "#b91c1c";
        } else {
            bell.textContent = "🔔 Remind";
            bell.title = "Turn on InteractUp reminders";
            bell.style.background = "";
            bell.style.borderColor = "";
            bell.style.color = "";
        }
    }

    function openNotifPromptModal(forceOpen) {
        const modal = document.getElementById("iu-pwa-notif-modal");
        const statusEl = document.getElementById("iu-pwa-notif-status");
        const enableBtn = document.getElementById("iu-pwa-notif-enable");
        const recheckBtn = document.getElementById("iu-pwa-notif-recheck");
        const skipBtn = document.getElementById("iu-pwa-notif-skip");
        const logoutBtn = document.getElementById("iu-pwa-notif-logout");
        if (!modal || !enableBtn || !skipBtn) return;

        const st = getNotifPermissionState();
        if (st === "granted" && !forceOpen) {
            modal.style.display = "none";
            return;
        }

        if (statusEl) {
            statusEl.style.display = "none";
            statusEl.textContent = "";
            statusEl.style.background = "";
            statusEl.style.color = "";
        }

        const setStatus = (msg, isOk) => {
            if (!statusEl) return;
            statusEl.style.display = "block";
            statusEl.textContent = msg;
            statusEl.style.background = isOk ? "rgba(16,185,129,0.14)" : "rgba(245,158,11,0.14)";
            statusEl.style.color = isOk ? "#047857" : "#92400e";
        };

        // Mandatory mode: cannot close modal by clicking backdrop or skipping when permission is default/denied
        const isLockedGate = st !== "granted" && st !== "unsupported";

        if (recheckBtn) recheckBtn.style.display = "none";
        if (logoutBtn) logoutBtn.style.display = isLockedGate ? "inline-flex" : "none";

        if (st === "granted") {
            setStatus("✓ InteractUp reminders are enabled on this device.", true);
            enableBtn.style.display = "none";
            skipBtn.style.display = "inline-flex";
            skipBtn.textContent = "Close";
        } else if (st === "denied") {
            setStatus("Required: Notifications are blocked. Open your Browser or Phone Settings → Site Settings → Notifications → Allow for interactup.in, then tap Check Again below.", false);
            enableBtn.style.display = "none";
            skipBtn.style.display = "none";
            if (recheckBtn) recheckBtn.style.display = "inline-flex";
        } else if (st === "unsupported") {
            if (isIos && !isStandalone) {
                setStatus("On iPhone/iPad, notifications only work inside the installed app. Tap Share (↑) → Add to Home Screen, then open InteractUp from your Home Screen and allow notifications.", false);
                enableBtn.style.display = "none";
                skipBtn.style.display = "inline-flex";
                skipBtn.textContent = "Got it";
            } else {
                setStatus("This browser does not support notifications. Please switch to Chrome, Edge, or Safari (installed) to receive daily reminders.", false);
                enableBtn.style.display = "none";
                skipBtn.style.display = "inline-flex";
                skipBtn.textContent = "Continue (Unsupported)";
            }
        } else {
            enableBtn.style.display = "inline-flex";
            enableBtn.disabled = false;
            enableBtn.textContent = "🔔 Enable Reminders";
            skipBtn.style.display = "none";
        }

        modal.style.display = "flex";

        skipBtn.onclick = () => {
            if (isLockedGate) return;
            modal.style.display = "none";
        };
        modal.onclick = (e) => {
            if (!isLockedGate && e.target === modal) {
                modal.style.display = "none";
            }
        };
        if (logoutBtn) {
            logoutBtn.onclick = () => {
                modal.style.display = "none";
                if (typeof closeMemberPortal === "function") closeMemberPortal();
            };
        }
        if (recheckBtn) {
            recheckBtn.onclick = () => {
                syncNotifBellBtn();
                if (getNotifPermissionState() === "granted") {
                    modal.style.display = "none";
                } else {
                    setStatus("Still blocked. Please change Notifications to Allow in your Browser or Phone Settings for interactup.in, then tap Check Again.", false);
                }
            };
        }
        enableBtn.onclick = async () => {
            enableBtn.disabled = true;
            enableBtn.textContent = "Waiting...";
            try {
                const res = await Notification.requestPermission();
                syncNotifBellBtn();
                if (res === "granted") {
                    setStatus("✓ Reminders enabled! Opening your portal...", true);
                    enableBtn.style.display = "none";
                    if (logoutBtn) logoutBtn.style.display = "none";
                    if (typeof window.syncInteractUpPushSubscription === "function") {
                        window.syncInteractUpPushSubscription();
                    }
                    setTimeout(() => { modal.style.display = "none"; }, 650);
                } else if (res === "denied") {
                    setStatus("Required: Permission was blocked. Open Browser/Phone Settings → Site Settings → Notifications → Allow for interactup.in, then tap Check Again.", false);
                    enableBtn.style.display = "none";
                    if (recheckBtn) recheckBtn.style.display = "inline-flex";
                    if (logoutBtn) logoutBtn.style.display = "inline-flex";
                } else {
                    enableBtn.disabled = false;
                    enableBtn.textContent = "🔔 Enable Reminders";
                    setStatus("Notification permission is required to continue. Please tap Enable Reminders and choose Allow.", false);
                }
            } catch (_) {
                enableBtn.disabled = false;
                enableBtn.textContent = "🔔 Enable Reminders";
                setStatus("Could not request notification permission right now. Please tap Enable Reminders again.", false);
            }
        };
    }

    window.maybePromptInteractUpNotifications = function (forceOpen) {
        syncNotifBellBtn();
        if (forceOpen) {
            openNotifPromptModal(true);
            return;
        }
        const st = getNotifPermissionState();
        // Mandatory only where notifications are actually supported (never show confusing "unsupported browser" popup inside the Android APK!)
        if (isNativeCapacitorApp() || st === "unsupported") {
            return;
        }
        if (st !== "granted") {
            openNotifPromptModal(false);
        }
    };

    window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        deferredPrompt = e;
        syncInstallBtnVisibility();
    });

    window.addEventListener("appinstalled", () => {
        deferredPrompt = null;
        document.documentElement.classList.add("iu-pwa-standalone");
        const btn = getInstallBtn();
        if (btn) btn.style.display = "none";
    });

    document.addEventListener("DOMContentLoaded", () => {
        const btn = getInstallBtn();
        if (btn) {
            btn.addEventListener("click", async () => {
                if (deferredPrompt) {
                    deferredPrompt.prompt();
                    try { await deferredPrompt.userChoice; } catch {}
                    deferredPrompt = null;
                    syncInstallBtnVisibility();
                    return;
                }
                if (isIos) {
                    showIosInstallModal();
                }
            });
        }
        syncInstallBtnVisibility();
        syncNotifBellBtn();
        const bell = document.getElementById("btn-member-notif-bell");
        if (bell) {
            bell.addEventListener("click", () => openNotifPromptModal(true));
        }

        // Launched in Team-App-Only mode (/committee?app=1 or installed standalone PWA)
        const isTeamAppOnly = document.documentElement.classList.contains("iu-team-app-only");
        if (isTeamAppOnly && !document.body.classList.contains("admin-standalone-body")) {
            const loginModal = document.getElementById("team-login-modal");
            const portal = document.getElementById("member-portal-modal");
            if (typeof currentLoggedInMember !== "undefined" && currentLoggedInMember) {
                if (portal && !portal.classList.contains("active") && typeof openMemberPortal === "function") {
                    openMemberPortal(currentLoggedInMember);
                }
            } else if (loginModal && !portal?.classList.contains("active")) {
                loginModal.classList.add("active");
            }
        }
    });

    // Register update-safe Service Worker ONLY on the private app link (?app=1) or installed standalone app
    const isAppOnly = document.documentElement.classList.contains("iu-team-app-only");
    const isHttp = window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    if (isHttp && "serviceWorker" in navigator && (isAppOnly || isStandalone)) {
        window.addEventListener("load", () => {
            navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((reg) => {
                if (reg.waiting && navigator.serviceWorker.controller) {
                    showUpdateToast(reg.waiting);
                }
                reg.addEventListener("updatefound", () => {
                    const installing = reg.installing;
                    if (!installing) return;
                    installing.addEventListener("statechange", () => {
                        if (installing.state === "installed" && navigator.serviceWorker.controller) {
                            showUpdateToast(installing);
                        }
                    });
                });
                // Check for new deployed updates every 30 minutes while app stays open
                setInterval(() => { reg.update().catch(() => {}); }, 30 * 60 * 1000);
            }).catch(() => {});

            navigator.serviceWorker.addEventListener("controllerchange", () => {
                if (refreshing) return;
                refreshing = true;
                window.location.reload();
            });
        });
    }
})();


/* ==========================================================================
   APP LOGIN & TIME TRACKER + WEB PUSH NOTIFICATIONS (ADMIN + MEMBER)
   ========================================================================== */
(function initPushAndUsageSystem() {
    let _usageSessionId = null;
    let _usageInterval = null;
    let _usageBound = false;
    let _aaState = { sessions: [], subscribers: [], logs: [], settings: {}, missingToday: [], status: {}, todayIst: "" };

    function detectIuChannel() {
        if (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) {
            return "android_apk";
        }
        const isSa = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
        if (isSa || document.documentElement.classList.contains("iu-team-app-only")) {
            return "pwa_app";
        }
        return "web";
    }

    async function getAuthBearer() {
        if (!auth || !auth.currentUser) return null;
        try {
            const tok = await auth.currentUser.getIdToken();
            return tok ? `Bearer ${tok}` : null;
        } catch (_) {
            return null;
        }
    }

    async function sendUsagePing(keepalive) {
        if (!_usageSessionId || !isHttpOrigin()) return;
        const bearer = await getAuthBearer();
        if (!bearer) return;
        try {
            await fetch("/api/push-and-usage", {
                method: "POST",
                keepalive: Boolean(keepalive),
                headers: { "Content-Type": "application/json", Authorization: bearer },
                body: JSON.stringify({
                    action: "usage_ping",
                    sessionId: _usageSessionId,
                    channel: detectIuChannel()
                })
            });
        } catch (_) {}
    }

    window.startIuUsageTracking = function (member) {
        if (!member || !isHttpOrigin() || document.body.classList.contains("admin-standalone-body")) return;
        if (!_usageSessionId) {
            _usageSessionId = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        }
        sendUsagePing(false);
        if (_usageInterval) clearInterval(_usageInterval);
        _usageInterval = setInterval(() => {
            if (document.visibilityState === "visible") sendUsagePing(false);
        }, 60 * 1000);
        if (!_usageBound) {
            _usageBound = true;
            document.addEventListener("visibilitychange", () => {
                if (_usageSessionId) sendUsagePing(document.visibilityState !== "visible");
            });
            window.addEventListener("pagehide", () => {
                if (_usageSessionId) sendUsagePing(true);
            });
        }
    };

    window.stopIuUsageTracking = function () {
        if (_usageSessionId) sendUsagePing(true);
        if (_usageInterval) { clearInterval(_usageInterval); _usageInterval = null; }
        _usageSessionId = null;
    };

    function urlBase64ToUint8Array(base64String) {
        const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
        const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
        return outputArray;
    }

    let _nativePushWired = false;
    async function registerNativeAndroidFcmToken(bearer) {
        const cap = window.Capacitor;
        const pushPlugin = cap && cap.Plugins && cap.Plugins.PushNotifications;
        if (!pushPlugin || typeof pushPlugin.register !== "function") return;
        try {
            if (!_nativePushWired) {
                _nativePushWired = true;
                pushPlugin.addListener("registration", async (tokenObj) => {
                    const tok = tokenObj && tokenObj.value ? String(tokenObj.value).trim() : "";
                    if (!tok) return;
                    const liveBearer = await getAuthBearer();
                    if (!liveBearer) return;
                    try {
                        await fetch("/api/push-and-usage", {
                            method: "POST",
                            headers: { "Content-Type": "application/json", Authorization: liveBearer },
                            body: JSON.stringify({
                                action: "push_subscribe",
                                channel: "android_apk",
                                fcmToken: tok
                            })
                        });
                    } catch (_) {}
                });
                pushPlugin.addListener("pushNotificationReceived", () => {
                    if (typeof window.loadMemberInAppInbox === "function") {
                        window.loadMemberInAppInbox(true);
                    }
                });
                pushPlugin.addListener("pushNotificationActionPerformed", () => {
                    if (typeof window.loadMemberInAppInbox === "function") {
                        window.loadMemberInAppInbox(true);
                    }
                });
            }
            const perm = await pushPlugin.checkPermissions();
            if (perm && perm.receive !== "granted") {
                const req = await pushPlugin.requestPermissions();
                if (!req || req.receive !== "granted") return;
            }
            await pushPlugin.register();
        } catch (_) {}
    }

    window.syncInteractUpPushSubscription = async function () {
        if (!isHttpOrigin() || document.body.classList.contains("admin-standalone-body")) return;
        const bearer = await getAuthBearer();
        if (!bearer) return;
        if (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) {
            await registerNativeAndroidFcmToken(bearer);
            return;
        }
        if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
        if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
        try {
            const keyRes = await fetch("/api/push-and-usage?action=vapid_public_key");
            const keyJson = await keyRes.json().catch(() => null);
            if (!keyJson || !keyJson.configured || !keyJson.publicKey) return;

            let reg = await navigator.serviceWorker.getRegistration("/");
            if (!reg) {
                reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => null);
            }
            if (!reg) return;
            await navigator.serviceWorker.ready;

            let sub = await reg.pushManager.getSubscription();
            if (!sub) {
                sub = await reg.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array(keyJson.publicKey)
                });
            }
            if (!sub) return;
            await fetch("/api/push-and-usage", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: bearer },
                body: JSON.stringify({
                    action: "push_subscribe",
                    channel: detectIuChannel(),
                    subscription: sub.toJSON()
                })
            });
        } catch (_) {}
    };

    function fmtDur(sec) {
        const s = Math.max(0, Number(sec) || 0);
        if (s < 60) return s > 0 ? `${s}s` : "< 1m";
        const mins = Math.floor(s / 60);
        if (mins < 60) return `${mins}m`;
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return m ? `${h}h ${m}m` : `${h}h`;
    }

    function fmtIstTime(iso) {
        if (!iso) return "—";
        try {
            return new Date(iso).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true
            });
        } catch (_) {
            return String(iso).slice(0, 16);
        }
    }

    function fmtChannelLabel(ch) {
        if (ch === "android_apk") return "📱 Android App";
        if (ch === "pwa_app") return "📲 Installed App";
        return "🌐 Website";
    }

    function renderAdminAppAlertsKpis() {
        const grid = document.getElementById("aa-kpi-grid");
        if (!grid) return;
        const today = _aaState.todayIst || new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
        const todaySess = _aaState.sessions.filter(s => s && s.dateIst === today);
        const uniqueToday = new Set(todaySess.map(s => s.memberId || s.email)).size;
        const totalDur = _aaState.sessions.reduce((sum, s) => sum + (Number(s.durationSec) || 0), 0);
        const avgDur = _aaState.sessions.length ? Math.round(totalDur / _aaState.sessions.length) : 0;
        grid.innerHTML = `
            <div class="admin-summary-kpi"><span class="kpi-label">Logged In Today</span><span class="kpi-val">${uniqueToday}</span></div>
            <div class="admin-summary-kpi"><span class="kpi-label">Total Sessions</span><span class="kpi-val">${_aaState.sessions.length}</span></div>
            <div class="admin-summary-kpi"><span class="kpi-label">Avg Session Time</span><span class="kpi-val">${fmtDur(avgDur)}</span></div>
            <div class="admin-summary-kpi"><span class="kpi-label">Push Devices Ready</span><span class="kpi-val" style="color:#0f766e;">${_aaState.subscribers.length}</span></div>
            <div class="admin-summary-kpi"><span class="kpi-label">Missing 24h Update</span><span class="kpi-val" style="color:#dc2626;">${_aaState.missingToday.length}</span></div>
        `;
    }

    function renderAdminAppAlertsSessions() {
        const tbody = document.getElementById("aa-sessions-tbody");
        const totalsEl = document.getElementById("aa-member-totals");
        if (!tbody) return;
        const q = String(document.getElementById("aa-sess-search")?.value || "").trim().toLowerCase();
        const grp = document.getElementById("aa-sess-filter-group")?.value || "all";
        const ch = document.getElementById("aa-sess-filter-channel")?.value || "all";

        const filtered = _aaState.sessions.filter(s => {
            if (!s) return false;
            if (grp !== "all" && s.memberGroup !== grp) return false;
            if (ch !== "all" && s.channel !== ch) return false;
            if (q && !`${s.memberName || ""} ${s.email || ""}`.toLowerCase().includes(q)) return false;
            return true;
        });

        if (totalsEl) {
            const today = _aaState.todayIst || new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
            const map = new Map();
            _aaState.sessions.filter(s => s && s.dateIst === today).forEach(s => {
                const key = s.memberName || s.email || "Unknown";
                map.set(key, (map.get(key) || 0) + (Number(s.durationSec) || 0));
            });
            totalsEl.innerHTML = map.size
                ? Array.from(map.entries()).map(([name, secs]) =>
                    `<span style="font-size:0.74rem;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(15,118,110,0.1);color:#0f766e;border:1px solid rgba(15,118,110,0.25);">${escapeHtml(name)}: ${fmtDur(secs)} today</span>`
                ).join("")
                : `<span style="font-size:0.76rem;color:var(--text-muted);">No sessions logged today yet.</span>`;
        }

        if (!filtered.length) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:18px;">No matching login sessions recorded yet.</td></tr>`;
            return;
        }
        tbody.innerHTML = filtered.map(s => `
            <tr>
                <td><strong>${escapeHtml(s.memberName || "Member")}</strong><div style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(s.email || "")}</div></td>
                <td>${s.memberGroup === "external" ? "Volunteer" : "Core"}</td>
                <td>${escapeHtml(fmtChannelLabel(s.channel))}</td>
                <td style="white-space:nowrap;">${escapeHtml(fmtIstTime(s.loginAt))}</td>
                <td style="white-space:nowrap;">${escapeHtml(fmtIstTime(s.lastSeenAt))}</td>
                <td style="white-space:nowrap;"><strong>${fmtDur(s.durationSec)}</strong></td>
            </tr>
        `).join("");
    }

    function renderAdminAppAlertsPush() {
        const pills = document.getElementById("aa-status-pills");
        if (pills) {
            const wpOk = Boolean(_aaState.status && _aaState.status.webPushConfigured);
            const cronOk = Boolean(_aaState.status && _aaState.status.cronSecretConfigured);
            pills.innerHTML = `
                <span style="font-size:0.75rem;font-weight:800;padding:4px 10px;border-radius:999px;background:${wpOk ? "rgba(16,185,129,0.14)" : "rgba(245,158,11,0.16)"};color:${wpOk ? "#047857" : "#92400e"};">${wpOk ? "✓ Web Push Active" : "⚠ Web Push Keys Needed (see setup below)"}</span>
                <span style="font-size:0.75rem;font-weight:800;padding:4px 10px;border-radius:999px;background:${cronOk ? "rgba(16,185,129,0.14)" : "rgba(100,116,139,0.15)"};color:${cronOk ? "#047857" : "#475569"};">${cronOk ? "✓ 9 PM IST Auto-Cron Ready" : "○ Auto-Cron Secret Optional"}</span>
                <span style="font-size:0.75rem;font-weight:800;padding:4px 10px;border-radius:999px;background:rgba(239,68,68,0.12);color:#b91c1c;">Missing Today: ${_aaState.missingToday.length}</span>
            `;
        }

        const selMember = document.getElementById("aa-push-member");
        const core = Array.isArray(appTeamData.committeeMembers) ? appTeamData.committeeMembers.filter(m => m && m.id && !m.portalLocked) : [];
        const ext = Array.isArray(appTeamData.externalMembers) ? appTeamData.externalMembers.filter(m => m && m.id && !m.portalLocked) : [];
        const allPeople = core.map(m => ({ id: m.id, name: m.name, tag: "Core" }))
            .concat(ext.map(m => ({ id: m.id, name: m.name, tag: m.role || "Volunteer" })));
        if (selMember) {
            selMember.innerHTML = allPeople.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.tag)})</option>`).join("");
        }

        // Populate multi-select checkboxes (preserve checked selection across refreshes)
        const multiList = document.getElementById("aa-push-multi-list");
        if (multiList) {
            const prevChecked = new Set(Array.from(multiList.querySelectorAll("input.aa-multi-chk:checked")).map(el => el.value));
            const mq = String(document.getElementById("aa-push-multi-search")?.value || "").trim().toLowerCase();
            const filteredPeople = mq ? allPeople.filter(p => `${p.name} ${p.tag}`.toLowerCase().includes(mq)) : allPeople;
            multiList.innerHTML = filteredPeople.length
                ? filteredPeople.map(p => `<label style="display:flex;align-items:center;gap:8px;font-size:0.8rem;font-weight:700;cursor:pointer;padding:3px 2px;margin:0;"><input type="checkbox" class="aa-multi-chk" value="${escapeHtml(p.id)}"${prevChecked.has(p.id) ? " checked" : ""} style="width:15px;height:15px;accent-color:#0f766e;"><span>${escapeHtml(p.name)}</span><span style="margin-left:auto;font-size:0.7rem;color:var(--text-muted);">${escapeHtml(p.tag)}</span></label>`).join("")
                : `<div style="font-size:0.76rem;color:var(--text-muted);padding:6px;">No matching people.</div>`;
            const updateCnt = () => {
                const cntEl = document.getElementById("aa-push-multi-count");
                if (cntEl) cntEl.textContent = String(multiList.querySelectorAll("input.aa-multi-chk:checked").length);
            };
            multiList.querySelectorAll("input.aa-multi-chk").forEach(chk => chk.addEventListener("change", updateCnt));
            updateCnt();
        }

        const st = _aaState.settings || {};
        const autoChk = document.getElementById("aa-auto-enabled");
        const autoTitle = document.getElementById("aa-auto-title");
        const autoBody = document.getElementById("aa-auto-body");
        if (autoChk) autoChk.checked = st.autoEnabled !== false;
        if (autoTitle) autoTitle.value = st.reminderTitle !== undefined ? st.reminderTitle : "InteractUp — Daily 24h Update Reminder";
        if (autoBody) autoBody.value = st.reminderBody || "Please submit your daily update before 12:00 AM IST to avoid -1 negative mark.";

        const updVer = document.getElementById("aa-upd-ver");
        const updLbl = document.getElementById("aa-upd-label");
        const updUrl = document.getElementById("aa-upd-url");
        const updNote = document.getElementById("aa-upd-note");
        const updReq = document.getElementById("aa-upd-req");
        if (updVer) updVer.value = st.appLatestVersion ? String(st.appLatestVersion) : "3";
        if (updLbl) updLbl.value = st.appLatestLabel || "";
        if (updUrl) updUrl.value = st.appDownloadUrl || "";
        if (updNote) updNote.value = st.appUpdateNote || "";
        if (updReq) updReq.checked = Boolean(st.appUpdateRequired);

        const subCnt = document.getElementById("aa-sub-count");
        const subList = document.getElementById("aa-subscribers-list");
        if (subCnt) subCnt.textContent = String(_aaState.subscribers.length);
        if (subList) {
            subList.innerHTML = _aaState.subscribers.length
                ? _aaState.subscribers.map(d => `<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--border-light);"><span><strong>${escapeHtml(d.memberName || d.email)}</strong> (${d.memberGroup === "external" ? "Vol" : "Core"})</span><span style="color:var(--text-muted);">${escapeHtml(fmtChannelLabel(d.channel))}</span></div>`).join("")
                : `<div style="color:var(--text-muted);padding:8px 0;line-height:1.5;"><strong>0 push devices registered yet.</strong><br>All messages still deliver immediately to every member's <strong>In-App 📬 Inbox</strong> (with live Read receipts below).<br><span style="font-size:0.75rem;">• Browser/PWA users auto-register once VAPID keys are live in Vercel.<br>• Standalone Android APK users need Firebase <code>google-services.json</code> added for closed-app phone push alerts.</span></div>`;
        }

        const nameById = new Map(allPeople.map(p => [p.id, p.name]));
        const logList = document.getElementById("aa-logs-list");
        if (logList) {
            logList.innerHTML = _aaState.logs.length
                ? _aaState.logs.map(l => {
                    const recCount = Array.isArray(l.targetMemberIds) ? l.targetMemberIds.length : 0;
                    const readIds = Array.isArray(l.readByMemberIds) ? l.readByMemberIds : [];
                    const readNames = readIds.map(id => nameById.get(id) || id).filter(Boolean);
                    const pushOk = (l.sentCount || 0) > 0;
                    const titleRow = l.title ? `<strong>${escapeHtml(l.title)}</strong>` : `<strong style="color:var(--text-muted);font-style:italic;">(No title)</strong>`;
                    return `<div style="padding:8px 0;border-bottom:1px solid var(--border-light);">
                        <div style="display:flex;justify-content:space-between;gap:8px;">${titleRow}<span style="font-size:0.72rem;color:var(--text-muted);white-space:nowrap;">${escapeHtml(fmtIstTime(l.sentAt))}</span></div>
                        <div style="color:var(--text-secondary);font-size:0.79rem;margin-top:2px;">${escapeHtml(l.body)}</div>
                        <div style="font-size:0.72rem;color:var(--text-muted);margin-top:4px;line-height:1.45;">
                            To: <strong>${escapeHtml(l.target)}</strong>
                            ${recCount ? ` &bull; In-App Inbox: <strong>${recCount}</strong> &bull; Read: <strong style="color:${readIds.length ? "#059669" : "var(--text-muted)"};">${readIds.length}/${recCount}</strong>` : ""}
                            &bull; Phone Push: <strong style="color:${pushOk ? "#059669" : "#b45309"};">${l.sentCount || 0}/${l.matchedDevices || 0}</strong>
                            ${readNames.length ? `<div style="color:#047857;font-size:0.7rem;">✓ Read by: ${escapeHtml(readNames.join(", "))}</div>` : ""}
                            ${l.skippedReason ? `<div style="color:#b45309;font-size:0.7rem;">ℹ ${escapeHtml(l.skippedReason)}</div>` : ""}
                        </div>
                    </div>`;
                }).join("")
                : `<div style="color:var(--text-muted);padding:10px 0;">No notifications sent yet.</div>`;
        }
    }

    window.loadAdminAppAlertsTab = async function () {
        const bearer = await getAuthBearer();
        if (!bearer) return;
        const tbody = document.getElementById("aa-sessions-tbody");
        if (tbody) tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:16px;">Loading live sessions &amp; alerts...</td></tr>`;
        try {
            const res = await fetch("/api/push-and-usage?action=overview", { headers: { Authorization: bearer } });
            const json = await res.json().catch(() => null);
            if (!res.ok || !json || !json.ok) {
                if (tbody) tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#dc2626;padding:16px;">Could not load App &amp; Alerts data (deploy latest backend first).</td></tr>`;
                return;
            }
            _aaState = json;
            renderAdminAppAlertsKpis();
            renderAdminAppAlertsSessions();
            renderAdminAppAlertsPush();
        } catch (_) {
            if (tbody) tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#dc2626;padding:16px;">Network error loading App &amp; Alerts.</td></tr>`;
        }
    };

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll("#aa-subtabs .admin-subtab-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const sub = btn.getAttribute("data-aa-subtab");
                document.querySelectorAll("#aa-subtabs .admin-subtab-btn").forEach(b => b.classList.toggle("active", b === btn));
                const tr = document.getElementById("aa-pane-tracker");
                const pu = document.getElementById("aa-pane-push");
                if (tr) tr.style.display = sub === "tracker" ? "" : "none";
                if (pu) pu.style.display = sub === "push" ? "" : "none";
            });
        });

        document.getElementById("btn-aa-refresh")?.addEventListener("click", () => window.loadAdminAppAlertsTab());
        document.getElementById("aa-sess-search")?.addEventListener("input", renderAdminAppAlertsSessions);
        document.getElementById("aa-sess-filter-group")?.addEventListener("change", renderAdminAppAlertsSessions);
        document.getElementById("aa-sess-filter-channel")?.addEventListener("change", renderAdminAppAlertsSessions);

        document.getElementById("aa-push-target")?.addEventListener("change", (e) => {
            const val = e.target.value;
            const w = document.getElementById("aa-push-member-wrap");
            const mw = document.getElementById("aa-push-multi-wrap");
            if (w) w.style.display = val === "member" ? "" : "none";
            if (mw) mw.style.display = val === "selected" ? "" : "none";
        });
        document.getElementById("aa-push-multi-search")?.addEventListener("input", renderAdminAppAlertsPush);
        document.getElementById("btn-aa-multi-all")?.addEventListener("click", () => {
            document.querySelectorAll("#aa-push-multi-list input.aa-multi-chk").forEach(c => { c.checked = true; });
            const cntEl = document.getElementById("aa-push-multi-count");
            if (cntEl) cntEl.textContent = String(document.querySelectorAll("#aa-push-multi-list input.aa-multi-chk:checked").length);
        });
        document.getElementById("btn-aa-multi-clear")?.addEventListener("click", () => {
            document.querySelectorAll("#aa-push-multi-list input.aa-multi-chk").forEach(c => { c.checked = false; });
            const cntEl = document.getElementById("aa-push-multi-count");
            if (cntEl) cntEl.textContent = "0";
        });

        // Member In-App Notification Inbox (instant delivery inside Android APK, PWA & Web + live read receipts)
        let _memberInboxItems = [];
        function renderMemberInboxUi(autoOpenIfUnread) {
            const badge = document.getElementById("member-inbox-badge");
            const list = document.getElementById("iu-member-inbox-list");
            const modal = document.getElementById("iu-member-inbox-modal");
            const unread = _memberInboxItems.filter(x => !x.read).length;
            if (badge) {
                badge.textContent = unread > 9 ? "9+" : String(unread);
                badge.style.display = unread > 0 ? "inline-flex" : "none";
            }
            if (list) {
                list.innerHTML = _memberInboxItems.length
                    ? _memberInboxItems.map(n => `<div style="padding:10px 12px;border-radius:12px;border:1.5px solid ${n.read ? "var(--border-light,#e2e8f0)" : "rgba(15,118,110,0.45)"};background:${n.read ? "var(--bg-white,#fff)" : "rgba(15,118,110,0.06)"};">
                        <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                            <strong style="font-size:0.86rem;">${escapeHtml(n.title || "InteractUp Reminder")}</strong>
                            ${n.read ? `<span style="font-size:0.68rem;color:var(--text-muted);">Read</span>` : `<span style="font-size:0.68rem;font-weight:800;color:#0f766e;">NEW</span>`}
                        </div>
                        <div style="font-size:0.84rem;color:var(--text-secondary,#334155);margin-top:4px;line-height:1.45;">${escapeHtml(n.body)}</div>
                        <div style="font-size:0.7rem;color:var(--text-muted);margin-top:5px;">${escapeHtml(fmtIstTime(n.sentAt))}</div>
                    </div>`).join("")
                    : `<div style="text-align:center;color:var(--text-muted);font-size:0.84rem;padding:22px 10px;">No notifications yet.</div>`;
            }
            if (autoOpenIfUnread && unread > 0 && modal) {
                const notifGate = document.getElementById("iu-pwa-notif-modal");
                if (!notifGate || notifGate.style.display === "none") {
                    modal.style.display = "flex";
                }
            }
        }
        function maybeShowApkUpdateModal(u) {
            if (!u || !window.Capacitor || typeof window.Capacitor.isNativePlatform !== "function" || !window.Capacitor.isNativePlatform()) return;
            const uaMatch = String(navigator.userAgent || "").match(/IUApkV\/(\d+)/);
            const hasPushPlugin = Boolean(window.Capacitor.Plugins && window.Capacitor.Plugins.PushNotifications);
            const currentCode = uaMatch ? Number(uaMatch[1]) : (hasPushPlugin ? 3 : 2);
            if (u.versionCode > currentCode && u.downloadUrl && /^https:\/\//i.test(u.downloadUrl)) {
                const m = document.getElementById("iu-apk-update-modal");
                const t = document.getElementById("iu-apk-update-title");
                const n = document.getElementById("iu-apk-update-note");
                const dl = document.getElementById("iu-apk-update-download");
                const lt = document.getElementById("iu-apk-update-later");
                if (m && dl) {
                    if (t) t.textContent = `New App Update (${u.versionLabel || ("v" + u.versionCode)})`;
                    if (n) n.textContent = u.note || "A newer version of InteractUp Team Portal is available. Download & install right over your current app — no uninstall needed.";
                    dl.href = u.downloadUrl;
                    if (lt) {
                        lt.style.display = u.required ? "none" : "inline-flex";
                        lt.onclick = () => { m.style.display = "none"; };
                    }
                    m.style.display = "flex";
                }
            }
        }
        // Check for mandatory APK update immediately on app launch (even before login)
        if (isHttpOrigin() && !document.body.classList.contains("admin-standalone-body") && window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) {
            fetch("/api/push-and-usage?action=vapid_public_key", { cache: "no-store" })
                .then(r => r.json())
                .then(j => { if (j && j.appUpdate) maybeShowApkUpdateModal(j.appUpdate); })
                .catch(() => {});
        }
        window.loadMemberInAppInbox = async function (autoOpenIfUnread) {
            if (!isHttpOrigin() || document.body.classList.contains("admin-standalone-body")) return;
            const bearer = await getAuthBearer();
            if (!bearer) return;
            try {
                const res = await fetch("/api/push-and-usage?action=my_notifications", { headers: { Authorization: bearer }, cache: "no-store" });
                const json = await res.json().catch(() => null);
                if (res.ok && json && json.ok && Array.isArray(json.notifications)) {
                    _memberInboxItems = json.notifications;
                    renderMemberInboxUi(Boolean(autoOpenIfUnread));
                }
                if (res.ok && json && json.appUpdate) {
                    maybeShowApkUpdateModal(json.appUpdate);
                }
            } catch (_) {}
        };
        document.getElementById("btn-member-inbox")?.addEventListener("click", () => {
            const modal = document.getElementById("iu-member-inbox-modal");
            renderMemberInboxUi(false);
            if (modal) modal.style.display = "flex";
            window.loadMemberInAppInbox(false);
        });
        document.getElementById("iu-member-inbox-close")?.addEventListener("click", () => {
            const modal = document.getElementById("iu-member-inbox-modal");
            if (modal) modal.style.display = "none";
        });
        document.getElementById("iu-member-inbox-modal")?.addEventListener("click", (e) => {
            if (e.target && e.target.id === "iu-member-inbox-modal") e.target.style.display = "none";
        });
        document.getElementById("iu-member-inbox-mark-all")?.addEventListener("click", async () => {
            const unreadIds = _memberInboxItems.filter(x => !x.read).map(x => x.id);
            const modal = document.getElementById("iu-member-inbox-modal");
            if (!unreadIds.length) {
                if (modal) modal.style.display = "none";
                return;
            }
            const bearer = await getAuthBearer();
            if (!bearer) return;
            try {
                const res = await fetch("/api/push-and-usage", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Authorization: bearer },
                    body: JSON.stringify({ action: "mark_notif_read", notificationIds: unreadIds })
                });
                if (res.ok) {
                    _memberInboxItems.forEach(x => { x.read = true; });
                    renderMemberInboxUi(false);
                }
            } catch (_) {}
            if (modal) modal.style.display = "none";
        });

        document.getElementById("btn-aa-export-csv")?.addEventListener("click", () => {
            const rows = [["Member", "Email", "Group", "Channel", "Date IST", "Login Time IST", "Last Seen IST", "Time Spent"]];
            _aaState.sessions.forEach(s => {
                rows.push([s.memberName || "", s.email || "", s.memberGroup || "", s.channel || "", s.dateIst || "", fmtIstTime(s.loginAt), fmtIstTime(s.lastSeenAt), fmtDur(s.durationSec)]);
            });
            const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `InteractUp_App_Logins_${_aaState.todayIst || "export"}.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        });

        document.getElementById("aa-send-push-form")?.addEventListener("submit", async (e) => {
            e.preventDefault();
            const fb = document.getElementById("aa-send-feedback");
            const btn = document.getElementById("btn-aa-send-push");
            const bearer = await getAuthBearer();
            if (!bearer) return;
            if (btn) btn.disabled = true;
            const targetVal = document.getElementById("aa-push-target")?.value || "all";
            const selectedIds = targetVal === "selected"
                ? Array.from(document.querySelectorAll("#aa-push-multi-list input.aa-multi-chk:checked")).map(c => c.value)
                : [];
            if (targetVal === "selected" && !selectedIds.length) {
                if (fb) {
                    fb.style.display = "block";
                    fb.style.color = "#dc2626";
                    fb.textContent = "Please check at least one person.";
                }
                if (btn) btn.disabled = false;
                return;
            }
            try {
                const res = await fetch("/api/push-and-usage", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Authorization: bearer },
                    body: JSON.stringify({
                        action: "send_push",
                        target: targetVal,
                        memberId: document.getElementById("aa-push-member")?.value || "",
                        memberIds: selectedIds,
                        title: document.getElementById("aa-push-title")?.value || "",
                        body: document.getElementById("aa-push-body")?.value || ""
                    })
                });
                const j = await res.json().catch(() => null);
                if (fb) {
                    fb.style.display = "block";
                    if (res.ok && j && j.ok) {
                        const r = j.result || {};
                        const inboxN = Array.isArray(r.targetMemberIds) ? r.targetMemberIds.length : 0;
                        fb.style.color = "#059669";
                        fb.textContent = (r.sentCount || 0) > 0
                            ? `✓ Sent phone push to ${r.sentCount}/${r.matchedDevices || 0} device(s) + In-App Inbox (${inboxN} people).`
                            : `✓ Delivered to In-App 📬 Inbox for ${inboxN} person(s). (Phone push: ${r.sentCount || 0}/${r.matchedDevices || 0} — ${r.skippedReason || "no devices subscribed yet"}.)`;
                    } else {
                        fb.style.color = "#dc2626";
                        fb.textContent = (j && j.error) || "Could not send notification.";
                    }
                }
                window.loadAdminAppAlertsTab();
            } finally {
                if (btn) btn.disabled = false;
            }
        });

        document.getElementById("aa-settings-form")?.addEventListener("submit", async (e) => {
            e.preventDefault();
            const fb = document.getElementById("aa-settings-feedback");
            const bearer = await getAuthBearer();
            if (!bearer) return;
            const res = await fetch("/api/push-and-usage", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: bearer },
                body: JSON.stringify({
                    action: "save_settings",
                    autoEnabled: Boolean(document.getElementById("aa-auto-enabled")?.checked),
                    reminderTimeIst: "21:00",
                    reminderTitle: document.getElementById("aa-auto-title")?.value || "",
                    reminderBody: document.getElementById("aa-auto-body")?.value || ""
                })
            });
            if (fb) {
                fb.style.display = "block";
                fb.style.color = res.ok ? "#059669" : "#dc2626";
                fb.textContent = res.ok ? "✓ Nightly reminder settings saved!" : "Could not save settings.";
            }
        });

        document.getElementById("btn-aa-test-auto")?.addEventListener("click", async () => {
            const fb = document.getElementById("aa-settings-feedback");
            const bearer = await getAuthBearer();
            if (!bearer) return;
            const res = await fetch("/api/push-and-usage", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: bearer },
                body: JSON.stringify({ action: "run_daily_reminders", force: true })
            });
            const j = await res.json().catch(() => null);
            if (fb) {
                fb.style.display = "block";
                if (res.ok && j && j.ok) {
                    fb.style.color = "#059669";
                    fb.textContent = j.skipped
                        ? "Everyone has already submitted today (or is paused / on leave)."
                        : `✓ Reminder triggered for ${j.missingCount || 0} missing member(s).`;
                } else {
                    fb.style.color = "#dc2626";
                    fb.textContent = "Could not trigger reminder.";
                }
            }
            window.loadAdminAppAlertsTab();
        });

        document.getElementById("aa-app-update-form")?.addEventListener("submit", async (e) => {
            e.preventDefault();
            const fb = document.getElementById("aa-upd-feedback");
            const bearer = await getAuthBearer();
            if (!bearer) return;
            const url = String(document.getElementById("aa-upd-url")?.value || "").trim();
            if (url && !/^https:\/\//i.test(url)) {
                if (fb) { fb.style.display = "block"; fb.style.color = "#dc2626"; fb.textContent = "Download link must start with https://"; }
                return;
            }
            const res = await fetch("/api/push-and-usage", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: bearer },
                body: JSON.stringify({
                    action: "save_settings",
                    appLatestVersion: Number(document.getElementById("aa-upd-ver")?.value || 0),
                    appLatestLabel: String(document.getElementById("aa-upd-label")?.value || "").trim(),
                    appDownloadUrl: url,
                    appUpdateNote: String(document.getElementById("aa-upd-note")?.value || "").trim(),
                    appUpdateRequired: Boolean(document.getElementById("aa-upd-req")?.checked)
                })
            });
            if (fb) {
                fb.style.display = "block";
                fb.style.color = res.ok ? "#059669" : "#dc2626";
                fb.textContent = res.ok
                    ? (url ? "✓ Saved! Older Android apps will now show the Download Update prompt automatically." : "✓ Update prompt cleared.")
                    : "Could not save app update settings.";
            }
        });
    });
})();
