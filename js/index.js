const layoutStyle = document.getElementById("layout-style");
const desktopQuery = window.matchMedia("(min-width:500px)");

function applyLayoutStylesheet(e){
  if (!layoutStyle) return;
  layoutStyle.href = e.matches ? "../css/index_desktop.css" : "../css/index.css";

  if (e.matches) {
    // Desktop layout adjustments
    document.getElementById("navlinks").classList.remove("open");
    document.getElementById("overlay").classList.remove("panel");
  }
}

applyLayoutStylesheet(desktopQuery);
desktopQuery.addEventListener("change", applyLayoutStylesheet);

function menuToggle() {
  document.getElementById("navlinks").classList.toggle("open");
  document.getElementById("overlay").classList.toggle("panel");
  
}


// 2. Dark/Light Theme Toggle with Safety Checks
const toggleBtn = document.getElementById("theme-toggle");
const htmlElement = document.documentElement;
const themeIcon = document.getElementById("theme-icon");

const MOON = "\u263E"; // 🌙 shown in light mode (click to go dark)
const SUN  = "\u2600"; // ☀️ shown in dark mode (click to go light)


if (toggleBtn) {
  // Set the button label to match the theme already applied by the head script
  toggleBtn.textContent =
    htmlElement.getAttribute("data-theme") === "dark" ? SUN : MOON;

  toggleBtn.addEventListener("click", () => {
    if (htmlElement.getAttribute("data-theme") === "dark") {
      htmlElement.removeAttribute("data-theme");
      localStorage.setItem("theme", "light");
      toggleBtn.textContent = MOON;
    } else {
      htmlElement.setAttribute("data-theme", "dark");
      localStorage.setItem("theme", "dark");
      toggleBtn.innerText = SUN;
    }
  });
}

// Filter open toggle 

function filterOpenToggle() {
  const filterToggle = document.querySelector(".filter-keys");
  filterToggle.classList.toggle("openfilter");
}

const searchInput = document.querySelector('.navlinks input[type="text"]');

if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    if (typeof window.applyStoreFilters === "function") {
      window.applyStoreFilters();
      return; // Exit if the function is defined and called
    }
    
    const query = e.target.value.toLowerCase();
    const cards = document.querySelectorAll(".container-item .item, .item-container .items");

    cards.forEach(card => {
      const title = card.querySelector("h4").textContent.toLowerCase() || "";
      const brand = card.querySelector("strong").textContent.toLowerCase() || "";
      const matches = title.includes(query) || brand.includes(query);
      card.style.display = matches ? "" : "none";
    });
  });
}