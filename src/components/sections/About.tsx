import { motion } from 'framer-motion'
import { ExternalLink, Download } from 'lucide-react'
import { resume } from '../../data/config'

const EASE = [0.16, 1, 0.3, 1] as const
import SectionHeading from '../ui/SectionHeading'
import AnimatedCounter from '../ui/AnimatedCounter'

const stats = [
  { end: 5, suffix: '+', label: 'Years Experience' },
  { end: 2, suffix: '', label: 'IEEE Publications' },
  { end: 5, prefix: '$', suffix: 'B+', label: 'Revenue Supported' },
  { end: 5000, suffix: '+', label: 'Servers Managed' },
  { end: 100, suffix: '+', label: 'Global Locations' },
  { end: 170, prefix: '~$', suffix: 'K+', label: 'Annual Savings' },
]

export default function About() {
  return (
    <section id="about" className="relative section-padding">
      <div className="max-w-5xl mx-auto px-6">
        <SectionHeading
          label="01 / About"
          title="Engineering at Scale"
          description="Building systems that are secure, reliable, and designed to serve millions."
        />

        <div className="grid lg:grid-cols-5 gap-12 lg:gap-14">
          <div className="lg:col-span-3 space-y-5">
            {[
              "I'm an AI Foundry & Innovation Engineer at Gen. I work across the model layer, agent harness, connections and client APIs. I co-led the engineering delivery of Genie.ai from design to production.",
              "Before Foundry, I spent a year building payment provider integrations, dynamic renewal routing and automatic card updates for a platform supporting over $5B in annual e-commerce revenue.",
              "I previously led VPN gateway and tunnel design across 5,000+ servers in 100+ locations. I also built incident triage tools and worked on a privacy layer for LLM interactions that reached the finals of an internal hackathon.",
              "Before industry, I earned my Master's in Computer Science from George Mason University, where I published 2 peer-reviewed IEEE papers on IoT hardware vulnerability analysis using NLP and machine learning.",
            ].map((text, i) => (
              <motion.p
                key={i}
                className="text-text-secondary leading-relaxed"
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.65, delay: i * 0.1, ease: EASE }}
              >
                {text}
              </motion.p>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="lg:col-span-2 space-y-5"
          >
            <div className="glass rounded-xl p-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan" />
                <span className="text-xs text-accent-cyan/80 tracking-widest uppercase">
                  Current Focus
                </span>
              </div>
              <ul className="space-y-3">
                {[
                  'Agent Harnesses, LLMs & Tool Integrations',
                  'Cloud-Native Backend Architecture',
                  'VPN Infrastructure & Failover',
                  'Payments & E-Commerce Systems',
                  'Security-First System Design',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-text-secondary">
                    <span className="w-1 h-1 rounded-full bg-text-muted" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass rounded-xl p-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-1.5 h-1.5 rounded-full bg-accent-blue" />
                <span className="text-xs text-accent-blue/80 tracking-widest uppercase">
                  Quick Links
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Download Resume', ...resume, icon: Download },
                  { label: 'Interactive portfolio', href: 'https://charanbandi.dev/', icon: ExternalLink },
                  { label: 'LinkedIn', href: 'https://linkedin.com/in/charanbandi', icon: ExternalLink },
                  { label: 'GitHub', href: 'https://github.com/charanbandi', icon: ExternalLink },
                  { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=6qzhtkAAAAAJ', icon: ExternalLink },
                ].map(({ label, icon: Icon, ...link }) => (
                  <a
                    key={label}
                    {...link}
                    {...('download' in link ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                    className="flex items-center justify-between text-sm text-text-secondary
                      hover:text-text-primary transition-colors duration-200 group"
                  >
                    <span>{label}</span>
                    <Icon size={12} className="text-text-muted group-hover:text-text-secondary transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mt-14 glass rounded-xl p-8 md:p-10"
        >
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
            {stats.map((stat, i) => (
              <AnimatedCounter
                key={stat.label}
                end={stat.end}
                suffix={stat.suffix}
                prefix={stat.prefix}
                label={stat.label}
                delay={i * 0.08}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
