// Configuration
const API_URL = 'http://localhost:5000/api/predict';
const DEBOUNCE_DELAY = 1000; // Increased to 1 second to reduce spam

// Keep track of analyzed comments to avoid duplicate requests
const analyzedComments = new WeakSet();
const analyzingComments = new WeakSet(); // Track comments currently being analyzed

/**
 * Sends comment text to Flask API for spam classification
 */
async function classifyComment(text) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text: text })
        });

        if (!response.ok) {
            throw new Error(`API returned status ${response.status}`);
        }

        const data = await response.json();
        return {
            label: data.label,
            probability: data.probability,
            confidence: data.confidence
        };
    } catch (error) {
        console.error('[YouTube Spam Detector] API Error:', error);
        return { error: error.message };
    }
}

/**
 * Creates a pill-shaped badge showing the classification result
 */
function createSpamBadge(classification) {
    const badge = document.createElement('div');
    badge.className = 'yt-spam-badge';

    const isSpam = classification.label === 'spam';
    const confidence = Math.round(classification.probability * 100);

    badge.classList.add(isSpam ? 'spam' : 'not-spam');
    badge.setAttribute('title', `Confidence: ${confidence}% (Raw: ${classification.probability.toFixed(3)})`);

    const icon = isSpam ? '⚠️' : '✓';
    const text = isSpam ? 'Likely spam' : 'Likely not spam';

    badge.innerHTML = `${icon} ${text}`;
    return badge;
}

/**
 * Creates a loading badge while waiting for API response
 */
function createLoadingBadge() {
    const badge = document.createElement('div');
    badge.className = 'yt-spam-badge loading';
    badge.innerHTML = '⏳ Analyzing...';
    return badge;
}

/**
 * Extracts text content from a comment element
 */
function extractCommentText(commentElement) {
    // Find the comment text in ytd-comment-view-model > yt-attributed-string#content-text
    const textElement = commentElement.querySelector('#content-text');
    if (textElement) {
        return textElement.textContent.trim();
    }
    return '';
}

/**
 * Finds or creates the container for the spam badge
 */
function getOrCreateBadgeContainer(commentElement) {
    // Look for existing badge container
    let container = commentElement.querySelector('.yt-spam-badge-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'yt-spam-badge-container';

        // Insert after the author text (in the header area)
        // Structure: ytd-comment-view-model > #body > #main > #header > #header-author
        const headerAuthor = commentElement.querySelector('#header-author');
        if (headerAuthor) {
            headerAuthor.appendChild(container);
        } else {
            // Fallback: append to the comment element
            commentElement.appendChild(container);
        }
    }
    return container;
}/**
 * Analyzes a single comment and adds the spam badge
 */
async function analyzeComment(commentElement) {
    // Skip if already analyzed or currently analyzing
    if (analyzedComments.has(commentElement) || analyzingComments.has(commentElement)) {
        return;
    }
    analyzingComments.add(commentElement);

    const container = getOrCreateBadgeContainer(commentElement);

    // Clear existing badges
    const existingBadge = container.querySelector('.yt-spam-badge');
    if (existingBadge) {
        existingBadge.remove();
    }

    // Show loading state
    const loadingBadge = createLoadingBadge();
    container.appendChild(loadingBadge);

    // Extract comment text
    const commentText = extractCommentText(commentElement);

    if (!commentText) {
        loadingBadge.remove();
        return;
    }

    // Classify comment
    const result = await classifyComment(commentText);
    loadingBadge.remove();
    analyzingComments.delete(commentElement);
    analyzedComments.add(commentElement);

    if (result.error) {
        const errorBadge = document.createElement('div');
        errorBadge.className = 'yt-spam-badge error';
        errorBadge.innerHTML = '❌ API unavailable';
        errorBadge.setAttribute('title', result.error);
        container.appendChild(errorBadge);
    } else {
        console.log(`[Spam Detector] Label: ${result.label}, Prob: ${result.probability.toFixed(3)}, Text: "${commentText.substring(0, 50)}..."`);
        const badge = createSpamBadge(result);
        container.appendChild(badge);
    }
}

/**
 * Debounced function to handle DOM mutations
 */
let mutationTimeout;
function handleMutations() {
    clearTimeout(mutationTimeout);
    mutationTimeout = setTimeout(() => {
        scanForComments();
    }, DEBOUNCE_DELAY);
}

/**
 * Scans the page for YouTube comments and attaches hover listeners
 */
function scanForComments() {
    // YouTube comments - use proper selector for the comment element
    const commentElements = document.querySelectorAll('ytd-comment-view-model');

    commentElements.forEach(comment => {
        // Skip if already has hover listener
        if (comment.hasAttribute('data-spam-detector-attached')) {
            return;
        }
        comment.setAttribute('data-spam-detector-attached', 'true');

        // Add hover listener
        comment.addEventListener('mouseenter', () => {
            if (!analyzedComments.has(comment) && !analyzingComments.has(comment)) {
                analyzeComment(comment);
            }
        });
    });
}

/**
 * Sets up a Mutation Observer to detect new comments
 */
function observeComments() {
    const config = {
        childList: true,
        subtree: true,
        attributes: false
    };

    const observer = new MutationObserver(handleMutations);
    observer.observe(document.body, config);

    // Scan for comments when page loads
    setTimeout(scanForComments, 500);
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'analyze_current_page') {
        scanForComments();
        sendResponse({ status: 'scanning' });
    }
});

// Start observing when the script loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observeComments);
} else {
    observeComments();
}

console.log('[YouTube Spam Detector] Content script loaded');
