/**
 * Core profile content. Edit copy here; components read from this file.
 * Keep every statement factual: no invented metrics, titles or achievements.
 */

import { github } from './github'

export const profile = {
  name: 'Shan Sindy',
  email: 'shansindy.tech@gmail.com',
  github: {
    label: `github.com/${github.username}`,
    url: github.profileUrl,
  },

  hero: {
    eyebrow: 'Computer Science Graduate',
    /** Positioning line; the last part is rendered in the accent colour. */
    positioning: ['Software &', 'Data Engineering'],
    intro:
      'I build backend services, data pipelines and healthcare software with Python, TypeScript and PostgreSQL. I work as a pharmacy technician and am looking for my first professional role in technology.',
  },

  /**
   * The About section, directly under the hero. Statements are limited to what
   * the experience, education and projects on this site already support.
   */
  about: {
    label: 'About',
    heading: 'A little about me',
    paragraphs: [
      'I’m Shan Sindy, a computer science graduate from Middle Tennessee State University based in Nashville, Tennessee.',
      'My interests include software engineering, data engineering, applied AI and healthcare technology. Through my experience at Vanderbilt University Medical Center, I’ve developed a firsthand understanding of healthcare operations, clinical systems and the importance of reliable technology.',
      'I build applications that address practical problems, with an emphasis on system architecture, data integrity, security, automation and reliability. My projects span healthcare integration, pharmacy operational intelligence, data engineering and business management systems.',
      'I’m interested in opportunities where I can contribute to meaningful technology solutions while continuing to grow as an engineer.',
    ],
  },

  /** Short facts shown under the hero. */
  facts: [
    { label: 'Now', value: 'Pharmacy Technician, Vanderbilt University Medical Center' },
    { label: 'Education', value: 'B.S. Computer Science, MTSU, May 2026' },
    { label: 'Focus', value: 'Software, data and healthcare technology' },
    { label: 'Recognition', value: 'Pharmacy Credo Award, October 2026' },
  ],

  /** Opens the experience section. */
  background:
    'Since January 2026 I have worked as a pharmacy technician, using Epic Willow every shift. That shows me what accurate data, controlled access and clean handoffs between systems mean to the person at the workstation.',

  contact: {
    heading: 'Get in touch',
    body: 'I’m looking for my first professional role in technology: software development, data engineering, information systems or data analysis, in healthcare or any other industry. Email is the best way to reach me.',
  },

  disclaimer:
    'PharmaCortex, Music City Jersey, MediBridge and DataFlowFoundry are independent personal projects, shown with synthetic data only. They are not affiliated with or endorsed by any employer or software vendor named on this site.',
} as const
