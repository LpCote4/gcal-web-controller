// blocked.js - Script for the blocked page
// Chrome Extension compatible

let redirectUrl = 'https://calendar.google.com/';
let countdownSeconds = 5;

document.addEventListener('DOMContentLoaded', () => {
    // Get parameters from URL
    const params = new URLSearchParams(window.location.search);
    const blockedDomain = params.get('domain') || 'exemple.com';
    
    // Display the blocked domain
    document.getElementById('blockedDomain').textContent = blockedDomain;
    
    // Get redirect URL from extension storage
    chrome.storage.sync.get(['redirectUrl'], (result) => {
        if (result.redirectUrl) {
            redirectUrl = result.redirectUrl;
        }
        
        // Start countdown
        startCountdown();
    });
});

// Start the countdown timer
function startCountdown() {
    const countdownElement = document.getElementById('countdown');
    const timerMessage = document.getElementById('timerMessage');
    
    const interval = setInterval(() => {
        countdownSeconds--;
        countdownElement.textContent = countdownSeconds;
        
        if (countdownSeconds <= 0) {
            clearInterval(interval);
            redirect();
        }
    }, 1000);
}

// Redirect to calendar
function redirect() {
    window.location.href = redirectUrl;
}

// Go back to previous page
function goBack() {
    window.history.back();
}
