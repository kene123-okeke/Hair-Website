import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import {
        getFirestore,
        collection,
        getDocs,
        query,
        where
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const firebaseConfig = {
        apiKey: "YOUR_API_KEY",
        authDomain: "YOUR_PROJECT.firebaseapp.com",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_PROJECT.appspot.com",
        messagingSenderId: "YOUR_SENDER_ID",
        appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const detailCard = document.getElementById("detailcard");
const itemContainer = document.querySelector(".container-items");
const detailImg = detailCard?.querySelector(".detail-img img");
const detailTitle = detailCard?.querySelector(".detail-write-up h4");
const detailDesc = detailCard?.querySelector(".detail-write-up p");
const colorsContainer = detailCard?.querySelector(".detail-color .colors");
const priceTotalEl = document.getElementById("priceTotal");
const quantityInput = document.getElementById("quantity");
const searchInput = document.querySelector('.nav-links input[type="text"]');

let pageProducts = [];
let activeUnitPrice = 0;
let selectedCategory = "all";
const selectedBrands = new Set();

function closePanel() {
        if (detailCard) detailCard.style.display = "none";
}

function openPanel() {
        if (detailCard) detailCard.style.display = "block";
}

window.closePanel = closePanel;
window.openPanel = openPanel;

window.changeQuantity = function (amount) {
        if (!quantityInput || !priceTotalEl) return;
        const currentQty = Number.isNaN(quantityInput.valueAsNumber)
        ? 1
        : quantityInput.valueAsNumber;
        const nextQty = Math.max(1, currentQty + amount);
        quantityInput.value = nextQty;
  priceTotalEl.textContent = "₦" + (activeUnitPrice * nextQty).toLocaleString();
};

function renderProducts(list) {
        if (!itemContainer) return;

        if (!list.length) {
        itemContainer.innerHTML = `<p>No matching items found.</p>`;
        return;
        }

        itemContainer.innerHTML = list
        .map(
        (item) => `
        <div
        class="items"
        data-id="${item.id}"
        data-category="${(item.category || "").trim()}"
        data-brand="${(item.brand || "").trim()}"
        >
        <span class="images">
                <img src="${item.image}" alt="${item.title}" style="width:100%;height:100%;object-fit:cover;display:block;">
        </span>
        <span class="details">
                <h4>${item.title}</h4>
                <strong>${item.brand || ""}</strong>
        </span>
        </div>
        `
        )
        .join("");
}

function applyStoreFilters() {
        const searchTerm = (searchInput?.value || "").trim().toLowerCase();

        const filtered = pageProducts.filter((item) => {
        const itemCategory = (item.category || "").trim().toLowerCase();
        const itemBrand = (item.brand || "").trim().toLowerCase();
        const itemTitle = (item.title || "").trim().toLowerCase();

        const matchesCategory =
        selectedCategory === "all" || itemCategory === selectedCategory;

        const matchesBrand =
        selectedBrands.size === 0 || selectedBrands.has(itemBrand);

        const matchesSearch =
        !searchTerm ||
        itemTitle.includes(searchTerm) ||
        itemBrand.includes(searchTerm) ||
        itemCategory.includes(searchTerm);

        return matchesCategory && matchesBrand && matchesSearch;
        });

        renderProducts(filtered);
}

window.applyStoreFilters = applyStoreFilters;

async function loadProducts(pageName) {
        if (!itemContainer) return;
        itemContainer.innerHTML = `<p>Loading products...</p>`;

        try {
        const q = query(collection(db, "products"), where("page", "==", pageName));
        const snap = await getDocs(q);

        pageProducts = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
        }));

        applyStoreFilters();
        } catch (err) {
        console.error("Failed to load products from Firebase:", err);
        itemContainer.innerHTML = `<p>Unable to load products right now.</p>`;
        }
}

// Category filter buttons
const categoryBtns = document.querySelectorAll(".categories .types");
categoryBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
        categoryBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        selectedCategory = btn.textContent.trim().toLowerCase();
        applyStoreFilters();
        });
});

// Brand filter buttons inside .filter-keys
const brandBtns = document.querySelectorAll(".filter-keys .keys button");
brandBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
        btn.classList.toggle("active");
        const brand = btn.textContent.trim().toLowerCase();

        if (selectedBrands.has(brand)) {
        selectedBrands.delete(brand);
        } else {
        selectedBrands.add(brand);
        }

        applyStoreFilters();
        });
});

// Open and populate #detailcard when a product card is clicked
itemContainer?.addEventListener("click", (e) => {
        const card = e.target.closest(".items");
        if (!card) return;

        const product = pageProducts.find((p) => p.id === card.dataset.id);
        if (!product) return;

        activeUnitPrice = Number(product.price) || 0;
        if (detailImg) {
        detailImg.src = product.image;
        detailImg.alt = product.title;
        }
        if (detailTitle) detailTitle.textContent = product.title;
        if (detailDesc) detailDesc.textContent = product.description || "";
        if (quantityInput) quantityInput.value = 1;
        if (priceTotalEl) priceTotalEl.textContent = "₦" + activeUnitPrice.toLocaleString();

        if (colorsContainer) {
        const colors = Array.isArray(product.colors) ? product.colors : [];
        colorsContainer.innerHTML = colors
        .map(
                (c, idx) => `
                <button type="button" class="swatch-btn ${idx === 0 ? "active" : ""}" data-color="${c.name}">
                <span class="color-box" aria-hidden="true" style="background:${c.swatch}"></span>
                <span>${c.name}</span>
                </button>
        `
        )
        .join("");
        }

        openPanel();
        });

// Highlight chosen color swatch inside #detailcard
colorsContainer?.addEventListener("click", (e) => {
        const btn = e.target.closest(".swatch-btn");
        if (!btn) return;

        colorsContainer.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        });

const currentPage = document.body.dataset.page || "hair";
loadProducts(currentPage);