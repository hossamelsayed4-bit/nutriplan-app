const API_BASE = "https://nutriplan-api.vercel.app/api";

const areaButtonsContainer = document.getElementById("areaButtons");
const recipesGrid = document.getElementById("recipes-grid");
const recipesCount = document.getElementById("recipes-count");
const allRecipesBtn = document.getElementById("allRecipesBtn");
const searchInput = document.getElementById("search-input");
const categoriesGrid = document.getElementById("categories-grid");

const productSearchInput = document.getElementById("product-search-input");
const searchProductBtn = document.getElementById("search-product-btn");
const barcodeInput = document.getElementById("barcode-input");
const lookupBarcodeBtn = document.getElementById("lookup-barcode-btn");

const productsGrid = document.getElementById("products-grid");
const productsCount = document.getElementById("products-count");

const loggedItemsList = document.getElementById("logged-items-list");

let currentProducts = [];
let currentNutriFilter = "";
let currentCategoryFilter = "";

function debounce(fn, delay = 400) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

async function searchMeals(query) {
  try {
    recipesGrid.innerHTML = "Searching...";
    const response = await fetch(
      `${API_BASE}/meals/search?q=${encodeURIComponent(query)}`,
    );
    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      recipesGrid.innerHTML = "<p>No recipes found.</p>";
      updateRecipesCount(0, `results for "${query}"`);
      return;
    }
    renderMeals(data.results);
    updateRecipesCount(data.results.length, `results for "${query}"`);
  } catch (error) {
    console.error("Search error:", error);
  }
}

const debouncedSearch = debounce((value) => {
  if (value.trim() === "") {
    resetToDefaultView();
    return;
  }
  clearActiveButtons();
  searchMeals(value);
});

searchInput.addEventListener("input", (e) => {
  debouncedSearch(e.target.value);
});

function resetToDefaultView() {
  setActiveButton(allRecipesBtn);
  loadRandomMeals();
}

function clearActiveButtons() {
  document.querySelectorAll("#areaButtons button").forEach((btn) => {
    btn.classList.remove("bg-emerald-600", "text-white");
    btn.classList.add("bg-gray-100", "text-gray-700");
  });
}

async function loadAreas() {
  const response = await fetch(`${API_BASE}/meals/areas`);
  const data = await response.json();
  data.results.forEach((area) => {
    const button = document.createElement("button");
    button.textContent = area.name;
    button.className =
      "px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all";
    button.addEventListener("click", () => {
      setActiveButton(button);
      loadMealsByArea(area.name);
    });
    areaButtonsContainer.appendChild(button);
  });
}

async function loadMealsByArea(area) {
  recipesGrid.innerHTML = "Loading recipes...";
  const response = await fetch(
    `${API_BASE}/meals/filter?area=${area}&limit=25`,
  );
  const data = await response.json();
  renderMeals(data.results);
  updateRecipesCount(data.results.length, `${area} recipes`);
}

function renderMeals(meals) {
  recipesGrid.innerHTML = "";
  meals.forEach((meal) => {
    const card = document.createElement("div");
    card.className =
      "recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group";
    card.setAttribute("data-meal-id", meal.id);
    card.innerHTML = `
      <div class="relative h-48 overflow-hidden">
        <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${meal.thumbnail}" alt="${meal.name}" loading="lazy"/>
        <div class="absolute bottom-3 left-3 flex gap-2">
          <span class="px-2 py-1 bg-white/90 text-xs font-semibold rounded-full text-gray-700">${meal.category}</span>
          <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">${meal.area}</span>
        </div>
      </div>
      <div class="p-4">
        <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${meal.name}</h3>
        <p class="text-xs text-gray-600 mb-3 line-clamp-2">${meal.instructions?.[0] || "Delicious recipe to try!"}</p>
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-gray-900"><i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>${meal.category}</span>
          <span class="font-semibold text-gray-500"><i class="fa-solid fa-globe text-blue-500 mr-1"></i>${meal.area}</span>
        </div>
      </div>
    `;
    recipesGrid.appendChild(card);
  });
}

async function loadRandomMeals() {
  try {
    recipesGrid.innerHTML = "Loading recipes...";
    const response = await fetch(`${API_BASE}/meals/random?count=25`);
    const data = await response.json();
    renderMeals(data.results);
    updateRecipesCount(data.results.length, "random recipes");
  } catch (error) {
    console.error("Error loading random meals:", error);
  }
}

