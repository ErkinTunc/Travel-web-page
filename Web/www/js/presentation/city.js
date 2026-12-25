import { loadCity } from "../repositories/cityRepository.js";
import { createMarkdownParagraph } from "./markdownRenderer.js";

// ------------ Page Initialization --------------

/**
 * Loads city content, renders the introduction and manages
 * its loading and error states.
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

// ------------ Introduction Rendering --------------

function renderIntroduction(container, introduction, modalImages) {
  const title = document.createElement("h2");

  title.textContent = introduction.title;

  const elements = [title];

  for (const markdown of introduction.paragraphs) {
    const paragraph = createMarkdownParagraph(
      markdown,
      modalImages,
      "fullscreen-img city-introduction"
    );

    elements.push(paragraph);
  }

  container.replaceChildren(...elements);
}

await initializeCityPage();

