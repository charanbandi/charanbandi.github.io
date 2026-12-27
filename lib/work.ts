import type { Job } from './simulation'

export const origin = 'https://charanbandi.dev'
export const links = {
  linkedin: 'https://www.linkedin.com/in/charanbandi/',
  github: 'https://github.com/charanbandi',
  talesauce: 'https://charanbandi.github.io/TaleSauce/',
  demo: 'https://charanbandi.github.io/TaleSauce/demo.html',
  source: 'https://github.com/charanbandi/TaleSauce',
}
export const work = {
  agents: {
    key: 'Agents', name: 'AI Foundry & Innovation', years: 'June 2026 – Present', role: 'AI Foundry & Innovation Engineer',
    title: 'Can an agent pick up where it left off?',
    brief: 'I build the harness that connects an AI agent to its tools, remembers the session and knows when to ask for help.',
    alt: 'A robot plugging color-coded cables into a control panel at the AI Foundry',
    story: [
      ['The part between a model and a person', 'I co-led engineering for Genie.ai at Gen, from our first design decisions to release. I shared ownership of six components, spanning the model layer, agent harness, account and browser connections, and client integrations.'],
      ['What happens while you’re away?', 'An agent can ask for your approval on a laptop. By the time you’re ready to answer, the connection might have dropped. I tuned the harness around tool calls, saved sessions and approval handoffs so the runtime could recover the context of a request.'],
      ['Proving the connection works', 'A green connection indicator tells you very little about the next tool call. I built probes that check whether protection actually runs after setup or a reconnect. Connection health, approval outcomes and response times helped us track down failures during rollout.'],
      ['One contract, different release days', 'I designed backend APIs for web, iOS, Android and browser extensions. We adapted a shared gateway, lifecycle and notification services so an older client could still talk to a newer backend. I shipped event-driven Python services on AWS Lambda and a production decision service on Amazon EKS.'],
    ],
    progress: ['Loading tools','Checking access','Restoring session','Agent ready'],
    stack: 'Python · LLMs · MCP · AWS Lambda · Amazon EKS',
  },
  payments: {
    key: 'Payments', name: 'Payments & eCommerce', years: 'June 2025 – June 2026', role: 'Senior Software Engineer, Payments & eCommerce',
    title: 'Where should the next renewal go?',
    brief: 'I built payment integrations and routing for subscriptions on a platform supporting over $5B in annual e-commerce revenue.',
    alt: 'A busy market beneath the arches of Charminar in Hyderabad',
    story: [
      ['A little history helps', 'A renewal comes with a useful clue. Which processor handled the last successful payment? I designed dynamic routing that kept a renewal with Chase when the previous transaction succeeded there and the route was still eligible. We could fall back to a different processor when conditions changed.'],
      ['A new card, an old subscription', 'Sometimes the bank has replaced a card since the last charge. I designed Card Account Updater flows that refresh saved credentials through processor notifications, scheduled checks and on-demand lookups before renewal.'],
      ['When the answer is missing', 'If a payment request times out, the charge may still have gone through. I used Oracle SQL and PL/SQL to reconcile payments with orders, refunds and settlements. An ambiguous result needs investigation before another charge.'],
      ['Keeping a common language', 'I led the design and delivery of payment service provider integrations using Java 17 and Spring Boot. The REST and SOAP contracts had to stay compatible as we added providers for Norton, Avast, AVG and LifeLock. Together, the commerce platform supported more than $5B in annual revenue.'],
    ],
    progress: ['Reading history','Updating card','Selecting route','Renewal routed'],
    stack: 'Java 17 · Spring Boot · Oracle · REST · SOAP',
  },
  vpn: {
    key: 'VPN', name: 'VPN Infrastructure', years: 'May 2023 – June 2025', role: 'Senior Software Engineer, VPN Infrastructure',
    title: 'What keeps a tunnel connected?',
    brief: 'I led gateway and tunnel design for a VPN fleet of 5,000+ servers across more than 100 locations.',
    alt: 'Golden Gate Bridge rising through the fog over San Francisco Bay',
    story: [
      ['Behind the connect button', 'At Gen I led VPN gateway and tunnel architecture for Norton, Avast, Avira and SurfEasy. Across 5,000+ servers in 100+ locations, a connection depended on provisioning, valid certificates and a gateway ready to negotiate an IPsec tunnel with IKEv2.'],
      ['When a gateway goes away', 'Getting connected is only the first part. A gateway can become unavailable while someone is using it. I worked on orchestration and failover so a client could establish another tunnel when the first route stopped working.'],
      ['Moving the fleet', 'I led the Linux fleet migration to ARM64, saving $168,000 a year. A separate infrastructure provider migration that I coordinated saved another $15,000 annually. Connection speeds improved by 7% and server errors fell by 37% during that provider move.'],
    ],
    progress: ['Finding gateway','Checking certificate','Opening tunnel','Tunnel up'],
    stack: 'Linux · ARM64 · IPsec · IKEv2 · PKI',
  },
} satisfies Record<Job, { key:string, name:string, years:string, role:string, title:string, brief:string, alt:string, story:string[][], progress:string[], stack:string }>
