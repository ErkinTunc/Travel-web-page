// ------------ Destination Repository ------------

/**
 * Loads and validates destination records, English translations
 * and interface labels concurrently.
 *
 * @param {URL} [baseURL] - Website base URL.
 * @returns {Promise<{destinations: object[], texts: object, ui: object}>}
 * @throws {Error} If loading or validation fails.
 */
export async function loadDestinations(
  baseURL = new URL("../../", import.meta.url),
) {
  const [destinations, texts, ui] = await Promise.all([
    loadJSON(new URL("data/destinations.json", baseURL)),
    loadJSON(new URL("locales/en/destinations.json", baseURL)),
    loadJSON(new URL("locales/en/ui.json", baseURL)),
  ]);

  validateDestinationData(destinations, texts, ui);

  return { destinations, texts, ui };
}

// ------------ Data Validation ------------

/**
 * Ensures destination records have unique IDs and a one-to-one
 * correspondence with valid English translations.
 *
 * @param {unknown} destinations - Destination records.
 * @param {unknown} texts - Destination translations indexed by ID.
 * @param {unknown} ui - Interface labels.
 * @throws {Error} If data is incomplete or inconsistent.
 */
function validateDestinationData(destinations, texts, ui) {
  validateDataStructure(destinations, texts, ui);

  const ids = new Set();

  for (const destination of destinations) {
    if (!isValidDestination(destination)) {
      throw new Error(`Invalid destination: ${destination?.id}`);
    }

    const { id } = destination;

    if (ids.has(id)) {
      throw new Error(`Duplicate destination ID: ${id}`);
    }

    if (!Object.hasOwn(texts, id)) {
      throw new Error(`Missing translation: ${id}`);
    }

    if (!isValidDestinationText(texts[id])) {
      throw new Error(`Invalid translation: ${id}`);
    }

    ids.add(id);
  }

  if (Object.keys(texts).length !== ids.size) {
    throw new Error("Destination IDs do not match translations");
  }
}

function validateDataStructure(destinations, texts, ui) {
  if (!isNonEmptyArray(destinations)) {
    throw new Error("Missing destinations");
  }

  if (!isObject(texts)) {
    throw new Error("Invalid destination translations");
  }

  if (!isText(ui?.actions?.explore)) {
    throw new Error("Missing explore label");
  }
}

function isValidDestination(destination) {
  return (
    isText(destination?.id) &&
    isText(destination?.cardImage) &&
    isValidLink(destination?.href)
  );
}

function isValidDestinationText(text) {
  return (
    isText(text?.name) &&
    isText(text?.cardImageAlt) &&
    isSummary(text?.cardSummary)
  );
}

// ------------ Validation Helpers ------------

/**
 * Accepts HTTPS URLs and root-relative internal paths.
 * Rejects protocol-relative URLs, control characters and backslashes.
 *
 * @param {unknown} href - Destination link.
 * @returns {boolean}
 */
function isValidLink(href) {
  if (
    !isText(href) ||
    href !== href.trim() ||
    /[\u0000-\u001f\u007f\\]/.test(href)
  ) {
    return false;
  }

  if (href.startsWith("/")) {
    return !href.startsWith("//");
  }

  try {
    return href.startsWith("https://") && new URL(href).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Validates a non-empty collection of paragraphs,
 * each containing one or more valid summary parts.
 *
 * @param {unknown} summary - Structured destination summary.
 * @returns {boolean}
 */
function isSummary(summary) {
  return (
    isNonEmptyArray(summary) &&
    summary.every(
      (paragraph) =>
        isNonEmptyArray(paragraph) && paragraph.every(isSummaryPart),
    )
  );
}

/**
 * Accepts a plain string or an emphasis object containing
 * exactly one non-empty "strong" or "em" property.
 *
 * @param {unknown} part - Summary paragraph content.
 * @returns {boolean}
 */
function isSummaryPart(part) {
  if (typeof part === "string") {
    return true;
  }

  if (!isObject(part)) {
    return false;
  }

  const keys = Object.keys(part);

  if (keys.length !== 1) {
    return false;
  }

  const [key] = keys;

  return (key === "strong" || key === "em") && isText(part[key]);
}

function isNonEmptyArray(value) {
  return Array.isArray(value) && value.length > 0;
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

// ------------ JSON Loading ------------

/**
 * Fetches and parses a JSON resource.
 *
 * @param {URL} url - JSON resource URL.
 * @returns {Promise<unknown>} Parsed JSON content.
 * @throws {Error} If the request fails or the JSON is invalid.
 */
async function loadJSON(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Could not load ${url}: HTTP ${response.status}`);
  }

  try {
    return await response.json();
  } catch {
    throw new Error(`Invalid JSON at ${url}`);
  }
}