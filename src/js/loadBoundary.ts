/**
 * Fetches a GeoJSON boundary to draw on the map.
 *
 * @param {string} url - The URL to fetch the GeoJSON from.
 * @return {Promise<object | undefined>} A Promise that resolves to the GeoJSON, or undefined if it can't be loaded.
 */
export default async function loadBoundary(url: string) {
  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`${response.status} ${response.statusText}`)
    }
    return await response.json()
  } catch (error) {
    console.warn('OpenMap component - loadBoundary error:', error)
  }
}
