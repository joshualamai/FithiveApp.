const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public_html'));

// Database setup
const dbPath = path.join(__dirname, 'fithive.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    db.serialize(() => {
        // Add new columns to recipes table if they don't exist (migration)
        db.run(`ALTER TABLE recipes ADD COLUMN meal_type TEXT`, (err) => {
            // Ignore error if column already exists
        });
        db.run(`ALTER TABLE recipes ADD COLUMN goal TEXT`, (err) => {
            // Ignore error if column already exists
        });
        // Users table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT,
            age INTEGER,
            weight REAL,
            height REAL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Workouts table
        db.run(`CREATE TABLE IF NOT EXISTS workouts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            type TEXT NOT NULL,
            muscle_group TEXT NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            sets INTEGER,
            reps INTEGER,
            weight REAL,
            duration INTEGER,
            date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )`);

        // Diary entries table
        db.run(`CREATE TABLE IF NOT EXISTS diary_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            date DATE NOT NULL,
            workout_id INTEGER,
            notes TEXT,
            mood TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (workout_id) REFERENCES workouts(id)
        )`);

        // Recipes table
        db.run(`CREATE TABLE IF NOT EXISTS recipes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            name TEXT NOT NULL,
            description TEXT,
            ingredients TEXT,
            instructions TEXT,
            calories INTEGER,
            protein REAL,
            carbs REAL,
            fats REAL,
            meal_type TEXT,
            goal TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )`);

        // Progress tracking table
        db.run(`CREATE TABLE IF NOT EXISTS progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            date DATE NOT NULL,
            weight REAL,
            body_fat REAL,
            muscle_mass REAL,
            measurements TEXT,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )`);

        // Insert sample workouts
        db.run(`INSERT OR IGNORE INTO workouts (type, muscle_group, name, description, sets, reps) VALUES
            ('Hypertrophy', 'Chest', 'Bench Press', 'Standard bench press for chest development', 4, 8),
            ('Strength', 'Legs', 'Squats', 'Barbell squats for leg strength', 5, 5),
            ('Calisthenics', 'Arms', 'Pull-ups', 'Bodyweight pull-ups for arm strength', 3, 10),
            ('Hypertrophy', 'Back', 'Deadlifts', 'Deadlifts for back and posterior chain', 4, 6),
            ('Strength', 'Chest', 'Incline Press', 'Incline bench press', 4, 6),
            ('Calisthenics', 'Legs', 'Lunges', 'Bodyweight lunges', 3, 12)
        `);

        // Insert sample recipes for meal plans
        db.run(`INSERT OR IGNORE INTO recipes (name, description, ingredients, instructions, calories, protein, carbs, fats, meal_type, goal) VALUES
            -- Build Muscle - Breakfast
            ('Protein Oatmeal Bowl', 'High-protein breakfast for muscle building', '1 cup oats, 2 scoops protein powder, 1 banana, 1 tbsp almond butter, berries', 'Cook oats, mix in protein powder, top with banana, almond butter, and berries', 550, 45, 65, 12, 'breakfast', 'build muscle'),
            ('Greek Yogurt Parfait', 'Protein-rich breakfast parfait', '2 cups Greek yogurt, 1 cup granola, 1 cup mixed berries, 1 scoop protein powder', 'Layer yogurt, granola, berries, and protein powder', 480, 50, 45, 8, 'breakfast', 'build muscle'),
            ('Egg & Avocado Toast', 'High-protein breakfast with healthy fats', '4 eggs, 2 slices whole grain bread, 1 avocado, spinach, tomatoes', 'Scramble eggs, toast bread, mash avocado, assemble with spinach and tomatoes', 520, 35, 35, 22, 'breakfast', 'build muscle'),
            ('Protein Pancakes', 'Fluffy protein pancakes', '2 scoops protein powder, 2 eggs, 1 banana, 1/2 cup oats, baking powder', 'Blend ingredients, cook pancakes, serve with berries', 450, 40, 50, 10, 'breakfast', 'build muscle'),
            ('Chicken & Sweet Potato Hash', 'Savory muscle-building breakfast', '6 oz chicken breast, 1 sweet potato, 2 eggs, bell peppers, onions', 'Cook chicken and sweet potato, scramble eggs, combine with vegetables', 580, 55, 45, 15, 'breakfast', 'build muscle'),
            ('Quinoa Breakfast Bowl', 'Complete protein breakfast', '1 cup cooked quinoa, 4 eggs, spinach, mushrooms, feta cheese', 'Cook quinoa, prepare eggs, combine with vegetables and cheese', 500, 38, 48, 18, 'breakfast', 'build muscle'),
            ('Protein Smoothie Bowl', 'Refreshing high-protein breakfast', '2 scoops protein powder, 1 banana, 1 cup berries, 1/2 cup Greek yogurt, granola', 'Blend protein, banana, berries, yogurt, top with granola', 420, 45, 40, 6, 'breakfast', 'build muscle'),
            
            -- Build Muscle - Lunch
            ('Grilled Chicken & Rice', 'Classic muscle-building lunch', '8 oz chicken breast, 1.5 cups brown rice, broccoli, olive oil', 'Grill chicken, cook rice, steam broccoli, drizzle with olive oil', 650, 60, 70, 12, 'lunch', 'build muscle'),
            ('Salmon & Quinoa Bowl', 'Omega-3 rich muscle meal', '6 oz salmon, 1 cup quinoa, asparagus, lemon, olive oil', 'Bake salmon, cook quinoa, roast asparagus, combine', 620, 50, 55, 20, 'lunch', 'build muscle'),
            ('Turkey & Sweet Potato', 'Lean protein with complex carbs', '8 oz turkey breast, 1 large sweet potato, green beans, almonds', 'Cook turkey, bake sweet potato, steam green beans, add almonds', 580, 55, 65, 10, 'lunch', 'build muscle'),
            ('Beef & Pasta', 'High-calorie muscle meal', '6 oz lean beef, 2 cups whole wheat pasta, marinara sauce, parmesan', 'Cook beef, prepare pasta, combine with sauce and cheese', 720, 55, 85, 15, 'lunch', 'build muscle'),
            ('Tuna Salad Wrap', 'Quick protein-packed lunch', '8 oz tuna, whole wheat wrap, mixed greens, tomatoes, avocado', 'Mix tuna, wrap in tortilla with vegetables and avocado', 480, 45, 40, 18, 'lunch', 'build muscle'),
            ('Chicken Stir Fry', 'Protein and vegetable combo', '8 oz chicken, brown rice, mixed vegetables, soy sauce, sesame oil', 'Stir fry chicken and vegetables, serve over rice', 550, 50, 60, 12, 'lunch', 'build muscle'),
            ('Lentil & Chicken Curry', 'High-protein curry', '6 oz chicken, 1 cup lentils, curry spices, brown rice, vegetables', 'Cook curry with chicken and lentils, serve over rice', 600, 48, 70, 14, 'lunch', 'build muscle'),
            
            -- Build Muscle - Dinner
            ('Steak & Potatoes', 'Classic muscle-building dinner', '8 oz sirloin steak, 2 medium potatoes, green beans, butter', 'Grill steak, bake potatoes, steam green beans', 750, 60, 70, 25, 'dinner', 'build muscle'),
            ('Baked Salmon & Rice', 'Omega-3 and protein dinner', '8 oz salmon, 1.5 cups brown rice, roasted vegetables, lemon', 'Bake salmon, cook rice, roast vegetables', 680, 55, 65, 22, 'dinner', 'build muscle'),
            ('Chicken Pasta', 'High-carb muscle dinner', '8 oz chicken, 2 cups whole wheat pasta, marinara, parmesan, garlic bread', 'Cook chicken and pasta, combine with sauce, serve with bread', 720, 58, 90, 18, 'dinner', 'build muscle'),
            ('Pork Tenderloin & Sweet Potato', 'Lean protein dinner', '8 oz pork tenderloin, 1 large sweet potato, Brussels sprouts', 'Roast pork and sweet potato, sauté Brussels sprouts', 650, 55, 60, 20, 'dinner', 'build muscle'),
            ('Beef & Vegetable Skewers', 'Grilled protein dinner', '8 oz beef, bell peppers, onions, mushrooms, brown rice', 'Skewer and grill meat and vegetables, serve with rice', 700, 60, 65, 22, 'dinner', 'build muscle'),
            ('Chicken & Rice Bowl', 'Simple muscle-building dinner', '8 oz chicken, 1.5 cups brown rice, mixed vegetables, teriyaki sauce', 'Cook chicken and rice, combine with vegetables and sauce', 640, 58, 70, 12, 'dinner', 'build muscle'),
            ('Turkey Meatballs & Pasta', 'High-protein dinner', '8 oz turkey meatballs, 2 cups whole wheat pasta, marinara, parmesan', 'Bake meatballs, cook pasta, combine with sauce', 680, 52, 85, 16, 'dinner', 'build muscle'),
            
            -- Cut - Breakfast
            ('Greek Yogurt & Berries', 'Low-calorie high-protein breakfast', '1 cup Greek yogurt, 1 cup mixed berries, 1 tbsp chia seeds', 'Combine yogurt, berries, and chia seeds', 180, 20, 25, 2, 'breakfast', 'cut'),
            ('Egg White Scramble', 'Low-fat protein breakfast', '6 egg whites, spinach, mushrooms, tomatoes, 1 slice whole grain toast', 'Scramble egg whites with vegetables, serve with toast', 200, 25, 20, 3, 'breakfast', 'cut'),
            ('Protein Smoothie', 'Quick low-calorie breakfast', '1 scoop protein powder, 1 cup unsweetened almond milk, 1/2 cup berries, spinach', 'Blend all ingredients until smooth', 150, 25, 15, 2, 'breakfast', 'cut'),
            ('Oatmeal & Protein', 'Filling low-calorie breakfast', '1/2 cup oats, 1 scoop protein powder, 1/2 banana, cinnamon', 'Cook oats, mix in protein powder, top with banana and cinnamon', 220, 28, 30, 3, 'breakfast', 'cut'),
            ('Cottage Cheese Bowl', 'High-protein low-calorie breakfast', '1 cup cottage cheese, 1 cup berries, 1 tbsp almonds', 'Top cottage cheese with berries and almonds', 200, 28, 18, 4, 'breakfast', 'cut'),
            ('Veggie Omelet', 'Low-calorie vegetable omelet', '3 eggs, bell peppers, onions, mushrooms, spinach, 1 oz feta', 'Make omelet with vegetables and feta', 250, 22, 8, 16, 'breakfast', 'cut'),
            ('Chia Pudding', 'Low-calorie protein pudding', '3 tbsp chia seeds, 1 cup unsweetened almond milk, 1 scoop protein powder, berries', 'Mix chia seeds and milk, add protein, top with berries', 180, 22, 20, 4, 'breakfast', 'cut'),
            
            -- Cut - Lunch
            ('Grilled Chicken Salad', 'Low-calorie high-protein salad', '6 oz grilled chicken, mixed greens, vegetables, light vinaigrette', 'Grill chicken, combine with greens and vegetables, add dressing', 320, 45, 12, 8, 'lunch', 'cut'),
            ('Tuna Salad', 'Lean protein salad', '6 oz tuna, mixed greens, cucumbers, tomatoes, light dressing', 'Combine tuna with greens and vegetables, add dressing', 280, 40, 8, 6, 'lunch', 'cut'),
            ('Turkey Lettuce Wraps', 'Low-carb protein wraps', '6 oz turkey, lettuce leaves, vegetables, light sauce', 'Wrap turkey and vegetables in lettuce leaves', 250, 35, 10, 5, 'lunch', 'cut'),
            ('Salmon & Vegetables', 'Omega-3 rich low-calorie meal', '5 oz salmon, roasted vegetables, lemon', 'Bake salmon and vegetables, serve with lemon', 350, 40, 15, 12, 'lunch', 'cut'),
            ('Chicken & Quinoa Bowl', 'Balanced low-calorie bowl', '5 oz chicken, 1/2 cup quinoa, mixed vegetables, light dressing', 'Cook chicken and quinoa, combine with vegetables', 380, 42, 35, 8, 'lunch', 'cut'),
            ('Egg Salad', 'High-protein low-calorie salad', '4 hard-boiled eggs, mixed greens, vegetables, light dressing', 'Combine eggs with greens and vegetables, add dressing', 280, 24, 10, 16, 'lunch', 'cut'),
            ('Shrimp & Vegetables', 'Lean protein with vegetables', '6 oz shrimp, mixed vegetables, garlic, lemon', 'Sauté shrimp and vegetables with garlic and lemon', 220, 35, 12, 4, 'lunch', 'cut'),
            
            -- Cut - Dinner
            ('Grilled Chicken & Vegetables', 'Simple low-calorie dinner', '6 oz chicken breast, roasted vegetables, herbs', 'Grill chicken, roast vegetables, season with herbs', 350, 50, 20, 8, 'dinner', 'cut'),
            ('Baked Fish & Asparagus', 'Light protein dinner', '6 oz white fish, asparagus, lemon, herbs', 'Bake fish and asparagus, serve with lemon and herbs', 280, 40, 8, 6, 'dinner', 'cut'),
            ('Turkey & Vegetables', 'Lean protein dinner', '6 oz turkey breast, mixed vegetables, herbs', 'Cook turkey, roast vegetables, season with herbs', 320, 45, 15, 7, 'dinner', 'cut'),
            ('Chicken & Broccoli', 'Classic cutting meal', '6 oz chicken, steamed broccoli, brown rice (1/2 cup)', 'Cook chicken, steam broccoli, serve with small portion of rice', 380, 48, 30, 6, 'dinner', 'cut'),
            ('Salmon & Green Beans', 'Omega-3 rich dinner', '6 oz salmon, green beans, lemon, herbs', 'Bake salmon, steam green beans, season with lemon and herbs', 340, 42, 10, 14, 'dinner', 'cut'),
            ('Lean Beef & Vegetables', 'Protein-rich low-calorie dinner', '5 oz lean beef, mixed vegetables, herbs', 'Cook beef, roast vegetables, season with herbs', 380, 45, 15, 12, 'dinner', 'cut'),
            ('Chicken Zucchini Noodles', 'Low-carb protein dinner', '6 oz chicken, zucchini noodles, marinara sauce, parmesan', 'Cook chicken, prepare zucchini noodles, combine with sauce', 320, 42, 20, 10, 'dinner', 'cut')
        `);
    });
}

