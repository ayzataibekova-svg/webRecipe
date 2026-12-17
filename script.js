
const SEARCH_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const RANDOM_URL = "https://www.themealdb.com/api/json/v1/1/random.php";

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
let allMeals = [];

function getIngredients(meal) {
    const ingredients = [];

    for (let i = 1; i <= 20; i++) {
        const ingredient = meal["strIngredient" + i];
        const measure = meal["strMeasure" + i];

        if (ingredient && ingredient.trim()) {
            ingredients.push(
                `${measure || ""} ${ingredient}`.trim()
            );
        }
    }

    return ingredients;
}

function saveFavorites() {
    localStorage.setItem("favorites", JSON.stringify(favorites));
}

function showLoading(message) {
    loading.textContent = message;
    loading.style.display = "block";
}

function hideLoading() {
    loading.style.display = "none";
}

function renderRecipes(meals) {
    recipeList.innerHTML = "";

    if (!meals || meals.length === 0) {
        recipeList.innerHTML = "<p>No recipes found.</p>";
        return;
    }

    allMeals = meals;

    meals.forEach(meal => {
        const isFavorite = favorites.some(
            item => item.idMeal === meal.idMeal
        );

        const card = document.createElement("div");
        card.className = "card";

        const img = document.createElement("img");
        img.src = meal.strMealThumb;
        img.alt = meal.strMeal;

        const title = document.createElement("h3");
        title.textContent = meal.strMeal;

        const info = document.createElement("p");
        info.textContent = meal.strCategory || "Recipe";
        info.style.padding = "0 15px 15px";

        const favoriteBtn = document.createElement("button");
        favoriteBtn.textContent = isFavorite ? "❤️" : "♡";
        favoriteBtn.style.marginRight = "5px";

        favoriteBtn.addEventListener("click", () => {
            toggleFavorite(meal);
            renderRecipes(allMeals);
        });

        const detailsBtn = document.createElement("button");
        detailsBtn.textContent = "View Recipe";

        detailsBtn.addEventListener("click", () => {
            showRecipe(meal);
        });

        card.appendChild(img);
        card.appendChild(title);
        card.appendChild(info);
        card.appendChild(favoriteBtn);
        card.appendChild(detailsBtn);

        recipeList.appendChild(card);
    });
}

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

    saveFavorites();
    renderFavorites();
}

function renderFavorites() {
    favoriteList.innerHTML = "";

    if (favorites.length === 0) {
        favoriteList.innerHTML =
            "<p>No favorite recipes yet. ❤️</p>";
        return;
    }

    favorites.forEach(meal => {
        const card = document.createElement("div");
        card.className = "card";

        const img = document.createElement("img");
        img.src = meal.strMealThumb;
        img.alt = meal.strMeal;

        const title = document.createElement("h3");
        title.textContent = meal.strMeal;

        const detailsBtn = document.createElement("button");
        detailsBtn.textContent = "View Recipe";

        detailsBtn.addEventListener("click", () => {
            showRecipe(meal);
        });

        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove ❤️";
        removeBtn.style.background = "#bd8152";

        removeBtn.addEventListener("click", () => {
            toggleFavorite(meal);
            renderRecipes(allMeals);
        });

        card.appendChild(img);
        card.appendChild(title);
        card.appendChild(detailsBtn);
        card.appendChild(removeBtn);

        favoriteList.appendChild(card);
    });
}

function showRecipe(meal) {
    recipeDetails.innerHTML = "";

    const title = document.createElement("h2");
    title.textContent = meal.strMeal;

    const img = document.createElement("img");
    img.src = meal.strMealThumb;
    img.alt = meal.strMeal;

    const info = document.createElement("p");
    info.textContent =
        `Category: ${meal.strCategory || "Unknown"} | Area: ${meal.strArea || "Unknown"}`;

    const ingredientsTitle = document.createElement("h3");
    ingredientsTitle.textContent = "Ingredients";

    const ul = document.createElement("ul");

    getIngredients(meal).forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        ul.appendChild(li);
    });

    const instructionsTitle = document.createElement("h3");
    instructionsTitle.textContent = "Instructions";

    const instructions = document.createElement("p");
    instructions.textContent = meal.strInstructions || "No instructions available.";

    const favoriteBtn = document.createElement("button");
    favoriteBtn.textContent = favorites.some(
        item => item.idMeal === meal.idMeal
    ) ? "Remove from Favorites ❤️" : "Add to Favorites ♡";

    favoriteBtn.addEventListener("click", () => {
        toggleFavorite(meal);
        favoriteBtn.textContent = favorites.some(
            item => item.idMeal === meal.idMeal
        ) ? "Remove from Favorites ❤️" : "Add to Favorites ♡";
    });

    recipeDetails.appendChild(title);
    recipeDetails.appendChild(img);
    recipeDetails.appendChild(info);
    recipeDetails.appendChild(ingredientsTitle);
    recipeDetails.appendChild(ul);
    recipeDetails.appendChild(instructionsTitle);
    recipeDetails.appendChild(instructions);
    recipeDetails.appendChild(favoriteBtn);

    modal.style.display = "flex";
}

async function searchRecipes(query) {
    showLoading("Searching recipes...");
    recipeList.innerHTML = "";

    try {
        const response = await fetch(
            SEARCH_URL + encodeURIComponent(query)
        );

        if (!response.ok) {
            throw new Error("Network error");
        }

        const data = await response.json();

        renderRecipes(data.meals);
    } catch (error) {
        recipeList.innerHTML =
            "<p>Failed to load recipes. Please try again.</p>";
    } finally {
        hideLoading();
    }
}

async function loadRandomRecipe() {
    showLoading("Loading random recipe...");

    try {
        const response = await fetch(RANDOM_URL);

        if (!response.ok) {
            throw new Error("Network error");
        }

        const data = await response.json();

        renderRecipes(data.meals);

        if (data.meals) {
            showRecipe(data.meals[0]);
        }
    } catch (error) {
        recipeList.innerHTML =
            "<p>Failed to load random recipe.</p>";
    } finally {
        hideLoading();
    }
}

searchBtn.addEventListener("click", () => {
    const query = searchInput.value.trim();

    if (query) {
        searchRecipes(query);
    } else {
        searchInput.focus();
    }
});

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});

randomBtn.addEventListener("click", loadRandomRecipe);

closeBtn.addEventListener("click", () => {
    modal.style.display = "none";
});

modal.addEventListener("click", event => {
    if (event.target === modal) {
        modal.style.display = "none";
    }
});

category.addEventListener("change", () => {
    const selected = category.value;

    if (!selected) {
        renderRecipes(allMeals);
        return;
    }

    const filtered = allMeals.filter(
        meal => meal.strCategory === selected
    );

    renderRecipes(filtered);
});

async function loadCategories() {
    try {
        const response = await fetch(
            "https://www.themealdb.com/api/json/v1/1/categories.php"
        );

        const data = await response.json();

        data.categories.forEach(item => {
            const option = document.createElement("option");
            option.value = item.strCategory;
            option.textContent = item.strCategory;
            category.appendChild(option);
        });
    } catch (error) {
        console.log("Categories could not be loaded.");
    }
}

renderFavorites();
loadCategories();
searchRecipes("chicken");
