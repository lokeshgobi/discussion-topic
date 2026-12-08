# Saveetha AI Discussion Assistant

A Manifest V3 Chrome extension that generates short, student-style academic discussion posts using the Google Gemini API and automatically inserts and sends them on the Saveetha Learner subjects page.

## Features

- **Two-Step Popup Interface**:
  1. **API Key Setup**: Store your Gemini API key locally in `chrome.storage.local` with a show/hide visibility toggle.
  2. **Discussion Generator**: Specify a topic/question (up to 1,500 characters) and generate between **1 and 20** distinct discussion posts (default: `10`).
- **Student-Style Formatting**: Prompts Gemini (`gemini-3.6-flash`) to write natural 6–10 line paragraph responses without headings, bullet points, or formal report labels, and cleans any leftover formatting before displaying them.
- **Individual or Batch Sending**:
  - **Send**: Insert and submit any single generated discussion directly into the active Saveetha chat box.
  - **Send All**: Automatically send all generated discussions one by one with a **10-second countdown** between each post, stopping immediately if a send fails.

## Project Structure

```text
.
├── manifest.json   # Chrome Extension Manifest V3 configuration and permissions
├── popup.html      # Two-slide popup UI (API Key setup & Discussion Generator)
├── popup.css       # Styling for the popup interface
├── popup.js        # Gemini API integration, response parsing, and Saveetha submission logic
└── content.js      # Content script for Saveetha Learner subject pages
```

## Installation (Developer Mode)

1. Clone or download this repository to your computer.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** and select the project folder containing `manifest.json`.

## Usage

1. Obtain a Gemini API key from Google AI Studio.
2. Click the **Saveetha AI Discussion Assistant** extension icon in Chrome.
3. On **Step 1 (Gemini API)**, paste your API key, click **Save API Key**, and click **Continue →**.
4. Open a subject discussion page on Saveetha Learner matching:
   `https://learner.saveetha.in/academics/studentsubjects/*`
5. On **Step 2 (Discussion Generator)**:
   - Set **Number of Discussions** (`1`–`20`).
   - Enter your **Topic / Question**.
   - Click **✨ Generate Discussions**.
6. Review the generated cards and click **Send** on an individual post or **Send All** to submit them sequentially.

## Permissions & Privacy

The extension declares the following permissions in `manifest.json`:

- `storage`: Saves your Gemini API key locally in `chrome.storage.local` under `geminiApiKey`.
- `activeTab` & `scripting`: Verifies the active tab URL and injects the text insertion and send logic into the Saveetha page.
- Host permissions:
  - `https://learner.saveetha.in/*`: Interacts with the Saveetha Learner discussion interface.
  - `https://generativelanguage.googleapis.com/*`: Sends generation requests directly to the Gemini `generateContent` endpoint.

Your API key is stored locally in Chrome and sent only in the `x-goog-api-key` header to the Gemini API.

## Troubleshooting

- **"Open the Saveetha subjects page first."**: Make sure your currently active tab is on `https://learner.saveetha.in/academics/studentsubjects/...` before clicking **Send** or **Send All**.
- **Textarea or Send button not found**: The extension looks for `textarea[name="message_text"]` (with fallbacks for `textarea[aria-label="Write a message"]` and `textarea[placeholder="Write a message..."]`) and `button.faculty-chat-send`. If the Saveetha Learner page layout changes or the discussion chat is not open/enabled, sending will stop with an error.
- **Model errors from Gemini API**: The Gemini model is configured via `MODEL` in `popup.js` (currently `"gemini-3.6-flash"`). Update that constant if you need to point to another supported Gemini model ID.
