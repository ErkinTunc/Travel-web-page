import { parseMarkdown } from "../services/markdownParser.js";

// ------------ Markdown Rendering ------------

/**
 * Creates a paragraph from supported inline Markdown.
 *
 * @param {string} markdown - Paragraph content.
 * @param {object} [modalImages] - Modal image paths indexed by ID.
 * @param {string} [modalClassName] - CSS class for modal triggers.
 * @returns {HTMLParagraphElement}
 * @throws {Error} If parsing or rendering fails.
 */
export function createMarkdownParagraph(
  markdown,
  modalImages = {},
  modalClassName = "fullscreen-img"
) {
  const paragraph = document.createElement("p");
  const tokens = parseMarkdown(markdown);
  const context = { modalImages, modalClassName };

  appendTokens(paragraph, tokens, context);

  return paragraph;
}

// ------------ Token Rendering ------------

function appendTokens(parent, tokens, context) {
  for (const token of tokens) {
    parent.append(createNode(token, context));
  }
}

/**
 * Converts a parsed token into a supported DOM node
 * without interpreting arbitrary HTML.
 *
 * @param {object} token - Parsed Markdown token.
 * @param {object} context - Modal rendering configuration.
 * @returns {Node}
 */
function createNode(token, context) {
  switch (token.type) {
    case "text":
      return document.createTextNode(token.text);

    case "break":
      return document.createElement("br");

    case "strong":
    case "em":
    case "small":
      return createFormattedNode(token, context);

    case "modal":
      return createModalTrigger(token, context);

    default:
      throw new Error(`Unsupported Markdown token: ${token.type}`);
  }
}

// ------------ DOM Helpers ------------

function createFormattedNode(token, context) {
  const element = document.createElement(token.type);

  appendTokens(element, token.children, context);

  return element;
}

function createModalTrigger(token, context) {
  const { modalImages, modalClassName } = context;
  const imagePath = resolveModalImage(token.id, modalImages);

  const trigger = document.createElement("span");

  trigger.className = modalClassName;
  trigger.dataset.imgSrc = imagePath;

  appendTokens(trigger, token.children, context);

  return trigger;
}

// ------------ Validation Helpers ------------

/**
 * Resolves a modal image ID and checks its path prefix.
 *
 * @param {string} id - Modal image identifier.
 * @param {object} modalImages - Available modal images.
 * @returns {string} Image path.
 * @throws {Error} If the image is unknown or its path is invalid.
 */
function resolveModalImage(id, modalImages) {
  if (!Object.hasOwn(modalImages, id)) {
    throw new Error(`Unknown modal image: ${id}`);
  }

  const imagePath = modalImages[id];

  if (typeof imagePath !== "string" || !imagePath.startsWith("/img/")) {
    throw new Error(`Invalid modal image: ${id}`);
  }

  return imagePath;
}