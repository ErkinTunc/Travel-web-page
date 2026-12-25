import { loadJSON } from "./jsonLoader.js";
import { parseMarkdown } from "../services/markdownParser.js";

// ------------ City Repository --------------

/**
 * Loads and validates a city's data and English content.
 *
 * @param {string} cityId - Stable city identifier.
 * @param {URL} baseURL - Website base URL.
 * @returns {Promise<{city: object, text: object}>}
 * @throws {Error} If loading or validation fails.
 */
export async function loadCity(cityId, baseURL = new URL("../../", import.meta.url)) {
  if (!isValidCityId(cityId)) {
    throw new Error("Invalid city ID");
  }

  const [city, text] = await Promise.all([
    loadJSON(new URL(`data/cities/${cityId}.json`, baseURL)),
    loadJSON(new URL(`locales/en/cities/${cityId}.json`, baseURL))
  ]);

  validateCityData(cityId, city, text);

  return { city, text };
}

// ------------ Data Validation --------------

/**
 * Validates city identity, introduction and modal references.
 */
function validateCityData(cityId, city, text) {
  if (city?.id !== cityId || !isObject(city.modalImages)) {
    throw new Error(`Invalid city data: ${cityId}`);
  }

  const introduction = text?.introduction;

  if (!isText(introduction?.title) ||
      !isNonEmptyArray(introduction?.paragraphs)) {
    throw new Error(`Invalid introduction: ${cityId}`);
  }

  for (const paragraph of introduction.paragraphs) {
    if (!isText(paragraph)) {
      throw new Error(`Invalid introduction paragraph: ${cityId}`);
    }

    const tokens = parseMarkdown(paragraph);

    validateModalReferences(tokens, city.modalImages);
  }
}

/**
 * Checks modal image references, including nested formatting.
 *
 * @param {object[]} tokens - Parsed Markdown tokens.
 * @param {object} modalImages - Available modal images.
 */
function validateModalReferences(tokens, modalImages) {
  for (const token of tokens) {
    if (token.type === "modal") {
      validateModalImage(token.id, modalImages);
    }

    if (token.children) {
      validateModalReferences(token.children, modalImages);
    }
  }
}

function validateModalImage(id, modalImages) {
  if (!Object.hasOwn(modalImages, id)) {
    throw new Error(`Unknown modal image: ${id}`);
  }

  const imagePath = modalImages[id];

  if (!isText(imagePath) || !imagePath.startsWith("/img/")) {
    throw new Error(`Invalid modal image: ${id}`);
  }
}

// ------------ Validation Helpers --------------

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

