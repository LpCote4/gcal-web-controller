# Google Calendar Addiction Controller 🚀

A Chrome extension that lets you control access to websites through your Google Calendar. Perfect for improving your productivity by temporarily blocking distracting sites!

## ✨ Features

- **Customizable blacklist**: Easily add, edit and remove web platforms
- **Google Calendar integration**: Automatically unlocks sites based on your calendar events
- **Precise time control**: Dynamic unlocking based on your calendar schedule
- **Intuitive interface**: Simple popup to manage your restrictions
- **Real-time verification**: Checks every minute and on each blocked page visit

## 🚀 Quick Installation

### Prerequisites
- Google Chrome
- A Google account with Google Calendar

### Installation Steps

1. **Clone or download** this repository
2. **Follow the Google configuration** (see section below)
3. **Load the extension** in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the extension folder

## 🔧 Google Calendar API Configuration

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Give it a name (e.g.: "Google Calendar Addiction Controller")

### 2. Enable Google Calendar API

1. In your project, go to **"APIs & Services" > "Library"**
2. Search for **"Google Calendar API"**
3. Click on it and press **"Enable"**

### 3. Create OAuth Credentials

1. Go to **"APIs & Services" > "Credentials"**
2. Click on **"Create credentials" > "OAuth 2.0 Client ID"**
3. **If prompted to configure OAuth consent screen**:
   - Select **"External"** as User Type
   - Click **"Create"**
   - Fill in the required fields:
     - **App name**: "Google Calendar Addiction Controller"
     - **User support email**: select your email from dropdown
     - **Developer contact information**: enter your email
   - Click **"Save and continue"** through all steps
4. **Choose application type**: Select **"Chrome App"** or **"Web application"**
5. **Configure the OAuth client**:
   - **Name**: "Google Calendar Addiction Controller Extension"
   - **Authorized JavaScript origins**: `chrome-extension://EXTENSION_ID` (you'll get this after loading the extension)
   - **Authorized redirect URIs**: Leave empty for Chrome extensions

> ⚠️ **Note**: You'll need to update your Client ID in the manifest.json file after creating the OAuth credentials.

### 4. Configure the Extension

1. Copy your **Client ID** from Google Cloud Console
2. Open the `manifest.json` file
3. Replace the client_id in the oauth2 section with your real Client ID
4. Reload the extension in Chrome
5. Test the connection via the extension popup

## 📱 Usage

### Managing the Blacklist

1. **Click on the extension icon** in the toolbar
2. **Add platforms** with the "Add Platform" button
3. **Edit or delete** existing platforms

### Temporary Unlocking

1. **Open Google Calendar**
2. **Create an event** with the platform name in the title
3. **Examples**:
   - "YouTube break" → unlocks YouTube
   - "Watch Netflix" → unlocks Netflix
   - "youtube time" → unlocks YouTube
4. **Set start and end time**
5. **The platform will be automatically unlocked** during that period!

### Pre-configured Platforms

The extension includes these platforms by default:
- **YouTube**: `youtube.com`, `youtu.be`, `m.youtube.com`
- **Facebook**: `facebook.com`, `m.facebook.com`, `fb.com`
- **Instagram**: `instagram.com`
- **TikTok**: `tiktok.com`
- **Twitter/X**: `twitter.com`, `x.com`
- **Reddit**: `reddit.com`

### Configuring the Redirect Page

When a blocked site is accessed, you can choose where to be redirected:

1. **Open the extension settings** (click the extension icon → Settings)
2. **Choose a redirect option**:
   - **Google Calendar** (default) - Opens your Google Calendar at https://calendar.google.com/
   - **Custom URL** - Enter any URL of your choice (e.g., your productivity app, a motivational page, etc.)
3. **Click "Save Configuration"** to apply your choice

The blocked page shows:
- A friendly notification that the site is blocked
- A 5-second countdown before automatic redirect
- Buttons to redirect immediately or go back
- A helpful tip on how to unblock sites using calendar events

## 🛠️ Technical Overview

### Architecture
- **`manifest.json`**: Extension configuration
- **`background.js`**: Authentication and calendar checking
- **`content.js`**: Page interception and redirection
- **`popup.html/js`**: Blacklist management interface
- **`options.html/js`**: Configuration and help page

### Unlocking Logic
1. ⏰ Automatic check every **60 seconds**
2. 🔍 Additional check on each **blocked page visit**
3. 📅 Analysis of Google Calendar events **for the next 24h**
4. ✅ Unlock if a **current** event contains the platform name

## 🔒 Permissions

This extension requires the following permissions:
- **`storage`**: Save your blacklist preferences
- **`https://www.googleapis.com/*`**: Access to Google Calendar API
- **`https://accounts.google.com/*`**: Google OAuth authentication
- **`tabs`**, **`activeTab`**: Detect visited pages
- **`webRequest`**, **`webRequestBlocking`**: Intercept and redirect pages
- **`<all_urls>`**: Monitor all web pages

## 🐛 Troubleshooting

### Common Issues

**❌ Authentication Error**
- Check that the Client ID is correct in `config.js`
- Make sure the extension ID in Google Cloud matches

**❌ No Unlocking**
- The platform name must be in the event **title**
- Check that the event is **currently active**
- Names are **case insensitive**

**❌ Extension Not Working**
- Reload the extension after modifying `config.js`
- Check Firefox console for errors

### Support and Contribution

🐛 **Report a bug**: Create an issue on GitHub
💡 **Suggest a feature**: Open a discussion
🤝 **Contribute**: Pull requests are welcome!

## 📜 License

This project is under the MIT license. See the `LICENSE` file for more details.

## 🎉 Credits

Developed with ❤️ to improve everyone's productivity!

---

**⭐ If this extension helps you, don't hesitate to give it a star!**