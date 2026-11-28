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
    eyebrow: 'Computer Science Graduate · Class of 2026',
    /** Positioning line; the last part is rendered in the accent colour. */
    positioning: ['Healthcare Technology,', 'Data & Information Systems'],
    intro:
      'Computer Science graduate with hands-on experience in clinical workflows at Vanderbilt University Medical Center. Building technical skills in data engineering, database systems, healthcare applications, and systems integration.',
  },

  /** Short facts shown under the hero. */
  facts: [
    { label: 'Now', value: 'Pharmacy Technician, Vanderbilt University Medical Center' },
    { label: 'Education', value: 'B.S. Computer Science, MTSU, May 2026' },
    { label: 'Next', value: 'Graduate studies planned — Spring 2027' },
    { label: 'Recognition', value: 'Pharmacy Credo Award, October 2026' },
  ],

  about: {
    heading: 'Building at the intersection of technology and healthcare.',
    paragraphs: [
      'I earned my B.S. in Computer Science from Middle Tennessee State University in May 2026. Since January 2026 I have also worked as a pharmacy technician at Vanderbilt University Medical Center, where Epic Willow is part of every shift.',
      'Working inside a clinical system every day shapes how I think about software. I see what it means for the person at the workstation when data is accurate, access is controlled, and one system hands information to the next correctly.',
      'That is the perspective behind MediBridge, the healthcare integration platform I built with FastAPI, PostgreSQL, HL7 v2 and FHIR. It is where I practise the things I care about in software: clear data models, well-defined APIs, security that is enforced on every route, and tests that run on every push.',
      'Before healthcare, I was a team lead at Metropolis Technologies from November 2023 to August 2025.',
    ],
  },

  contact: {
    heading: 'Want to work together?',
    body: 'I’m looking for my first professional role in technology, particularly in healthcare IT, data engineering and integration, information systems, systems analysis, software development or data analytics. Email is the best way to reach me.',
  },

  disclaimer:
    'MediBridge is an independent personal project. It is not affiliated with or endorsed by any employer or software vendor named on this site.',
} as const
