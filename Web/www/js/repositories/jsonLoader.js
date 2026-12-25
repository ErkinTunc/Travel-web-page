/**
 * Fetches and parses a JSON resource.
 *
 * @param {URL} url - JSON resource URL.
 * @returns {Promise<unknown>} Parsed JSON content.
 * @throws {Error} If loading or parsing fails.
 */
export async function loadJSON(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Could not load ${url}: HTTP ${response.status}`);
  }

  try {
    return await response.json();
  } catch (error) {
    throw new Error(`Invalid JSON at ${url}`, { cause: error });
  }
}