// API Routes

// User routes
app.post('/api/users/register', (req, res) => {
    const { username, email, password, name } = req.body;
    db.run(
        'INSERT INTO users (username, email, password, name) VALUES (?, ?, ?, ?)',
        [username, email, password, name],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, username, email, name });
        }
    );
});

app.post('/api/users/login', (req, res) => {
    const { username, password } = req.body;
    db.get(
        'SELECT * FROM users WHERE username = ? AND password = ?',
        [username, password],
        (err, row) => {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            if (row) {
                res.json({ success: true, user: { id: row.id, username: row.username, name: row.name, email: row.email } });
            } else {
                res.status(401).json({ error: 'Invalid credentials' });
            }
        }
    );
});

app.get('/api/users/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT id, username, email, name, age, weight, height FROM users WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json(row);
    });
});

app.put('/api/users/:id', (req, res) => {
    const { id } = req.params;
    const { name, age, weight, height } = req.body;
    db.run(
        'UPDATE users SET name = ?, age = ?, weight = ?, height = ? WHERE id = ?',
        [name, age, weight, height, id],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            res.json({ message: 'User updated successfully' });
        }
    );
});

// Workout routes
app.get('/api/workouts', (req, res) => {
    const { type, muscle_group, user_id } = req.query;
    let query = 'SELECT * FROM workouts WHERE 1=1';
    const params = [];

    if (type) {
        query += ' AND type = ?';
        params.push(type);
    }
    if (muscle_group) {
        query += ' AND muscle_group = ?';
        params.push(muscle_group);
    }
    if (user_id) {
        query += ' AND (user_id = ? OR user_id IS NULL)';
        params.push(user_id);
    }

    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/workouts', (req, res) => {
    const { user_id, type, muscle_group, name, description, sets, reps, weight, duration } = req.body;
    db.run(
        'INSERT INTO workouts (user_id, type, muscle_group, name, description, sets, reps, weight, duration) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [user_id, type, muscle_group, name, description, sets, reps, weight, duration],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Workout created successfully' });
        }
    );
});

