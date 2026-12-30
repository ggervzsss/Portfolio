// Content shared by the animated folder and Reading view.
export const profile = {
  name: 'Gervy Masbate',
  firstName: 'Gervy',
  initials: 'GM',
  tab: 'Masbate, G.',
  role: 'Software Developer',
  year: '2026',
  headline: 'I build web, desktop and Android apps.',
  about:
    'I led development of TANAW, our capstone project for tourism reporting in San Pedro, Laguna. It estimates visitor counts even when the internet drops.',
  portrait: '/assets/images/gervy-masbate.png',
  resume: '/assets/gervy-masbate-resume.pdf',
  github: 'https://github.com/ggervzsss',
  publicEmail: '',
  availability: 'I’m open to software development internships and on-the-job training (OJT).',
}

export const education = {
  degree: 'BS in Information Technology',
  school: 'Polytechnic University of the Philippines – San Pedro Campus',
  recognition: 'Academic Excellence Award, 2024 and 2025',
}

export interface Project {
  id: string
  name: string
  role: string
  summary: string
  tech: string[]
  contribution: string
  credit?: string
  // Only public repositories have a source link.
  repository?: string
}

interface Feature extends Project {
  problem: string
  decision: string
}

export const projects: Feature[] = [
  {
    id: 'tanaw',
    name: 'TANAW',
    role: 'Lead developer · Full stack',
    summary:
      'I led development of a tourism reporting system for San Pedro, Laguna. It estimates visitor counts offline and keeps camera footage on site.',
    tech: ['React', 'Electron', 'FastAPI', 'OpenCV', 'TypeScript', 'Python', 'YOLO11', 'SQLite', 'PostgreSQL'],
    problem:
      'Visitor counts need to continue through network outages. Staff also need a way to submit a monthly report without sending camera footage to a central server.',
    contribution:
      'I led the capstone team’s development work. I built the camera pipeline with YOLO11 and OpenCV, the Electron app, and the API and dashboards for city staff.',
    decision:
      'Video processing stays on site. SQLite stores events locally, and the signed-in app retries pending reports when connectivity returns. The API recognizes repeat submissions so the same report is counted once.',
    repository: 'TANAW',
  },
  {
    id: 'gasta',
    name: 'Gasta',
    role: 'Sole developer · Android',
    summary:
      'An offline budgeting app I use to track daily spending in pesos and settle shared expenses with friends.',
    tech: ['Kotlin', 'Jetpack Compose', 'Room'],
    problem:
      'Paying for two people changes my balance immediately. How much I actually spent depends on whether the other person will pay me back.',
    contribution:
      'I started with React Native, Expo, Drizzle and SQLite, then rebuilt Gasta in Kotlin with Jetpack Compose and Room. I added offline suggestions for recurring amounts and notes. A suggestion stays out of the ledger until I accept it and save the entry.',
    decision:
      'If I pay the whole bill and a friend owes me ₱200, Gasta records a ₱400 drop in my balance, ₱200 in spending and ₱200 due back. I can also mark their share as a gift.',
    repository: 'Gasta',
  },
  {
    id: 'brownford',
    name: 'Brownford University Portal',
    role: 'Sole developer · Backend and web',
    summary:
      'A university portal where students request enrollment, faculty submit grades and administrators review corrections.',
    tech: ['Java', 'Spring Boot', 'React', 'PostgreSQL'],
    problem:
      'Students, faculty and administrators need different permissions over the same records. Grade corrections also need a history that staff can review.',
    contribution:
      'I built both versions of the portal. The original used Thymeleaf, Spring Data JPA and MySQL. The current version pairs a React and TypeScript interface with Spring Boot, JDBC, Flyway and PostgreSQL.',
    decision:
      'I separated submission, publication and correction. Submitting locks a grade sheet. A later correction goes through a separate review and leaves a record of the change.',
    repository: 'Brownford-University-Portal',
  },
]

