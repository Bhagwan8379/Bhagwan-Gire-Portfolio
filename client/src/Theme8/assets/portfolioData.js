/**
 * Portfolio content & studio craft data for Bhagwan Gire (Theme 8).
 */

export const HERO_CONTENT = {
  name: 'Bhagwan Gire',
  role: 'Full-Stack & Mobile Engineer',
  headlinePrefix: 'Design-led web apps & mobile products',
  headlineAccent: 'built to scale and stand out.',
  focusWords: ['Full-Stack', 'React Native', '3D WebGL', 'Clean UI', 'Node.js APIs'],
  statement:
    'I architect fast, maintainable web applications and cross-platform mobile products—pairing tactile interface craft with reliable MERN & React Native engineering.',
  metrics: [
    { value: '5 Months', label: 'Internship Experience' },
    { value: '5', label: 'Freelance Builds' },
    { value: '100%', label: 'Responsive & Clean Code' },
  ],
  trustedStack: [
    'React.js',
    'Next.js',
    'TypeScript',
    'React Native',
    'Expo',
    'Node.js',
    'Express.js',
    'MongoDB',
    'Redux Toolkit',
    'Tailwind CSS',
    'Three.js',
    'GSAP & Motion',
  ],
};

export const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Discovery & Architecture',
    summary:
      'Start with product goals, user flows, and data schemas—defining clean API contracts, state architecture, and milestones before writing production code.',
    tag: 'SYSTEM DESIGN',
  },
  {
    num: '02',
    title: 'UI Systems & Motion',
    summary:
      'Craft reusable, accessible React primitives with refined typography, responsive layouts, and purposeful micro-interactions that feel effortless.',
    tag: 'INTERFACE CRAFT',
  },
  {
    num: '03',
    title: 'Full-Stack & Mobile Build',
    summary:
      'Engineer end-to-end features across React, Node.js, MongoDB, and React Native / Expo—complete with auth, real-time sockets, and clean validation.',
    tag: 'ENGINEERING',
  },
  {
    num: '04',
    title: 'Performance & Launch',
    summary:
      'Optimize bundle size, Core Web Vitals, accessibility, and deployment pipelines so every release feels snappy on both desktop and mobile.',
    tag: 'SHIP & SCALE',
  },
];

export const CRAFT_RAIL = [
  {
    id: 'frontend',
    num: '01',
    title: 'Frontend & Motion',
    subtitle: 'React, Next.js, GSAP & Framer Motion',
    detail: 'Component-driven UI systems, smooth kinetic typography, and 60fps interaction polish.',
    gradient: 'linear-gradient(145deg, #fc4778 0%, #ff8f6b 55%, #ffd36e 100%)',
    pills: ['React 18', 'Tailwind v4', 'GSAP'],
  },
  {
    id: 'backend',
    num: '02',
    title: 'Backend & APIs',
    subtitle: 'Node.js, Express, MongoDB & Socket.IO',
    detail: 'JWT auth, role-based access, REST APIs, real-time events, and clean database schemas.',
    gradient: 'linear-gradient(145deg, #4f46e5 0%, #7c3aed 52%, #ec4899 100%)',
    pills: ['Node.js', 'MongoDB', 'Socket.IO'],
  },
  {
    id: 'mobile',
    num: '03',
    title: 'Mobile Engineering',
    subtitle: 'React Native, Expo & Native UI',
    detail: 'Cross-platform iOS & Android apps with smooth gestures, offline sync, and polished UX.',
    gradient: 'linear-gradient(145deg, #0ea5e9 0%, #2dd4bf 55%, #a7f3d0 100%)',
    pills: ['React Native', 'Expo', 'Native Paper'],
  },
  {
    id: 'webgl',
    num: '04',
    title: '3D & Canvas Lab',
    subtitle: 'Three.js, R3F & Custom Canvas 2D',
    detail: 'Interactive 3D studio sculptures, magnetic dot-mesh physics, and shader-grade visuals.',
    gradient: 'linear-gradient(145deg, #18181b 0%, #3f3f46 50%, #fc4778 100%)',
    pills: ['Three.js', 'R3F', 'Canvas 2D'],
  },
];