function updateRecipesCount(count, areaLabel = "recipes") {
  recipesCount.textContent = `Showing ${count} ${areaLabel}`;
}

allRecipesBtn.addEventListener("click", async () => {
  setActiveButton(allRecipesBtn);
  loadRandomMeals();
});

function setActiveButton(activeBtn) {
  document.querySelectorAll("#areaButtons button").forEach((btn) => {
    btn.classList.remove("bg-emerald-600", "text-white");
    btn.classList.add("bg-gray-100", "text-gray-700");
  });
  activeBtn.classList.remove("bg-gray-100", "text-gray-700");
  activeBtn.classList.add("bg-emerald-600", "text-white");
}

async function loadCategories() {
  try {
    const response = await fetch(`${API_BASE}/meals/categories`);
    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      categoriesGrid.innerHTML = "<p>No categories found.</p>";
      return;
    }
    renderCategories(data.results);
  } catch (error) {
    console.error("Error loading categories:", error);
  }
}

function renderCategories(categories) {
  categoriesGrid.innerHTML = "";
  categories.forEach((category) => {
    const card = document.createElement("div");
    card.className =
      "category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group";
    card.setAttribute("data-category", category.name);
    card.innerHTML = `
      <div class="flex items-center gap-2.5">
        <div class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
          <img src="${category.thumbnail}" alt="${category.name}" class="w-5 h-5 object-contain"/>
        </div>
        <div>
          <h3 class="text-sm font-bold text-gray-900">${category.name}</h3>
        </div>
      </div>
    `;
    card.addEventListener("click", () => {
      clearActiveButtons();
      loadMealsByCategory(category.name);
    });
    categoriesGrid.appendChild(card);
  });
}

async function loadMealsByCategory(category) {
  try {
    recipesGrid.innerHTML = "Loading recipes...";
    const response = await fetch(
      `${API_BASE}/meals/filter?category=${encodeURIComponent(category)}&limit=25`,
    );
    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      recipesGrid.innerHTML = "<p>No recipes found.</p>";
      updateRecipesCount(0, `${category} recipes`);
      return;
    }
    renderMeals(data.results);
    updateRecipesCount(data.results.length, `${category} recipes`);
  } catch (error) {
    console.error("Error loading category meals:", error);
  }
}

async function searchProducts(query) {
  if (!query.trim()) return;
  productsGrid.innerHTML = "Searching...";
  productsCount.textContent = "Searching products...";
  try {
    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/products/search?q=${encodeURIComponent(query)}`,
    );
    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      productsGrid.innerHTML = "<p>No products found.</p>";
      productsCount.textContent = "0 products found";
      currentProducts = [];
      return;
    }
    renderProducts(data.results);
  } catch (err) {
    console.error(err);
    productsGrid.innerHTML = "<p>Error fetching products</p>";
  }
}

searchProductBtn.addEventListener("click", () => {
  searchProducts(productSearchInput.value);
});

productSearchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchProducts(productSearchInput.value);
});

async function lookupBarcode(barcode) {
  if (!barcode.trim()) return;
  productsGrid.innerHTML = "Looking up barcode...";
  productsCount.textContent = "Searching barcode...";
  try {
    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`,
    );
    const data = await res.json();
    if (!data.result) {
      productsGrid.innerHTML = "<p>No product found.</p>";
      productsCount.textContent = "0 products found";
      currentProducts = [];
      return;
    }
    renderProducts([data.result]);
  } catch (err) {
    console.error(err);
    productsGrid.innerHTML = "<p>Error fetching barcode</p>";
  }
}

lookupBarcodeBtn.addEventListener("click", () => {
  lookupBarcode(barcodeInput.value);
});

function renderProducts(products) {
  currentProducts = products;
  applyProductFilters();
}

