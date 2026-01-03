/**
 * Helper script to prepare files for GitHub Pages deployment
 * Copies public_html files to a dist folder for deployment
 */

const fs = require('fs');
const path = require('path');

const sourceDir = path.join(__dirname, '..', 'public_html');
const distDir = path.join(__dirname, '..', 'dist');

console.log('Preparing files for GitHub Pages...');

// Create dist directory
if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
}

// Copy all files from public_html to dist
function copyRecursive(src, dest) {
    const entries = fs.readdirSync(src, { withFileTypes: true });
    
    for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        
        if (entry.isDirectory()) {
            fs.mkdirSync(destPath, { recursive: true });
            copyRecursive(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
            console.log(`Copied: ${entry.name}`);
        }
    }
}

try {
    copyRecursive(sourceDir, distDir);
    console.log('\n✓ Files ready for GitHub Pages deployment!');
    console.log('  Next steps:');
    console.log('  1. Update API_BASE in all JS files to point to your backend');
    console.log('  2. Commit and push to GitHub');
    console.log('  3. Enable GitHub Pages in repository settings');
} catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
}

