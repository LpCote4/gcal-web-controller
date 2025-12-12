// content.js - Content script for blocking pages
// Chrome Extension compatible

// Check if current page should be blocked
(async function() {
    try {
        const domain = window.location.hostname;
        const url = window.location.href;
        
        // Send message to background script to check if blocked
        const response = await chrome.runtime.sendMessage({
            action: 'checkBlocked',
            domain: domain,
            url: url
        });
        
        if (response && response.blocked) {
            // Redirect to blocked page
            const blockedPageUrl = chrome.runtime.getURL('blocked.html') + 
                                 '?domain=' + encodeURIComponent(domain) +
                                 '&url=' + encodeURIComponent(url);
            
            window.location.replace(blockedPageUrl);
        }
    } catch (error) {
        console.error('Content script error:', error);
    }
})();