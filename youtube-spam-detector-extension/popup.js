// Popup script for YouTube Spam Detector

const API_URL = 'http://localhost:5000/api/predict';

/**
 * Check if the Flask API is reachable (without making a prediction)
 */
async function checkApiConnection() {
    try {
        const response = await fetch('http://localhost:5000/', {
            method: 'GET',
            timeout: 2000
        });
        return response.ok;
    } catch (error) {
        // API is not reachable
        return false;
    }
}

/**
 * Update the API status display
 */
async function updateApiStatus() {
    const statusElement = document.getElementById('apiStatus');
    const statusDetails = document.getElementById('apiStatusDetails');
    const isConnected = await checkApiConnection();

    if (isConnected) {
        statusElement.className = 'status connected';
        statusElement.innerHTML = '<span class="status-indicator"></span><span>API Connected ✓</span>';
        statusDetails.textContent = 'Flask API is running';
    } else {
        statusElement.className = 'status disconnected';
        statusElement.innerHTML = '<span class="status-indicator"></span><span>API Disconnected</span>';
        statusDetails.textContent = 'Make sure Flask API is running on localhost:5000';
    }
}

/**
 * Load statistics from storage
 */
async function loadStats() {
    // Stats removed - extension only analyzes on hover
}

/**
 * Save statistics to storage
 */
async function saveStats(spamCount, cleanCount) {
    // Stats disabled - extension only analyzes on hover
}

/**
 * Load settings from storage
 */
async function loadSettings() {
    const settings = await chrome.storage.local.get(['autoAnalyze']);
    const autoAnalyze = settings.autoAnalyze !== false; // Default to true

    const toggle = document.getElementById('autoAnalyzeToggle');
    if (autoAnalyze) {
        toggle.classList.add('active');
    } else {
        toggle.classList.remove('active');
    }
}

/**
 * Toggle auto-analyze setting
 */
async function toggleAutoAnalyze() {
    const toggle = document.getElementById('autoAnalyzeToggle');
    const isActive = toggle.classList.contains('active');
    const newState = !isActive;

    if (newState) {
        toggle.classList.add('active');
    } else {
        toggle.classList.remove('active');
    }

    await chrome.storage.local.set({ autoAnalyze: newState });
}

/**
 * Send message to content script to analyze current page
 */
async function analyzeCurrentPage() {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });

    if (tabs[0]) {
        try {
            await chrome.tabs.sendMessage(tabs[0].id, { action: 'analyze_current_page' });
        } catch (error) {
            console.error('Error sending message to content script:', error);
            alert('Could not analyze page. Are you on YouTube?');
        }
    }
}

/**
 * Clear all statistics
 */
async function clearStats() {
    if (confirm('Clear all statistics?')) {
        await saveStats(0, 0);
        document.getElementById('spamCount').textContent = '0';
        document.getElementById('cleanCount').textContent = '0';
    }
}

// Event listeners
document.getElementById('analyzeBtn').addEventListener('click', analyzeCurrentPage);
document.getElementById('clearBtn').addEventListener('click', () => {
    alert('Stats disabled - extension only analyzes on hover');
});
document.getElementById('autoAnalyzeToggle').addEventListener('click', toggleAutoAnalyze);

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
    await updateApiStatus();
    await loadStats();
    await loadSettings();

    // Refresh API status every 3 seconds
    setInterval(updateApiStatus, 3000);
});
