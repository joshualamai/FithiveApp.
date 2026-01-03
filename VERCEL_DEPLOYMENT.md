# Vercel Deployment Guide for FitHive Gym

## Quick Setup Steps

### Step 1: Create vercel.json (Already Created ✅)

The `vercel.json` file is already in your project. It tells Vercel:
- How to build your Node.js server
- How to serve static files from `public_html`
- How to route API requests to your server

### Step 2: Deploy to Vercel

**Option A: Via Vercel Website (Easiest)**

1. Go to https://vercel.com
2. Sign up/Login (use GitHub)
3. Click **"New Project"**
4. Import your GitHub repository
5. Vercel will auto-detect settings

**What to fill in:**

#### Project Settings:
- **Framework Preset**: `Other` (or leave blank)
- **Root Directory**: `./` (leave as default)
- **Build Command**: Leave empty (or `npm install`)
- **Output Directory**: Leave empty
- **Install Command**: `npm install`

#### Environment Variables:
- **NODE_ENV**: `production` (optional, already in vercel.json)

#### Advanced Settings:
- **Node.js Version**: `24.x` (required by Vercel)

6. Click **"Deploy"**

**Option B: Via Vercel CLI**

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? (your account)
# - Link to existing project? No
# - Project name? fithive-gym
# - Directory? ./
# - Override settings? No
```

### Step 3: Important Notes

#### ⚠️ SQLite Database Limitation

**Vercel uses serverless functions** which means:
- Each API call might use a different server instance
- SQLite file storage is **ephemeral** (resets on each deployment)
- Data won't persist between deployments

**Solutions:**

1. **Use Vercel Postgres** (Recommended)
   - Go to your project → Storage → Create Database
   - Choose Postgres
   - Update your code to use Postgres instead of SQLite

2. **Use External Database**
   - Use a service like:
     - **Supabase** (free Postgres)
     - **PlanetScale** (free MySQL)
     - **MongoDB Atlas** (free MongoDB)
   - Update `server.js` to use the external database

3. **Use Vercel KV** (Redis)
   - For simple key-value storage
   - Good for sessions/cache

#### 📝 Update API URLs

After deployment, your app will be at: `https://your-app.vercel.app`

Update API URLs in your JavaScript files:
- `public_html/app.js`
- `public_html/profile.js`
- `public_html/diary.js`
- `public_html/recipes.js`
- `public_html/meal-plan.js`

Change from:
```javascript
const API_BASE = 'http://localhost:3000/api';
```

To:
```javascript
const API_BASE = 'https://your-app.vercel.app/api';
```

Or use environment variable:
```javascript
const API_BASE = window.location.origin + '/api';
```

### Step 4: Environment Variables (Optional)

If you add a database, set these in Vercel:
- Go to Project → Settings → Environment Variables
- Add your database connection strings

### Step 5: Test Your Deployment

1. Visit your Vercel URL
2. Test all features:
   - User registration/login
   - Workout browsing
   - Diary entries
   - Recipes
   - Meal plans

## Troubleshooting

### Issue: "Module not found"
**Solution**: Make sure `package.json` has all dependencies listed

### Issue: API routes not working
**Solution**: Check `vercel.json` routes configuration

### Issue: Database not persisting
**Solution**: Switch to Postgres or external database (see above)

### Issue: Static files not loading
**Solution**: Check that files are in `public_html/` folder

### Issue: CORS errors
**Solution**: Your server already has CORS enabled, should work

## Alternative: Use Vercel for Frontend Only

If you want to keep using SQLite, you can:

1. **Deploy backend to Railway/Render** (supports SQLite)
2. **Deploy frontend to Vercel**
3. **Update API URLs** to point to your backend

This gives you:
- ✅ Persistent SQLite database
- ✅ Fast static frontend on Vercel
- ✅ Free hosting for both

## Recommended Setup

For production, I recommend:

1. **Backend**: Railway or Render (better for SQLite)
2. **Frontend**: Vercel (fast CDN)
3. **Database**: External Postgres (if you need persistence)

Or use **Railway for everything** - it's simpler and supports your full stack.

## Next Steps

1. Deploy to Vercel using the steps above
2. Test your app
3. If database doesn't persist, switch to Postgres or external DB
4. Update API URLs if needed
5. Share your app URL!

Need help with any step? Let me know!

