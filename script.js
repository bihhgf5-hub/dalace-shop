const defaultStore = {
  heroTitle: "Форма будущего",
  heroEyebrow: "Новая коллекция / 2026",
  heroImage: "assets/hero.svg",
  manifesto: "Мы создаём вещи вне времени — точные в крое, понятные в форме и особенные в каждой детали.",
  products: [
    { id: 1, name: "Приталенное пальто", price: 34900, category: "Одежда", image: "assets/palto.svg" },
    { id: 2, name: "Трикотажный сет", price: 18900, category: "Одежда", image: "assets/set.svg" },
    { id: 3, name: "Кожаная сумка", price: 27900, category: "Аксессуары", image: "assets/bag.svg" },
    { id: 4, name: "Кроссовки Runner", price: 21900, category: "Обувь", image: "assets/sneakers.svg" },
    { id: 5, name: "Вечернее платье", price: 42900, category: "Одежда", image: "assets/dress.svg" },
    { id: 6, name: "Шёлковый платок", price: 8900, category: "Аксессуары", image: "assets/scarf.svg" },
    { id: 7, name: "Кожаные лоферы", price: 24900, category: "Обувь", image: "assets/loafers.svg" },
    { id: 8, name: "Оверсайз блейзер", price: 31900, category: "Одежда", image: "assets/blazer.svg" }
  ]
};

let store = JSON.parse(localStorage.getItem("maisonStore")) || structuredClone(defaultStore);
let cart = [];
let activeFilter = "Все";

const productGrid = document.getElementById("productGrid");
const overlay = document.getElementById("overlay");

function formatPrice(price) {
  return new Intl.NumberFormat("ru-RU").format(price) + " ₽";
}

function renderStore() {
  document.getElementById("heroTitle").textContent = store.heroTitle;
  document.getElementById("heroEyebrow").textContent = store.heroEyebrow;
  document.getElementById("manifestoText").textContent = store.manifesto;
  document.getElementById("heroImage").style.backgroundImage = `url("${store.heroImage}")`;
  renderProducts();
  fillAdmin();
}

function renderProducts(search = "") {
  const query = search.trim().toLowerCase();
  const products = store.products.filter(product => {
    const categoryMatch = activeFilter === "Все" || product.category === activeFilter;
    const searchMatch = !query || product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query);
    return categoryMatch && searchMatch;
  });

  productGrid.innerHTML = products.map(product => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" />
        <button class="product-add" data-id="${product.id}" aria-label="Добавить ${product.name} в корзину">+</button>
      </div>
      <div class="product-meta">
        <span class="product-name">${product.name}</span>
        <span class="product-price">${formatPrice(product.price)}</span>
      </div>
      <div class="product-category">${product.category}</div>
    </article>
  `).join("");
}

function openPanel(panel) {
  closePanels();
  panel.classList.add("open");
  panel.setAttribute("aria-hidden", "false");
  overlay.classList.add("visible");
}

function closePanels() {
  document.querySelectorAll(".open").forEach(el => {
    if (el.classList.contains("search-panel") || el.classList.contains("cart-panel") || el.classList.contains("admin-panel")) {
      el.classList.remove("open");
      el.setAttribute("aria-hidden", "true");
    }
  });
  overlay.classList.remove("visible");
}

function refreshCart() {
  document.getElementById("cartCount").textContent = cart.length;
  const container = document.getElementById("cartItems");
  if (!cart.length) {
    container.innerHTML = '<p class="empty-cart">Корзина пуста</p>';
    return;
  }
  container.innerHTML = cart.map((item, index) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatPrice(item.price)}</div>
      </div>
      <button class="cart-remove" data-index="${index}" aria-label="Удалить товар">×</button>
    </div>
  `).join("");
}

