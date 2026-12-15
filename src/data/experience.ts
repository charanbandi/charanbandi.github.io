export interface ExperienceItem {
  company: string
  title: string
  duration: string
  location: string
  description: string[]
  technologies: string[]
}

export const experiences: ExperienceItem[] = [
  {
    company: 'Gen Digital',
    title: 'AI Foundry & Innovation Engineer',
    duration: 'June 2026 — Present',
    location: 'Mountain View, California',
    description: [
      'Co-led engineering delivery of Genie.ai from design through production. Co-owned six components spanning the model layer, agent harness, browser and account connections, and client integrations.',
      'Tuned tool calls, approval handoffs, session persistence and recovery. Built probes to check that protection actually ran after reconnection.',
      'Designed backend contracts for web, mobile and browser extensions, and adapted shared gateway and notification services for independent client releases.',
    ],
    technologies: ['Agent harnesses', 'LLMs', 'MCP', 'Python', 'AWS Lambda', 'Amazon EKS', 'REST APIs'],
  },
  {
    company: 'Gen Digital',
    title: 'Senior Software Engineer, Payments & eCommerce',
    duration: 'June 2025 — June 2026',
    location: 'Mountain View, California',
    description: [
      'Led payment service provider integrations on a subscription platform supporting over $5B in annual e-commerce revenue across Norton, Avast, AVG and LifeLock.',
      'Designed dynamic renewal routing that retained Chase after a prior success when eligible and supported controlled fallback.',
      'Built automatic card update flows and reconciled orders, payments, settlements and refunds in Oracle.',
    ],
    technologies: ['Java 17', 'Spring Boot', 'REST', 'SOAP', 'Oracle SQL', 'PL/SQL'],
  },
  {
    company: 'Gen Digital',
    title: 'Senior Software Engineer, VPN Infrastructure',
    duration: 'May 2023 — June 2025',
    location: 'Mountain View, California',
    description: [
      'Led IPsec/IKEv2 gateway and tunnel orchestration, certificate lifecycle and failover across 5,000+ VPN servers in more than 100 locations.',
      'Led a Linux fleet migration to ARM64 that saved $168K per year. A separate provider migration saved $15K annually, improved connection speeds 7% and reduced server errors 37%.',
    ],
    technologies: ['Linux', 'ARM64', 'IPsec/IKEv2', 'StrongSwan', 'Python', 'Go', 'Terraform'],
  },
  {
    company: 'NortonLifeLock',
    title: 'Software Engineer',
    duration: 'July 2021 — May 2023',
    location: 'Virginia, United States',
    description: [
      'Designed and built cloud-native distributed systems in Python and Go, powering security services deployed across AWS and Azure with high availability and multi-region resilience.',
      'Developed and maintained secure, scalable CI/CD pipelines using Jenkins, TeamCity, and GitHub Actions, improving system reliability and shortening release cycles.',
      'Built and maintained REST APIs, serverless components (AWS Lambda), and database models serving multi-region traffic for Norton Secure VPN and SurfEasy VPN.',
      'Led end-to-end delivery of high-impact features for identity and security products, architecting backend systems with efficient load distribution and security logic that significantly reduced system downtime.',
      'Collaborated with DevOps, SRE, and technical support teams to troubleshoot complex production issues while mentoring junior engineers through code reviews.',
    ],
    technologies: [
      'Python', 'Go', 'AWS', 'Azure', 'Jenkins', 'TeamCity',
      'GitHub Actions', 'PostgreSQL', 'Oracle SQL', 'Redis', 'AWS Lambda', 'REST APIs',
    ],
  },
  {
    company: 'George Mason University',
    title: 'Research Assistant',
    duration: 'January 2020 — June 2021',
    location: 'Fairfax, Virginia',
    description: [
      'Developed ML-driven applications using Python (NLTK, spaCy, Scikit-learn, Keras) for NLP analysis, processing and analyzing over 200,000 datasets for IoT security research.',
      'Contributed to 3+ major research projects and 2 peer-reviewed IEEE publications on hardware vulnerability analysis.',
      'Designed scalable data processing pipelines that analyzed large datasets using Python and BeautifulSoup/Selenium, enhancing research workflow efficiency.',
    ],
    technologies: [
      'Python', 'NLTK', 'spaCy', 'Scikit-learn', 'Keras',
      'Selenium', 'BeautifulSoup', 'Linux', 'NLP', 'Machine Learning',
    ],
  },
  {
    company: 'George Mason University',
    title: 'Graduate Teaching Assistant',
    duration: 'August 2020 — April 2021',
    location: 'Virginia, United States',
    description: [
      'Facilitated the "IT Architecture Fundamentals" course by grading 100+ assignments, hosting weekly office hours, and responding to student queries.',
      'Contributed to curriculum design for undergraduate IT courses, aligning materials with industry-relevant learning outcomes.',
    ],
    technologies: [],
  },
  {
    company: 'Cyient Ltd',
    title: 'Software Engineer Intern',
    duration: 'March 2018 — August 2018',
    location: 'Hyderabad, India',
    description: [
      'Built a Resource Forecasting System using C# and Xamarin for cross-platform deployment, streamlining resource allocation across 10+ internal projects.',
      'Processed and analyzed organizational datasets using RESTful APIs, enabling data-driven project customization and resource planning.',
    ],
    technologies: [
      'C#', 'Xamarin', 'RESTful APIs', 'Data Analytics',
    ],
  },
]
