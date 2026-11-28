/**
 * Single source of truth for everything the site says.
 * Edit here, not in templates.
 */

export interface Project {
    id: string;
    title: string;
    role: string;
    org: string;
    period: string;
    /** The one measured fact. Rendered in signal colour. */
    metric: { value: string; unit: string; label: string };
    /** Numeric target for the count-up, when the metric is countable. */
    countTo?: number;
    countSuffix?: string;
    blurb: string;
    detail: string;
    stack: string[];
}

export interface RackGroup {
    label: string;
    items: string[];
}

export interface TimelineEntry {
    from: string;
    to: string;
    title: string;
    place: string;
    result?: string;
    notes: string[];
    state: 'past' | 'current' | 'next';
}

export interface Instrument {
    id: 'piano' | 'reed' | 'voice';
    name: string;
    grade: string;
    note: string;
}

export const PROFILE = {
    firstName: 'William',
    lastName: 'St John-Bacon',
    role: 'Software Engineer',
    org: 'JPMorganChase',
    location: 'Bournemouth, UK',
    thesis: 'I build serverless systems that hold up when two thousand people arrive at the same second.',
    email: 'willstjohnbacon@icloud.com',
    linkedin: 'https://www.linkedin.com/in/william-st-john-bacon-22254823a/',
    github: 'https://github.com/willstjohnbacon',
    cv: 'assets/william-st-john-bacon-cv.pdf',
} as const;

export const COORDINATES: { label: string; value: string }[] = [
    { label: 'Based', value: 'Bournemouth, UK' },
    { label: 'Degree', value: 'BSc (Hons) — First Class, Exeter' },
    { label: 'Next', value: 'MSc Artificial Intelligence, Bath' },
];

export const ABOUT: string[] = [
    'Four years ago I joined JPMorganChase as a degree apprentice and was handed something unusual for a first-year: sole ownership of an internal platform. It now serves a subscriber base of 17,000 employees and carries more than ten engineering knowledge-sharing sessions every week.',
    'Most of what I have learned since happened at the edges — when a Lambda is invoked two thousand times a second, when game state in MongoDB stops keeping up with per-tick reads, when a mobile app has to reach devices that sit outside the corporate network entirely.',
    'I am pointing that attention at AI next. Not prompting — the infrastructure underneath it: inference latency, model efficiency, and what it actually costs to put a large language model inside an enterprise.',
];

export const PROJECTS: Project[] = [
    {
        id: 'platform',
        title: 'Global event management platform',
        role: 'Sole developer',
        org: 'JPMorganChase',
        period: '2022 — present',
        metric: { value: '17,000', unit: 'subscribers', label: 'Reach' },
        countTo: 17000,
        blurb: 'A purpose-built platform for engineering knowledge-sharing across the firm.',
        detail: 'Every event, every registration, every session — one system, one engineer. It runs 10+ software engineering sessions a week and has been in continuous production use since I built it.',
        stack: ['Angular', 'NestJS', 'MongoDB', 'AWS'],
    },
    {
        id: 'migration',
        title: 'Public cloud migration',
        role: 'Lead — and final-year dissertation',
        org: 'JPMorganChase × University of Exeter',
        period: '2025 — 2026',
        metric: { value: '77', unit: 'dissertation', label: 'Assessed at' },
        countTo: 77,
        countSuffix: '%',
        blurb: 'Moved the platform off its existing footing and onto a highly available serverless architecture.',
        detail: 'Designed and provisioned the whole target environment with Terraform so the infrastructure was reviewable, repeatable and disposable. Written up as "Cloud Migration and Feature Development for an Event Management System".',
        stack: ['Terraform', 'AWS', 'Serverless', 'CI/CD'],
    },
    {
        id: 'mmo',
        title: 'MMO cloud learning game',
        role: 'Backend co-engineer',
        org: 'JPMorganChase',
        period: '2023 — 2026',
        metric: { value: '2,000', unit: 'users / second', label: 'Peak load' },
        countTo: 2000,
        blurb: 'A massively multiplayer education game where the traffic all arrives at once.',
        detail: 'A session opens and the entire cohort connects in the same breath — there is no ramp. Optimising high-frequency Lambda invocation and driving latency down far enough to absorb that spike was most of the engineering.',
        stack: ['AWS Lambda', 'Serverless', 'Node.js', 'TypeScript'],
    },
    {
        id: 'state',
        title: 'Game state, re-architected',
        role: 'Architect',
        org: 'JPMorganChase',
        period: '2024 — 2025',
        metric: {
            value: 'Mongo',
            unit: '→ ElastiCache',
            label: 'State layer',
        },
        blurb: 'Complex, mutable game state that MongoDB could no longer serve fast enough.',
        detail: 'Per-tick reads against a document store were the ceiling. I migrated state management to AWS ElastiCache and reshaped the access patterns around it — the difference between a game that stutters and one that does not.',
        stack: ['AWS ElastiCache', 'MongoDB', 'Redis patterns'],
    },
    {
        id: 'companion',
        title: 'Cross-network companion app',
        role: 'Sole developer',
        org: 'JPMorganChase',
        period: '2024 — 2025',
        metric: {
            value: 'Bi-directional',
            unit: 'WebSocket bridge',
            label: 'Transport',
        },
        blurb: 'A real-time mobile companion to the MMO, on the other side of the firewall.',
        detail: 'Secure internal corporate infrastructure on one side, personal mobile devices on the other, and state that has to stay in step across both. Solved with bi-directional WebSocket synchronisation.',
        stack: ['WebSockets', 'Mobile', 'AWS', 'TypeScript'],
    },
    {
        id: 'scratch',
        title: 'Drag-and-drop algorithm workshop',
        role: 'Engineer & co-host',
        org: "JPMC's premier engineering conference",
        period: '2025',
        metric: { value: '500', unit: 'attendees', label: 'Deployed to' },
        countTo: 500,
        blurb: 'A visual, Scratch-style coding interface for teaching algorithmic optimisation.',
        detail: 'Engineers assembled programs from modules and watched their choices change the outcome. It ran continuously across the conference floor, and I co-hosted the live competitive finale.',
        stack: ['Angular', 'Canvas', 'TypeScript', 'Algorithms'],
    },
];