export const SELECTED_WORK = [
  {
    _id: 'ed-work-1',
    name: 'Matic UI Component Suite',
    role: 'Frontend & Systems Engineering',
    year: '2025',
    category: 'UI Systems',
    client: 'Matic UI',
    desc: 'Built reusable, accessible React interface primitives and responsive layouts during a 6-month engineering internship—cutting feature delivery time and standardizing UI consistency across client dashboards.',
    techStack: ['React.js', 'Tailwind CSS', 'JavaScript', 'Component Architecture'],
    hero: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80',
    onlineLink: 'https://github.com/Bhagwan8379',
    githubLink: 'https://github.com/Bhagwan8379',
  },
  {
    _id: 'ed-work-2',
    name: 'Real-Time Team Workspace',
    role: 'Full-Stack Architecture',
    year: '2025',
    category: 'Full-Stack',
    client: 'MERN + Socket.IO',
    desc: 'A collaborative task and project workspace powered by Node.js, Express, MongoDB, and Socket.IO—enabling live status updates, role-scoped permissions, and instant board synchronization.',
    techStack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Socket.IO'],
    hero: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&auto=format&fit=crop&q=80',
    onlineLink: 'https://github.com/Bhagwan8379',
    githubLink: 'https://github.com/Bhagwan8379',
  },
  {
    _id: 'ed-work-3',
    name: 'Commerce & Inventory Engine',
    role: 'Full-Stack Developer',
    year: '2024',
    category: 'Full-Stack',
    client: 'E-Commerce',
    desc: 'End-to-end digital storefront with Redux Toolkit state management, JWT authentication, server-side search and filtering, and a dedicated admin dashboard for order and catalog control.',
    techStack: ['React.js', 'Redux Toolkit', 'Node.js', 'MongoDB', 'Tailwind CSS'],
    hero: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop&q=80',
    onlineLink: 'https://github.com/Bhagwan8379',
    githubLink: 'https://github.com/Bhagwan8379',
  },
  {
    _id: 'ed-work-4',
    name: 'Field Companion Mobile App',
    role: 'Mobile App Developer',
    year: '2024',
    category: 'Mobile',
    client: 'React Native & Expo',
    desc: 'Cross-platform iOS and Android productivity application built with React Native, Expo, and React Native Paper—engineered for offline-friendly data entry and crisp native navigation.',
    techStack: ['React Native', 'Expo', 'React Native Paper', 'REST API'],
    hero: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&auto=format&fit=crop&q=80',
    onlineLink: 'https://github.com/Bhagwan8379',
    githubLink: 'https://github.com/Bhagwan8379',
  },
];

export const ABOUT_STORY = {
  eyebrow: 'About',
  heading: 'There’s an engineer behind the craft.',
  paragraphs: [
    'Hi, I’m Bhagwan Babasaheb Gire — a full-stack and mobile engineer based in Chhatrapati Sambhajinagar (Aurangabad), Maharashtra, holding a Bachelor’s degree in Computer Science from Dr. Babasaheb Ambedkar Marathwada University.',
    'My work spans the complete product lifecycle: building clean, expressive React & Next.js interfaces with smooth motion, shipping cross-platform mobile apps with React Native and Expo, and architecting dependable REST & real-time APIs with Node.js, Express.js, and MongoDB.',
  ],
  stack: [
    'JavaScript (ES6+)',
    'React.js',
    'Next.js / Vite',
    'React Native & Expo',
    'Node.js & Express.js',
    'MongoDB',
    'Redux Toolkit',
    'Tailwind CSS',
    'Three.js / R3F',
    'GSAP & Framer Motion',
    'Socket.IO',
    'Git & GitHub',
  ],
};

