const API_BASE = 'http://localhost:3000/api';
let currentUser = null;

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupForm();
    loadRecipes();
});

function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
    }
}

function setupForm() {
    document.getElementById('recipe-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Please login to add recipes');
            return;
        }

        const name = document.getElementById('recipe-name').value;
        const description = document.getElementById('recipe-description').value;
        const ingredients = document.getElementById('recipe-ingredients').value;
        const instructions = document.getElementById('recipe-instructions').value;
        const calories = document.getElementById('recipe-calories').value || null;
        const protein = document.getElementById('recipe-protein').value || null;
        const carbs = document.getElementById('recipe-carbs').value || null;
        const fats = document.getElementById('recipe-fats').value || null;

        try {
            const response = await fetch(`${API_BASE}/recipes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUser.id,
                    name,
                    description,
                    ingredients,
                    instructions,
                    calories,
                    protein,
                    carbs,
                    fats
                })
            });

            if (response.ok) {
                alert('Recipe added!');
                document.getElementById('recipe-form').reset();
                loadRecipes();
            } else {
                alert('Error adding recipe');
            }
        } catch (error) {
            console.error('Recipe error:', error);
            alert('Error adding recipe');
        }
    });
}

async function loadRecipes() {
    const userId = currentUser ? currentUser.id : null;
    try {
        const response = await fetch(`${API_BASE}/recipes/${userId || 0}`);
        const recipes = await response.json();
        displayRecipes(recipes);
    } catch (error) {
        console.error('Error loading recipes:', error);
    }
}

function displayRecipes(recipes) {
    const container = document.getElementById('recipes-list');
    if (!container) return;

    if (recipes.length === 0) {
        container.innerHTML = '<p>No recipes yet. Add your first recipe above!</p>';
        return;
    }

    container.innerHTML = '<h4 class="mb-3">All Recipes</h4><div class="row">';
    recipes.forEach(recipe => {
        const recipeCard = document.createElement('div');
        recipeCard.className = 'col-md-4 mb-4';
        recipeCard.innerHTML = `
            <div class="card h-100">
                <div class="card-body">
                    <h5 class="card-title">${recipe.name}</h5>
                    ${recipe.description ? `<p class="card-text">${recipe.description}</p>` : ''}
                    <div class="mb-2">
                        <strong>Ingredients:</strong>
                        <p class="small">${recipe.ingredients}</p>
                    </div>
                    <div class="mb-2">
                        <strong>Instructions:</strong>
                        <p class="small">${recipe.instructions}</p>
                    </div>
                    ${recipe.calories ? `
                        <div class="mt-2">
                            <small>
                                <strong>Nutrition:</strong> 
                                ${recipe.calories} cal | 
                                ${recipe.protein ? recipe.protein + 'g protein' : ''} | 
                                ${recipe.carbs ? recipe.carbs + 'g carbs' : ''} | 
                                ${recipe.fats ? recipe.fats + 'g fats' : ''}
                            </small>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
        container.appendChild(recipeCard);
    });
    container.innerHTML += '</div>';
}

