// popup.js - Popup script for managing the blacklist
// Chrome Extension compatible

let platforms = {};
let editingPlatform = null;

// DOM Elements
const authStatus = document.getElementById('authStatus');
const authBtn = document.getElementById('authBtn');
const platformList = document.getElementById('platformList');
const addForm = document.getElementById('addForm');
const addBtn = document.getElementById('addBtn');
const optionsBtn = document.getElementById('optionsBtn');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const platformName = document.getElementById('platformName');
const platformDomains = document.getElementById('platformDomains');

// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    loadPlatforms();
    setupEventListeners();
});

// Check authentication status
async function checkAuthStatus() {
    try {
        const response = await chrome.runtime.sendMessage({ action: 'checkAuth' });
        if (response.authenticated) {
            authStatus.textContent = '✅ Connected to Google Calendar';
            authStatus.className = 'auth-status connected';
            authBtn.style.display = 'none';
        } else {
            authStatus.textContent = '❌ Not connected to Google Calendar';
            authStatus.className = 'auth-status disconnected';
            authBtn.style.display = 'block';
        }
    } catch (error) {
        console.error('Error checking authentication:', error);
        authStatus.textContent = '❌ Error checking authentication';
        authStatus.className = 'auth-status disconnected';
        authBtn.style.display = 'block';
    }
}

// Load blacklisted platforms
async function loadPlatforms() {
    try {
        const response = await chrome.runtime.sendMessage({ action: 'getBlacklistedPlatforms' });
        if (response && response.platforms) {
            platforms = response.platforms;
            renderPlatforms();
        }
    } catch (error) {
        console.error('Error loading platforms:', error);
    }
}

// Render platforms list
function renderPlatforms() {
    platformList.innerHTML = '';
    
    Object.entries(platforms).forEach(([name, domains]) => {
        const platformItem = document.createElement('div');
        platformItem.className = 'platform-item';
        
        platformItem.innerHTML = `
            <div>
                <div class="platform-name">${name}</div>
                <div class="platform-domains">${domains.join(', ')}</div>
            </div>
            <div class="platform-actions">
                <button class="btn btn-edit" onclick="editPlatform('${name}')">Edit</button>
                <button class="btn btn-delete" onclick="deletePlatform('${name}')">Delete</button>
            </div>
        `;
        
        platformList.appendChild(platformItem);
    });
}

// Authenticate with Google Calendar
async function authenticate() {
    try {
        authBtn.textContent = 'Connecting...';
        authBtn.disabled = true;
        
        const response = await chrome.runtime.sendMessage({ action: 'authenticate' });
        
        if (response.success) {
            checkAuthStatus();
        } else {
            alert('Authentication failed: ' + (response.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Authentication error:', error);
        alert('Authentication error: ' + error.message);
    } finally {
        authBtn.textContent = 'Connect to Google Calendar';
        authBtn.disabled = false;
    }
}

// Add new platform
function showAddForm() {
    editingPlatform = null;
    platformName.value = '';
    platformDomains.value = '';
    addForm.style.display = 'block';
    addBtn.style.display = 'none';
    platformName.focus();
}

// Edit existing platform
function editPlatform(name) {
    editingPlatform = name;
    platformName.value = name;
    platformDomains.value = platforms[name].join(', ');
    addForm.style.display = 'block';
    addBtn.style.display = 'none';
    platformName.focus();
}

// Save platform
async function savePlatform() {
    const name = platformName.value.trim().toLowerCase();
    const domainsText = platformDomains.value.trim();
    
    if (!name || !domainsText) {
        alert('Please fill in both fields');
        return;
    }
    
    const domains = domainsText.split(',').map(d => d.trim()).filter(d => d);
    
    if (domains.length === 0) {
        alert('Please enter at least one domain');
        return;
    }
    
    // Remove old platform if editing
    if (editingPlatform && editingPlatform !== name) {
        delete platforms[editingPlatform];
    }
    
    platforms[name] = domains;
    
    try {
        await chrome.runtime.sendMessage({ 
            action: 'updateBlacklistedPlatforms', 
            platforms: platforms 
        });
        
        renderPlatforms();
        hideAddForm();
    } catch (error) {
        console.error('Error saving platform:', error);
        alert('Error saving platform');
    }
}

// Delete platform
async function deletePlatform(name) {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
        delete platforms[name];
        
        try {
            await chrome.runtime.sendMessage({ 
                action: 'updateBlacklistedPlatforms', 
                platforms: platforms 
            });
            
            renderPlatforms();
        } catch (error) {
            console.error('Error deleting platform:', error);
            alert('Error deleting platform');
        }
    }
}

// Hide add form
function hideAddForm() {
    addForm.style.display = 'none';
    addBtn.style.display = 'block';
    editingPlatform = null;
}

// Open options page
function openOptions() {
    chrome.runtime.openOptionsPage();
}

// Setup event listeners
function setupEventListeners() {
    authBtn.addEventListener('click', authenticate);
    addBtn.addEventListener('click', showAddForm);
    saveBtn.addEventListener('click', savePlatform);
    cancelBtn.addEventListener('click', hideAddForm);
    optionsBtn.addEventListener('click', openOptions);
    
    // Enter key to save
    platformName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            savePlatform();
        }
    });
    
    platformDomains.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            savePlatform();
        }
    });
}