export const EXPERIENCE_LIST = [
  {
    period: '2024 — 2025',
    role: 'Full-Stack Developer Intern',
    organization: 'Devata Tech Pvt. Ltd.',
    location: 'Aurangabad, Maharashtra',
    summary:
      'Engineered production-ready React components, integrated RESTful backend services, and improved layout responsiveness across core web modules.',
  },
  {
    period: '2023 — Present',
    role: 'Independent Full-Stack & Mobile Developer',
    organization: 'Freelance & Open Source',
    location: 'Chhatrapati Sambhajinagar',
    summary:
      'Delivered custom MERN web applications, admin dashboards, and React Native / Expo mobile builds with end-to-end authentication and deployment.',
  },
  {
    period: '2021 — 2024',
    role: 'B.Sc. in Computer Science',
    organization: 'Dr. Babasaheb Ambedkar Marathwada University',
    location: 'Aurangabad, Maharashtra',
    summary:
      'Completed undergraduate studies focused on data structures, algorithms, relational and NoSQL databases, and software engineering fundamentals.',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Bhagwan picks up complex UI requirements quickly and turns them into clean, dependable React components without needing constant hand-holding.',
    author: 'Engineering Lead',
    context: 'Devata Tech Pvt. Ltd.',
  },
  {
    quote:
      'From API integration to mobile polish in Expo, he cares deeply about edge cases, loading states, and how the final product feels in the user’s hands.',
    author: 'Product Collaborator',
    context: 'Full-Stack Client Build',
  },
  {
    quote:
      'Fast, calm under deadlines, and genuinely attentive to typography, responsiveness, and clean backend contracts from day one.',
    author: 'Team Lead',
    context: 'MERN Workspace Delivery',
  },
];

export const DELIVERY_HIGHLIGHTS = [
  {
    metric: '5 Freelance',
    caption: 'Independent websites, dashboards, and React Native apps shipped end-to-end.',
    tagA: 'FREELANCE',
    tagB: 'PRODUCTION',
  },
  {
    metric: '< 24 hrs',
    caption: 'Fast, thoughtful communication and transparent sprint updates.',
    tagA: 'INDIA (IST)',
    tagB: 'REMOTE READY',
  },
  {
    metric: 'Web + Mobile',
    caption: 'Unified React, Node.js, MongoDB, and React Native / Expo expertise.',
    tagA: 'MERN + EXPO',
    tagB: 'CLEAN CODE',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'What technologies do you specialize in?',
    a: 'My primary stack is MERN + React Native: React.js, Next.js, Tailwind CSS, GSAP/Framer Motion, and Three.js on the frontend; Node.js, Express.js, MongoDB, and Socket.IO on the backend; and React Native with Expo for cross-platform mobile apps.',
  },
  {
    q: 'Are you available for full-time roles or freelance builds?',
    a: 'Yes! I am actively open to full-time Software / Full-Stack / Frontend Engineering roles as well as select freelance web and mobile product builds.',
  },
  {
    q: 'Do you handle both UI/motion polish and backend architecture?',
    a: 'Yes — I bridge design systems and backend reliability. From database schemas, JWT auth, and API design to interactive animations, accessibility, and responsive layouts.',
  },
  {
    q: 'How can we get started or review your work?',
    a: 'You can inspect any project right here on the portfolio, explore my repositories on GitHub, press Ctrl+K to jump anywhere, or send a quick note below — I respond within one working day.',
  },
];

export const CONTACT_DETAILS = {
  email: 'bhagwangire05@gmail.com',
  location: 'Chhatrapati Sambhajinagar, India',
  availability: 'Currently available for engineering roles & select projects',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Bhagwan8379' },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/bhagwan-gire-84013a293/',
    },
    { label: 'LeetCode', href: 'https://leetcode.com/u/Bhagwan8379/' },
  ],
};
