// ------------ DOM Elements ------------

const modal = document.getElementById("myModal");
const modalImage = document.getElementById("img01");
const modalCaption = document.getElementById("caption");
const closeButton = document.querySelector("#myModal .close");
const heroContent = document.getElementById("hero-content");

// ------------ Event Handlers ------------

/**
 * Uses event delegation to handle clicks on existing
 * and dynamically created image triggers.
 *
 * @param {MouseEvent} event - Document click event.
 */
function handleImageClick(event) {
  if (!(event.target instanceof Element)) {
    return;
  }

  const trigger = event.target.closest(".fullscreen-img");

  if (!trigger) {
    return;
  }

  openImageModal(trigger);
}

function updateHeroVisibility() {
  const isDrawerOpen = window.location.hash === "#side-drawer";

  heroContent.classList.toggle(
    "hero-content-display-none",
    isDrawerOpen
  );
}

// ------------ Modal Helpers ------------

function openImageModal(trigger) {
  modalImage.src = trigger.getAttribute("data-img-src");
  modalCaption.textContent = trigger.textContent;
  modal.style.display = "block";
}

function closeImageModal() {
  modal.style.display = "none";
}

// ------------ Event Registration ------------

document.addEventListener("click", handleImageClick);
closeButton.addEventListener("click", closeImageModal);
window.addEventListener("hashchange", updateHeroVisibility);