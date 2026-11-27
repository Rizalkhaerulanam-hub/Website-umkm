const DATA_URL = "data/products.json";

const statusEl = document.querySelector("#catalog-status");
const summaryEl = document.querySelector("#produk-ringkasan");
const featuredEl = document.querySelector("#produk-unggulan");
const gridEl = document.querySelector("#produk-dinamis");
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const clearPrefButton = document.querySelector("#hapusPreferensi");
const prefStatusEl = document.querySelector("#preferensiStatus");
const preferensi = window.saudiCoffeePreferences;

let allProducts = [];
let activeCategory = "Semua";

const formatRupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function getFinalPrice(price, discountPercent = 0) {
  const safeDiscount = Math.min(100, Math.max(0, Number(discountPercent) || 0));
  return Math.round(price * (1 - safeDiscount / 100));
}

function getStockInfo(stock) {
  if (stock <= 0) return { label: "Habis", className: "empty" };
  if (stock <= 5) return { label: "Stok terbatas", className: "warning" };
  return { label: "Tersedia", className: "" };
}

function setStatus(state, message) {
  if (!statusEl) return;
  statusEl.dataset.state = state;
  statusEl.textContent = message;
}

function validateProducts(rawData) {
  if (!Array.isArray(rawData)) {
    throw new TypeError("Format JSON harus berupa Array of Objects.");
  }

  return rawData.map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new TypeError(`Item produk pada indeks ${index} tidak valid.`);
    }
    if (!item.id || !item.name || !item.category) {
      throw new Error(
        `Field wajib (id, name, category) kosong pada indeks ${index}.`,
      );
    }

    return {
      id: String(item.id),
      name: String(item.name),
      category: String(item.category),
      price: Number(item.price) || 0,
      stock: Number(item.stock) || 0,
      featured: Boolean(item.featured),
      discountPercent: Number(item.discountPercent) || 0,
      description: String(item.description || ""),
    };
  });
}

function updateFeaturedSummary(items) {
  if (!featuredEl) return;
  const featuredItems = items.filter((item) => item.featured);
  featuredEl.textContent =
    featuredItems.length > 0
      ? `Produk unggulan: ${featuredItems.map((item) => item.name).join(", ")}.`
      : "Tidak ada produk unggulan pada daftar ini.";
}

function createEmptyState(category) {
  const emptyEl = document.createElement("p");
  emptyEl.className = "empty-state";
  emptyEl.setAttribute("role", "status");
  emptyEl.textContent =
    category === "Semua"
      ? "Belum ada produk yang tersedia."
      : `Belum ada produk pada kategori ${category}.`;
  return emptyEl;
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "catalog-card js-product-card";
  card.dataset.id = product.id;

  if (product.featured) {
    const featuredBadge = document.createElement("span");
    featuredBadge.className = "badge";
    featuredBadge.textContent = "Unggulan";
    card.append(featuredBadge);
  }

  const title = document.createElement("h2");
  title.textContent = product.name;

  const meta = document.createElement("p");
  meta.textContent = `${product.category} — ${product.description}`;

  const finalPrice = getFinalPrice(product.price, product.discountPercent);
  const priceEl = document.createElement("p");
  priceEl.className = "price";

  if (product.discountPercent > 0) {
    const originalEl = document.createElement("del");
    originalEl.textContent = formatRupiah.format(product.price);

    const discountEl = document.createElement("span");
    discountEl.className = "badge";
    discountEl.textContent = `-${product.discountPercent}%`;

    const finalEl = document.createElement("strong");
    finalEl.textContent = formatRupiah.format(finalPrice);

    priceEl.append(originalEl, " ", discountEl, " ", finalEl);
  } else {
    priceEl.textContent = formatRupiah.format(finalPrice);
  }

  const stockInfo = getStockInfo(product.stock);
  const stockBadge = document.createElement("span");
  stockBadge.className = "stock-badge";
  if (stockInfo.className) {
    stockBadge.classList.add(stockInfo.className);
  }
  stockBadge.textContent = `${stockInfo.label} (${product.stock})`;

  const actionEl = document.createElement("p");
  actionEl.className = "product-action";
  actionEl.textContent = product.stock > 0 ? "Siap dipesan" : "Hubungi admin";

  card.append(title, meta, priceEl, stockBadge, actionEl);
  return card;
}

function renderProducts(items) {
  if (!gridEl) return;
  gridEl.replaceChildren();
  const fragment = document.createDocumentFragment();
  items.forEach((product) => {
    fragment.appendChild(createProductCard(product));
  });
  gridEl.appendChild(fragment);
}

function setActiveButton(category) {
  filterButtons.forEach((button) => {
    const isMatch = button.dataset.filter === category;
    button.classList.toggle("is-active", isMatch);
    button.setAttribute("aria-pressed", String(isMatch));
  });
}

function applyFilter(category) {
  activeCategory = category;
  setActiveButton(category);

  if (statusEl?.dataset.state === "error") return;

  const filtered =
    category === "Semua"
      ? allProducts
      : allProducts.filter(
          (item) => item.category.toLowerCase() === category.toLowerCase(),
        );

  if (summaryEl) {
    summaryEl.textContent =
      category === "Semua"
        ? `${filtered.length} produk ditampilkan.`
        : `Kategori ${category}: ${filtered.length} dari ${allProducts.length} produk ditampilkan.`;
  }

  if (filtered.length === 0) {
    gridEl?.replaceChildren(createEmptyState(category));
    setStatus(
      "empty",
      category === "Semua"
        ? "Request berhasil, tetapi data produk kosong."
        : `Belum ada produk pada kategori ${category}.`,
    );
    return;
  }

  renderProducts(filtered);
  setStatus(
    "success",
    `${allProducts.length} produk Saudi Coffee berhasil dimuat.`,
  );
}

async function loadProducts() {
  if (!gridEl) return;

  gridEl.setAttribute("aria-busy", "true");
  setStatus("loading", "Memuat data produk Saudi Coffee...");
  if (summaryEl) summaryEl.textContent = "Menunggu data produk.";
  if (featuredEl) {
    featuredEl.textContent = "Produk unggulan akan muncul setelah data dimuat.";
  }

  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const jsonData = await response.json();
    allProducts = validateProducts(jsonData);

    updateFeaturedSummary(allProducts);
    applyFilter(activeCategory);
  } catch (error) {
    allProducts = [];
    gridEl.replaceChildren();
    if (summaryEl) summaryEl.textContent = "Data produk gagal dimuat.";
    if (featuredEl) featuredEl.textContent = "-";
    setStatus("error", `Gagal memuat produk: ${error.message}`);
  } finally {
    gridEl.setAttribute("aria-busy", "false");
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter || "Semua";
    applyFilter(category);
    if (preferensi) {
      preferensi.simpan({ kategori: category });
    }
  });
});

if (clearPrefButton && preferensi) {
  clearPrefButton.addEventListener("click", () => {
    preferensi.hapus();
    applyFilter("Semua");
    if (prefStatusEl) {
      prefStatusEl.textContent = "Preferensi berhasil dihapus.";
    }
  });
}

if (preferensi) {
  const saved = preferensi.baca();
  if (
    saved.kategori &&
    filterButtons.some((btn) => btn.dataset.filter === saved.kategori)
  ) {
    activeCategory = saved.kategori;
  }
}

loadProducts();
