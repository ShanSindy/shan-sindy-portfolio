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
      'Building reliable software and data solutions, with a particular interest in healthcare technology.',
  },

  /** Short facts shown under the hero. */
  facts: [
    { label: 'Now', value: 'Pharmacy Technician, Vanderbilt University Medical Center' },
    { label: 'Education', value: 'B.S. Computer Science, MTSU, May 2026' },
    { label: 'Next', value: 'Graduate studies planned — Spring 2027' },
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
    'MediBridge and DataFlowFoundry are independent personal projects that use synthetic data. They are not affiliated with or endorsed by any employer or software vendor named on this site.',
} as const
