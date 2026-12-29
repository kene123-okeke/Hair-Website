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

const USE_MOCK_DATA = true; // Set to false once Firebase is connected
const CART_STORAGE_KEY = "kinAndTeesCart";


const MOCK_PRODUCTS = [
  {
    id: "mock-hair-1",
    page: "hair",
    category: "Hair Extensions",
    brand: "X-pression",
    title: "X-pression Super Braid",
    price: 5300,
    image: "../images/x-pression.avif",
    description: "Lightweight braiding hair for box braids, twists, and protective styles.",
    colors: [
      { name: "Black", swatch: "#111111" },
      { name: "Brown", swatch: "#6b3e26" },
      { name: "Red", swatch: "#b91c1c" }
    ]
  },
  {
    id: "mock-hair-2",
    page: "hair",
    category: "Hair Extensions",
    brand: "Darling",
    title: "Darling Boho Braids",
    price: 6500,
    image: "../images/darling.avif",
    description: "Natural-looking wave texture with an adjustable inner cap.",
    colors: [
      { name: "Black", swatch: "#111111" },
      { name: "Auburn", swatch: "#7c2d12" }
    ]
  },
  {
    id: "mock-hair-3",
    page: "hair",
    category: "Hair Extensions",
    brand: "Lush",
    title: "Lush Jumbo Braid",
    price: 5300,
    image: "../images/lush.avif",
    description: "Smooth, tangle-free weave-on for sleek everyday looks.",
    colors: [
      { name: "Off Black", swatch: "#1f1f1f" },
      { name: "Chestnut", swatch: "#8b4513" }
    ]
  },
  {
    id: "mock-cosmetics-1",
    page: "cosmetics",
    category: "Foundation",
    brand: "Aviv",
    title: "Aviv Velvet Matte Foundation",
    price: 2500,
    image: "../images/cosmetics.avif",
    description: "Buildable medium-to-full coverage with a soft natural finish.",
    colors: [
      { name: "Caramel", swatch: "#a4633a" },
      { name: "Rich Cocoa", swatch: "#5c341d" }
    ]
  },
  {
    id: "mock-articles-1",
    page: "articles",
    category: "Dryers",
    brand: "Attachment",
    title: "Sonar Hair Dryer",
    price: 19500,
    image: "../images/sonar-dryer.avif",
    description: "Even heat distribution for setting styles and deep conditioning.",
    colors: [
      { name: "Black", swatch: "#111111" }
    ]
  },
  {
    id: "mock-hair-4",
    page: "hair",
    category: "Hair Extensions",
    brand: "Lush",
    title: "Lush Curly Braid",
    price: 7000,
    image: "../images/curly-braids.avif",
    description: "Lightweight braiding hair for box braids, twists, and protective styles.",
    colors: [
      { name: "Black", swatch: "#111111" },
      { name: "Brown", swatch: "#6b3e26" },
      { name: "Red", swatch: "#b91c1c" }
    ]
  },
  {
    id: "mock-hair-5",
    page: "hair",
    category: "Wigs",
    brand: "X",
    title: "Bone Straight Wig",
    price: 220000,
    image: "../images/bone straight.avif",
    description: "Natural-looking silky straight texture with an adjustable inner cap.",
    colors: [
      { name: "Black", swatch: "#111111" },
      { name: "Auburn", swatch: "#7c2d12" }
    ]
  },
  {
    id: "mock-hair-6",
    page: "hair",
    category: "Weave-ons",
    brand: "Brazilian .IO",
    title: "Brazilian Weave-on Bundle",
    price: 30000,
    image: "../images/weave-on.avif",
    description: "Smooth, tangle-free weave-on Wavy for sleek everyday looks.",
    colors: [
      { name: "Off Black", swatch: "#1f1f1f" },
      { name: "Chestnut", swatch: "#8b4513" }
    ]
  },
  // ==================== HAIR CATEGORY ====================
  {
    id: "mock-hair-7",
    page: "hair",
    category: "Hair Extensions",
    brand: "X-pression",
    title: "X-pression Rich Braid",
    price: 3700,
    image: "../images/rich.avif",
    description: "Lightweight braiding hair for box braids, twists, and protective styles.",
    colors: [
      { name: "Black", swatch: "#111111" },
      { name: "Brown", swatch: "#6b3e26" },
      { name: "Red", swatch: "#b91c1c" }
    ]
  },
  {
    id: "mock-hair-8",
    page: "hair",
    category: "Wigs",
    brand: "Aviv",
    title: "Bone Straight Lace Wig",
    price: 185000,
    image: "../images/wig.avif",
    description: "100% human hair bone straight wig, pre-plucked lace frontal with natural sheen.",
    colors: [
      { name: "Natural Black", swatch: "#1b1b1b" },
      { name: "Dark Auburn", swatch: "#4a2312" },
      { name: "Burgundy", swatch: "#58181f" }
    ]
  },
  {
    id: "mock-hair-9",
    page: "hair",
    category: "Weave-ons",
    brand: "Darling",
    title: "Deep Wave Bundle Pack",
    price: 42000,
    image: "../images/bundle.avif",
    description: "Full volume deep wave bundles with tight, bouncy curls and tangle-free texture.",
    colors: [
      { name: "Natural Black", swatch: "#141414" },
      { name: "Chocolate Brown", swatch: "#482c1e" }
    ]
  },

  // ==================== ARTICLES / SALON TOOLS CATEGORY ====================
  {
    id: "mock-article-2",
    page: "articles",
    category: "Dryers",
    brand: "Sonar",
    title: "Sonar Hair Dryer 5-in-1",
    price: 18500,
    image: "../images/dryer.avif",
    description: "High-power salon hairdryer with diffuser, concentrator nozzle, and comb attachments.",
    colors: [
      { name: "Matte Black", swatch: "#1a1a1a" }
    ]
  },
  {
    id: "mock-article-3",
    page: "articles",
    category: "Stands",
    brand: "Sonar",
    title: "Adjustable Hairdryer Stand",
    price: 12000,
    image: "../images/stand.avif",
    description: "Heavy-duty tripod stand with adjustable height and flexible holder neck.",
    colors: [
      { name: "Black", swatch: "#1c1c1c" }
    ]
  },
  {
    id: "mock-article-4",
    page: "articles",
    category: "Stretchers",
    brand: "Attachment",
    title: "Pro Hair Extension Stretcher",
    price: 15500,
    image: "../images/stretcher.avif",
    description: "Stainless steel multi-peg prep rack for braiding hair extensions and bundle sorting.",
    colors: [
      { name: "Silver Stainless", swatch: "#b0b3b8" }
    ]
  },

  // ==================== COSMETICS CATEGORY ====================
  {
    id: "mock-cosmetic-2",
    page: "cosmetics",
    category: "Foundation",
    brand: "Aviv",
    title: "Aviv Velvet Matte Foundation",
    price: 9500,
    image: "../images/foundation.avif",
    description: "24-hour full coverage liquid foundation with a flawless matte finish.",
    colors: [
      { name: "Warm Almond", swatch: "#d29054" },
      { name: "Deep Chestnut", swatch: "#7b4122" },
      { name: "Mocha", swatch: "#5a2d18" }
    ]
  },
  {
    id: "mock-cosmetic-3",
    page: "cosmetics",
    category: "Hair Gel",
    brand: "Kaima",
    title: "Extra Hold Edge Control Gel",
    price: 3200,
    image: "../images/gel.avif",
    description: "Maximum hold smoothing edge gel infused with argan oil for sleek styling.",
    colors: [
      { name: "Clear", swatch: "#f3f4f6" }
    ]
  },
  {
    id: "mock-cosmetic-4",
    page: "cosmetics",
    category: "Relaxers",
    brand: "Olive",
    title: "Olive Oil No-Lye Relaxer Kit",
    price: 4800,
    image: "../images/relaxer.avif",
    description: "Gentle straightening relaxer system fortified with nourishing olive oil.",
    colors: [
      { name: "Standard Kit", swatch: "#e2e8f0" }
    ]
  },

  // ==================== ACCESSORIES CATEGORY ====================
  {
    id: "mock-accessory-1",
    page: "accessories",
    category: "Combs",
    brand: "Attachment",
    title: "Anti-Static Styling Comb Set",
    price: 2500,
    image: "../images/combs.avif",
    description: "Premium tortoiseshell and wooden comb kit including detangler, tail comb, and cutting comb.",
    colors: [
      { name: "Tortoiseshell", swatch: "#422818" },
      { name: "Natural Wood", swatch: "#855838" }
    ]
  },
  {
    id: "mock-article-5",
    page: "articles",
    category: "Curler",
    brand: "Sonar",
    title: "Ceramic Barrel Hair Curler",
    price: 14000,
    image: "../images/curler.avif",
    description: "Professional ceramic tourmaline curling iron with temperature control.",
    colors: [
      { name: "Rose Gold", swatch: "#b76e79" },
      { name: "Matte Black", swatch: "#1d1d1d" }
    ]
  },
  {
    id: "mock-accessory-2",
    page: "accessories",
    category: "Clips",
    brand: "Attachment",
    title: "Pro Hair Clips & Claw Set",
    price: 3800,
    image: "../images/clips.avif",
    description: "Durable salon styling clips and tortoiseshell jaw claw clips for sectioning.",
    colors: [
      { name: "Assorted Pastels", swatch: "#dcd1b4" },
      { name: "Tortoise & Gold", swatch: "#6b4423" }
    ]
  }

];

