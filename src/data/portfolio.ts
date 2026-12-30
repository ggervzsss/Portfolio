// The folder and reading view both use these values at build time.
// Leave publicEmail empty to keep the optional email link hidden.
export const profile = {
  name: 'Gervy Masbate',
  firstName: 'Gervy',
  initials: 'GM',
  tab: 'Masbate, G.',
  role: 'Software Engineer',
  year: '2026',
  headline: 'I build tools that help developers find and fix problems in production.',
  about:
    'I started out designing interfaces. These days I work across the stack, from tracing a slow API call to making sense of it on a screen.',
  portrait: '/assets/images/gervy-masbate.png',
  resume: '/assets/gervy-masbate-resume.pdf',
  publicEmail: '',
}

export const education = {
  degree: 'B.S. in Computer Science',
  school: 'Cedar Coast University',
  year: '2021',
}

interface Project {
  id: string
  name: string
  summary: string
  tech: string[]
  artwork: 'orbit' | 'layers'
  problem: string
  contribution: string
  tradeoff: string
}

export const projects: Project[] = [
  {
    id: 'trace',
    name: 'Trace Atlas',
    summary:
      'A request timeline that helps engineers spot which service slowed down a customer request.',
    tech: ['TypeScript', 'React', 'D3'],
    artwork: 'orbit',
    problem:
      'Each service reported its own timing. During an incident, engineers had to match entries across several logs to find the slow step.',
    contribution:
      'I put the spans of a request on one timeline and paired the chart with a table that supports keyboard navigation.',
    tradeoff:
      'I load the detailed payload only when someone selects a span. The first view stays responsive, with a short wait when someone digs deeper.',
  },
  {
    id: 'relay',
    name: 'Relay',
    summary:
      'A webhook delivery log and replay tool that helps teams recover from timeouts without duplicating work.',
    tech: ['Go', 'PostgreSQL', 'Docker'],
    artwork: 'layers',
    problem: 'A sender that times out cannot tell whether the receiver has already processed an event.',
    contribution:
      'I built a Go worker that records attempts in PostgreSQL and reuses a stable event key on retries. Receivers that check the key can recognize duplicate deliveries.',
    tradeoff:
      'Keeping every payload indefinitely makes storage costly. The replay tool shows when records expire so the team knows which events are still available.',
  },
]

export const experience = [
  {
    period: '2024 – Present',
    role: 'Software Engineer',
    company: 'Alder Systems',
    summary:
      'I build tools for tracing requests across services. My work connects the data recorded by backend systems to the timeline an engineer sees during an incident.',
  },
  {
    period: '2021 – 2024',
    role: 'Frontend Engineer',
    company: 'Pine Workshop',
    summary:
      'I built shared components and accessible charts for operations dashboards. I worked with support teams to design keyboard navigation and table views for complex data.',
  },
]

export const skills = [
  {
    label: 'Languages',
    items: ['TypeScript', 'Go', 'SQL'],
  },
  {
    label: 'Frameworks',
    items: ['Astro', 'Next.js'],
  },
  {
    label: 'Libraries',
    items: ['React', 'D3'],
  },
  {
    label: 'Data & tools',
    items: ['PostgreSQL', 'Git', 'Docker', 'Grafana'],
  },
]
