export interface NavItem {
  id: string
  label: string
}

/**
 * Homepage anchors, in document order. Ids match elements on the page. "top"
 * is the hero (introduction and headshot); the page's scroll padding lets it
 * scroll to the very top, under the sticky header.
 */
export const navItems: NavItem[] = [
  { id: 'top', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]
