/**
 * Resume file lookup.
 *
 * Drop a PDF into `src/assets/resume/` (for example `Shan-Sindy-Resume.pdf`)
 * and the download button appears on the next build. With no PDF present the
 * Resume section offers the resume by email instead, so the site never ships
 * a broken download link.
 */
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
