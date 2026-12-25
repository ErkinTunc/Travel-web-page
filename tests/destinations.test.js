// ------------ Imports --------------

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// ------------ Configuration --------------

const root = new URL("../Web/www/", import.meta.url);

// ------------ Helper Functions --------------

/**
 * Reads and parses a JSON file relative to the web root.
 *
 * @param {string} path - Relative path to the JSON file.
 * @returns {Promise} Parsed JSON content.
 */
async function readJSON(path) {
  const content = await readFile(new URL(path, root), "utf8");
  return JSON.parse(content);
}

function getDestinationIds(destinations) {
  return destinations.map(function (destination) {
    return destination.id;
  });
}

/**
 * Verifies that a web resource exists and is not empty.
 *
 * @param {string} path - Web resource path starting with "/".
 * @returns {Promise<void>}
 * @throws {Error} If the file cannot be read or is empty.
 */
async function assertFileExists(path) {
  const file = await readFile(new URL(path.slice(1), root));

  assert.ok(file.length > 0, `Empty file: ${path}`);
}

// ------------ Test Data --------------

const destinations = await readJSON("data/destinations.json");
const texts = await readJSON("locales/en/destinations.json");

// ------------ Data Consistency Tests --------------

test("destination IDs are unique", function () {
  const ids = getDestinationIds(destinations);

  assert.equal(new Set(ids).size, ids.length);
});

test("destination IDs match translation keys", function () {
  const ids = getDestinationIds(destinations);

  assert.deepEqual(ids.sort(), Object.keys(texts).sort());
});

// ------------ Resource Tests --------------

test("destination images exist", async function () {
  for (const destination of destinations) {
    await assertFileExists(destination.cardImage);
  }
});

test("internal destination links exist", async function () {
  for (const destination of destinations) {
    if (destination.href.startsWith("/")) {
      await assertFileExists(destination.href);
    }
  }
});