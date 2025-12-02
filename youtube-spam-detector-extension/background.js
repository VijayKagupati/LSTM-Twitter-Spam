// Background service worker for YouTube Spam Detector

// Listen for extension installation or update
chrome.runtime.onInstalled.addListener(() => {
    console.log('[YouTube Spam Detector] Extension installed');

    // Initialize storage - only autoAnalyze setting
    chrome.storage.local.get(['autoAnalyze'], (result) => {
        if (result.autoAnalyze === undefined) {
            chrome.storage.local.set({
                autoAnalyze: true
            });
        }
    });
});

// Handle messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    // Message handling for future use
    if (request.action === 'ping') {
        sendResponse({ status: 'ok' });
    }
});