export const RACK: RackGroup[] = [
    {
        label: 'Languages',
        items: ['TypeScript', 'JavaScript', 'Python', 'SQL', 'HTML / CSS'],
    },
    { label: 'Frameworks', items: ['Angular', 'NestJS', 'Node.js'] },
    {
        label: 'Cloud & infra',
        items: [
            'AWS Lambda',
            'AWS ElastiCache',
            'Serverless architecture',
            'Terraform',
            'CI/CD pipelines',
        ],
    },
    {
        label: 'Data',
        items: ['MongoDB', 'SQLite', 'Relational databases'],
    },
    {
        label: 'Practice',
        items: [
            'Test-driven development',
            'Agile / Kanban',
            'System design',
            'Architecture',
        ],
    },
];

export const TIMELINE: TimelineEntry[] = [
    {
        from: '2017',
        to: '2022',
        title: 'A-Levels',
        place: 'Bryanston School, Dorset',
        result: 'Music (A) · Computer Science (B) · Mathematics (B)',
        notes: [
            'Music scholar and school music ambassador',
            'EPQ on generative composition in Sonic Pi',
        ],
        state: 'past',
    },
    {
        from: '2022',
        to: '2026',
        title: 'BSc (Hons) Digital & Technology Solutions',
        place: 'University of Exeter — Software Engineering',
        result: 'First Class Honours',
        notes: [
            'Dissertation awarded 77%',
            'Data analytics, algorithms, data structures, cloud computing',
        ],
        state: 'past',
    },
    {
        from: '2022',
        to: 'now',
        title: 'Software Engineer — Degree Apprentice',
        place: 'JPMorganChase, Bournemouth',
        notes: [
            'Four years across platform, cloud and real-time systems',
            'Angular, NestJS, MongoDB, AWS, Terraform',
        ],
        state: 'current',
    },
    {
        from: '2026',
        to: '',
        title: 'MSc Artificial Intelligence',
        place: 'University of Bath — part-time, alongside JPMC',
        notes: [
            'Applied AI, model efficiency and inference optimisation',
            '70-credit dissertation on enterprise MLOps architecture',
        ],
        state: 'next',
    },
];

export const INSTRUMENTS: Instrument[] = [
    {
        id: 'piano',
        name: 'Piano',
        grade: 'ABRSM Grade 8',
        note: 'Struck. Sharp attack, long decay, no way to change a note once it has sounded.',
    },
    {
        id: 'reed',
        name: 'Saxophone',
        grade: 'ABRSM Grade 8',
        note: 'Blown. Breath in the tone, and every note is still moving while you hold it.',
    },
    {
        id: 'voice',
        name: 'Voice',
        grade: 'ABRSM Grade 8',
        note: 'Sung. Formants, vibrato, and the only instrument you cannot put down.',
    },
];

