
// TheMealDB API
const SEARCH_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const RANDOM_URL = "https://www.themealdb.com/api/json/v1/1/random.php";

const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const randomBtn = document.getElementById("random-btn");
const recipesContainer = document.getElementById("recipes");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("error");

// show error
function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
}

// clear error
function clearError() {
  errorEl.textContent = "";
  errorEl.classList.add("hidden");
}

// get ingredients list
function getIngredients(meal) {
  const ingredients = [];

  for (let i = 1; i <= 20; i++) {
    const ing = meal["strIngredient" + i];
    const measure = meal["strMeasure" + i];

    if (ing && ing.trim() !== "") {
      ingredients.push(ing + " — " + measure);
    }
  }

  return ingredients;
}

// render recipes
function renderRecipes(meals) {
  recipesContainer.innerHTML = "";

  if (!meals || meals.length === 0) {
    statusEl.textContent = "No recipes found. Try another keyword.";
    return;
  }

  statusEl.textContent = "Found recipes: " + meals.length;

  meals.forEach(function(meal) {
    const card = document.createElement("div");
    card.className = "recipe-card";

    const img = document.createElement("img");
    img.src = meal.strMealThumb;
    img.alt = meal.strMeal;

    const body = document.createElement("div");
    body.className = "recipe-body";

    const title = document.createElement("h2");
    title.className = "recipe-title";
    title.textContent = meal.strMeal;

    const category = document.createElement("div");
    category.className = "recipe-category";
    category.textContent = "Category: " + meal.strCategory +
                           " • Area: " + meal.strArea;

    const instructions = document.createElement("p");
    instructions.className = "recipe-instructions";
    instructions.textContent = meal.strInstructions;

    const ingredientsEl = document.createElement("div");
    ingredientsEl.className = "recipe-ingredients";

    const ingredientsTitle = document.createElement("strong");
    ingredientsTitle.textContent = "Ingredients:";

    const ul = document.createElement("ul");
    const ingredients = getIngredients(meal);

    ingredients.forEach(function(item) {
      const li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    });

    ingredientsEl.appendChild(ingredientsTitle);
    ingredientsEl.appendChild(ul);

    body.appendChild(title);
    body.appendChild(category);
    body.appendChild(instructions);
    body.appendChild(ingredientsEl);

    card.appendChild(img);
    card.appendChild(body);

    recipesContainer.appendChild(card);
  });
}

// search recipes
async function searchRecipes(query) {
  clearError();
  statusEl.textContent = "Searching recipes...";
  recipesContainer.innerHTML = "";

  try {
    const res = await fetch(SEARCH_URL + encodeURIComponent(query));

    if (!res.ok) {
      throw new Error("Network error: " + res.status);
    }

    const data = await res.json();
    renderRecipes(data.meals);

  } catch (err) {
    console.log(err);
    showError("Failed to load recipes. Please try again later.");
    statusEl.textContent = "";
  }
}

// random recipe
async function getRandomRecipe() {
  clearError();
  statusEl.textContent = "Loading random recipe...";
  recipesContainer.innerHTML = "";

  try {
    const res = await fetch(RANDOM_URL);

    if (!res.ok) {
      throw new Error("Network error: " + res.status);
    }

    const data = await res.json();
    renderRecipes(data.meals);

  } catch (err) {
    console.log(err);
    showError("Failed to load a random recipe.");
    statusEl.textContent = "";
  }
}

// search button
searchBtn.addEventListener("click", function() {
  const query = searchInput.value.trim();

  if (query === "") {
    showError("Please enter a search term, e.g. chicken.");
    return;
  }

  searchRecipes(query);
});

// random button
randomBtn.addEventListener("click", function() {
  getRandomRecipe();
});

// press Enter to search
searchInput.addEventListener("keydown", function(e) {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

// default recipes
searchRecipes("chicken");
