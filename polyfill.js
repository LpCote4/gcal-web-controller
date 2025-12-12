// polyfill.js - Polyfill pour compatibilité Chrome/Firefox
// Ce fichier assure la compatibilité entre les APIs Chrome et Firefox

// Polyfill pour Firefox - utilise 'browser' au lieu de 'chrome'
if (typeof browser !== 'undefined') {
    // Firefox utilise des promises
    window.chrome = {
        runtime: {
            sendMessage: (message) => browser.runtime.sendMessage(message),
            onMessage: {
                addListener: (callback) => {
                    browser.runtime.onMessage.addListener((request, sender) => {
                        // Convertir la réponse promise en callback pour compatibilité
                        const response = callback(request, sender);
                        return response;
                    });
                }
            },
            onInstalled: browser.runtime.onInstalled,
            onStartup: browser.runtime.onStartup,
            onSuspend: browser.runtime.onSuspend,
            openOptionsPage: () => browser.runtime.openOptionsPage(),
            id: browser.runtime.id
        },
        storage: {
            sync: {
                get: (keys) => browser.storage.sync.get(keys),
                set: (items) => browser.storage.sync.set(items)
            },
            local: {
                get: (keys) => browser.storage.local.get(keys),
                set: (items) => browser.storage.local.set(items)
            }
        },
        identity: {
            getAuthToken: (options) => browser.identity.getAuthToken(options)
        }
    };
} else if (typeof chrome !== 'undefined') {
    // Chrome - convertir les callbacks en promises pour uniformité
    window.browser = {
        runtime: {
            sendMessage: (message) => new Promise((resolve) => {
                chrome.runtime.sendMessage(message, resolve);
            }),
            onMessage: chrome.runtime.onMessage,
            onInstalled: chrome.runtime.onInstalled,
            onStartup: chrome.runtime.onStartup,
            onSuspend: chrome.runtime.onSuspend,
            openOptionsPage: () => chrome.runtime.openOptionsPage(),
            id: chrome.runtime.id
        },
        storage: {
            sync: {
                get: (keys) => new Promise((resolve) => {
                    chrome.storage.sync.get(keys, resolve);
                }),
                set: (items) => new Promise((resolve) => {
                    chrome.storage.sync.set(items, resolve);
                })
            },
            local: {
                get: (keys) => new Promise((resolve) => {
                    chrome.storage.local.get(keys, resolve);
                }),
                set: (items) => new Promise((resolve) => {
                    chrome.storage.local.set(items, resolve);
                })
            }
        },
        identity: {
            getAuthToken: (options) => new Promise((resolve, reject) => {
                chrome.identity.getAuthToken(options, (token) => {
                    if (chrome.runtime.lastError) {
                        reject(chrome.runtime.lastError);
                    } else {
                        resolve(token);
                    }
                });
            })
        }
    };
}