export const ASIDES: { title: string; body: string; tag: string }[] = [
    {
        tag: 'EPQ, 2021',
        title: 'Music that never repeats',
        body: 'For my Lower Sixth EPQ I live-coded music in Sonic Pi, using randomisation to generate melody and chord patterns that evolve indefinitely and never land the same way twice. The player at the top of this page is that idea again, rebuilt from scratch in Web Audio.',
    },
    {
        tag: 'Bryanston Greenpower',
        title: 'Telemetry off a moving car',
        body: 'I ran the electronics on a Formula 24 electric race car built from nothing, and contributed to its design. I also wrote the Python that pulled live data off the car mid-race, so we could tune gearing and driving for efficiency between heats.',
    },
    {
        tag: 'Eleven years in',
        title: 'Playing to a room',
        body: 'Multiple bands and ensembles, and enough live performance that a room full of people is somewhere I am comfortable rather than nervous. It is the same skill as demoing software that might break.',
    },
];

/* ------------------------------------------------------------------
   Current apps — what is being built right now
   ------------------------------------------------------------------ */

export type AppId = 'senko' | 'financierge' | 'table-for-two';

/**
 * Deliberately a short list. Nothing is "released" or "beta" until the
 * repository says so; every app below is still being built.
 */
export type AppStatus = 'in-development';

export const APP_STATUS_LABELS: Record<AppStatus, string> = {
    'in-development': 'In development',
};

export interface AppShowcase {
    id: AppId;
    name: string;
    /** Where it runs, shown in the window's title bar. */
    platform: string;
    pitch: string;
    status: AppStatus;
    /** Three to five stack and feature tags. */
    tags: string[];
    /** Which hand-built illustration the card draws. */
    visual: 'pnf' | 'ledger' | 'table';
}

export const APPS_SECTION = {
    id: 'building',
    eyebrow: 'Building now',
    title: 'Three apps I am working on at the moment',
    lede: 'Personal projects, all still in development. The repositories are private, so these are sketches rather than screenshots.',
    roadmapTitle: 'Where each one is heading',
    roadmapNote:
        'Intentions, not promises. Taken from what each project is doing or has written down.',
} as const;

export const APPS: AppShowcase[] = [
    {
        id: 'senko',
        name: 'Senko Analytics',
        platform: 'macOS desktop',
        pitch: 'A technical-analysis studio for the Mac, built around Point & Figure charts, price targets and a scanner.',
        status: 'in-development',
        tags: [
            'Tauri v2',
            'React + TypeScript',
            'Lightweight Charts',
            'Point & Figure engine',
            'Scanner & alerts',
        ],
        visual: 'pnf',
    },
    {
        id: 'financierge',
        name: 'Financierge',
        platform: 'macOS app + self-hosted API',
        pitch: 'Statements in, a categorised ledger and net-worth history out. Self-hostable, with an optional AI butler.',
        status: 'in-development',
        tags: [
            'Self-hosted',
            'Tauri v2 desktop app',
            'NestJS API',
            'CSV · OFX · QIF import',
            'Optional AI butler',
        ],
        visual: 'ledger',
    },
    {
        id: 'table-for-two',
        name: 'Table for Two',
        platform: 'iOS · Android · web',
        pitch: 'A cosy private tabletop lounge for couples: live or async turns, a 3D diorama table and a lifetime head-to-head record.',
        status: 'in-development',
        tags: [
            'React Native',
            'Babylon Native',
            'Web client',
            'Live or async play',
            'Head-to-head record',
        ],
        visual: 'table',
    },
];

export type RoadmapPhase = 'now' | 'next' | 'later';

export interface RoadmapItem {
    app: AppId;
    text: string;
}

export interface RoadmapColumn {
    phase: RoadmapPhase;
    label: string;
    items: RoadmapItem[];
}

export const ROADMAP: RoadmapColumn[] = [
    {
        phase: 'now',
        label: 'Now',
        items: [
            {
                app: 'senko',
                text: 'Bar Replay with a paper-trade simulator, and chart grids that sync their crosshairs.',
            },
            {
                app: 'financierge',
                text: 'Read-only broker sync, and a first native Swift slice.',
            },
            {
                app: 'table-for-two',
                text: 'A Strategy pack: Chess, Shogi, Checkers and Mastermind, each with a bot to play.',
            },
        ],
    },
    {
        phase: 'next',
        label: 'Next',
        items: [
            {
                app: 'senko',
                text: 'Portfolio analytics: a correlation heatmap, plus currency and market exposure.',
            },
            {
                app: 'financierge',
                text: 'Hosting the API in the cloud, so nothing depends on one machine staying on.',
            },
            {
                app: 'table-for-two',
                text: 'A Card Classics pack of card games.',
            },
        ],
    },
    {
        phase: 'later',
        label: 'Later',
        items: [
            {
                app: 'senko',
                text: 'An iPhone and iPad companion on the same engine.',
            },
            {
                app: 'financierge',
                text: 'PDF statement import, and a phone app that works with no server.',
            },
            {
                app: 'table-for-two',
                text: 'Love vouchers, once a points system is designed for them.',
            },
        ],
    },
];
