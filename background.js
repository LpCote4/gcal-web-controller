// background.js - Background script for Chrome extension
// Manifest V3 Service Worker

let accessToken = null;
let blacklistedPlatforms = {};

// Default configuration
const DEFAULT_PLATFORMS = {
    'youtube': ['youtube.com', 'youtu.be', 'm.youtube.com'],
    'facebook': ['facebook.com', 'm.facebook.com', 'fb.com'],
    'instagram': ['instagram.com'],
    'tiktok': ['tiktok.com'],
    'twitter': ['twitter.com', 'x.com'],
    'reddit': ['reddit.com']
};

// Initialize the extension
chrome.runtime.onInstalled.addListener(() => {
    console.log('Google Calendar Addiction Controller installed');
    
    // Load default platforms if they don't exist
    chrome.storage.sync.get(['blacklistedPlatforms', 'redirectUrl'], (result) => {
        if (!result.blacklistedPlatforms) {
            chrome.storage.sync.set({ blacklistedPlatforms: DEFAULT_PLATFORMS });
            blacklistedPlatforms = DEFAULT_PLATFORMS;
        } else {
            blacklistedPlatforms = result.blacklistedPlatforms;
        }
        
        // Initialize redirect URL if not set
        if (!result.redirectUrl) {
            chrome.storage.sync.set({ redirectUrl: 'https://calendar.google.com/' });
        }
    });
    
    startCalendarChecking();
});

// Start up
chrome.runtime.onStartup.addListener(() => {
    loadStoredData();
    startCalendarChecking();
});

// Load stored data
function loadStoredData() {
    chrome.storage.sync.get(['blacklistedPlatforms'], (result) => {
        if (result.blacklistedPlatforms) {
            blacklistedPlatforms = result.blacklistedPlatforms;
        }
    });
}

// Google authentication - Chrome native
async function authenticate() {
    try {
        // Use Chrome's built-in identity API
        const token = await chrome.identity.getAuthToken({ 
            interactive: true
        });
        
        if (token) {
            accessToken = token;
            console.log('Chrome authentication successful');
            return token;
        } else {
            throw new Error('No access token received');
        }
    } catch (error) {
        console.error('Authentication error:', error);
        throw error;
    }
}

// Start calendar checking
function startCalendarChecking() {
    // Check every 60 seconds
    setInterval(checkCalendarEvents, 60000);
    
    // Initial check
    if (accessToken) {
        checkCalendarEvents();
    }
}

// Check Google Calendar events
async function checkCalendarEvents() {
    if (!accessToken) {
        return;
    }

    try {
        const now = new Date();
        const timeMin = now.toISOString();
        const timeMax = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();

        const response = await fetch(
            `https://www.googleapis.com/calendar/v3/calendars/primary/events?` +
            `timeMin=${encodeURIComponent(timeMin)}&` +
            `timeMax=${encodeURIComponent(timeMax)}&` +
            `singleEvents=true&` +
            `orderBy=startTime`,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!response.ok) {
            if (response.status === 401) {
                // Token expired, clear it
                accessToken = null;
                chrome.identity.removeCachedAuthToken({ token: accessToken });
                console.log('Access token expired');
                return;
            }
            throw new Error(`Calendar API error: ${response.status}`);
        }

        const data = await response.json();
        const currentEvents = data.items || [];

        // Update allowed domains based on current events
        updateAllowedDomains(currentEvents);

    } catch (error) {
        console.error('Calendar check error:', error);
    }
}

// Update allowed domains based on current events
function updateAllowedDomains(events) {
    const allowedDomains = new Set();
    const now = new Date();

    for (const event of events) {
        if (!event.start || !event.end || !event.summary) continue;

        const startTime = new Date(event.start.dateTime || event.start.date);
        const endTime = new Date(event.end.dateTime || event.end.date);

        // Check if event is currently active
        if (now >= startTime && now <= endTime) {
            const title = event.summary.toLowerCase();

            // Check if title matches any platform
            for (const [platformName, domains] of Object.entries(blacklistedPlatforms)) {
                if (title.includes(platformName.toLowerCase())) {
                    domains.forEach(domain => allowedDomains.add(domain));
                    console.log(`Unlocking ${platformName} due to calendar event: ${event.summary}`);
                }
            }
        }
    }

    // Store temporarily allowed domains
    chrome.storage.local.set({ 
        allowedDomains: Array.from(allowedDomains),
        lastCheck: Date.now()
    });
}

// Check if a domain is blocked
async function isDomainBlocked(domain, url) {
    return new Promise((resolve) => {
        // First check if domain is in blacklist
        let isBlacklisted = false;
        for (const domains of Object.values(blacklistedPlatforms)) {
            if (domains.some(d => domain.includes(d) || domain.endsWith(d))) {
                isBlacklisted = true;
                break;
            }
        }

        if (!isBlacklisted) {
            resolve(false);
            return;
        }

        // Check if temporarily allowed
        chrome.storage.local.get(['allowedDomains', 'lastCheck'], (result) => {
            const allowedDomains = result.allowedDomains || [];
            const lastCheck = result.lastCheck || 0;

            // If check is too old (more than 2 minutes), re-check calendar
            if (Date.now() - lastCheck > 2 * 60 * 1000) {
                checkCalendarEvents();
            }

            // Check if domain is temporarily allowed
            const isAllowed = allowedDomains.some(d => domain.includes(d) || domain.endsWith(d));
            resolve(!isAllowed); // blocked = !allowed
        });
    });
}

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    (async () => {
        try {
            if (request.action === 'checkBlocked') {
                const blocked = await isDomainBlocked(request.domain, request.url);
                
                // If blocked, check calendar immediately
                if (blocked) {
                    checkCalendarEvents();
                }
                
                sendResponse({ blocked });
                return;
            }
            
            if (request.action === 'getBlacklistedPlatforms') {
                sendResponse({ platforms: blacklistedPlatforms });
                return;
            }
            
            if (request.action === 'updateBlacklistedPlatforms') {
                blacklistedPlatforms = request.platforms;
                chrome.storage.sync.set({ blacklistedPlatforms });
                sendResponse({ success: true });
                return;
            }
            
            if (request.action === 'checkAuth') {
                sendResponse({ authenticated: !!accessToken });
                return;
            }
            
            if (request.action === 'authenticate') {
                try {
                    await authenticate();
                    startCalendarChecking();
                    sendResponse({ success: true });
                } catch (error) {
                    sendResponse({ success: false, error: error.message });
                }
                return;
            }
            
        } catch (error) {
            console.error('Error in onMessage:', error);
            sendResponse({ success: false, error: error.message });
        }
    })();
    
    return true; // Indicates we want to send a response asynchronously
});