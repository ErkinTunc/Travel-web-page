import { loadDestinations } from "../repositories/destinationRepository.js";

// ------------ Page Initialization ------------

/**
 * Loads homepage highlights, renders their cards
 * and manages the loading and error states.
 */
async function initializeHighlightsPage() {
  const list = document.getElementById("destinations");
  const status = document.getElementById("highlight-status");

  try {
    const { destinations, texts } = await loadDestinations();

    renderHighlights(list, destinations, texts);

    status.hidden = true;
  } catch (error) {
    status.textContent = "Could not load highlights.";
    console.error(error);
  } finally {
    list.setAttribute("aria-busy", "false");
  }
}

// ------------ Highlight Rendering ------------

function renderHighlights(list, destinations, texts) {
  const cards = getHighlights(destinations).map(destination =>
    createHighlightCard(destination, texts[destination.id])
  );

  list.replaceChildren(...cards);
}

/**
 * Selects featured destinations and sorts them by display order
 * without modifying the original destination array.
 *
 * @param {object[]} destinations - All destination records.
 * @returns {object[]} Featured destinations in display order.
 */
function getHighlights(destinations) {
  return destinations
    .filter(destination => destination.highlight)
    .sort((first, second) =>
      first.highlight.order - second.highlight.order
    );
}

// ------------ Card Creation ------------

function createHighlightCard(destination, text) {
  const card = document.createElement("li");
  const article = document.createElement("article");
  const link = document.createElement("a");
  const image = document.createElement("img");

  card.className = "destination";

  link.href = destination.highlight.href === "#"
    ? "#"
    : destination.href;

  image.src = destination.cardImage;
  image.alt = text.highlight.imageAlt;

  link.append(image, createCaption(text));
  article.append(link);
  card.append(article);

  return card;
}

// ------------ DOM Helpers ------------

function createCaption(text) {
  const caption = document.createElement("p");
  const country = document.createElement("strong");

  country.textContent = text.highlight.country;

  caption.append(document.createTextNode(`${text.name} `), country);

  return caption;
}

await initializeHighlightsPage();