export const moreProjects: Project[] = [
  {
    id: 'teamy',
    name: 'Teamy',
    role: 'Sole developer · Full stack',
    summary: 'A team workspace for assigning tasks, reviewing changes and sharing project documents.',
    tech: ['React', 'TypeScript', 'FastAPI', 'MySQL', 'Redis'],
    contribution:
      'I built the board, table and timeline views, membership controls and review workflow. WebSockets carry live updates when a teammate changes a task.',
    repository: 'Teamy',
  },
  {
    id: 'lockd',
    name: 'LOCKD',
    role: 'Android developer · Collaboration',
    summary: 'A focus app that starts a session when you turn your phone face down. Nearby friends can join in.',
    tech: ['Kotlin', 'Jetpack Compose', 'Room', 'Nearby Connections'],
    contribution:
      'I wrote all the Android code in Kotlin. I translated the designs into Compose screens and implemented the sensor logic, progress photos and connections between phones.',
    credit:
      'My collaborator defined the problem, concept and features, including the reasoning behind them. He created the branding and designed every screen and interaction.',
    repository: 'LOCKD',
  },
  {
    id: 'dendy',
    name: 'Dendy AI',
    role: 'Sole developer · AI and full stack',
    summary: 'A practice tool that turns a manuscript into questions for an academic defense.',
    tech: ['React', 'TypeScript', 'FastAPI', 'Ollama', 'faster-whisper', 'MediaPipe'],
    contribution:
      'I connected manuscript processing to a local language model, then built a rehearsal flow with transcription, speaking pace, pauses and filler words in a downloadable report.',
  },
  {
    id: 'coffee-st',
    name: 'Coffee St',
    role: 'Lead developer · Full stack',
    summary: 'A coffee shop storefront and point-of-sale system that connects orders, inventory and shift totals.',
    tech: ['React', 'JavaScript', 'PHP', 'Laravel', 'MySQL', 'Docker Compose'],
    contribution:
      'I led development of the storefront and staff dashboard, built the checkout and inventory workflows, and added cash and GCash reconciliation at the end of each shift.',
  },
  {
    id: 'navi',
    name: 'Navi',
    role: 'Sole developer · Personal project',
    summary: 'I built Navi to use my phone one-handed. A floating button puts Back, Recents and shortcuts within reach of my thumb.',
    tech: ['Kotlin', 'Jetpack Compose', 'Android AccessibilityService'],
    contribution:
      'I built a floating button that responds to taps, double taps, holds and drags. It can tuck into the screen edge after six idle seconds. I extended the glass theme across the button, menu and recent apps list.',
    repository: 'Navi',
  },
  {
    id: 'priva',
    name: 'Priva',
    role: 'Sole developer · Personal project',
    summary: 'An offline Android vault I built to keep my sign-ins and developer variables together on my phone.',
    tech: ['Kotlin', 'Jetpack Compose', 'Android Autofill', 'Credential Manager'],
    contribution:
      'I connected the vault to Android Autofill and Credential Manager so I can pick the right saved account without leaving the app I’m signing into.',
    repository: 'Priva',
  },
]

// Include work from earlier versions and prototypes alongside the selected projects.
export const skills = [
  {
    label: 'Web & desktop',
    items: ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Astro', 'Electron', 'Tailwind CSS'],
    example:
      'I built this portfolio with Astro, TypeScript and plain CSS. In a separate prototype, I used Next.js and Leaflet to show evacuation centers on a map.',
  },
  {
    label: 'Mobile',
    items: ['Kotlin', 'Jetpack Compose', 'Room', 'React Native', 'Expo'],
    example:
      'I used React Native and Expo for the first version of Gasta. I stored transactions in SQLite with Drizzle ORM, then rebuilt the app in Kotlin with Jetpack Compose and Room.',
  },
  {
    label: 'Backend',
    items: ['Python', 'FastAPI', 'Java', 'Spring Boot', 'PHP', 'Laravel'],
    example:
      'I used FastAPI to process tourism reports in TANAW, Spring Security to separate student and faculty access in Brownford, and Laravel Sanctum to authenticate requests in Coffee St.',
  },
  {
    label: 'Data & storage',
    items: ['SQL', 'PostgreSQL', 'MySQL', 'SQLite', 'Redis', 'Supabase'],
    example:
      'In Teamy, I used SQLAlchemy to store tasks in MySQL and Redis to cache project data. In the map prototype, I used Supabase for incident reports and IndexedDB to queue them offline.',
  },
  {
    label: 'Tools & testing',
    items: ['Git', 'Docker', 'Vite', 'Nginx', 'pytest', 'Playwright', 'JUnit'],
    example:
      'I used Vite to build the Brownford frontend and Nginx to serve it and forward API requests. In TANAW, I used pytest to check that retrying a report keeps the count accurate.',
  },
]
