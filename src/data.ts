export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  role: string;
  category: 'Main' | 'Archive' | 'More Build';
  status: string;
  year: string;
  tags: string[];
  shortDesc: string;
  problemSolved: string;
  features: string[];
  github?: string;
  demo?: string;
  image: string;
}

export interface InternshipItem {
  id: string;
  index: string;
  organization: string;
  role: string;
  duration: string;
  highlight?: string;
  description: string;
  responsibilities: string[];
  technologies: string[];
  certificateNote: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  note: string;
  pdfLink?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  rank: string;
  description: string;
}

export interface LeadershipItem {
  role: string;
  organization: string;
  description: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export const PROFILE = {
  name: 'SUDHARSHAN S',
  shortMark: 'SS.',
  degree: 'B.E. Computer Science and Engineering',
  yearStanding: '2nd Year · Expected Graduation 2029',
  institution: 'KPR Institute of Engineering and Technology (KPRIET)',
  location: 'Tiruppur, Tamil Nadu',
  availability: 'Open to internships',
  cgpa: 9.43,
  languages: ['Tamil (Native)', 'English (Professional Working)', 'German'],
  email: '25cs267@kpriet.ac.in',
  github: 'https://github.com/sudharshan-S267',
  linkedin: 'https://www.linkedin.com/in/sudharshan-s-3197b03a7/',
  portfolioUrl: 'https://sudharshan-s267.github.io/SudharshanPortfolio/',
  capabilities: ['Full-Stack Engineering', 'Software Systems', 'Data Analytics'],
  aboutStatement:
    'Second-year Computer Science engineer crafting scalable full-stack web apps, intelligent AI software systems, and precision data analytics.',
  aboutBio:
    'CSE student at KPR Institute of Engineering and Technology maintaining a 9.43/10 CGPA. Experienced across software development, intelligent AI systems, and data analytics through internships, campus innovation, and hackathons.',
  currentlyLearning: [
    'Java',
    'Data Structures & Algorithms',
    'Artificial Intelligence',
    'Machine Learning',
    'Full Stack Development',
  ],
  toolsOfInterest: ['Cursor', 'Google Antigravity', 'Lovable', 'Bolt'],
};

export const CONTACT_ENDPOINT =
  import.meta.env.VITE_CONTACT_ENDPOINT?.trim() ||
  'https://script.google.com/macros/s/AKfycby56d4SMl8Y8ahON4a3eu4qPVBflh7BdvrQQXj6ZmBbQzdUIgQwiT9UlcX0sFuA-zDL/exec';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export const PROJECTS: ProjectItem[] = [
  {
    id: 'wayfinder',
    index: '01',
    title: 'KPRIET WayFinder',
    role: 'Full-Stack Developer · Team VisionX',
    category: 'Main',
    status: 'Under Development · Seed Funded',
    year: '2026',
    tags: ['Dart', 'Flutter', 'OpenStreetMap', 'HTML5', 'CSS3', 'JavaScript'],
    shortDesc:
      'Campus navigation app helping students and visitors find classrooms, laboratories, departments, and blocks inside KPRIET. Received Campus Innovation seed funding; business plan submitted.',
    problemSolved:
      'Navigating a large multi-block university campus is difficult for new students and visitors. WayFinder unifies campus mapping and department search.',
    features: [
      'Flutter & OpenStreetMap interactive campus navigation interface',
      'Quick classroom, laboratory, and department discovery',
      'Awarded seed funding under KPRIET Campus Innovation (business plan submitted)',
    ],
    github: 'https://github.com/sudharshan-S267/KPRIET-WayFinder',
    image: `${BASE}/projects/wayfinder.png`,
  },
  {
    id: 'visiontrace',
    index: '02',
    title: 'VisionTrace AI Pro-Defense',
    role: 'Backend Developer',
    category: 'Main',
    status: 'Under Development',
    year: '2026',
    tags: ['Python', 'OpenCV', 'YOLO', 'ByteTrack', 'PaddleOCR', 'FastAPI', 'PostgreSQL'],
    shortDesc:
      'Intelligent CCTV video analytics system. Built Python + FastAPI backend connecting detection, tracking, and OCR models to natural-language queries and video evidence delivery.',
    problemSolved:
      'Manually auditing hours of CCTV feeds is slow. VisionTrace automates detection, tracking, and natural-language evidence retrieval.',
    features: [
      'Python + FastAPI backend connecting AI models to frontend',
      'OpenCV, YOLO, ByteTrack & PaddleOCR pipeline',
      'Natural-language query handling & PostgreSQL evidence delivery',
    ],
    github: 'https://github.com/sudharshan-S267',
    image: `${BASE}/projects/visiontrace.png`,
  },
  {
    id: 'fire-detection',
    index: '03',
    title: 'AI Forest Fire Detection (NASA FIRMS)',
    role: 'Team Member',
    category: 'Main',
    status: 'Working Prototype',
    year: '2026',
    tags: ['Python', 'NASA FIRMS API', 'Pandas', 'NumPy', 'Bootstrap', 'JavaScript'],
    shortDesc:
      'Early-warning forest fire detection system powered by NASA FIRMS satellite telemetry with map-based visualization and an AI awareness web platform.',
    problemSolved:
      'Wildfires escalate rapidly without early satellite anomaly detection and accessible map-based monitoring.',
    features: [
      'NASA FIRMS API ingestion with Pandas and NumPy',
      'Working prototype featuring map-based fire hotspot visualization',
      'Responsive Bootstrap awareness and sensor concept interface',
    ],
    github: 'https://github.com/sudharshan-S267/AI-Forest-Fire-Detection',
    image: `${BASE}/projects/fire-detection.png`,
  },
  {
    id: 'traffic-anpr',
    index: '04',
    title: 'Traffic Analysis System (Automated ANPR)',
    role: 'Team Member',
    category: 'Main',
    status: 'Planning Stage',
    year: '2026',
    tags: ['Python', 'OpenCV', 'YOLO', 'PaddleOCR', 'HTML', 'CSS'],
    shortDesc:
      'Smart traffic analysis architecture proposing automated number plate recognition (ANPR), vehicle tracking, and traffic density analytics.',
    problemSolved:
      'Manual traffic monitoring lacks automated vehicle flow metrics and cross-camera plate recognition.',
    features: [
      'Proposed number plate recognition using PaddleOCR',
      'Vehicle tracking pipeline with YOLO and OpenCV',
      'Traffic density analysis dashboard layout',
    ],
    github: 'https://github.com/sudharshan-S267',
    image: `${BASE}/projects/traffic-anpr.png`,
  },
  {
    id: 'optics',
    index: '05',
    title: 'Optical Physics Educational Suite',
    role: 'Creator',
    category: 'Archive',
    status: 'Live Demo',
    year: '2025',
    tags: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap'],
    shortDesc:
      'Interactive educational site detailing fundamental principles of optical physics with ray-optics diagrams and responsive multi-page layouts.',
    problemSolved:
      'Makes abstract optical physics equations visual and interactive for students.',
    features: [
      'Interactive optical module demonstrations',
      'Formula breakdowns & ray optics diagrams',
      'Responsive multi-page layout',
    ],
    github: 'https://github.com/sudharshan-S267/Optical-Physics-Suite',
    demo: `${BASE}/optics-suite.html`,
    image: `${BASE}/projects/optics.png`,
  },
  {
    id: 'power-bi',
    index: '06',
    title: 'Power BI Analytics Dashboards',
    role: 'Data Analyst',
    category: 'Archive',
    status: 'Completed',
    year: '2025',
    tags: ['Power BI', 'DAX', 'Excel', 'KPI Metrics'],
    shortDesc:
      'Executive dashboards analyzing complex datasets with DAX measures, dynamic slicers, data-modeling schemas, and drill-through navigation.',
    problemSolved:
      'Transforms raw spreadsheets into executive KPI scorecards and regional trend visuals.',
    features: [
      'Advanced DAX calculated measures & columns',
      'Interactive cross-filtering and drill-through pages',
      'KPI scorecard tracking and trend projection',
    ],
    github: 'https://github.com/sudharshan-S267/PowerBI-Dashboards',
    image: `${BASE}/projects/power-bi.png`,
  },
  {
    id: 'banking',
    index: '07',
    title: 'Banking Management System',
    role: 'Developer',
    category: 'Archive',
    status: 'Completed',
    year: '2025',
    tags: ['Python', 'OOP', 'Data Validation'],
    shortDesc:
      'Python terminal console application leveraging Object-Oriented Programming for account management, transactions, and input validation.',
    problemSolved:
      'Demonstrates encapsulation, transactional integrity, and authentication in Python CLI.',
    features: [
      'Account creation, deposit, and withdrawal workflows',
      'Transaction history logging and balance inquiry',
      'OOP class hierarchy with strict input validation',
    ],
    github: 'https://github.com/sudharshan-S267/Banking-Management-System',
    image: `${BASE}/projects/banking.png`,
  },
  {
    id: 'beamqr',
    index: '08',
    title: 'BeamQR',
    role: 'Creator',
    category: 'More Build',
    status: 'Shipped',
    year: '2026',
    tags: ['Kotlin', 'Jetpack Compose', 'Android', 'QR Protocol'],
    shortDesc:
      'Offline file transfer using animated QR codes, including a native Android implementation in Kotlin and Jetpack Compose.',
    problemSolved:
      'Enables air-gapped, zero-network file transfer between devices using high-throughput animated QR streams.',
    features: [
      'Animated QR encoding and camera-stream decoding',
      'Native Android app built with Kotlin and Jetpack Compose',
    ],
    github: 'https://github.com/sudharshan-S267',
    image: `${BASE}/projects/beamqr.png`,
  },
  {
    id: 'codezy',
    index: '09',
    title: 'CodeZy — AI Release Sentinel',
    role: 'Creator',
    category: 'More Build',
    status: 'Atlassian Codegeist 2026 Entry',
    year: '2026',
    tags: ['AI', 'Release Automation', 'Atlassian Codegeist'],
    shortDesc:
      'Atlassian Codegeist 2026 hackathon entry automating release readiness checks and risk analysis.',
    problemSolved:
      'Reduces manual release-gate overhead by surfacing AI-assisted release checks.',
    features: [
      'Automated release readiness sentinel workflow',
      'Video walkthrough demo published on YouTube',
    ],
    demo: 'https://youtu.be/7eU9gSxYu2s',
    image: `${BASE}/projects/codezy.png`,
  },
  {
    id: 'echo-runner',
    index: '10',
    title: 'Echo Runner',
    role: 'Creator',
    category: 'More Build',
    status: 'Shipped',
    year: '2026',
    tags: ['HTML5', 'CSS3', 'JavaScript', 'Web Audio API'],
    shortDesc:
      'Cyberpunk endless runner game built in vanilla HTML, CSS, JavaScript, and synthesized Web Audio.',
    problemSolved:
      'Delivers responsive 60fps arcade gameplay and procedural Web Audio soundscapes without external engines.',
    features: [
      'Real-time Web Audio synthesis',
      'Smooth canvas obstacle & speed progression',
    ],
    github: 'https://github.com/sudharshan-S267',
    image: `${BASE}/projects/echo-runner.png`,
  },
  {
    id: 'producthub',
    index: '11',
    title: 'ProductHub (Working Name)',
    role: 'Full-Stack Developer',
    category: 'More Build',
    status: 'In Progress',
    year: '2026',
    tags: ['Full-Stack', 'Web Platform'],
    shortDesc: 'Product showcase and enquiry platform currently in active development.',
    problemSolved: 'Streamlines product catalog presentation and structured customer enquiries.',
    features: ['Catalog showcase', 'Enquiry workflow'],
    image: `${BASE}/projects/producthub.png`,
  },
  {
    id: 'project-defense',
    index: '12',
    title: 'Project Defense',
    role: 'Creator',
    category: 'More Build',
    status: 'In Progress',
    year: '2026',
    tags: ['AI', 'Viva Practice', 'Web'],
    shortDesc: 'AI viva practice platform designed to help students rehearse project defenses.',
    problemSolved: 'Prepares students for technical viva questions with structured AI practice.',
    features: ['Interactive viva Q&A simulation', 'Technical defense readiness'],
    image: `${BASE}/projects/project-defense.png`,
  },
];

export const INTERNSHIPS: InternshipItem[] = [
  {
    id: 'inamigos',
    index: '01',
    organization: 'InAmigos Foundation',
    role: 'AI Web Development Intern',
    duration: '7 – 21 June 2026',
    highlight: 'Consistently in Top 15 of 170 in weekly evaluations',
    description:
      'Built website components and UI designs in Figma while developing responsive web interfaces.',
    responsibilities: [
      'Built website components (HTML, CSS, JavaScript) and UI designs in Figma.',
      'Consistently ranked in the Top 15 out of 170 participants in weekly evaluations.',
      'Completed internship and received official certificate.',
    ],
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Figma'],
    certificateNote: 'Completed with certificate',
  },
  {
    id: 'thirenx',
    index: '02',
    organization: 'ThirenX',
    role: 'Web Development Intern',
    duration: '24 May – 23 June 2026',
    description:
      'Worked on frontend architecture, responsive design, UI/UX, and backend contributions.',
    responsibilities: [
      'Worked on frontend, responsive design, and UI/UX.',
      'Contributed to backend workflows using Python and Git.',
      'Completed internship and received official certificate.',
    ],
    technologies: ['HTML', 'CSS', 'JavaScript', 'Python', 'Git'],
    certificateNote: 'Completed with certificate',
  },
  {
    id: 'nxtlogic',
    index: '03',
    organization: 'Nxt Logic',
    role: 'Full Stack Developer Intern',
    duration: '9 June – 29 July 2026',
    description:
      'Worked across frontend, backend, and databases of full-stack web applications.',
    responsibilities: [
      'Developed full-stack application features spanning frontend, backend, and databases.',
      'Built with Python, HTML, CSS, and JavaScript.',
      'Completed internship and received official certificate.',
    ],
    technologies: ['Python', 'HTML', 'CSS', 'JavaScript', 'Databases'],
    certificateNote: 'Completed with certificate',
  },
  {
    id: 'inamigos-ai',
    index: '04',
    organization: 'InAmigos Foundation',
    role: 'Artificial Intelligence Intern',
    duration: '29 Nov – 12 Dec 2026',
    description:
      'Explored and built applied AI workflows, prompt engineering pipelines, and intelligent automation modules.',
    responsibilities: [
      'Designed and tested AI-assisted workflows and intelligent automation prototypes.',
      'Collaborated on model evaluation, structured prompting, and Python integration.',
      'Completed internship and received official certificate.',
    ],
    technologies: ['Python', 'Artificial Intelligence', 'Generative AI', 'Prompt Engineering'],
    certificateNote: 'Completed with certificate',
  },
  {
    id: 'apno-ai',
    index: '05',
    organization: 'Apno AI',
    role: 'AI/ML Intern',
    duration: '1 Dec – 28 Dec 2026',
    description:
      'Worked on machine learning pipelines, data preprocessing, model experimentation, and AI feature integration.',
    responsibilities: [
      'Built and evaluated machine learning workflows with Python, Pandas, and NumPy.',
      'Experimented with model training, feature engineering, and inference pipelines.',
      'Collaborated with the engineering team on applied AI/ML deliverables.',
    ],
    technologies: ['Python', 'Machine Learning', 'AI/ML', 'Pandas', 'NumPy'],
    certificateNote: 'Completed with certificate',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    group: 'Programming Languages',
    items: ['Python', 'Java', 'C', 'C++', 'JavaScript', 'Dart', 'Kotlin'],
  },
  {
    group: 'Web & Mobile UI',
    items: ['HTML5', 'CSS3', 'Bootstrap', 'Tailwind CSS', 'Flutter', 'Jetpack Compose', 'Figma'],
  },
  {
    group: 'AI & Intelligent Systems',
    items: ['Machine Learning', 'OpenCV', 'YOLO', 'ByteTrack', 'PaddleOCR', 'Generative AI'],
  },
  {
    group: 'Data & Analytics',
    items: ['Power BI', 'DAX', 'Excel', 'Tableau', 'Pandas', 'NumPy', 'Matplotlib'],
  },
  {
    group: 'Backend, CS & Platforms',
    items: ['FastAPI', 'PostgreSQL', 'DSA', 'OOP', 'Git', 'GitHub', 'MATLAB', 'OpenStreetMap', 'Firebase', 'Vercel'],
  },
  {
    group: 'Tools of Interest',
    items: ['Cursor', 'Google Antigravity', 'Lovable', 'Bolt'],
  },
];

export const ALL_SPHERE_SKILLS: string[] = [
  'Python', 'Java', 'C++', 'JavaScript', 'Dart', 'Kotlin',
  'OpenCV', 'YOLO', 'ByteTrack', 'PaddleOCR', 'FastAPI', 'PostgreSQL',
  'Flutter', 'React', 'TypeScript', 'Power BI', 'DAX', 'Pandas',
  'NumPy', 'Matplotlib', 'Tableau', 'Git', 'MATLAB', 'Cursor',
  'Antigravity', 'Lovable', 'Bolt', 'HTML5', 'CSS3', 'Figma',
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'aws-course',
    title: 'AWS Cloud Practitioner (Course Completion Certificate)',
    issuer: 'Course Completion',
    note: 'Course completion certificate covering foundational AWS cloud concepts.',
  },
  {
    id: 'nse1',
    title: 'NSE 1 — Cybersecurity and Cloud Fundamentals 1.0',
    issuer: 'Fortinet',
    note: 'Verified PDF credential',
    pdfLink: `${BASE}/assets/Certificates/nse1.pdf`,
  },
  {
    id: 'nse2',
    title: 'NSE 2 — Introduction to Next Generation Firewall 1.0',
    issuer: 'Fortinet',
    note: 'Verified PDF credential',
    pdfLink: `${BASE}/assets/Certificates/nse2.pdf`,
  },
  {
    id: 'deloitte',
    title: 'Deloitte Data Analytics Job Simulation',
    issuer: 'Deloitte',
    note: 'Verified PDF credential',
    pdfLink: `${BASE}/assets/Certificates/deloitte-data-analytics.pdf`,
  },
  {
    id: 'matlab',
    title: 'MATLAB Onramp',
    issuer: 'MathWorks',
    note: 'Verified PDF credential',
    pdfLink: `${BASE}/assets/Certificates/matlab-onramp.pdf`,
  },
  {
    id: 'statistics',
    title: 'Statistics Onramp',
    issuer: 'MathWorks',
    note: 'Verified PDF credential',
    pdfLink: `${BASE}/assets/Certificates/statistics-onramp.pdf`,
  },
  {
    id: 'hackerrank-python',
    title: 'Python Basics',
    issuer: 'HackerRank',
    note: 'Verified skill credential',
  },
  {
    id: 'microsoft-ai',
    title: 'Overview of AI Concepts',
    issuer: 'Microsoft',
    note: 'AI fundamentals credential',
  },
  {
    id: 'outskill-genai',
    title: 'Gen AI Mastermind',
    issuer: 'Outskill',
    note: 'Generative AI credential',
  },
  {
    id: 'openai-gpt',
    title: 'Introduction to OpenAI GPT Models',
    issuer: 'Course Completion',
    note: 'GPT models & prompting',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'seed-funding',
    title: 'Campus Innovation Seed Funding',
    organization: 'KPRIET Campus Innovation',
    rank: 'Seed Funded',
    description: 'KPRIET WayFinder received seed funding under Campus Innovation; formal business plan submitted.',
  },
  {
    id: 'algoauction',
    title: 'AlgoAuction',
    organization: 'KPRIET Hackathon Events',
    rank: '1st Place',
    description: 'Secured first place in algorithmic strategy auction and speed problem-solving.',
  },
  {
    id: 'escape-room',
    title: 'Digital Escape Room',
    organization: 'KPRIET Hackathon Events',
    rank: '1st Place',
    description: 'Secured first place in technical digital escape room competition.',
  },
  {
    id: 'fast-curious',
    title: 'Fast and Curious Quiz',
    organization: 'Technical Competition',
    rank: 'First Prize',
    description: 'Secured 1st Prize in the Fast and Curious Quiz Event.',
  },
  {
    id: 'science-day',
    title: 'National Science Day Paper Presentation',
    organization: 'KPRIET',
    rank: '3rd Place',
    description: 'Earned third place honors for presenting a technical paper on emerging software & AI concepts.',
  },
  {
    id: 'adobe',
    title: 'Adobe University Hackathon',
    organization: 'National-Level',
    rank: 'Participant',
    description: 'Competed as a national-level participant in the Adobe University Hackathon.',
  },
  {
    id: 'hacknex',
    title: 'HACKNEX & TechTrio Event',
    organization: 'State-Level / Campus',
    rank: 'Participant',
    description: 'State-level participant at HACKNEX and participant in the TechTrio Event.',
  },
];