const detailCard = document.getElementById("detailcard");
const itemContainer = document.querySelector(".container-items");
const detailImg = detailCard?.querySelector(".detail-img img");
const detailTitle = detailCard?.querySelector(".detail-write-up h4");
const detailDesc = detailCard?.querySelector(".detail-write-up p");
const colorsContainer = detailCard?.querySelector(".detail-color .colors");
const priceTotalEl = document.getElementById("priceTotal");
const quantityInput = document.getElementById("quantity");
const searchInput = document.querySelector('.nav-links input[type="text"]');
const addToCartBtn = detailCard?.querySelector(".cartbtn");

let pageProducts = [];
let activeProduct = null;
let activeUnitPrice = 0;
let selectedCategory = "all";
const selectedBrands = new Set();

function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to read cart from localStorage:", err);
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.error("Failed to save cart to localStorage:", err);
  }

  if (typeof window.updateCartBadge === "function") {
    window.updateCartBadge();
  }
}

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

/*async function loadProducts(pageName) {
  if (!itemContainer) return;
  itemContainer.innerHTML = `<p>Loading products...</p>`;

  if (USE_MOCK_DATA) {
    pageProducts = MOCK_PRODUCTS.filter(
      (item) => (item.page || "hair").toLowerCase() === pageName.toLowerCase()
    );
    applyStoreFilters();
    return;
  }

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
}*/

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

  activeProduct = product;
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

