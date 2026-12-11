/**
 * GitHub Activity settings. No token is used: both sources are public and
 * only show what GitHub already shows on the public profile.
 */
const username = 'ShanSindy'

export const github = {
  username,
  profileUrl: `https://github.com/${username}`,

  /**
   * Public contribution calendar for the last 12 months, as JSON. GitHub's
   * REST API has no endpoint for the contribution calendar, and its GraphQL
   * API needs a token, which must not ship in frontend code. This free,
   * community-run service scrapes the public profile instead (so it follows
   * the account's contribution visibility settings) and powers the widely
   * used react-github-calendar library. Results are cached for one hour;
   * the maintainer asks clients not to bypass that cache by default.
   * Rate limit: 10 requests per 10 seconds per IP.
   */
  contributionsUrl: `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,

  /** How often the contribution calendar and streaks reload while the page is open. */
  refreshMinutes: 30,

  /** GitHub's public REST API. Unauthenticated: 60 requests/hour per visitor. */
  reposUrl: `https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`,

  /**
   * Yearly total and streak tiles above the calendar. Every figure is worked
   * out from the same contribution snapshot as the calendar, and the period
   * they cover is shown with them.
   */
  showStats: true as boolean,

  /** Repository cards. Off, because the Projects section already features them. */
  showRepos: false as boolean,

  /** Repositories to show first, if public. Others follow by most recent push. */
  priorityRepos: ['medibridge-healthcare-platform'],

  /** Maximum number of repository cards. */
  maxRepos: 3,
} as const
