/**
 * Resume file lookup.
 *
 * Drop a PDF into `src/assets/resume/` (for example `Shan-Sindy-Resume.pdf`)
 * and the download buttons appear on the next build. With no PDF present the
 * site offers the resume by email instead, so it never ships a broken link.
 */
import { profile } from './profile'

const files = import.meta.glob<string>('../assets/resume/*.pdf', {
  eager: true,
  query: '?url',
  import: 'default',
})

const [firstPath] = Object.keys(files).sort()

export const resume: { url: string; fileName: string } | null = firstPath
  ? {
      url: files[firstPath],
      fileName: firstPath.split('/').pop() ?? 'Shan-Sindy-Resume.pdf',
    }
  : null

/** Mailto link used when no PDF is bundled. */
export const resumeRequestHref = `mailto:${profile.email}?subject=${encodeURIComponent('Resume request')}`
