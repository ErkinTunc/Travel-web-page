// ------------ Cheat Card Rendering --------------

/**
 * Renders the city summary table with its original layout.
 *
 * @param {HTMLElement} container - Cheat card section.
 * @param {object[]} rows - Ordered row IDs and optional emphasis.
 * @param {object} text - Translated title, column labels and row content.
 */
export function renderCheatCard(container, rows, text) {
  const title = document.createElement("h2");
  title.textContent = text.title;

  const table = document.createElement("table");
  table.className = "styled-table";

  const body = document.createElement("tbody");

  const header = createTableRow("th", text.columns.feature, text.columns.details);
  body.append(header);

  for (const row of rows) {
    const translation = text.rows[row.id];
    const tableRow = createTableRow("td", translation.feature, translation.details);

    if (row.active) {
      tableRow.classList.add("active-row");
    }

    body.append(tableRow);
  }

  table.append(body);
  container.replaceChildren(title, table);
}

// ------------ Table Row Creation --------------

function createTableRow(cellTag, feature, details) {
  const row = document.createElement("tr");

  const featureCell = document.createElement(cellTag);
  featureCell.textContent = feature;

  const detailsCell = document.createElement(cellTag);
  detailsCell.textContent = details;

  row.append(featureCell, detailsCell);

  return row;
}
