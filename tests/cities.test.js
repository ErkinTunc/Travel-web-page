import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { once } from "node:events";
import { loadCity } from "../Web/www/js/repositories/cityRepository.js";

// ------------ Test Data --------------

const root = new URL("../Web/www/", import.meta.url);

const izmir = await readJSON("data/cities/izmir.json");
const izmirText = await readJSON("locales/en/cities/izmir.json");

// ------------ Content Tests --------------

test("Izmir has all required content sections", async function (context) {
  const baseURL = await startCityServer(context, izmir, izmirText);
  const { city, text } = await loadCity("izmir", baseURL);

  assert.equal(city.id, "izmir");
  assert.ok(city.hero.image);
  assert.ok(text.hero.title);
  assert.ok(text.metadata.title);
  assert.ok(text.metadata.description);
  assert.ok(text.introduction.paragraphs.length > 0);
  assert.equal(city.attractions.length, 5);
  assert.equal(city.cheatCard.length, 10);
});

test("Izmir metadata matches the HTML fallback", async function () {
  const html = await readFile(new URL("izmir.html", root), "utf8");

  const title = html.match(/<title>([^<]+)<\/title>/);
  const description = html.match(/name="description"\s+content="([^"]+)"/);

  assert.equal(title?.[1], izmirText.metadata.title);
  assert.equal(description?.[1], izmirText.metadata.description);
});

test("Izmir image files exist and are not empty", async function () {
  const imagePaths = getImagePaths(izmir);

  for (const path of imagePaths) {
    const file = await stat(new URL(path.slice(1), root));

    assert.ok(file.isFile() && file.size > 0, `Invalid image: ${path}`);
  }
});

// ------------ Repository Validation Tests --------------

test("rejects an invalid city ID", async function () {
  await assert.rejects(loadCity("../izmir"), /Invalid city ID/);
});

test("rejects incomplete city metadata", async function (context) {
  const text = structuredClone(izmirText);
  text.metadata.description = "";

  const baseURL = await startCityServer(context, izmir, text);

  await assert.rejects(loadCity("izmir", baseURL), /Invalid city metadata/);
});

test("rejects unknown modal image references", async function (context) {
  const text = structuredClone(izmirText);
  text.introduction.paragraphs.push("[Unknown image](modal:unknown)");

  const baseURL = await startCityServer(context, izmir, text);

  await assert.rejects(loadCity("izmir", baseURL), /Unknown modal image/);
});

test("rejects missing attraction translations", async function (context) {
  const text = structuredClone(izmirText);
  const attractionId = izmir.attractions[0].id;

  delete text.attractions[attractionId];

  const baseURL = await startCityServer(context, izmir, text);

  await assert.rejects(loadCity("izmir", baseURL), /untranslated ID/);
});

test("rejects missing cheat card translations", async function (context) {
  const text = structuredClone(izmirText);
  const rowId = izmir.cheatCard[0].id;

  delete text.cheatCard.rows[rowId];

  const baseURL = await startCityServer(context, izmir, text);

  await assert.rejects(loadCity("izmir", baseURL), /untranslated ID/);
});

// ------------ Helper Functions --------------

async function readJSON(path) {
  const content = await readFile(new URL(path, root), "utf8");

  return JSON.parse(content);
}

/**
 * Collects unique image paths used by the hero, modal and attractions.
 *
 * @param {object} city - City data.
 * @returns {Set<string>}
 */
function getImagePaths(city) {
  const paths = new Set([city.hero.image, ...Object.values(city.modalImages)]);

  for (const attraction of city.attractions) {
    for (const block of attraction.blocks) {
      if (block.image) {
        paths.add(block.image);
      }
    }

    for (const image of attraction.gallery ?? []) {
      paths.add(image.image);
    }
  }

  return paths;
}

/**
 * Starts a temporary HTTP server with city JSON fixtures so tests
 * exercise the real repository and fetch implementation.
 *
 * @param {import("node:test").TestContext} context - Test context.
 * @param {object} city - City data.
 * @param {object} text - City translations.
 * @returns {Promise<URL>} Temporary website base URL.
 */
async function startCityServer(context, city, text) {
  const server = createServer(function (request, response) {
    if (request.url === "/data/cities/izmir.json") {
      sendJSON(response, city);
    } else if (request.url === "/locales/en/cities/izmir.json") {
      sendJSON(response, text);
    } else {
      response.writeHead(404);
      response.end();
    }
  });

  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  context.after(function () {
    server.close();
  });

  return new URL(`http://127.0.0.1:${server.address().port}/`);
}

function sendJSON(response, data) {
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end(JSON.stringify(data));
}
