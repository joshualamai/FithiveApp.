/**
 * Helper script to update API URLs for mobile deployment
 * 
 * Instructions:
 * 1. Replace YOUR_SERVER_URL with your actual server URL
 * 2. Run this script: node update-api-urls.js
 * 3. Or manually update API_BASE in each JS file
 */

const fs = require('fs');
const path = require('path');

// Configuration
const NEW_API_URL = 'https://your-deployed-app.herokuapp.com/api'; // Change this!
const FILES_TO_UPDATE = [
    'public_html/app.js',
    'public_html/profile.js',
    'public_html/diary.js',
    'public_html/recipes.js',
    'public_html/meal-plan.js'
];

console.log('Updating API URLs to:', NEW_API_URL);

FILES_TO_UPDATE.forEach(filePath => {
    const fullPath = path.join(__dirname, '..', filePath);
    
    if (fs.existsSync(fullPath)) {
        let content = fs.readFileSync(fullPath, 'utf8');
        const oldPattern = /const API_BASE = ['"](.*?)['"]/;
        
        if (oldPattern.test(content)) {
            content = content.replace(oldPattern, `const API_BASE = '${NEW_API_URL}'`);
            fs.writeFileSync(fullPath, content, 'utf8');
            console.log(`✓ Updated ${filePath}`);
        } else {
            console.log(`⚠ Pattern not found in ${filePath}`);
        }
    } else {
        console.log(`✗ File not found: ${filePath}`);
    }
});

console.log('\nDone! Remember to update NEW_API_URL in this script with your actual server URL.');

