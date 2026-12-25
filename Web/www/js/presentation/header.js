// ------------ Navigation Data ------------

const navigationLinks = [
  { href: "/places.html", label: "Destinations" },
  { href: "/login.html", label: "Login" },
  { href: "/chatbox.html", label: "Forum" },
];

// ------------ Header Rendering ------------

function renderHeader() {
  const header = document.getElementById("site-header");

  header.replaceChildren(
    createLogo(),
    createNavigation(),
    createMenuButton("#side-drawer", "Open navigation")
  );
}

// ------------ Side Drawer Rendering ------------

function renderSideDrawer() {
  const drawer = document.getElementById("side-drawer");
  const drawerHeader = document.createElement("header");

  drawerHeader.append(createMenuButton("#", "Close navigation"));

  drawer.replaceChildren(drawerHeader, createNavigation());
}

// ------------ DOM Helpers ------------

function createNavigation() {
  const navigation = document.createElement("nav");
  const list = document.createElement("ul");

  list.append(...navigationLinks.map(createNavigationItem));
  navigation.append(list);

  return navigation;
}

function createNavigationItem({ href, label }) {
  const item = document.createElement("li");
  const link = document.createElement("a");

  link.href = href;
  link.textContent = label;

  item.append(link);

  return item;
}

function createLogo() {
  const logo = document.createElement("div");
  const link = document.createElement("a");

  logo.id = "page-logo";
  link.href = "/index.html";
  link.textContent = "Travel Goals";

  logo.append(link);

  return logo;
}

/**
 * Creates a three-bar navigation control using hash-based
 * drawer navigation and an accessible label.
 *
 * @param {string} href - Hash target to open or close the drawer.
 * @param {string} label - Accessible name of the control.
 * @returns {HTMLAnchorElement}
 */
function createMenuButton(href, label) {
  const button = document.createElement("a");

  button.href = href;
  button.className = "menu-btn";
  button.setAttribute("aria-label", label);

  for (let index = 0; index < 3; index++) {
    button.append(document.createElement("span"));
  }

  return button;
}

// ------------ Initialization ------------

renderHeader();
renderSideDrawer();