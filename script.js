// select elements
const form = document.getElementById("mealForm");
const ingredientInput = document.getElementById("ingredientInput");
const mealsContainer = document.getElementById("mealsContainer");
const errorMsg = document.getElementById("errorMsg");
const randomBtn = document.getElementById("randomBtn");
const randomIngredientBtn = document.getElementById("randomIngredientBtn");
const favoritesBtn = document.getElementById("favoritesBtn");

// modal elements
const mealModal = document.getElementById("mealModal");
const closeModal = document.getElementById("closeModal");
const modalTitle = document.getElementById("modalTitle");
const modalImg = document.getElementById("modalImg");
const modalInstructions = document.getElementById("modalInstructions");
const modalIngredients = document.getElementById("modalIngredients");

// local storage favorites
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// random ingredient list
const randomIngredients = [
  "chicken", "salmon", "beef", "pasta", "shrimp",
  "tofu", "potato", "rice", "egg", "broccoli",
  "cheese", "tomato", "chocolate", "beans", "pork"
];

// display loading message
function showLoading() {
  mealsContainer.innerHTML = "<p class='loading'>Loading recipes...</p>";
}

// get meals by ingredient
async function getMeals(ingredient) {
  showLoading();
  try {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`);
    const data = await res.json();

    if (!data.meals) {
      showError("No meals found for that ingredient.");
      return;
    }

    displayMeals(data.meals);
  } catch (err) {
    showError("Something went wrong. Please try again!");
  }
}

// show meals
function displayMeals(meals) {
  errorMsg.textContent = "";
  mealsContainer.innerHTML = "";

  meals.map(meal => {
    const card = document.createElement("div");
    card.classList.add("meal-card");

    // add heart button to favorite
    const heartActive = favorites.includes(meal.idMeal) ? "active" : "";
    card.innerHTML = `
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <h3>${meal.strMeal}</h3>
      <button class="favorite-btn ${heartActive}" data-id="${meal.idMeal}">❤</button>
      <a href="#" class="details-link" data-id="${meal.idMeal}">View Details</a>
    `;

    mealsContainer.appendChild(card);
  });
}

// show error msg
function showError(message) {
  errorMsg.textContent = message;
  mealsContainer.innerHTML = "";
}

// Fetch random meal
async function getRandomMeal() {
  showLoading();
  try {
    const res = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");
    const data = await res.json();
    displayMeals(data.meals);
  } catch {
    showError("Couldn't fetch a random meal.");
  }
}

// pick random ingredient
function getRandomIngredientMeal() {
  const randomChoice = randomIngredients[Math.floor(Math.random() * randomIngredients.length)];
  ingredientInput.value = randomChoice;
  getMeals(randomChoice);
}

// fetch meal details for modal
async function getMealDetails(mealId) {
  showLoading();
  try {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
    const data = await res.json();
    const meal = data.meals[0];
    openModal(meal);
  } catch {
    showError("Failed to load meal details.");
  }
}

// open modal with recipe info
function openModal(meal) {
  modalTitle.textContent = meal.strMeal;
  modalImg.src = meal.strMealThumb;
  modalInstructions.textContent = meal.strInstructions;

  // get ingredients
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim() !== "") {
      ingredients.push(`${ingredient} - ${measure}`);
    }
  }

  modalIngredients.innerHTML = ingredients.map(item => `<li>${item}</li>`).join('');
  mealModal.classList.remove("hidden");
}

// close modal when X is clicked
closeModal.addEventListener("click", () => {
  mealModal.classList.add("hidden");
});

// close modal when user clicks outside of the content box
mealModal.addEventListener("click", (e) => {
  if (e.target === mealModal) {
    mealModal.classList.add("hidden");
  }
});


// event listener for favorites
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("favorite-btn")) {
    const mealId = e.target.getAttribute("data-id");

    if (favorites.includes(mealId)) {
      favorites = favorites.filter(id => id !== mealId);
      e.target.classList.remove("active");
    } else {
      favorites.push(mealId);
      e.target.classList.add("active");
    }

    localStorage.setItem("favorites", JSON.stringify(favorites));
  }

  if (e.target.classList.contains("details-link")) {
    e.preventDefault();
    const mealId = e.target.getAttribute("data-id");
    getMealDetails(mealId);
  }
});

// show favorites
async function showFavorites() {
  if (favorites.length === 0) {
    showError("No favorite meals yet.");
    return;
  }

  showLoading();

  const promises = favorites.map(id =>
    fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`).then(res => res.json())
  );

  const results = await Promise.all(promises);
  const meals = results.map(r => r.meals[0]);
  displayMeals(meals);
}

// event listeners
form.addEventListener("submit", function(e) {
  e.preventDefault();
  const ingredient = ingredientInput.value.trim();
  if (ingredient) {
    getMeals(ingredient);
  }
});

randomBtn.addEventListener("click", getRandomMeal);
randomIngredientBtn.addEventListener("click", getRandomIngredientMeal);
favoritesBtn.addEventListener("click", showFavorites);
