// ------------ Markdown Parser ------------

/**
 * Parses the limited inline Markdown used by city content.
 *
 * Supports bold, italic, modal links, line breaks and small notes.
 * Does not interpret arbitrary HTML tags.
 *
 * @param {string} markdown - City content.
 * @returns {object[]} Parsed inline tokens.
 * @throws {Error} If the input is invalid or a marker is unclosed.
 */
export function parseMarkdown(markdown) {
  if (typeof markdown !== "string") {
    throw new Error("Markdown content must be a string");
  }

  const source = markdown.replace(/\r\n?/g, "\n");

  return parseInline(source, 0, null).tokens;
}

// ------------ Inline Parsing ------------

/**
 * Recursively parses inline content until a closing marker
 * or the end of the source is reached.
 *
 * @param {string} source - Normalized Markdown content.
 * @param {number} startIndex - Starting cursor position.
 * @param {string|null} closingMarker - Expected closing delimiter.
 * @returns {{tokens: object[], nextIndex: number}}
 * @throws {Error} If an expected closing marker is missing.
 */
function parseInline(source, startIndex, closingMarker) {
  const tokens = [];
  let index = startIndex;
  let textBuffer = "";

  while (index < source.length) {
    if (isClosingMarker(source, index, closingMarker)) {
      appendText(tokens, textBuffer);

      return {
        tokens,
        nextIndex: index + closingMarker.length,
      };
    }

    if (isEscapedCharacter(source, index)) {
      textBuffer += source[index + 1];
      index += 2;
      continue;
    }

    const result = readToken(source, index);

    if (result !== null) {
      appendText(tokens, textBuffer);
      textBuffer = "";

      tokens.push(result.token);
      index = result.nextIndex;
      continue;
    }

    textBuffer += source[index];
    index++;
  }

  if (closingMarker !== null) {
    throw new Error(`Unclosed Markdown marker: ${closingMarker}`);
  }

  appendText(tokens, textBuffer);

  return { tokens, nextIndex: index };
}

// ------------ Token Reading ------------

/**
 * Reads a supported inline token at the current position.
 * Bold markers must be checked before italic markers.
 *
 * @returns {{token: object, nextIndex: number}|null}
 */
function readToken(source, index) {
  if (source.startsWith("**", index)) {
    return readDelimitedToken(source, index, "**", "**", "strong");
  }

  if (source.startsWith("*", index)) {
    return readDelimitedToken(source, index, "*", "*", "em");
  }

  if (source.startsWith("<small>", index)) {
    return readDelimitedToken(source, index, "<small>", "</small>", "small");
  }

  if (source[index] === "[") {
    return readModalToken(source, index);
  }

  if (source[index] === "\n") {
    return {
      token: { type: "break" },
      nextIndex: index + 1,
    };
  }

  return null;
}

/**
 * Parses a delimited section that may contain nested inline tokens.
 */
function readDelimitedToken(
  source,
  index,
  openingMarker,
  closingMarker,
  type
) {
  const { tokens, nextIndex } = parseInline(
    source,
    index + openingMarker.length,
    closingMarker
  );

  return {
    token: { type, children: tokens },
    nextIndex,
  };
}

/**
 * Parses a modal reference and recursively parses its label.
 *
 * @example
 * [Ephesus](modal:ephesus)
 */
function readModalToken(source, index) {
  const match = source.slice(index).match(
    /^\[([^\]\n]+)\]\(modal:([a-z0-9-]+)\)/
  );

  if (match === null) {
    return null;
  }

  const [fullMatch, label, modalId] = match;

  return {
    token: {
      type: "modal",
      id: modalId,
      children: parseMarkdown(label),
    },
    nextIndex: index + fullMatch.length,
  };
}

// ------------ Parsing Helpers ------------

/**
 * Distinguishes closing markers from nested bold sections
 * inside italic content.
 */
function isClosingMarker(source, index, closingMarker) {
  if (closingMarker === null || !source.startsWith(closingMarker, index)) {
    return false;
  }

  const isNestedBold =
    closingMarker === "*" &&
    source.startsWith("**", index) &&
    !source.startsWith("***", index);

  return !isNestedBold;
}

function isEscapedCharacter(source, index) {
  return (
    source[index] === "\\" &&
    index + 1 < source.length &&
    "\\*[]()<>".includes(source[index + 1])
  );
}

function appendText(tokens, text) {
  if (text.length > 0) {
    tokens.push({ type: "text", text });
  }
}