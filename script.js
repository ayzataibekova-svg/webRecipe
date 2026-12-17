
const SEARCH_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const RANDOM_URL = "https://www.themealdb.com/api/json/v1/1/random.php";
const CATEGORY_URL = "https://www.themealdb.com/api/json/v1/1/list.php?c=list";
const LOOKUP_URL = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";
const FILTER_URL = "https://www.themealdb.com/api/json/v1/1/filter.php?c=";

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const randomBtn = document.getElementById("randomBtn");
const recipeList = document.getElementById("recipeList");
const favoriteList = document.getElementById("favoriteList");
const loading = document.getElementById("loading");
const category = document.getElementById("category");
const modal = document.getElementById("modal");
const recipeDetails = document.getElementById("recipeDetails");
const closeBtn = document.getElementById("closeBtn");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// Load categories
async function loadCategories() {
    try {
        const res = await fetch(CATEGORY_URL);
        const data = await res.json();

        data.meals.forEach(item => {
            const option = document.createElement("option");
            option.value = item.strCategory;
            option.textContent = item.strCategory;
            category.appendChild(option);
        });
    } catch (error) {
        console.log(error);
    }
}

// Get ingredients
function getIngredients(meal) {
    let ingredients = [];

    for (let i = 1; i <= 20; i++) {
        const ingredient = meal["strIngredient" + i];
        const measure = meal["strMeasure" + i];

        if (ingredient && ingredient.trim()) {
            ingredients.push(
                `${ingredient} - ${measure || ""}`
            );
        }
    }

    return ingredients;
}

// Render recipe cards
function renderRecipes(meals, container = recipeList) {
    container.innerHTML = "";

    if (!meals || meals.length === 0) {
        container.textContent = "No recipes found.";
        return;
    }

    meals.forEach(meal => {
        const card = document.createElement("div");
        card.className = "card";

        const img = document.createElement("img");
        img.src = meal.strMealThumb;
        img.alt = meal.strMeal;

        const title = document.createElement("h3");
        title.textContent = meal.strMeal;

        const viewBtn = document.createElement("button");
        viewBtn.textContent = "View Recipe";
        viewBtn.addEventListener("click", () => openRecipe(meal.idMeal));

        const favBtn = document.createElement("button");
        const isFavorite = favorites.some(
            item => item.idMeal === meal.idMeal
        );

        favBtn.textContent = isFavorite ? "❤️" : "🤍";
        favBtn.addEventListener("click", () => toggleFavorite(meal));

        card.append(img, title, viewBtn, favBtn);
        container.appendChild(card);
    });
}

// Search recipes
async function searchRecipes(query) {
    loading.textContent = "Loading recipes...";
    recipeList.innerHTML = "";

    try {
        const res = await fetch(SEARCH_URL + encodeURIComponent(query));
        const data = await res.json();

        loading.textContent = data.meals ? "" : "No recipes found.";
        renderRecipes(data.meals);

    } catch (error) {
        loading.textContent = "Failed to load recipes.";
    }
}

// Filter by category
async function filterRecipes(value) {
    if (!value) {
        searchRecipes("chicken");
        return;
    }

    loading.textContent = "Loading recipes...";
    recipeList.innerHTML = "";

    try {
        const res = await fetch(FILTER_URL + encodeURIComponent(value));
        const data = await res.json();

        loading.textContent = data.meals ? "" : "No recipes found.";
        renderRecipes(data.meals);

    } catch (error) {
        loading.textContent = "Failed to load recipes.";
    }
}

// Random recipe
async function loadRandomRecipe() {
    loading.textContent = "Loading random recipe...";

    try {
        const res = await fetch(RANDOM_URL);
        const data = await res.json();

        loading.textContent = "";
        renderRecipes(data.meals);

    } catch (error) {
        loading.textContent = "Failed to load recipe.";
    }
}

// Open recipe details
async function openRecipe(id) {
    recipeDetails.textContent = "Loading...";

    modal.style.display = "flex";

    try {
        const res = await fetch(LOOKUP_URL + id);
        const data = await res.json();
        const meal = data.meals[0];

        recipeDetails.innerHTML = "";

        const title = document.createElement("h2");
        title.textContent = meal.strMeal;

        const image = document.createElement("img");
        image.src = meal.strMealThumb;
        image.alt = meal.strMeal;

        const info = document.createElement("p");
        info.textContent =
            "Category: " + meal.strCategory +
            " | Area: " + meal.strArea;

        const ingredientsTitle = document.createElement("h3");
        ingredientsTitle.textContent = "Ingredients";

        const list = document.createElement("ul");

        getIngredients(meal).forEach(item => {
            const li = document.createElement("li");
            li.textContent = item;
            list.appendChild(li);
        });

        const instructionsTitle = document.createElement("h3");
        instructionsTitle.textContent = "Instructions";

        const instructions = document.createElement("p");
        instructions.textContent = meal.strInstructions;

        recipeDetails.append(
            title,
            image,
            info,
            ingredientsTitle,
            list,
            instructionsTitle,
            instructions
        );

    } catch (error) {
        recipeDetails.textContent = "Failed to load recipe.";
    }
}

// Add or remove favorites
function toggleFavorite(meal) {
    const exists = favorites.some(
        item => item.idMeal === meal.idMeal
    );

    if (exists) {
        favorites = favorites.filter(
            item => item.idMeal !== meal.idMeal
        );
    } else {
        favorites.push(meal);
    }

    localStorage.setItem("favorites", JSON.stringify(favorites));

    renderRecipes(currentMeals, recipeList);
    renderFavorites();
}

let currentMeals = [];

const originalRenderRecipes = renderRecipes;

renderRecipes = function(meals, container = recipeList) {
    if (container === recipeList) {
        currentMeals = meals || [];
    }

    originalRenderRecipes(meals, container);
};

// Render favorites
function renderFavorites() {
    renderRecipes(favorites, favoriteList);
}

// Search button
searchBtn.addEventListener("click", () => {
    const query = searchInput.value.trim();

    if (query) {
        category.value = "";
        searchRecipes(query);
    }
});

// Enter key
searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});

// Random button
randomBtn.addEventListener("click", loadRandomRecipe);

// Category filter
category.addEventListener("change", () => {
    searchInput.value = "";
    filterRecipes(category.value);
});

// Close modal
closeBtn.addEventListener("click", () => {
    modal.style.display = "none";
});

modal.addEventListener("click", event => {
    if (event.target === modal) {
        modal.style.display = "none";
    }
});

// Initial loading
loadCategories();
searchRecipes("chicken");
renderFavorites();
