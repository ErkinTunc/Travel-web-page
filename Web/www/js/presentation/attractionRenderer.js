import { createMarkdownParagraph } from "./markdownRenderer.js";

// ------------ Attraction Rendering --------------

/**
 * Renders attractions in their original data order.
 *
 * @param {HTMLElement} list - Attraction list container.
 * @param {object[]} attractions - Attraction layout and media records.
 * @param {object} texts - Attraction translations indexed by ID.
 * @param {object} modalImages - Modal image paths indexed by ID.
 */
export function renderAttractions(list, attractions, texts, modalImages) {
  const items = [];

  for (const attraction of attractions) {
    const text = texts[attraction.id];

    items.push(createAttraction(attraction, text, modalImages));
  }

  list.replaceChildren(...items);
}

// ------------ Attraction Layout --------------

/**
 * Preserves single-block, multi-block and text-with-gallery layouts.
 */
function createAttraction(attraction, text, modalImages) {
  const item = document.createElement("li");

  if (attraction.blocks.length === 1) {
    const block = attraction.blocks[0];

    item.append(createBlock(block, text.blocks[block.id], modalImages, "article"));
  } else {
    const article = document.createElement("article");

    for (const block of attraction.blocks) {
      article.append(createBlock(block, text.blocks[block.id], modalImages, "div"));
    }

    item.append(article);
  }

  if (attraction.gallery) {
    item.append(createGallery(attraction.gallery, text.gallery));
  }

  return item;
}

function createBlock(block, text, modalImages, tagName) {
  const content = createBlockContent(text, modalImages);

  if (!block.image) {
    return content;
  }

  const container = document.createElement(tagName);

  container.className = "image-item-content";

  if (block.reverse) {
    container.classList.add("reverse");
  }

  const figure = createFigure(block.image, text, block.horizontal);

  container.append(figure, content);

  return container;
}

// ------------ Content Creation --------------

function createBlockContent(text, modalImages) {
  const content = document.createElement("div");

  content.className = "item-content";

  if (text.title) {
    const title = document.createElement("h2");

    title.textContent = text.title;
    content.append(title);
  }

  for (const markdown of text.paragraphs) {
    content.append(createMarkdownParagraph(markdown, modalImages));
  }

  return content;
}

// ------------ Image Creation --------------

function createFigure(imagePath, text, horizontal = false) {
  const figure = document.createElement("figure");
  const image = document.createElement("img");
  const caption = document.createElement("figcaption");

  figure.className = "image";
  image.src = imagePath;
  image.alt = text.imageAlt;
  caption.textContent = text.caption;

  if (horizontal) {
    image.className = "horizontal-images";
  }

  figure.append(image, caption);

  return figure;
}

function createGallery(images, texts) {
  const gallery = document.createElement("div");

  gallery.className = "row-images";

  for (const image of images) {
    gallery.append(createFigure(image.image, texts[image.id]));
  }

  return gallery;
}

