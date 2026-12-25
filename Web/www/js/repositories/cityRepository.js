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

// ------------ City Validation --------------

/**
 * Validates the city and the content sections it provides.
 */
function validateCityData(cityId, city, text) {
  if (city?.id !== cityId || !isObject(city.modalImages) || !isObject(text)) {
    throw new Error(`Invalid city data: ${cityId}`);
  }

  if (text.metadata !== undefined) {
    validateMetadata(text.metadata);
  }

  if (city.hero !== undefined || text.hero !== undefined) {
    validateHero(city.hero, text.hero);
  }

  if (!isText(text?.introduction?.title)) {
    throw new Error(`Invalid introduction: ${cityId}`);
  }

  validateParagraphs(text.introduction.paragraphs, city.modalImages, "introduction");

  if (city.attractions !== undefined || text.attractions !== undefined) {
    validateAttractions(city, text);
  }

  if (city.cheatCard !== undefined || text.cheatCard !== undefined) {
    validateCheatCard(city.cheatCard, text.cheatCard);
  }
}

// ------------ Metadata Validation --------------

function validateMetadata(metadata) {
  if (!isText(metadata?.title) || !isText(metadata?.description)) {
    throw new Error("Invalid city metadata");
  }
}

// ------------ Hero Validation --------------

function validateHero(hero, text) {
  if (!isValidImagePath(hero?.image) || !isText(text?.title)) {
    throw new Error("Invalid city hero");
  }
}

// ------------ Attraction Validation --------------

/**
 * Validates each attraction, its content blocks and optional gallery.
 */
function validateAttractions(city, text) {
  validateMatchingIds(city.attractions, text.attractions, "attractions");

  for (const attraction of city.attractions) {
    const translation = text.attractions[attraction.id];

    if (!isObject(translation)) {
      throw new Error(`Invalid attraction translation: ${attraction.id}`);
    }

    validateMatchingIds(attraction.blocks, translation.blocks, attraction.id);

    for (const block of attraction.blocks) {
      validateBlock(block, translation.blocks[block.id], city.modalImages, attraction.id);
    }

    if (attraction.gallery !== undefined || translation.gallery !== undefined) {
      validateMatchingIds(attraction.gallery, translation.gallery, `${attraction.id} gallery`);

      for (const image of attraction.gallery) {
        validateImage(image.image, translation.gallery[image.id], image.id);
      }
    }
  }
}

function validateBlock(block, text, modalImages, attractionId) {
  const context = `${attractionId}/${block.id}`;

  if (!isObject(text)) {
    throw new Error(`Invalid block translation: ${context}`);
  }

  if (text.title !== undefined && !isText(text.title)) {
    throw new Error(`Invalid block title: ${context}`);
  }

  if (block.image !== undefined) {
    validateImage(block.image, text, context);
  }

  if ((block.reverse !== undefined && typeof block.reverse !== "boolean") ||
      (block.horizontal !== undefined && typeof block.horizontal !== "boolean")) {
    throw new Error(`Invalid image layout: ${context}`);
  }

  validateParagraphs(text.paragraphs, modalImages, context);
}

/**
 * Ensures records have unique IDs and matching translations.
 */
function validateMatchingIds(records, translations, context) {
  if (!isNonEmptyArray(records) || !isObject(translations)) {
    throw new Error(`Invalid data or translations: ${context}`);
  }

  const ids = new Set();

  for (const record of records) {
    const id = record?.id;

    if (!isText(id) || ids.has(id) || !Object.hasOwn(translations, id)) {
      throw new Error(`Invalid, duplicate or untranslated ID: ${context}/${id}`);
    }

    ids.add(id);
  }

  if (Object.keys(translations).length !== ids.size) {
    throw new Error(`IDs do not match translations: ${context}`);
  }
}

function validateImage(imagePath, text, context) {
  if (!isValidImagePath(imagePath) ||
      !isText(text?.imageAlt) ||
      !isText(text?.caption)) {
    throw new Error(`Invalid image or image text: ${context}`);
  }
}

// ------------ Cheat Card Validation --------------

/**
 * Checks the table heading, column labels and translated rows.
 */
function validateCheatCard(rows, text) {
  if (!isText(text?.title) ||
      !isText(text?.columns?.feature) ||
      !isText(text?.columns?.details)) {
    throw new Error("Missing cheat card headings");
  }

  validateMatchingIds(rows, text.rows, "cheat card");

  for (const row of rows) {
    const translation = text.rows[row.id];

    if (!isText(translation?.feature) || !isText(translation?.details)) {
      throw new Error(`Invalid cheat card row: ${row.id}`);
    }

    if (row.active !== undefined && typeof row.active !== "boolean") {
      throw new Error(`Invalid cheat card row style: ${row.id}`);
    }
  }
}

// ------------ Markdown Validation --------------

function validateParagraphs(paragraphs, modalImages, context) {
  if (!isNonEmptyArray(paragraphs)) {
    throw new Error(`Missing paragraphs: ${context}`);
  }

  for (const paragraph of paragraphs) {
    if (!isText(paragraph)) {
      throw new Error(`Invalid Markdown paragraph: ${context}`);
    }

    const tokens = parseMarkdown(paragraph);

    validateModalReferences(tokens, modalImages);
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

  if (!isValidImagePath(modalImages[id])) {
    throw new Error(`Invalid modal image: ${id}`);
  }
}

// ------------ Validation Helpers --------------

function isValidImagePath(value) {
  return isText(value) && value.startsWith("/img/");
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

