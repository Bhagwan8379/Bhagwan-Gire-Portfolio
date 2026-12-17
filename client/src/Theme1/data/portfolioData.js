import dashboardMockup from '../../assets/dashboard_mockup.png';
import mobileMockup from '../../assets/mobile_mockup.png';
import terminalMockup from '../../assets/terminal_mockup.png';
import heroBannerImg from '../../assets/image.png';
import localPortrait from '../../assets/bhagwan_portrait.jpg';
import resumePdf from '../../assets/Bhagwan_Gire-Resume.pdf';

export const A3_PROFILE = {
  name: 'Bhagwan Gire',
  serial: 'PORTFOLIO',
  role: 'Full-Stack & Mobile Developer',
  internCompany: 'Devata Tech Pvt. Ltd., Aurangabad',
  city: 'Chhatrapati Sambhajinagar, India',
  email: 'bhagwangire05@gmail.com',
  experience: '5 Months',
  builds: '5',
  portraitPrimary: 'https://res.cloudinary.com/dmolheokh/image/upload/v1744097393/Bhagwan_au3zhm.jpg',
  portraitFallback: localPortrait,
  resumePdf,
  mockups: {
    desktop: dashboardMockup,
    mobile: mobileMockup,
    terminal: terminalMockup,
    banner: heroBannerImg,
  },
  socials: [
    { label: 'GitHub', short: 'GH', href: 'https://github.com/Bhagwan8379' },
    { label: 'LinkedIn', short: 'IN', href: 'https://www.linkedin.com/in/bhagwan-gire-84013a293/' },
    { label: 'LeetCode', short: 'LC', href: 'https://leetcode.com/u/Bhagwan8379/' },
  ],
};

export const A3_MAIN_TECH_TAGS = [
  'JavaScript',
  'React',
  'React Native',
  'Node.js',
  'Express.js',
  'Tailwind CSS',
  'Bootstrap',
  'REST API',
  'Authentication',
  'Authorization',
  'MongoDB',
  'PostgreSQL',
  'MySQL',
  'Redux Toolkit',
];

export const A3_MECH_KEYS = [
  {
    code: '01',
    name: 'JavaScript',
    group: 'Frontend',
    freq: 1.3,
    level: 'Core Language',
    note: 'Strong command of ES6+ JavaScript, async/await, closures, array methods, and clean frontend & backend logic.',
  },
  {
    code: '02',
    name: 'React',
    group: 'Frontend',
    freq: 1.6,
    level: 'Core Skill',
    note: 'Building fast, responsive single-page applications with hooks, reusable components, and smooth animations.',
  },
  {
    code: '03',
    name: 'React Native',
    group: 'Mobile',
    freq: 1.9,
    level: 'Core Skill',
    note: 'Creating Android & iOS mobile apps with Expo Router, Reanimated gestures, and real backend API sync.',
  },
  {
    code: '04',
    name: 'Node.js',
    group: 'Backend',
    freq: 1.2,
    level: 'Core Skill',
    note: 'Developing reliable server-side logic, file uploads, email services, and scalable API endpoints.',
  },
  {
    code: '05',
    name: 'Express.js',
    group: 'Backend',
    freq: 1.4,
    level: 'Core Skill',
    note: 'Structuring MVC routes, custom middleware, error handling, and clean RESTful backend services.',
  },
  {
    code: '06',
    name: 'Tailwind CSS',
    group: 'Frontend',
    freq: 2.0,
    level: 'Core Skill',
    note: 'Designing responsive light and dark layouts that adapt cleanly across phones, tablets, and desktops.',
  },
  {
    code: '07',
    name: 'Bootstrap',
    group: 'Frontend',
    freq: 1.5,
    level: 'Proficient',
    note: 'Rapidly building clean responsive grids, forms, modals, and dashboard layouts with Bootstrap components.',
  },
  {
    code: '08',
    name: 'REST API',
    group: 'Backend',
    freq: 1.8,
    level: 'Core Skill',
    note: 'Designing and consuming structured HTTP APIs with proper status codes, validation, and pagination.',
  },
  {
    code: '09',
    name: 'Authentication',
    group: 'Security',
    freq: 2.2,
    level: 'Security',
    note: 'Implementing secure user sign-in with bcrypt password hashing, JWT cookies, Bearer tokens, OTP/email reset, and voice login.',
  },
  {
    code: '10',
    name: 'Authorization',
    group: 'Security',
    freq: 2.4,
    level: 'Security',
    note: 'Protecting private routes, verifying session middleware, and controlling admin access cleanly on web and mobile.',
  },
  {
    code: '11',
    name: 'MongoDB',
    group: 'Database',
    freq: 1.0,
    level: 'Database',
    note: 'Designing NoSQL schemas and queries with Mongoose for users, projects, education history, and messages.',
  },
  {
    code: '12',
    name: 'PostgreSQL',
    group: 'Database',
    freq: 1.1,
    level: 'Database',
    note: 'Writing relational tables, joins, constraints, and normalized SQL queries with PostgreSQL.',
  },
  {
    code: '13',
    name: 'MySQL',
    group: 'Database',
    freq: 1.25,
    level: 'Database',
    note: 'Managing structured relational data, indexing, and CRUD SQL queries in MySQL databases.',
  },
  {
    code: '14',
    name: 'Redux Toolkit',
    group: 'Frontend',
    freq: 1.7,
    level: 'Core Skill',
    note: 'Managing global app state and RTK Query API caching cleanly across complex React & React Native apps.',
  },
  {
    code: '15',
    name: 'Vercel & Git',
    group: 'Backend',
    freq: 1.35,
    level: 'Deployment',
    note: 'Version control with Git/GitHub and live cloud deployments on Vercel & Render with proper environment config.',
  },
];

