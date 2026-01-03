# Capacitor Setup Guide for FitHive Gym

This guide will help you convert your web app into a native iOS app using Capacitor.

## Prerequisites

- Node.js installed
- Mac computer (required for iOS development)
- Xcode installed (from Mac App Store)
- Apple Developer account ($99/year) - for App Store submission

## Step-by-Step Setup

### 1. Install Capacitor

```bash
npm install @capacitor/core @capacitor/cli @capacitor/ios
```

### 2. Initialize Capacitor

```bash
npx cap init
```

When prompted, enter:
- **App name**: `FitHive Gym`
- **App ID**: `com.fithive.gym` (or use your domain like `com.yourname.fithive`)
- **Web dir**: `public_html`

### 3. Add iOS Platform

```bash
npx cap add ios
```

### 4. Update capacitor.config.json

Edit `capacitor.config.json` to configure your app:

```json
{
  "appId": "com.fithive.gym",
  "appName": "FitHive Gym",
  "webDir": "public_html",
  "server": {
    "url": "http://localhost:3000",
    "cleartext": true
  },
  "ios": {
    "contentInset": "automatic"
  }
}
```

### 5. Update API URLs for Mobile

Since the app will run on a device, update API URLs in your JavaScript files:

**Option A: Use your deployed server URL**
```javascript
// In app.js, profile.js, diary.js, recipes.js, meal-plan.js
const API_BASE = 'https://your-deployed-app.herokuapp.com/api';
```

**Option B: Use Capacitor HTTP Plugin (Recommended)**

First install the plugin:
```bash
npm install @capacitor/http
```

Then update your API calls to use the plugin instead of fetch.

### 6. Sync Web Assets

```bash
npx cap sync
```

This copies your web files to the native project.

### 7. Open in Xcode

```bash
npx cap open ios
```

This opens your project in Xcode.

### 8. Configure Signing in Xcode

1. Select your project in Xcode
2. Go to "Signing & Capabilities"
3. Select your team (Apple Developer account)
4. Xcode will automatically manage provisioning

### 9. Build and Run

- Click the Play button in Xcode to build and run
- Choose a simulator or connected device
- Your app will launch!

### 10. Build for App Store

1. In Xcode, select "Any iOS Device" as target
2. Go to Product > Archive
3. Once archived, click "Distribute App"
4. Follow the wizard to submit to App Store

## Updating Your App

Whenever you make changes to your web code:

1. Make your changes
2. Run `npx cap sync` to copy files
3. Open in Xcode: `npx cap open ios`
4. Build and test

## Adding Native Features

Capacitor allows you to access native device features:

### Camera
```bash
npm install @capacitor/camera
```

### Notifications
```bash
npm install @capacitor/local-notifications
```

### Storage
```bash
npm install @capacitor/preferences
```

## Troubleshooting

**Issue**: "Module not found" errors
- Solution: Run `npm install` then `npx cap sync`

**Issue**: API calls not working
- Solution: Update API_BASE URLs or use Capacitor HTTP plugin

**Issue**: Icons not showing
- Solution: Ensure icons are in `public_html/` and run `npx cap sync`

**Issue**: Build errors in Xcode
- Solution: Clean build folder (Cmd+Shift+K) and rebuild

## Next Steps

1. Test on a real device
2. Add app icons and splash screens
3. Configure app permissions
4. Submit to App Store

For more help, visit: https://capacitorjs.com/docs