function applyProductFilters() {
  let filtered = [...currentProducts];
  if (currentNutriFilter)
    filtered = filtered.filter(
      (p) => p.nutritionGrade?.toLowerCase() === currentNutriFilter,
    );
  if (currentCategoryFilter)
    filtered = filtered.filter(
      (p) => p.category?.toLowerCase() === currentCategoryFilter.toLowerCase(),
    );
  productsGrid.innerHTML = "";
  productsCount.textContent = `${filtered.length} product(s) found`;
  if (filtered.length === 0) {
    productsGrid.innerHTML = "<p>No products match the filter.</p>";
    return;
  }
  filtered.forEach((product) => {
    const card = document.createElement("div");
    card.className =
      "product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group";
    card.innerHTML = `
      <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
        ${product.image ? `<img src="${product.image}" alt="${product.name}" class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"/>` : ""}
        <div class="absolute top-2 left-2 text-white text-xs font-bold px-2 py-1 rounded uppercase ${getNutriScoreColor(product.nutritionGrade)}">
          Nutri-Score ${product.nutritionGrade?.toUpperCase() || "N/A"}
        </div>
        <div class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${product.novaGroup || "-"}">
          ${product.novaGroup || "-"}
        </div>
      </div>
      <div class="p-4">
        <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${product.brand}</p>
        <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${product.name}</h3>
        <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
          <span><i class="fa-solid fa-fire mr-1"></i>${product.nutrients.calories} kcal</span>
          <span><i class="fa-solid fa-weight-scale mr-1"></i>100g</span>
        </div>
        <div class="grid grid-cols-4 gap-1 text-center">
          <div class="bg-emerald-50 rounded p-1.5">
            <p class="text-xs font-bold text-emerald-700">${product.nutrients.protein}</p>
            <p class="text-[10px] text-gray-500">Protein</p>
          </div>
          <div class="bg-blue-50 rounded p-1.5">
            <p class="text-xs font-bold text-blue-700">${product.nutrients.carbs}</p>
            <p class="text-[10px] text-gray-500">Carbs</p>
          </div>
          <div class="bg-purple-50 rounded p-1.5">
            <p class="text-xs font-bold text-purple-700">${product.nutrients.fat}</p>
            <p class="text-[10px] text-gray-500">Fat</p>
          </div>
          <div class="bg-orange-50 rounded p-1.5">
            <p class="text-xs font-bold text-orange-700">${product.nutrients.sugar}</p>
            <p class="text-[10px] text-gray-500">Sugar</p>
          </div>
        </div>
      </div>
    `;
    card.addEventListener("click", () => addToFoodLog(product));
    productsGrid.appendChild(card);
  });
}

function getNutriScoreColor(score) {
  return (
    {
      a: "text-green-600",
      b: "text-lime-600",
      c: "text-yellow-600",
      d: "text-orange-600",
      e: "text-red-600",
    }[score] || "text-gray-400"
  );
}

function addToFoodLog(product) {
  loggedItemsList.innerHTML = "";
  const item = document.createElement("div");
  item.className =
    "bg-gray-50 border border-gray-200 rounded-lg p-3 flex justify-between items-center";
  item.innerHTML = `
    <div>
      <p class="font-semibold text-gray-900">${product.name}</p>
      <p class="text-xs text-gray-500">
        ${product.nutrients.calories} kcal • P ${product.nutrients.protein}g • C ${product.nutrients.carbs}g • F ${product.nutrients.fat}g
      </p>
    </div>
    <button class="text-red-500 hover:text-red-600">
      <i class="fa-solid fa-trash"></i>
    </button>
  `;
  const deleteBtn = item.querySelector("button");
  deleteBtn.addEventListener("click", () => item.remove());
  loggedItemsList.appendChild(item);
}

document.querySelectorAll(".nutri-score-filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentNutriFilter = btn.dataset.grade;
    document.querySelectorAll(".nutri-score-filter").forEach((b) => {
      b.classList.remove("bg-emerald-600", "text-white");
      b.classList.add(
        `bg-${b.dataset.grade || "emerald"}-100`,
        `text-${b.dataset.grade || "emerald"}-700`,
      );
    });
    btn.classList.remove(
      `bg-${btn.dataset.grade || "emerald"}-100`,
      `text-${btn.dataset.grade || "emerald"}-700`,
    );
    btn.classList.add("bg-emerald-600", "text-white");
    applyProductFilters();
  });
});

document.querySelectorAll(".product-category-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentCategoryFilter = btn.textContent.trim();
    document.querySelectorAll(".product-category-btn").forEach((b) => {
      b.classList.remove("bg-emerald-600", "text-white");
    });
    btn.classList.add("bg-emerald-600", "text-white");
    applyProductFilters();
  });
});

loadCategories();
loadAreas();
loadRandomMeals();
