// options.js - Script pour la page d'options/configuration
// Compatible Chrome/Firefox

// Éléments DOM
const authStatus = document.getElementById('authStatus');
const statusMessage = document.getElementById('statusMessage');
const authBtn = document.getElementById('authBtn');
const refreshBtn = document.getElementById('refreshBtn');
const successMessage = document.getElementById('successMessage');
const extensionOrigin = document.getElementById('extensionOrigin');
const redirectUri = document.getElementById('redirectUri');

// Éléments de redirection
const redirectForm = document.getElementById('redirectForm');
const redirectChoice = document.querySelectorAll('input[name="redirectChoice"]');
const customUrlSection = document.getElementById('customUrlSection');
const customUrl = document.getElementById('customUrl');
const saveRedirectBtn = document.getElementById('saveRedirectBtn');
const redirectMessage = document.getElementById('redirectMessage');

// Initialiser la page
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    updateExtensionUrls();
    setupEventListeners();
    loadRedirectConfig();
});

// Mettre à jour les URLs avec l'ID de l'extension
function updateExtensionUrls() {
    // Pour Firefox, l'ID de l'extension est différent
    // On utilise un placeholder pour l'instant
    const extensionId = 'VOTRE_EXTENSION_ID';
    
    // Récupérer l'ID réel de l'extension si possible
    if (chrome.runtime && chrome.runtime.id) {
        const realId = chrome.runtime.id;
        extensionOrigin.textContent = `chrome-extension://${realId}`;
        redirectUri.textContent = `https://${realId}.chromiumapp.org/`;
    } else {
        extensionOrigin.textContent = `chrome-extension://${extensionId}`;
        redirectUri.textContent = `https://${extensionId}.chromiumapp.org/`;
    }
}

// Configurer les écouteurs d'événements
function setupEventListeners() {
    authBtn.addEventListener('click', authenticate);
    refreshBtn.addEventListener('click', checkAuthStatus);
    
    // Écouteurs pour la redirection
    redirectChoice.forEach(radio => {
        radio.addEventListener('change', (e) => {
            customUrlSection.style.display = e.target.value === 'custom' ? 'block' : 'none';
        });
    });
    
    saveRedirectBtn.addEventListener('click', saveRedirectConfig);
}

// Charger la configuration de redirection
function loadRedirectConfig() {
    chrome.storage.sync.get(['redirectUrl'], (result) => {
        if (result.redirectUrl && result.redirectUrl !== 'https://calendar.google.com/') {
            // URL personnalisée
            document.querySelector('input[value="custom"]').checked = true;
            customUrl.value = result.redirectUrl;
            customUrlSection.style.display = 'block';
        } else {
            // Calendrier Google (par défaut)
            document.querySelector('input[value="calendar"]').checked = true;
            customUrlSection.style.display = 'none';
        }
    });
}

// Enregistrer la configuration de redirection
function saveRedirectConfig() {
    const choice = document.querySelector('input[name="redirectChoice"]:checked').value;
    let redirectUrl = 'https://calendar.google.com/';
    
    if (choice === 'custom') {
        const url = customUrl.value.trim();
        if (!url) {
            alert('Veuillez entrer une URL');
            return;
        }
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            alert('L\'URL doit commencer par http:// ou https://');
            return;
        }
        redirectUrl = url;
    }
    
    chrome.storage.sync.set({ redirectUrl }, () => {
        // Afficher le message de confirmation
        redirectMessage.style.display = 'inline';
        redirectMessage.textContent = '✓ Configuration enregistrée';
        
        setTimeout(() => {
            redirectMessage.style.display = 'none';
        }, 3000);
    });
}

// Vérifier le statut d'authentification
async function checkAuthStatus() {
    refreshBtn.disabled = true;
    refreshBtn.textContent = 'Vérification...';
    
    try {
        const response = await chrome.runtime.sendMessage({ action: 'checkAuth' });
        
        if (response && response.authenticated) {
            authStatus.textContent = '✅ Connecté à Google Calendar';
            authStatus.className = 'status connected';
            statusMessage.textContent = 'Votre extension est correctement configurée et connectée à Google Calendar.';
            authBtn.style.display = 'none';
            successMessage.style.display = 'block';
        } else {
            authStatus.textContent = '❌ Non connecté à Google Calendar';
            authStatus.className = 'status disconnected';
            statusMessage.textContent = 'Vous devez configurer l\'accès à Google Calendar pour utiliser cette extension.';
            authBtn.style.display = 'inline-block';
            successMessage.style.display = 'none';
        }
    } catch (error) {
        console.error('Erreur lors de la vérification:', error);
        authStatus.textContent = '❌ Erreur de vérification';
        authStatus.className = 'status disconnected';
        statusMessage.textContent = 'Erreur lors de la vérification de l\'authentification.';
    } finally {
        refreshBtn.disabled = false;
        refreshBtn.textContent = 'Actualiser le statut';
    }
}

// Authentification Google
async function authenticate() {
    authBtn.disabled = true;
    authBtn.textContent = 'Connexion en cours...';
    
    try {
        const response = await chrome.runtime.sendMessage({ action: 'authenticate' });
        
        if (response && response.success) {
            checkAuthStatus();
        } else {
            alert('Erreur de connexion: ' + (response.error || 'Erreur inconnue. Vérifiez la configuration dans manifest.json'));
        }
    } catch (error) {
        console.error('Erreur d\'authentification:', error);
        alert('Erreur de connexion: ' + error.message);
    } finally {
        authBtn.disabled = false;
        authBtn.textContent = 'Se connecter maintenant';
    }
}

// Copier du texte dans le presse-papiers
function copyToClipboard(elementId) {
    const text = document.getElementById(elementId).textContent;
    navigator.clipboard.writeText(text).then(() => {
        // Feedback visuel
        const button = event.target;
        const originalText = button.textContent;
        button.textContent = 'Copié!';
        button.style.background = '#28a745';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
        }, 2000);
    }).catch(err => {
        console.error('Erreur lors de la copie:', err);
        // Fallback pour les navigateurs plus anciens
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        
        const button = event.target;
        button.textContent = 'Copié!';
        setTimeout(() => button.textContent = 'Copier', 2000);
    });
}

// Rendre la fonction globale pour les boutons HTML
window.copyToClipboard = copyToClipboard;