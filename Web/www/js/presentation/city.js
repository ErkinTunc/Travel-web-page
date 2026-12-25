import { loadCity } from "../repositories/cityRepository.js";

// ------------ Page Initialization ------------

/**
 * Loads city content, renders the introduction
 * and manages the loading and error states.
 */
async function initializeCityPage() {
  const cityId = document.querySelector("main").dataset.cityId;
  const section = document.getElementById("city-introduction");
  const content = document.getElementById("introduction-content");
  const status = document.getElementById("introduction-status");

  try {
    const { city, text } = await loadCity(cityId);

    renderIntroduction(content, text.introduction, city.modalImages);
  } catch (error) {
    status.textContent = "Could not load city introduction.";
    console.error(error);
  } finally {
    section.setAttribute("aria-busy", "false");
  }
}

// ------------ Introduction Rendering ------------

function renderIntroduction(container, introduction, modalImages) {
  const title = document.createElement("h2");

  title.textContent = introduction.title;

  const paragraphs = introduction.paragraphs.map(parts =>
    createParagraph(parts, modalImages)
  );

  container.replaceChildren(title, ...paragraphs);
}

// ------------ Rich Text Helpers ------------

function createParagraph(parts, modalImages) {
  const paragraph = document.createElement("p");

  paragraph.append(
    ...parts.map(part => createTextPart(part, modalImages))
  );

  return paragraph;
}

/**
 * Converts a validated text part into a DOM node
 * without interpreting its content as HTML.
 *
 * @param {string|object} part - Plain text, emphasis or modal reference.
 * @param {object} modalImages - Modal image paths indexed by ID.
 * @returns {Node}
 */
function createTextPart(part, modalImages) {
  if (typeof part === "string") {
    return document.createTextNode(part);
  }

  if (Object.hasOwn(part, "modal")) {
    return createModalTrigger(part, modalImages);
  }

  const tag = Object.hasOwn(part, "strong") ? "strong" : "em";
  const emphasis = document.createElement(tag);

  emphasis.textContent = part[tag];

  return emphasis;
}

function createModalTrigger({ modal, text }, modalImages) {
  const trigger = document.createElement("span");

  trigger.className = "fullscreen-img city-introduction";
  trigger.dataset.imgSrc = modalImages[modal];
  trigger.textContent = text;

  return trigger;
}

// ------------ Initialization ------------

await initializeCityPage();