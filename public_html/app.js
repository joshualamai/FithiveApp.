// API Base URL
const API_BASE = 'http://localhost:3000/api';

// Current user (in a real app, this would come from authentication)
let currentUser = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadWorkouts();
    setupEventListeners();
    checkAuth();
});

// Check if user is logged in (simple localStorage check)
function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
        updateUIForLoggedInUser();
    }
}

function updateUIForLoggedInUser() {
    const navLinks = document.querySelector('.navbar-nav');
    if (navLinks && currentUser) {
        navLinks.innerHTML += `<a class="nav-link" href="#" onclick="logout()">Logout (${currentUser.username})</a>`;
    }
}

// Load workouts from API
async function loadWorkouts() {
    try {
        const response = await fetch(`${API_BASE}/workouts`);
        const workouts = await response.json();
        displayWorkouts(workouts);
    } catch (error) {
        console.error('Error loading workouts:', error);
    }
}

// Display workouts on the page
function displayWorkouts(workouts) {
    const typesContainer = document.getElementById('workout-types-container');
    const muscleContainer = document.getElementById('muscle-groups-container');
    
    if (!typesContainer || !muscleContainer) return;

    // Group workouts by type
    const groupedByType = workouts.reduce((acc, workout) => {
        if (!acc[workout.type]) acc[workout.type] = [];
        acc[workout.type].push(workout);
        return acc;
    }, {});

    // Group workouts by muscle group
    const groupedByMuscle = workouts.reduce((acc, workout) => {
        if (!acc[workout.muscle_group]) acc[workout.muscle_group] = [];
        acc[workout.muscle_group].push(workout);
        return acc;
    }, {});

    // Display workout types
    Object.keys(groupedByType).forEach(type => {
        const typeSection = createWorkoutTypeSection(type, groupedByType[type]);
        typesContainer.appendChild(typeSection);
    });

    // Display muscle groups
    Object.keys(groupedByMuscle).forEach(muscle => {
        const muscleSection = createMuscleGroupSection(muscle, groupedByMuscle[muscle]);
        muscleContainer.appendChild(muscleSection);
    });
}

function createWorkoutTypeSection(type, workouts) {
    const col = document.createElement('div');
    col.className = 'col-lg-3 col-md-6 px-lg-2 mt-4';
    
    const typeImages = {
        'Hypertrophy': 'assets/images/class6.jpg',
        'Strength': 'assets/images/class8.jpg',
        'Calisthenics': 'assets/images/class7.jpg'
    };

    col.innerHTML = `
        <div class="s-block">
            <a href="#" class="d-block workout-type-link" data-type="${type}">
                <img src="${typeImages[type] || 'assets/images/class6.jpg'}" alt="${type}" class="img-fluid" />
                <div class="p-3">
                    <h3 class="mb-2">${type}</h3>
                    <p>Click to view ${workouts.length} workout${workouts.length > 1 ? 's' : ''} in this category</p>
                    <strong class="fee-class-w3 mt-3">Select</strong>
                </div>
            </a>
        </div>
    `;
    return col;
}

function createMuscleGroupSection(muscle, workouts) {
    const col = document.createElement('div');
    col.className = 'col-lg-3 col-md-6 px-lg-2 mt-4';
    
    const muscleImages = {
        'Legs': 'assets/images/class2.jpg',
        'Chest': 'assets/images/class5.jpg',
        'Back': 'assets/images/class1.jpg',
        'Arms': 'assets/images/class3.jpg'
    };

    col.innerHTML = `
        <div class="s-block">
            <a href="#" class="d-block muscle-group-link" data-muscle="${muscle}">
                <img src="${muscleImages[muscle] || 'assets/images/class2.jpg'}" alt="${muscle}" class="img-fluid" />
                <div class="p-3">
                    <h3 class="mb-2">${muscle}</h3>
                    <p>Click to view ${workouts.length} workout${workouts.length > 1 ? 's' : ''} for ${muscle}</p>
                    <strong class="fee-class-w3 mt-3">Select</strong>
                </div>
            </a>
        </div>
    `;
    return col;
}

