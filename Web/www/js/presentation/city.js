import { loadCity } from "../repositories/cityRepository.js";
import { createMarkdownParagraph } from "./markdownRenderer.js";
import { renderAttractions } from "./attractionRenderer.js";
import { renderCheatCard } from "./cheatCardRenderer.js";

// ------------ Page Initialization --------------

/**
 * Loads the city once and renders the available content sections.
 */
async function initializeCityPage() {
  const cityId = document.querySelector("main").dataset.cityId;

  const heroSection = document.getElementById("hero");
  const heroTitle = document.getElementById("city-hero-title");

  const introductionSection = document.getElementById("city-introduction");
  const introductionContent = document.getElementById("introduction-content");
  const introductionStatus = document.getElementById("introduction-status");

  const attractionsSection = document.getElementById("cities-beauties");
  const attractionsList = document.getElementById("attractions-list");
  const attractionsStatus = document.getElementById("attractions-status");

  const cheatCardSection = document.getElementById("city-cheat-card");
  const cheatCardStatus = document.getElementById("cheat-card-status");

  try {
    const { city, text } = await loadCity(cityId);

    if (text.metadata) {
      renderMetadata(text.metadata);
    }

    if (heroTitle) {
      renderHero(heroSection, heroTitle, city.hero, text.hero);
    }

    renderIntroduction(introductionContent, text.introduction, city.modalImages);

    if (attractionsList) {
      renderAttractions(attractionsList, city.attractions, text.attractions, city.modalImages);
      attractionsStatus.hidden = true;
    }

    if (cheatCardSection) {
      renderCheatCard(cheatCardSection, city.cheatCard, text.cheatCard);
    }
  } catch (error) {
    if (heroTitle) {
      heroTitle.textContent = "Could not load city.";
    }

    introductionStatus.textContent = "Could not load city introduction.";

    if (attractionsStatus) {
      attractionsStatus.textContent = "Could not load city attractions.";
    }

    if (cheatCardStatus) {
      cheatCardStatus.textContent = "Could not load city cheat card.";
    }

    console.error(error);
  } finally {
    if (heroTitle) {
      heroSection.setAttribute("aria-busy", "false");
    }

    introductionSection.setAttribute("aria-busy", "false");

    if (attractionsList) {
      attractionsSection.setAttribute("aria-busy", "false");
    }

    if (cheatCardSection) {
      cheatCardSection.setAttribute("aria-busy", "false");
    }
  }
}

// ------------ Metadata Rendering --------------

function renderMetadata(metadata) {
  document.title = metadata.title;

  const description = document.querySelector('meta[name="description"]');

  if (description) {
    description.setAttribute("content", metadata.description);
  }
}

// ------------ Hero Rendering --------------

function renderHero(section, title, hero, text) {
  section.style.backgroundImage = `url("${hero.image}")`;
  title.textContent = text.title;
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

