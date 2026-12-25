import test from "node:test";
import assert from "node:assert/strict";
import { parseMarkdown } from "../Web/www/js/services/markdownParser.js";

// ------------ Text Tests ------------

test("parses plain text", () => {
  const tokens = parseMarkdown("Welcome to Izmir");

  assert.deepEqual(tokens, [{ type: "text", text: "Welcome to Izmir" }]);
});

test("parses bold and italic text", () => {
  const tokens = parseMarkdown("**Izmir** and *Bilbao*");

  assert.deepEqual(tokens, [
    {
      type: "strong",
      children: [{ type: "text", text: "Izmir" }],
    },
    { type: "text", text: " and " },
    {
      type: "em",
      children: [{ type: "text", text: "Bilbao" }],
    },
  ]);
});

test("parses nested emphasis", () => {
  const tokens = parseMarkdown("*Visit **Izmir***");

  assert.deepEqual(tokens, [
    {
      type: "em",
      children: [
        { type: "text", text: "Visit " },
        {
          type: "strong",
          children: [{ type: "text", text: "Izmir" }],
        },
      ],
    },
  ]);
});

// ------------ Modal Tests ------------

test("parses modal links with formatted labels", () => {
  const tokens = parseMarkdown("[**Ephesus**](modal:ephesus)");

  assert.deepEqual(tokens, [
    {
      type: "modal",
      id: "ephesus",
      children: [
        {
          type: "strong",
          children: [{ type: "text", text: "Ephesus" }],
        },
      ],
    },
  ]);
});

// ------------ Formatting Tests ------------

test("parses line breaks and small notes", () => {
  const tokens = parseMarkdown("Visit Izmir\n<small>Fun fact.</small>");

  assert.deepEqual(tokens, [
    { type: "text", text: "Visit Izmir" },
    { type: "break" },
    {
      type: "small",
      children: [{ type: "text", text: "Fun fact." }],
    },
  ]);
});

test("preserves escaped formatting markers", () => {
  const tokens = parseMarkdown("\\*Izmir\\*");

  assert.deepEqual(tokens, [{ type: "text", text: "*Izmir*" }]);
});

// ------------ Safety and Error Tests ------------

test("keeps unsupported HTML as plain text", () => {
  const tokens = parseMarkdown("<script>alert(1)</script>");

  assert.deepEqual(tokens, [
    { type: "text", text: "<script>alert(1)</script>" },
  ]);
});

test("rejects unclosed formatting markers", () => {
  assert.throws(() => parseMarkdown("**Izmir"), /Unclosed Markdown marker/);
});
