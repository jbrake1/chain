/**
 * Wishing Well Review Extractor - Simple Background Script
 * Minimal service worker to avoid registration errors
 */

console.log('Background service worker starting...');

// Storage for all extracted reviews
let allReviews = {
  yelp: [],
  tripadvisor: [],
  google: [],
  lastUpdated: null
};

// Load existing data from storage
chrome.storage.local.get(['allReviews'], (result) => {
  if (result.allReviews) {
    allReviews = result.allReviews;
    console.log('Loaded existing reviews from storage');
  }
});

/**
 * Listen for messages from content scripts
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background received message:', request.action);

  switch(request.action) {
    case 'saveReviews':
      handleSaveReviews(request.data);
      sendResponse({ success: true, message: 'Reviews saved' });
      break;

    case 'downloadData':
      downloadAllData();
      sendResponse({ success: true });
      break;

    case 'clearData':
      clearAllData();
      sendResponse({ success: true });
      break;

    case 'getStats':
      sendResponse({
        yelpCount: allReviews.yelp.length,
        tripadvisorCount: allReviews.tripadvisor.length,
        googleCount: allReviews.google.length,
        lastUpdated: allReviews.lastUpdated
      });
      break;

    default:
      sendResponse({ success: false, message: 'Unknown action' });
  }

  // Keep message channel open for async response
  return true;
});

/**
 * Save reviews to storage and download
 */
function handleSaveReviews(data) {
  if (!data || !data.platform) return;

  const platform = data.platform;

  // Check if we should add this data
  const existingUrls = allReviews[platform].map(r => r.url);
  if (!existingUrls.includes(data.url)) {
    allReviews[platform].push(data);
    allReviews.lastUpdated = new Date().toISOString();

    // Save to chrome storage
    chrome.storage.local.set({ allReviews }, () => {
      console.log(`Saved ${data.reviews.length} reviews from ${platform}`);
    });

    // Auto-download individual file
    downloadPlatformData(platform, data);
  }
}

/**
 * Download data for a specific platform
 */
function downloadPlatformData(platform, data) {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
    const businessName = (data.businessName || 'business')
      .replace(/[^a-z0-9]/gi, '_')
      .toLowerCase();

    const filename = `${businessName}_${platform}_${timestamp}.json`;

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    chrome.downloads.download({
      url: url,
      filename: `WishingWellReviews/${filename}`,
      saveAs: false
    }, () => {
      console.log(`Downloaded ${filename}`);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    // Also create text file
    const textContent = formatDataAsText(data);
    const textBlob = new Blob([textContent], { type: 'text/plain' });
    const textUrl = URL.createObjectURL(textBlob);

    chrome.downloads.download({
      url: textUrl,
      filename: `WishingWellReviews/${businessName}_${platform}_${timestamp}.txt`,
      saveAs: false
    }, () => {
      setTimeout(() => URL.revokeObjectURL(textUrl), 1000);
    });
  } catch (error) {
    console.error('Download error:', error);
  }
}

/**
 * Format data as readable text
 */
function formatDataAsText(data) {
  let text = `WISHING WELL REVIEW EXTRACTION\n`;
  text += `${'='.repeat(80)}\n\n`;

  text += `Platform: ${data.platform.toUpperCase()}\n`;
  text += `Business: ${data.businessName}\n`;
  text += `URL: ${data.url}\n`;
  text += `Extracted: ${data.timestamp}\n\n`;

  if (data.reviews && data.reviews.length > 0) {
    text += `REVIEWS (${data.reviews.length} total)\n`;
    text += `${'-'.repeat(40)}\n\n`;

    data.reviews.forEach((review, index) => {
      text += `Review #${index + 1}\n`;
      if (review.reviewer) text += `Reviewer: ${review.reviewer}\n`;
      if (review.date) text += `Date: ${review.date}\n`;
      if (review.rating) text += `Rating: ${review.rating}\n`;
      text += `Text: ${review.text}\n`;
      text += `\n${'-'.repeat(40)}\n\n`;
    });
  }

  return text;
}

/**
 * Download all collected data
 */
function downloadAllData() {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);

    const combinedData = {
      exportDate: new Date().toISOString(),
      totalReviews: {
        yelp: allReviews.yelp.reduce((sum, d) => sum + (d.reviews?.length || 0), 0),
        tripadvisor: allReviews.tripadvisor.reduce((sum, d) => sum + (d.reviews?.length || 0), 0),
        google: allReviews.google.reduce((sum, d) => sum + (d.reviews?.length || 0), 0)
      },
      data: allReviews
    };

    const jsonBlob = new Blob([JSON.stringify(combinedData, null, 2)], { type: 'application/json' });
    const jsonUrl = URL.createObjectURL(jsonBlob);

    chrome.downloads.download({
      url: jsonUrl,
      filename: `WishingWellReviews/all_reviews_${timestamp}.json`,
      saveAs: true
    }, () => {
      setTimeout(() => URL.revokeObjectURL(jsonUrl), 1000);
    });
  } catch (error) {
    console.error('Download all error:', error);
  }
}

/**
 * Clear all stored data
 */
function clearAllData() {
  allReviews = {
    yelp: [],
    tripadvisor: [],
    google: [],
    lastUpdated: null
  };

  chrome.storage.local.set({ allReviews }, () => {
    console.log('All data cleared');
  });
}

console.log('Background service worker ready!');