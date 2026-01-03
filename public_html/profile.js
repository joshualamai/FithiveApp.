const API_BASE = 'http://localhost:3000/api';
let currentUser = null;

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupForms();
    loadProgress();
});

function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = JSON.parse(user);
        loadUserProfile();
    }
}

async function loadUserProfile() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_BASE}/users/${currentUser.id}`);
        const user = await response.json();
        
        document.getElementById('user-name').textContent = user.name || user.username;
        document.getElementById('user-email').textContent = user.email;
        document.getElementById('name').value = user.name || '';
        document.getElementById('age').value = user.age || '';
        document.getElementById('weight').value = user.weight || '';
        document.getElementById('height').value = user.height || '';
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

function setupForms() {
    // Login form
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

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
                bootstrap.Modal.getInstance(document.getElementById('loginModal')).hide();
                loadUserProfile();
                location.reload();
            } else {
                alert('Invalid credentials');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Error logging in');
        }
    });

    // Register form
    document.getElementById('register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const name = document.getElementById('register-name').value;

        try {
            const response = await fetch(`${API_BASE}/users/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password, name })
            });

            if (response.ok) {
                alert('Registration successful! Please login.');
                bootstrap.Modal.getInstance(document.getElementById('registerModal')).hide();
            } else {
                const data = await response.json();
                alert(data.error || 'Registration failed');
            }
        } catch (error) {
            console.error('Registration error:', error);
            alert('Error registering');
        }
    });

    // Profile update form
    document.getElementById('profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Please login first');
            return;
        }

        const name = document.getElementById('name').value;
        const age = document.getElementById('age').value;
        const weight = document.getElementById('weight').value;
        const height = document.getElementById('height').value;

        try {
            const response = await fetch(`${API_BASE}/users/${currentUser.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, age, weight, height })
            });

            if (response.ok) {
                alert('Profile updated successfully!');
            } else {
                alert('Error updating profile');
            }
        } catch (error) {
            console.error('Update error:', error);
            alert('Error updating profile');
        }
    });

    // Progress form
    document.getElementById('progress-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Please login first');
            return;
        }

        const date = document.getElementById('progress-date').value;
        const weight = document.getElementById('progress-weight').value;
        const body_fat = document.getElementById('body-fat').value;
        const muscle_mass = document.getElementById('muscle-mass').value;
        const notes = document.getElementById('progress-notes').value;

        try {
            const response = await fetch(`${API_BASE}/progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUser.id,
                    date,
                    weight,
                    body_fat,
                    muscle_mass,
                    notes
                })
            });

            if (response.ok) {
                alert('Progress entry added!');
                document.getElementById('progress-form').reset();
                loadProgress();
            } else {
                alert('Error adding progress entry');
            }
        } catch (error) {
            console.error('Progress error:', error);
            alert('Error adding progress entry');
        }
    });
}

async function loadProgress() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_BASE}/progress/${currentUser.id}`);
        const progress = await response.json();
        displayProgress(progress);
    } catch (error) {
        console.error('Error loading progress:', error);
    }
}

function displayProgress(progress) {
    const container = document.getElementById('progress-list');
    if (!container) return;

    if (progress.length === 0) {
        container.innerHTML = '<p>No progress entries yet.</p>';
        return;
    }

    container.innerHTML = '<h6>Recent Entries:</h6>';
    progress.slice(0, 5).forEach(entry => {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'card mb-2';
        entryDiv.innerHTML = `
            <div class="card-body">
                <strong>${entry.date}</strong>
                ${entry.weight ? `<p>Weight: ${entry.weight} lbs</p>` : ''}
                ${entry.body_fat ? `<p>Body Fat: ${entry.body_fat}%</p>` : ''}
                ${entry.muscle_mass ? `<p>Muscle Mass: ${entry.muscle_mass} lbs</p>` : ''}
                ${entry.notes ? `<p>${entry.notes}</p>` : ''}
            </div>
        `;
        container.appendChild(entryDiv);
    });
}

function showLoginModal() {
    const modal = new bootstrap.Modal(document.getElementById('loginModal'));
    modal.show();
}

function showRegisterModal() {
    const modal = new bootstrap.Modal(document.getElementById('registerModal'));
    modal.show();
}

window.showLoginModal = showLoginModal;
window.showRegisterModal = showRegisterModal;

