# YouTube Spam Detector - Chrome Extension

A lightweight Chrome extension that detects spam comments on YouTube using a trained LSTM neural network model via your local Flask API.

## Features

- ✅ **Real-time Spam Detection**: Analyzes YouTube comments as they load
- 🎨 **Pill-shaped UI**: Clean, non-intrusive badges showing spam/not spam status  
- 📊 **Statistics Tracking**: Tracks spam vs. clean comments on each page
- ⚡ **Fast & Local**: Uses your locally running Flask API (no cloud calls)
- 🔄 **Auto-scan**: Automatically analyzes new comments as they load
- 🎯 **Confidence Scores**: Shows detection confidence percentage on hover

## Installation

### Prerequisites

1. **Flask API Running**: Your LSTM Spam Classifier API must be running on `localhost:5000`
   ```bash
   cd lstm-spam-classifier-api
   python -m src.app
   ```

2. **Chrome Browser**: Version 90+ recommended

### Steps

1. **Clone/Download Extension**:
   - Download or clone this repository
   - Navigate to the `youtube-spam-detector-extension` folder

2. **Load into Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable **Developer mode** (toggle in top-right)
   - Click **Load unpacked**
   - Select the `youtube-spam-detector-extension` folder
   - The extension should now appear in your Chrome toolbar

3. **Verify API Connection**:
   - Click the extension icon (🛡️) in the toolbar
   - Check that the status shows "API Connected ✓"
   - If not, ensure your Flask API is running on `localhost:5000`

## Usage

1. **Navigate to YouTube**: Go to any YouTube video with comments
2. **Comments Auto-Analyze**: The extension will automatically scan comments and show:
   - 🟢 **Likely not spam** (green pill) - Clean comment
   - 🔴 **Likely spam** (red pill) - Spam comment detected
   - ⏳ **Analyzing...** (yellow pill) - Request in progress
   - ❌ **API unavailable** (gray pill) - API connection lost

3. **View Popup**: Click the extension icon to see:
   - API connection status
   - Statistics (spam count / clean count)
   - Scan current page button
   - Auto-analyze toggle setting

## Configuration

### Environment Variables

The Flask API looks for these environment variables (optional):

```bash
# In your Flask API directory
MODEL_PATH=models/spam_classifier_model.h5
TOKENIZER_PATH=models/tokenizer.pkl
FLASK_ENV=development
FLASK_DEBUG=False
```

### Extension Settings

Click the extension popup to adjust:
- **Auto-analyze new comments**: Toggle on/off
- **Scan current page**: Force re-scan all visible comments
- **Clear statistics**: Reset the spam/clean counters

## API Integration

The extension communicates with your Flask API using:

```javascript
POST http://localhost:5000/api/predict
Content-Type: application/json

Request:
{
  "text": "Comment text here"
}

Response:
{
  "label": "spam|not spam",
  "probability": 0.87,
  "confidence": 0.87
}
```

## File Structure

```
youtube-spam-detector-extension/
├── manifest.json              # Extension configuration
├── content.js                 # Main content script (injects UI, calls API)
├── popup.html                 # Popup UI
├── popup.js                   # Popup functionality
├── background.js              # Service worker
├── styles.css                 # Badge styling
├── icons/
│   ├── icon16.png            # 16x16 extension icon
│   ├── icon48.png            # 48x48 extension icon
│   └── icon128.png           # 128x128 extension icon
└── README.md                  # This file
```

## Troubleshooting

### "API Disconnected" Message

**Problem**: The popup shows "API Disconnected"

**Solutions**:
1. Ensure Flask API is running: `python -m src.app` in `lstm-spam-classifier-api` directory
2. Check if API runs on `localhost:5000` (default port)
3. Try accessing `http://localhost:5000/` in your browser
4. Reload the extension: Go to `chrome://extensions/` and click the refresh icon

### No Badges Appearing on Comments

**Problem**: Comments don't show spam detection badges

**Solutions**:
1. Verify you're on `youtube.com` (not other video sites)
2. Check extension is enabled in `chrome://extensions/`
3. Open DevTools (`F12`) and check for JavaScript errors in Console
4. Reload the YouTube page (`F5` or `Ctrl+R`)
5. Click "Scan Page" button in the extension popup to force analysis

### Extension Crashes or Hangs

**Problem**: Extension freezes or consumes too much memory

**Solutions**:
1. The extension may be analyzing too many comments at once
2. Reload extension from `chrome://extensions/`
3. If still hanging, check your Flask API logs for errors
4. Try on a page with fewer comments first

## Development

### Modify the Extension

1. **Change Badge Colors**: Edit `styles.css` (`.yt-spam-badge.spam` and `.not-spam` classes)
2. **Adjust Detection Sensitivity**: Modify `content.js` (change from `label === 'spam'` to custom logic)
3. **Customize Comment Detection**: Edit `extractCommentText()` in `content.js`

### Reload Changes

After editing files:
1. Go to `chrome://extensions/`
2. Find "YouTube Spam Detector"
3. Click the **Refresh** icon
4. Reload YouTube page in browser

## Limitations

- ⚠️ **Local API Only**: Requires Flask API running on your machine
- ⚠️ **Single Video Platform**: Currently designed for YouTube only
- ⚠️ **No Persistence**: Statistics reset when extension reloads
- ⚠️ **Comment Text Extraction**: May not work on modified YouTube UI

## Future Enhancements

- [ ] Remote API endpoint support
- [ ] Batch comment analysis for performance
- [ ] Persistent statistics database
- [ ] Support for other video platforms (Twitter, Reddit, etc.)
- [ ] Custom sensitivity slider
- [ ] Block/report spam comments directly from extension
- [ ] Dark mode UI

## License

MIT License - Feel free to use and modify for personal or commercial projects.

## Support

For issues or questions:
1. Check the **Troubleshooting** section above
2. Verify Flask API is running and accessible
3. Check browser console for error messages (`F12` → Console tab)
4. Review Flask API logs for server-side errors

---

**Made with 🛡️ for cleaner YouTube comment sections**
