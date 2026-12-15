
const api = "https://www.themealdb.com/api/json/v1/1/";

const list = document.querySelector("#recipeList");
const searchInput = document.querySelector("#searchInput");
const searchBtn = document.querySelector("#searchBtn");
const category = document.querySelector("#category");
const loading = document.querySelector("#loading");
const randomBtn = document.querySelector("#randomBtn");

const modal = document.querySelector("#modal");
const details = document.querySelector("#recipeDetails");
const closeBtn = document.querySelector("#closeBtn");
const favoriteList = document.querySelector("#favoriteList");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// Показать рецепты
function showRecipes(recipes){
    list.innerHTML = "";

    if(!recipes){
        list.innerHTML = "<p>Recipes not found.</p>";
        return;
    }

    recipes.forEach(recipe=>{
        list.innerHTML += `
        <div class="card">
            <img src="${recipe.strMealThumb}">
            <h3>${recipe.strMeal}</h3>
            <button onclick="getDetails('${recipe.idMeal}')">
                View Recipe
            </button>
            <button onclick="addFavorite('${recipe.idMeal}')">
                ❤️
            </button>
        </div>
        `;
    });
}

// Загрузка рецептов
async function getRecipes(){
    loading.style.display = "block";
    list.innerHTML = "";

    try{
        const response = await fetch(api + "search.php?s=chicken");
        const data = await response.json();

        showRecipes(data.meals);
    }
    catch(error){
        list.innerHTML = "<p>Something went wrong.</p>";
    }

    loading.style.display = "none";
}

// Поиск рецепта
async function searchRecipes(){
    const name = searchInput.value.trim();

    if(!name){
        getRecipes();
        return;
    }

    loading.style.display = "block";
    list.innerHTML = "";

    try{
        const response = await fetch(api + "search.php?s=" + encodeURIComponent(name));
        const data = await response.json();

        showRecipes(data.meals);
    }
    catch(error){
        list.innerHTML = "<p>Internet connection error.</p>";
    }

    loading.style.display = "none";
}

// Загрузить категории
async function getCategories(){
    try{
        const response = await fetch(api + "categories.php");
        const data = await response.json();

        data.categories.forEach(item=>{
            category.innerHTML += `
                <option value="${item.strCategory}">
                    ${item.strCategory}
                </option>
            `;
        });
    }
    catch(error){
        console.log(error);
    }
}

// Фильтр по категории
async function filterCategory(){
    const value = category.value;

    if(!value){
        getRecipes();
        return;
    }

    loading.style.display = "block";

    try{
        const response = await fetch(api + "filter.php?c=" + encodeURIComponent(value));
        const data = await response.json();

        showRecipes(data.meals);
    }
    catch(error){
        list.innerHTML = "<p>Error loading recipes.</p>";
    }

    loading.style.display = "none";
}

// Подробная информация о рецепте
async function getDetails(id){
    try{
        const response = await fetch(api + "lookup.php?i=" + id);
        const data = await response.json();

        const meal = data.meals[0];

        let ingredients = "";

        for(let i=1;i<=20;i++){
            const ingredient = meal["strIngredient" + i];
            const measure = meal["strMeasure" + i];

            if(ingredient && ingredient.trim()){
                ingredients += `<li>${measure} ${ingredient}</li>`;
            }
        }

        details.innerHTML = `
            <h2>${meal.strMeal}</h2>
            <img src="${meal.strMealThumb}">
            <h3>Ingredients</h3>
            <ul>${ingredients}</ul>
            <h3>Instructions</h3>
            <p>${meal.strInstructions}</p>
        `;

        modal.style.display = "flex";
    }
    catch(error){
        alert("Could not load recipe.");
    }
}

// Случайный рецепт
async function randomRecipe(){
    try{
        const response = await fetch(api + "random.php");
        const data = await response.json();

        getDetails(data.meals[0].idMeal);
    }
    catch(error){
        alert("Error loading recipe.");
    }
}

// Добавить в избранное
function addFavorite(id){
    if(favorites.includes(id)){
        return;
    }

    favorites.push(id);
    localStorage.setItem("favorites",JSON.stringify(favorites));

    showFavorites();
}

// Показать избранное
async function showFavorites(){
    favoriteList.innerHTML = "";

    for(let id of favorites){
        try{
            const response = await fetch(api + "lookup.php?i=" + id);
            const data = await response.json();

            const meal = data.meals[0];

            favoriteList.innerHTML += `
                <div class="card">
                    <img src="${meal.strMealThumb}">
                    <h3>${meal.strMeal}</h3>
                    <button onclick="getDetails('${id}')">
                        View Recipe
                    </button>
                    <button onclick="removeFavorite('${id}')">
                        Remove
                    </button>
                </div>
            `;
        }
        catch(error){
            console.log(error);
        }
    }

    if(favorites.length === 0){
        favoriteList.innerHTML = "<p>No favorite recipes yet.</p>";
    }
}

// Удалить из избранного
function removeFavorite(id){
    favorites = favorites.filter(item=>item !== id);

    localStorage.setItem("favorites",JSON.stringify(favorites));

    showFavorites();
}

// Кнопки
searchBtn.addEventListener("click",searchRecipes);

searchInput.addEventListener("keydown",e=>{
    if(e.key === "Enter"){
        searchRecipes();
    }
});

category.addEventListener("change",filterCategory);

randomBtn.addEventListener("click",randomRecipe);

closeBtn.addEventListener("click",()=>{
    modal.style.display = "none";
});

modal.addEventListener("click",e=>{
    if(e.target === modal){
        modal.style.display = "none";
    }
});

// Запуск сайта
getRecipes();
getCategories();
showFavorites();
