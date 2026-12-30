import { projects, moreProjects, type Project } from './portfolio'

export interface Screen {
  file: string
  title: string
  description: string
}
export interface Study extends Project {
  layout: 'responsive' | 'handset'
  label: string
  field: string
  shortName?: string
  detail?: string
  problem?: string
  decision?: string
  screens: Screen[]
}

const galleries: Record<
  string,
  Pick<Study, 'layout' | 'label' | 'field' | 'detail' | 'shortName' | 'screens'>
> = {
  tanaw: {
    layout: 'responsive',
    label: 'Capstone project',
    field: 'Tourism reporting',
    detail: 'When the connection drops',
    screens: [
      {
        file: 'tanaw-login',
        title: 'Login',
        description: 'San Pedro tourism staff sign in to review visitor reports from local establishments.',
      },
      {
        file: 'tanaw-mobile',
        title: 'Mobile',
        description: 'The mobile portal places the sign-in form below the San Pedro arch.',
      },
      {
        file: 'tanaw-desktop',
        title: 'Dashboard',
        description:
          'The desktop dashboard shows arrivals, current occupancy and the busiest time of day at one site.',
      },
      {
        file: 'tanaw-camera',
        title: 'Camera',
        description: 'The on-site camera view shows the entry and exit lines used to count visitors.',
      },
      {
        file: 'tanaw-web',
        title: 'Reports',
        description:
          'City staff can see which establishments have submitted a monthly report and which still need to send one.',
      },
    ],
  },
  gasta: {
    layout: 'handset',
    label: 'Android app',
    field: 'Personal budgeting',
    detail: 'Splitting a ₱400 dinner',
    screens: [
      {
        file: 'gasta-home',
        title: 'Today',
        description:
          'The home screen shows what I can spend today and the transactions behind that number.',
      },
      {
        file: 'gasta-accounts',
        title: 'Accounts',
        description: 'I can check balances across my accounts without leaving the app.',
      },
      {
        file: 'gasta-report',
        title: 'Analytics',
        description: 'A monthly summary helps me compare spending across categories.',
      },
      {
        file: 'gasta-loans',
        title: 'Loans',
        description: 'I can check what I owe, what others owe me and when each payment is due.',
      },
      {
        file: 'gasta-home-dark',
        title: 'Dark',
        description: 'The same daily budget and activity in Gasta’s dark theme.',
      },
    ],
  },
  brownford: {
    layout: 'responsive',
    label: 'Full stack',
    field: 'University portal',
    shortName: 'Brownford',
    detail: 'A record of every correction',
    screens: [
      {
        file: 'brownford-student',
        title: 'Student',
        description: 'Students can check their enrollment, course load and next classes in one place.',
      },
      {
        file: 'brownford-planner',
        title: 'Planner',
        description:
          'Administrators can check teaching assignments, room bookings and the weekly timetable for each section.',
      },
      {
        file: 'brownford-grades',
        title: 'Grading',
        description: 'Instructors review student marks before submitting a grade sheet.',
      },
      {
        file: 'brownford-mobile',
        title: 'Mobile',
        description:
          'The student overview keeps semester progress, classes and notifications together on a phone.',
      },
      {
        file: 'brownford-campus',
        title: 'Campus',
        description: 'Students, faculty and administrators use the same campus sign-in.',
      },
    ],
  },
  teamy: {
    layout: 'responsive',
    label: 'Full stack',
    field: 'Team collaboration',
    screens: [
      {
        file: 'teamy-home',
        title: 'Kanban',
        description:
          'The task board groups work by status so the team can see which tasks need review and who’s working on them.',
      },
      {
        file: 'teamy-mobile',
        title: 'Mobile',
        description: 'The board scrolls one column at a time on a narrow screen.',
      },
      {
        file: 'teamy-table',
        title: 'Table',
        description: 'Table view makes it easy to compare assignments and deadlines across the same tasks.',
      },
    ],
  },
  lockd: {
    layout: 'handset',
    label: 'Android app',
    field: 'Focus sessions',
    screens: [
      {
        file: 'lockd-home',
        title: 'Home',
        description:
          'Today’s quest and weekly progress share the home screen with the controls for starting a focus session.',
      },
      {
        file: 'lockd-dark',
        title: 'Dark',
        description: 'LOCKD’s dark theme keeps the current quest and focus controls in the same places.',
      },
    ],
  },
  dendy: {
    layout: 'responsive',
    label: 'AI and full stack',
    field: 'Defense practice',
    screens: [
      {
        file: 'dendy-home',
        title: 'Report',
        description:
          'After a practice defense, the presentation report breaks down delivery, visual engagement and answer structure.',
      },
      {
        file: 'dendy-mobile',
        title: 'Mobile',
        description:
          'The mobile report opens with the session details and shortcuts to download the report or practice again.',
      },
      {
        file: 'dendy-scores',
        title: 'Scores',
        description: 'On a phone, each part of the presentation score has its own explanation.',
      },
      {
        file: 'dendy-feedback',
        title: 'Feedback',
        description: 'Students can use the feedback to choose what to work on in their next rehearsal.',
      },
    ],
  },
  'coffee-st': {
    layout: 'responsive',
    label: 'Full stack',
    field: 'Storefront and point of sale',
    screens: [
      {
        file: 'coffee-home',
        title: 'Menu',
        description:
          'Customers can browse Coffee St’s drinks and pastries, search the menu or narrow it down by category.',
      },
      {
        file: 'coffee-mobile',
        title: 'Mobile',
        description: 'The mobile menu stacks product photos, prices and ordering controls in one column.',
      },
    ],
  },
  navi: {
    layout: 'handset',
    label: 'Android app',
    field: 'One-handed navigation',
    screens: [
      {
        file: 'navi-menu',
        title: 'Menu open',
        description:
          'Holding the floating button opens a fan of shortcuts over Navi’s home screen. I slide my thumb to an icon and lift to select it.',
      },
      {
        file: 'navi-home',
        title: 'Home',
        description:
          'Navi’s home screen shows the Mocha theme and a practice button for trying gestures.',
      },
    ],
  },
  priva: {
    layout: 'handset',
    label: 'Android app',
    field: 'Offline vault',
    screens: [
      {
        file: 'priva-home',
        title: 'Home',
        description:
          'The home screen brings favorite accounts and saved sign-ins together in a searchable vault.',
      },
      {
        file: 'priva-dark',
        title: 'Dark',
        description: 'The vault in dark mode, with the same shortcuts and categories.',
      },
      {
        file: 'priva-accounts',
        title: 'Accounts',
        description: 'The Accounts tab groups sign-ins by service so I can find the right account quickly.',
      },
    ],
  },
}

export const studies: Study[] = [...projects, ...moreProjects].map((project) => ({
  ...project,
  ...galleries[project.id],
}))
export const selected = studies.slice(0, projects.length)
export const additional = studies.slice(projects.length)
export const art = (id: string) => '#gm-art-' + (id === 'coffee-st' ? 'coffee' : id)
export const photo = (file: string) => '/assets/projects/' + file + '.webp'