// Setup event listeners
function setupEventListeners() {
    // Workout type selection
    document.addEventListener('click', (e) => {
        if (e.target.closest('.workout-type-link')) {
            e.preventDefault();
            const type = e.target.closest('.workout-type-link').dataset.type;
            showWorkoutsByType(type);
        }
        if (e.target.closest('.muscle-group-link')) {
            e.preventDefault();
            const muscle = e.target.closest('.muscle-group-link').dataset.muscle;
            showWorkoutsByMuscle(muscle);
        }
    });
}

// Show workouts by type
async function showWorkoutsByType(type) {
    try {
        const response = await fetch(`${API_BASE}/workouts?type=${type}`);
        const workouts = await response.json();
        displayWorkoutDetails(workouts, type);
    } catch (error) {
        console.error('Error loading workouts by type:', error);
    }
}

// Show workouts by muscle group
async function showWorkoutsByMuscle(muscle) {
    try {
        const response = await fetch(`${API_BASE}/workouts?muscle_group=${muscle}`);
        const workouts = await response.json();
        displayWorkoutDetails(workouts, muscle);
    } catch (error) {
        console.error('Error loading workouts by muscle group:', error);
    }
}

// Display workout details
function displayWorkoutDetails(workouts, filter) {
    const section = document.querySelector('section.w3l-index-block2');
    if (!section) return;

    let detailsSection = document.querySelector('.workout-details');
    if (!detailsSection) {
        detailsSection = document.createElement('div');
        detailsSection.className = 'workout-details mt-5';
        section.appendChild(detailsSection);
    }

    detailsSection.innerHTML = `
        <div class="container">
            <h3 class="mb-4">${filter} Workouts</h3>
            <div class="row" id="workout-list"></div>
        </div>
    `;

    const listContainer = document.getElementById('workout-list');
    if (workouts.length === 0) {
        listContainer.innerHTML = '<p>No workouts found in this category.</p>';
        return;
    }

    workouts.forEach(workout => {
        const workoutCard = createWorkoutCard(workout);
        listContainer.appendChild(workoutCard);
    });

    // Scroll to details section
    detailsSection.scrollIntoView({ behavior: 'smooth' });
}

function createWorkoutCard(workout) {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-4';
    col.innerHTML = `
        <div class="card">
            <div class="card-body">
                <h5 class="card-title">${workout.name}</h5>
                <p class="card-text">${workout.description || 'No description'}</p>
                <p><strong>Muscle Group:</strong> ${workout.muscle_group}</p>
                ${workout.sets ? `<p><strong>Sets:</strong> ${workout.sets}</p>` : ''}
                ${workout.reps ? `<p><strong>Reps:</strong> ${workout.reps}</p>` : ''}
                ${workout.weight ? `<p><strong>Weight:</strong> ${workout.weight} lbs</p>` : ''}
                ${currentUser ? `<button class="btn btn-primary btn-sm" onclick="addToDiary(${workout.id})">Add to Diary</button>` : ''}
            </div>
        </div>
    `;
    return col;
}

// Add workout to diary
async function addToDiary(workoutId) {
    if (!currentUser) {
        alert('Please login to add workouts to your diary');
        return;
    }

    const date = new Date().toISOString().split('T')[0];
    try {
        const response = await fetch(`${API_BASE}/diary`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: currentUser.id,
                date: date,
                workout_id: workoutId,
                notes: '',
                mood: 'good'
            })
        });

        if (response.ok) {
            alert('Workout added to diary!');
        } else {
            alert('Error adding workout to diary');
        }
    } catch (error) {
        console.error('Error adding to diary:', error);
        alert('Error adding workout to diary');
    }
}

// Login function
async function login(username, password) {
    try {
        const response = await fetch(`${API_BASE}/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateUIForLoggedInUser();
            return true;
        }
        return false;
    } catch (error) {
        console.error('Login error:', error);
        return false;
    }
}

// Logout function
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    location.reload();
}

// Export for use in other files
window.addToDiary = addToDiary;
window.logout = logout;

