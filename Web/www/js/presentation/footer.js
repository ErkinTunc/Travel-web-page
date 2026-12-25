// ------------ Footer Data ------------

const socialLinks = [
  {
    href: "https://www.instagram.com/",
    imagePath: "/img/icons/insta.png",
    alt: "Instagram logo link to social media page",
  },
  {
    href: "https://www.facebook.com/",
    imagePath: "/img/icons/facebook.png",
    alt: "Facebook logo link to social media page",
  },
];

// ------------ Footer Rendering ------------

function renderFooter() {
  const footer = document.getElementById("site-footer");
  const list = document.createElement("ul");

  list.append(...socialLinks.map(createSocialLink));
  footer.replaceChildren(list);
}

// ------------ DOM Helpers ------------

function createSocialLink({ href, imagePath, alt }) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  const image = document.createElement("img");

  link.href = href;
  image.src = imagePath;
  image.alt = alt;

  link.append(image);
  item.append(link);

  return item;
}

renderFooter();