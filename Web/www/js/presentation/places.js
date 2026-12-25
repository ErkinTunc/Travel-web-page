import { loadDestinations } from "../repositories/destinationRepository.js";

// ------------ Page Initialization ------------

/**
 * Loads destination data, renders the cards and manages
 * the page loading and error states.
 */
async function initializePlacesPage() {
  const list = document.getElementById("destinations-list");
  const status = document.getElementById("destination-status");

  try {
    const { destinations, texts, ui } = await loadDestinations();

    renderDestinations(list, destinations, texts, ui.actions.explore);

    status.hidden = true;
  } catch (error) {
    status.textContent = "Could not load destinations.";
    console.error(error);
  } finally {
    list.setAttribute("aria-busy", "false");
  }
}

// ------------ Destination Rendering ------------

/**
 * Replaces the destination list with cards in their original data order.
 *
 * @param {HTMLElement} list - Destination list container.
 * @param {object[]} destinations - Destination records.
 * @param {object} texts - Translations indexed by destination ID.
 * @param {string} exploreLabel - Link label.
 */
function renderDestinations(list, destinations, texts, exploreLabel) {
  const cards = destinations.map(destination =>
    createCard(destination, texts[destination.id], exploreLabel)
  );

  list.replaceChildren(...cards);
}

// ------------ Card Creation ------------

function createCard(destination, text, exploreLabel) {
  const card = document.createElement("li");
  const article = document.createElement("article");

  article.className = "item-content";

  const image = createImage(destination, text);
  const content = createCardContent(text);
  const actions = createActions(destination.href, exploreLabel);

  article.append(content, actions);
  card.append(image, article);

  return card;
}

function createCardContent(text) {
  const content = document.createElement("div");
  const title = document.createElement("h2");

  title.textContent = text.name;
  content.append(title);

  text.cardSummary.forEach((parts, index) => {
    content.append(createParagraph(parts, index));
  });

  return content;
}

// ------------ DOM Helpers ------------

/**
 * Creates a paragraph from plain text and emphasis objects
 * without interpreting the content as HTML.
 *
 * @param {Array<string|{strong: string}|{em: string}>} parts
 * @param {number} index - Zero-based paragraph position.
 * @returns {HTMLParagraphElement}
 */
function createParagraph(parts, index) {
  const paragraph = document.createElement("p");

  if (index > 0) {
    paragraph.classList.add("second-paragraph");
  }

  for (const part of parts) {
    if (typeof part === "string") {
      paragraph.append(document.createTextNode(part));
    } else {
      const tag = Object.hasOwn(part, "strong") ? "strong" : "em";
      const emphasis = document.createElement(tag);

      emphasis.textContent = part[tag];
      paragraph.append(emphasis);
    }
  }

  return paragraph;
}

function createImage(destination, text) {
  const image = document.createElement("img");

  image.src = destination.cardImage;
  image.alt = text.cardImageAlt;

  return image;
}

function createActions(href, exploreLabel) {
  const actions = document.createElement("div");
  const link = document.createElement("a");

  actions.className = "actions";
  link.href = href;
  link.textContent = exploreLabel;

  actions.append(link);

  return actions;
}

await initializePlacesPage();