function fillAdmin() {
  document.getElementById("editHeroTitle").value = store.heroTitle;
  document.getElementById("editHeroEyebrow").value = store.heroEyebrow;
  document.getElementById("editHeroImage").value = store.heroImage;
  document.getElementById("editManifesto").value = store.manifesto;

  const select = document.getElementById("productSelect");
  select.innerHTML = store.products.map(product => `<option value="${product.id}">${product.name}</option>`).join("");
  fillProductEditor();
}

function fillProductEditor() {
  const id = Number(document.getElementById("productSelect").value);
  const product = store.products.find(item => item.id === id);
  if (!product) return;
  document.getElementById("editProductName").value = product.name;
  document.getElementById("editProductPrice").value = product.price;
  document.getElementById("editProductImage").value = product.image;
}

document.querySelectorAll("[data-scroll]").forEach(button => {
  button.addEventListener("click", event => {
    event.preventEvent?.();
    const target = document.getElementById(button.dataset.scroll);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll("[data-category]").forEach(link => {
  link.addEventListener("click", () => {
    activeFilter = link.dataset.category;
    document.querySelectorAll(".filter").forEach(filter => filter.classList.toggle("active", filter.dataset.filter === activeFilter));
  });
});

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(filter => filter.classList.toggle("active", filter === button));
    renderProducts(document.getElementById("searchInput").value);
  });
});

productGrid.addEventListener("click", event => {
  const button = event.target.closest(".product-add");
  if (!button) return;
  const product = store.products.find(item => item.id === Number(button.dataset.id));
  if (!product) return;
  cart.push(product);
  refreshCart();
  button.textContent = "✓";
  setTimeout(() => button.textContent = "+", 700);
});

document.getElementById("cartItems").addEventListener("click", event => {
  const remove = event.target.closest(".cart-remove");
  if (!remove) return;
  cart.splice(Number(remove.dataset.index), 1);
  refreshCart();
});

document.getElementById("searchButton").addEventListener("click", () => openPanel(document.getElementById("searchPanel")));
document.getElementById("searchClose").addEventListener("click", closePanels);
document.getElementById("searchInput").addEventListener("input", event => renderProducts(event.target.value));
document.getElementById("cartButton").addEventListener("click", () => openPanel(document.getElementById("cartPanel")));
document.getElementById("cartClose").addEventListener("click", closePanels);
document.getElementById("adminButton").addEventListener("click", () => openPanel(document.getElementById("adminPanel")));
document.getElementById("adminClose").addEventListener("click", closePanels);
overlay.addEventListener("click", closePanels);

document.querySelector(".menu-button").addEventListener("click", () => document.querySelector(".nav").classList.toggle("open"));

document.getElementById("saveContent").addEventListener("click", () => {
  store.heroTitle = document.getElementById("editHeroTitle").value.trim() || store.heroTitle;
  store.heroEyebrow = document.getElementById("editHeroEyebrow").value.trim() || store.heroEyebrow;
  store.heroImage = document.getElementById("editHeroImage").value.trim() || store.heroImage;
  store.manifesto = document.getElementById("editManifesto").value.trim() || store.manifesto;
  localStorage.setItem("maisonStore", JSON.stringify(store));
  renderStore();
});

document.getElementById("productSelect").addEventListener("change", fillProductEditor);

document.getElementById("saveProduct").addEventListener("click", () => {
  const id = Number(document.getElementById("productSelect").value);
  const product = store.products.find(item => item.id === id);
  if (!product) return;
  product.name = document.getElementById("editProductName").value.trim() || product.name;
  product.price = Number(document.getElementById("editProductPrice").value) || product.price;
  product.image = document.getElementById("editProductImage").value.trim() || product.image;
  localStorage.setItem("maisonStore", JSON.stringify(store));
  renderProducts(document.getElementById("searchInput").value);
  fillAdmin();
});

document.getElementById("resetStore").addEventListener("click", () => {
  store = structuredClone(defaultStore);
  localStorage.removeItem("maisonStore");
  renderStore();
});

renderStore();
