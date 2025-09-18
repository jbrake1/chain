# Wishing Well Review Extractor - Chrome Extension

A Chrome extension that automatically extracts and saves reviews from Yelp, TripAdvisor, and Google Reviews as you browse. Perfect for collecting customer feedback data without dealing with bot detection issues.

## Features

- **Automatic Extraction**: Reviews are automatically extracted when you visit supported pages
- **Manual Extraction**: Click the extension button to manually trigger extraction
- **Multi-Platform Support**:
  - Yelp business pages
  - TripAdvisor restaurant/business pages
  - Google Maps/Search reviews
- **Auto-Scrolling**: Automatically scrolls to load more reviews
- **Smart Storage**: Avoids duplicate saves from the same URL
- **Export Options**:
  - Individual JSON and TXT files per page
  - Combined export of all collected data
  - Formatted text files for easy reading
- **Visual Notifications**: On-page notifications show extraction status
- **Review Counter**: Track how many reviews you've collected from each platform

## Installation

### Step 1: Create Icons
1. Open `create_simple_icons.html` in Chrome
2. Right-click each canvas and save as:
   - `icon16.png` (16x16)
   - `icon48.png` (48x48)
   - `icon128.png` (128x128)
3. Save all icons in the `wishing-well-review-extractor` folder

### Step 2: Install Extension in Chrome
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `wishing-well-review-extractor` folder
5. The extension will appear in your extensions bar

## How to Use

### Automatic Mode (Default)
1. Navigate to any supported review page:
   - Yelp: `yelp.com/biz/[business-name]`
   - TripAdvisor: `tripadvisor.com/Restaurant_Review-...`
   - Google: Search for a business and click reviews
2. The extension automatically:
   - Detects the platform
   - Scrolls to load more reviews
   - Extracts all visible reviews
   - Saves to browser storage
   - Downloads JSON and TXT files

### Manual Mode
1. Click the extension icon in Chrome toolbar
2. Click "Extract Reviews Now" button
3. Watch as the page scrolls and extracts data

### View Statistics
- Click the extension icon to see:
  - Total reviews collected per platform
  - Current page detection status
  - Quick action buttons

### Export Data
1. Click the extension icon
2. Click "Download All Data"
3. Choose location (defaults to `Downloads/WishingWellReviews/`)
4. Files are saved as:
   - `[business_name]_[platform]_[timestamp].json`
   - `[business_name]_[platform]_[timestamp].txt`
   - `all_reviews_[timestamp].json` (combined)
   - `all_reviews_[timestamp].txt` (combined)

## What Gets Extracted

### Business Information
- Business name
- Rating
- Review count
- Address (when available)
- Phone number (when available)

### Review Data
- Reviewer name
- Review date
- Rating (stars)
- Review text
- Platform source

### Menu Items (Yelp only)
- Menu item names
- Prices (when displayed)
- Descriptions

## File Format Examples

### JSON Format
```json
{
  "url": "https://www.yelp.com/biz/...",
  "timestamp": "2024-01-15T10:30:00Z",
  "businessName": "Wishing Well Shave Ice",
  "platform": "yelp",
  "businessInfo": {
    "name": "Wishing Well Shave Ice",
    "rating": "4.4 stars",
    "reviewCount": "884 reviews"
  },
  "reviews": [
    {
      "index": 1,
      "reviewer": "John D.",
      "date": "1/15/2024",
      "rating": "5 stars",
      "text": "Amazing shave ice..."
    }
  ]
}
```

### Text Format
```
WISHING WELL REVIEW EXTRACTION
================================================================================

Platform: YELP
Business: Wishing Well Shave Ice
URL: https://www.yelp.com/biz/...
Extracted: 2024-01-15T10:30:00Z

REVIEWS (20 total)
----------------------------------------

Review #1
Reviewer: John D.
Date: 1/15/2024
Rating: 5 stars
Text: Amazing shave ice...
```

## Troubleshooting

### Extension Not Working?
1. Make sure you're on a supported page
2. Check that JavaScript is enabled
3. Reload the page and try again
4. Check Chrome console for errors (F12)

### No Reviews Found?
1. Wait for page to fully load
2. Some pages may require manual scrolling first
3. Try the manual extraction button
4. Check if reviews are in a different section

### Files Not Downloading?
1. Check Chrome's download settings
2. Ensure popups aren't blocked
3. Check Downloads/WishingWellReviews folder
4. Try "Save As" option in download dialog

## Privacy & Permissions

This extension:
- Only runs on Yelp, TripAdvisor, and Google domains
- Stores data locally in your browser
- Downloads files to your computer
- Does NOT send data to any external servers
- Does NOT require any login or API keys

## Technical Details

### Supported Selectors
The extension uses multiple fallback selectors to find reviews:
- Yelp: `[data-testid*="review"]`, `[class*="review__"]`
- TripAdvisor: `[data-test-target="review-container"]`
- Google: `[data-review-id]`, `[role="article"]`

### Storage Limits
- Chrome local storage: ~5MB
- Recommended to export data regularly
- Clear data option available in popup

### Auto-Scroll Settings
- Max scroll attempts: 5
- Scroll delay: 2 seconds
- Loads approximately 20-50 reviews per page

## Tips for Best Results

1. **For Yelp**:
   - Visit the main business page (not filtered reviews)
   - Let the page fully load before extraction
   - Check "More reviews" section if available

2. **For TripAdvisor**:
   - Go directly to the Reviews tab
   - Sort by "Most Recent" for latest reviews
   - Extension works on both desktop and mobile views

3. **For Google**:
   - Click "View all reviews" for best results
   - Works on both Maps and Search results
   - May need to click "More reviews" button first

4. **General Tips**:
   - Use incognito mode if hitting rate limits
   - Export data frequently to avoid storage limits
   - Check both JSON and TXT files for completeness

## Updates & Support

For issues or suggestions, please refer to the main project documentation.

## Version History

- v1.0.0 (2024-01-15): Initial release
  - Support for Yelp, TripAdvisor, Google Reviews
  - Auto-extraction and manual modes
  - JSON and TXT export formats
  - Review statistics tracking

---

*Created for Wishing Well Shave Ice & Coffee - Hanalei, Hawaii*