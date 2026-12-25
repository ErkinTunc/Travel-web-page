import { loadJSON } from "./jsonLoader.js";

// ------------ City Repository ------------

/**
 * Loads and validates a city's language-independent data
 * and English content concurrently.
 *
 * @param {string} cityId - Stable city identifier.
 * @param {URL} [baseURL] - Website base URL.
 * @returns {Promise<{city: object, text: object}>}
 * @throws {Error} If loading or validation fails.
 */
export async function loadCity(
  cityId,
  baseURL = new URL("../../", import.meta.url),
) {
  if (!isValidCityId(cityId)) {
    throw new Error("Invalid city ID");
  }

  const [city, text] = await Promise.all([
    loadJSON(new URL(`data/cities/${cityId}.json`, baseURL)),
    loadJSON(new URL(`locales/en/cities/${cityId}.json`, baseURL)),
  ]);

  validateCityData(cityId, city, text);

  return { city, text };
}

// ------------ Data Validation ------------

/**
 * Ensures city identity, introduction structure
 * and modal image references are consistent.
 *
 * @param {string} cityId - Expected city identifier.
 * @param {unknown} city - City data.
 * @param {unknown} text - City translations.
 * @throws {Error} If the city data is invalid.
 */
function validateCityData(cityId, city, text) {
  if (city?.id !== cityId || !isObject(city.modalImages)) {
    throw new Error(`Invalid city data: ${cityId}`);
  }

  const introduction = text?.introduction;

  if (
    !isText(introduction?.title) ||
    !isNonEmptyArray(introduction?.paragraphs)
  ) {
    throw new Error(`Invalid introduction: ${cityId}`);
  }

  for (const paragraph of introduction.paragraphs) {
    if (!isNonEmptyArray(paragraph)) {
      throw new Error(`Invalid introduction paragraph: ${cityId}`);
    }

    if (!paragraph.every((part) => isValidPart(part, city.modalImages))) {
      throw new Error(
        `Invalid introduction text or modal reference: ${cityId}`,
      );
    }
  }
}

// ------------ Validation Helpers ------------

/**
 * Accepts plain text, emphasis objects and modal references.
 *
 * @param {unknown} part - Paragraph content.
 * @param {object} modalImages - Image paths indexed by modal ID.
 * @returns {boolean}
 */
function isValidPart(part, modalImages) {
  if (typeof part === "string") {
    return true;
  }

  if (!isObject(part)) {
    return false;
  }

  if (Object.hasOwn(part, "modal")) {
    return isValidModalPart(part, modalImages);
  }

  return isValidEmphasisPart(part);
}

/**
 * Validates modal reference structure and its corresponding image path.
 *
 * @param {object} part - Modal reference object.
 * @param {object} modalImages - Available modal images.
 * @returns {boolean}
 */
function isValidModalPart(part, modalImages) {
  if (!isText(part.modal) || !Object.hasOwn(modalImages, part.modal)) {
    return false;
  }

  const imagePath = modalImages[part.modal];

  return (
    Object.keys(part).length === 2 &&
    isText(part.text) &&
    isText(imagePath) &&
    imagePath.startsWith("/img/")
  );
}

function isValidEmphasisPart(part) {
  return (
    Object.keys(part).length === 1 && (isText(part.strong) || isText(part.em))
  );
}

function isValidCityId(cityId) {
  return typeof cityId === "string" && /^[a-z0-9-]+$/.test(cityId);
}

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyArray(value) {
  return Array.isArray(value) && value.length > 0;
}