// Add selected product to localStorage cart
addToCartBtn?.addEventListener("click", () => {
  if (!activeProduct) return;

  const selectedSwatch = colorsContainer?.querySelector(".swatch-btn.active");
  const chosenColor = selectedSwatch?.dataset.color?.trim() || null;

  const rawQty = quantityInput ? Number(quantityInput.value) : 1;
  const qty = Number.isFinite(rawQty) && rawQty >= 1 ? Math.floor(rawQty) : 1;
  if (quantityInput) quantityInput.value = qty;

  const cart = getCart();
  const existingIndex = cart.findIndex(
    (entry) =>
      String(entry.id) === String(activeProduct.id) &&
      (entry.color ?? null) === chosenColor
  );

  if (existingIndex > -1) {
    cart[existingIndex].quantity = (Number(cart[existingIndex].quantity) || 0) + qty;
  } else {
    cart.push({
      id: activeProduct.id,
      title: activeProduct.title,
      price: Number(activeProduct.price) || 0,
      image: activeProduct.image,
      color: chosenColor,
      quantity: qty
    });
  }

  saveCart(cart);

  if (quantityInput) quantityInput.value = 1;
  const originalLabel = addToCartBtn.textContent;
  addToCartBtn.textContent = "Added ✓";
  setTimeout(() => {
    addToCartBtn.textContent = originalLabel;
    closePanel();
  }, 500);
});


function renderSkeletons(count = 4) {
  if (!itemContainer) return;

  itemContainer.innerHTML = Array.from({ length: count }, () => `
    <div class="skeleton-card" aria-hidden="true">
      <div class="skeleton-image"></div>
      <div class="skeleton-details">
        <div class="skeleton-line title"></div>
        <div class="skeleton-line brand"></div>
      </div>
    </div>
  `).join("");
}

async function loadProducts(pageName) {
  if (!itemContainer) return;
  renderSkeletons(4);

 if (USE_MOCK_DATA) {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  pageProducts = MOCK_PRODUCTS.filter(
    (item) => (item.page || "hair").toLowerCase() === pageName.toLowerCase()
  );
  applyStoreFilters();
  return;
}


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

const currentPage = document.body.dataset.page || "hair";
loadProducts(currentPage);
