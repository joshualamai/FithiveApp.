const API_BASE = 'http://localhost:3000/api';

async function loadMealPlan(goal) {
    // Update active button
    document.querySelectorAll('.goal-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.includes(goal === 'build muscle' ? 'Build Muscle' : 'Cut')) {
            btn.classList.add('active');
        }
    });

    const container = document.getElementById('meal-plan-container');
    container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading your meal plan...</div>';

    try {
        const response = await fetch(`${API_BASE}/meal-plan/${encodeURIComponent(goal)}`);
        const mealPlan = await response.json();
        displayMealPlan(mealPlan, goal);
    } catch (error) {
        console.error('Error loading meal plan:', error);
        container.innerHTML = '<div class="alert alert-danger">Error loading meal plan. Please try again.</div>';
    }
}

function displayMealPlan(mealPlan, goal) {
    const container = document.getElementById('meal-plan-container');
    const goalColor = goal === 'build muscle' ? 'build' : 'cut';
    
    container.innerHTML = `
        <div class="alert alert-info" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 10px;">
            <h5><i class="fas fa-info-circle"></i> Your ${goal} meal plan for 7 days</h5>
        </div>
    `;

    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    mealPlan.forEach((dayMeals, index) => {
        const dayCard = document.createElement('div');
        dayCard.className = 'day-card';
        
        dayCard.innerHTML = `
            <div class="day-header">
                <i class="fas fa-calendar-day"></i> Day ${dayMeals.day} - ${dayNames[index]}
            </div>
            ${createMealCard('breakfast', dayMeals.breakfast)}
            ${createMealCard('lunch', dayMeals.lunch)}
            ${createMealCard('dinner', dayMeals.dinner)}
        `;
        
        container.appendChild(dayCard);
    });
}

function createMealCard(mealType, recipe) {
    if (!recipe) {
        return `
            <div class="meal-card">
                <div class="meal-type">${mealType}</div>
                <p style="color: #a0aec0;">No recipe available</p>
            </div>
        `;
    }

    return `
        <div class="meal-card">
            <div class="meal-type">
                <i class="fas fa-utensils"></i> ${mealType}
            </div>
            <div class="recipe-name">${recipe.name}</div>
            ${recipe.description ? `<div class="recipe-desc">${recipe.description}</div>` : ''}
            
            ${recipe.ingredients ? `
                <div style="margin-top: 10px;">
                    <strong style="color: #4a5568;">Ingredients:</strong>
                    <p style="color: #718096; margin-top: 5px;">${recipe.ingredients}</p>
                </div>
            ` : ''}
            
            ${recipe.instructions ? `
                <div style="margin-top: 10px;">
                    <strong style="color: #4a5568;">Instructions:</strong>
                    <p style="color: #718096; margin-top: 5px;">${recipe.instructions}</p>
                </div>
            ` : ''}
            
            <div class="nutrition-info">
                ${recipe.calories ? `<span class="nutrition-badge calories"><i class="fas fa-fire"></i> ${recipe.calories} cal</span>` : ''}
                ${recipe.protein ? `<span class="nutrition-badge protein"><i class="fas fa-dumbbell"></i> ${recipe.protein}g protein</span>` : ''}
                ${recipe.carbs ? `<span class="nutrition-badge carbs"><i class="fas fa-bread-slice"></i> ${recipe.carbs}g carbs</span>` : ''}
                ${recipe.fats ? `<span class="nutrition-badge fats"><i class="fas fa-oil-can"></i> ${recipe.fats}g fats</span>` : ''}
            </div>
        </div>
    `;
}

window.loadMealPlan = loadMealPlan;

