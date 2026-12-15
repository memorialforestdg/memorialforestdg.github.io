/**
 * Sections that are online but not ready or not meant for visitors.
 * Search engines are asked not to index them, and they are left out of the sitemap.
 * Remove a section from this list to make it public.
 */
export const hiddenSections = ['/styleguide', '/stories', '/events']

/**
 * @param {string} pathname - The path of a page, e.g. '/stories/postcards/'
 * @returns {boolean}
 */
export function isHiddenPage(pathname) {
  return hiddenSections.some(
    (section) => pathname === section || pathname.startsWith(`${section}/`)
  )
}
