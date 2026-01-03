const API_BASE = 'http://localhost:3000/api';
let currentUser = null;

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadWorkouts();
    setupForm();
    loadDiaryEntries();
});

function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
    } else {
        alert('Please login to view your diary');
        window.location.href = 'userProfile.html';
    }
}

async function loadWorkouts() {
    try {
        const response = await fetch(`${API_BASE}/workouts`);
        const workouts = await response.json();
        const select = document.getElementById('diary-workout');
        workouts.forEach(workout => {
            const option = document.createElement('option');
            option.value = workout.id;
            option.textContent = `${workout.name} (${workout.type} - ${workout.muscle_group})`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading workouts:', error);
    }
}

function setupForm() {
    document.getElementById('diary-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Please login first');
            return;
        }

        const date = document.getElementById('diary-date').value;
        const workout_id = document.getElementById('diary-workout').value || null;
        const mood = document.getElementById('diary-mood').value;
        const notes = document.getElementById('diary-notes').value;

        try {
            const response = await fetch(`${API_BASE}/diary`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUser.id,
                    date,
                    workout_id,
                    mood,
                    notes
                })
            });

            if (response.ok) {
                alert('Diary entry added!');
                document.getElementById('diary-form').reset();
                loadDiaryEntries();
            } else {
                alert('Error adding diary entry');
            }
        } catch (error) {
            console.error('Diary error:', error);
            alert('Error adding diary entry');
        }
    });
}

async function loadDiaryEntries() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_BASE}/diary/${currentUser.id}`);
        const entries = await response.json();
        displayDiaryEntries(entries);
    } catch (error) {
        console.error('Error loading diary entries:', error);
    }
}

function displayDiaryEntries(entries) {
    const container = document.getElementById('diary-entries');
    if (!container) return;

    if (entries.length === 0) {
        container.innerHTML = '<p>No diary entries yet. Add your first entry above!</p>';
        return;
    }

    container.innerHTML = '<h4 class="mb-3">Your Entries</h4>';
    entries.forEach(entry => {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'card mb-3';
        entryDiv.innerHTML = `
            <div class="card-body">
                <div class="d-flex justify-content-between">
                    <h5>${entry.date}</h5>
                    <span class="badge bg-primary">${entry.mood || 'N/A'}</span>
                </div>
                ${entry.workout_name ? `<p><strong>Workout:</strong> ${entry.workout_name}</p>` : ''}
                ${entry.notes ? `<p>${entry.notes}</p>` : ''}
            </div>
        `;
        container.appendChild(entryDiv);
    });
}