export const A3_FALLBACK_BUILDS = [
  {
    _id: 'a3-build-1',
    name: 'Portfolio & Admin Dashboard',
    category: 'Full-Stack',
    desc: 'Personal portfolio with live theme switching, contact form, voice login, and an admin panel to manage projects and messages.',
    hero: dashboardMockup,
    technology: ['JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS'],
    onlineLink: 'https://github.com/Bhagwan8379',
  },
  {
    _id: 'a3-build-2',
    name: 'Portfolio Mobile App',
    category: 'Mobile',
    desc: 'Animated Android/iOS mobile app built with React Native & Expo for viewing inbox messages, adding projects, and resetting passwords.',
    hero: mobileMockup,
    technology: ['React Native', 'Expo', 'JavaScript', 'Redux Toolkit', 'REST API'],
    onlineLink: 'https://github.com/Bhagwan8379',
  },
  {
    _id: 'a3-build-3',
    name: 'Auth & REST API Backend',
    category: 'Full-Stack',
    desc: 'Node.js and Express server with Authentication & Authorization (JWT, Bearer tokens, voice login), forgot-password emails, and database storage.',
    hero: terminalMockup,
    technology: ['Node.js', 'Express.js', 'REST API', 'Authentication', 'Authorization', 'MongoDB'],
    onlineLink: 'https://github.com/Bhagwan8379',
  },
  {
    _id: 'a3-build-4',
    name: 'Freelance Client Web Portal',
    category: 'Frontend',
    desc: 'Independent freelance web project featuring responsive Bootstrap & Tailwind CSS interfaces, REST APIs, and SQL database integration.',
    hero: heroBannerImg,
    technology: ['JavaScript', 'React', 'Bootstrap', 'Tailwind CSS', 'MySQL', 'PostgreSQL'],
    onlineLink: 'https://github.com/Bhagwan8379',
  },
];

export const A3_DISPATCH_PRESETS = [
  {
    label: 'Job Opportunity',
    text: 'Hi Bhagwan, we saw your 5 freelance projects and 5 Months internship at Devata Tech Pvt. Ltd. and would love to discuss a role with you.',
  },
  {
    label: 'Mobile App Project',
    text: 'Hi Bhagwan, we need help building a React Native / Expo mobile app and would like to connect.',
  },
  {
    label: 'Website Project',
    text: 'Hello! Looking for a full-stack developer to build a fast website and backend API.',
  },
];