// Diary routes
app.get('/api/diary/:user_id', (req, res) => {
    const { user_id } = req.params;
    db.all(
        `SELECT d.*, w.name as workout_name 
         FROM diary_entries d 
         LEFT JOIN workouts w ON d.workout_id = w.id 
         WHERE d.user_id = ? 
         ORDER BY d.date DESC`,
        [user_id],
        (err, rows) => {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            res.json(rows);
        }
    );
});

app.post('/api/diary', (req, res) => {
    const { user_id, date, workout_id, notes, mood } = req.body;
    db.run(
        'INSERT INTO diary_entries (user_id, date, workout_id, notes, mood) VALUES (?, ?, ?, ?, ?)',
        [user_id, date, workout_id, notes, mood],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Diary entry created successfully' });
        }
    );
});

// Recipe routes
app.get('/api/recipes/:user_id', (req, res) => {
    const { user_id } = req.params;
    let query, params;
    
    if (user_id === '0' || user_id === 'null') {
        // Get all recipes (public)
        query = 'SELECT * FROM recipes ORDER BY created_at DESC';
        params = [];
    } else {
        // Get user's recipes and public recipes
        query = 'SELECT * FROM recipes WHERE user_id = ? OR user_id IS NULL ORDER BY created_at DESC';
        params = [user_id];
    }
    
    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Meal plan recommendation endpoint
app.get('/api/meal-plan/:goal', (req, res) => {
    const { goal } = req.params; // 'build muscle' or 'cut'
    
    if (goal !== 'build muscle' && goal !== 'cut') {
        res.status(400).json({ error: 'Goal must be "build muscle" or "cut"' });
        return;
    }

    const mealTypes = ['breakfast', 'lunch', 'dinner'];
    const days = 7;

    // Get all recipes for the goal
    db.all(
        'SELECT * FROM recipes WHERE goal = ?',
        [goal],
        (err, allRecipes) => {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }

            // Group recipes by meal type
            const recipesByMeal = {};
            mealTypes.forEach(type => {
                recipesByMeal[type] = allRecipes.filter(r => r.meal_type === type);
            });

            // Generate 7-day meal plan with random selection
            const mealPlan = [];
            for (let day = 1; day <= days; day++) {
                const dayMeals = { day };
                mealTypes.forEach(mealType => {
                    const available = recipesByMeal[mealType];
                    if (available && available.length > 0) {
                        // Use day number as seed for pseudo-random selection
                        const index = (day + mealType.charCodeAt(0)) % available.length;
                        dayMeals[mealType] = available[index];
                    } else {
                        dayMeals[mealType] = null;
                    }
                });
                mealPlan.push(dayMeals);
            }

            res.json(mealPlan);
        }
    );
});

app.post('/api/recipes', (req, res) => {
    const { user_id, name, description, ingredients, instructions, calories, protein, carbs, fats, meal_type, goal } = req.body;
    db.run(
        'INSERT INTO recipes (user_id, name, description, ingredients, instructions, calories, protein, carbs, fats, meal_type, goal) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [user_id, name, description, ingredients, instructions, calories, protein, carbs, fats, meal_type, goal],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Recipe created successfully' });
        }
    );
});

// Progress routes
app.get('/api/progress/:user_id', (req, res) => {
    const { user_id } = req.params;
    db.all(
        'SELECT * FROM progress WHERE user_id = ? ORDER BY date DESC',
        [user_id],
        (err, rows) => {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            res.json(rows);
        }
    );
});

app.post('/api/progress', (req, res) => {
    const { user_id, date, weight, body_fat, muscle_mass, measurements, notes } = req.body;
    db.run(
        'INSERT INTO progress (user_id, date, weight, body_fat, muscle_mass, measurements, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [user_id, date, weight, body_fat, muscle_mass, measurements, notes],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Progress entry created successfully' });
        }
    );
});

// Serve index.html for root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public_html', 'index.html'));
});

// Serve manifest.json
app.get('/manifest.json', (req, res) => {
    res.sendFile(path.join(__dirname, 'public_html', 'manifest.json'));
});

// Serve service worker
app.get('/sw.js', (req, res) => {
    res.sendFile(path.join(__dirname, 'public_html', 'sw.js'), {
        headers: { 'Content-Type': 'application/javascript' }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Database connection closed.');
        process.exit(0);
    });
});

