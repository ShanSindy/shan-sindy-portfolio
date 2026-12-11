export interface NavItem {
  id: string
  label: string
}

/** Homepage anchors, in document order. Ids match elements on the page. */
export const navItems: NavItem[] = [
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]