export const LEADERSHIP: LeadershipItem[] = [
  {
    role: 'Office Bearer',
    organization: 'Sweet Talkerz Club',
    description: 'Managing club operations, communication workshops, and campus speaker activities.',
  },
  {
    role: 'Sub-Committee Lead / Event Organizer',
    organization: 'Speakers Corner',
    description: 'Organizing public speaking sessions and student stage events.',
  },
  {
    role: 'Volunteer',
    organization: 'Quiz Club (Ignitrron)',
    description: 'Supporting technical and general quiz competitions at KPRIET.',
  },
  {
    role: 'Active Contributor',
    organization: 'Drama Club',
    description: 'Contributing to stage productions and creative performances.',
  },
];

export const FAQS: FaqItem[] = [
  {
    q: 'Are you currently available for internships?',
    a: 'Yes. I am a second-year B.E. Computer Science and Engineering student at KPRIET (expected graduation 2029) and am actively open to software engineering, full-stack, AI/ML, and data analytics internships.',
  },
  {
    q: 'What roles are you targeting?',
    a: 'Full-Stack Developer, AI / Software Systems Engineer (Python, FastAPI, YOLO, ByteTrack, PaddleOCR), Mobile App Developer (Flutter/Dart, Kotlin), and Data Analyst (Power BI, DAX, Pandas, NumPy).',
  },
  {
    q: 'What is your primary technical stack?',
    a: 'Python, Java, C, C++, JavaScript, TypeScript, Dart/Flutter, HTML/CSS, FastAPI, PostgreSQL, OpenCV, YOLO, ByteTrack, PaddleOCR, Power BI, DAX, and Excel, alongside AI dev tools like Cursor, Google Antigravity, Lovable, and Bolt.',
  },
  {
    q: 'Where are you based?',
    a: 'I am based in Tiruppur, Tamil Nadu, studying at KPR Institute of Engineering and Technology (KPRIET). I speak Tamil (Native) and English (Professional Working), and have familiarity with German.',
  },
];
