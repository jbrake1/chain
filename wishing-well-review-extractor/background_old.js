/**
 * Wishing Well Review Extractor - Background Script
 * Handles data storage and file downloads
 */

console.log('Background script loaded');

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
    console.log('Loaded existing reviews:', allReviews);
  }
});

/**
 * Listen for messages from content scripts
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background received message:', request);

  if (request.action === 'saveReviews') {
    handleSaveReviews(request.data);
    sendResponse({ success: true, message: 'Reviews saved' });
    return true;
  }

  if (request.action === 'downloadData') {
    downloadAllData();
    sendResponse({ success: true });
    return true;
  }

  if (request.action === 'clearData') {
    clearAllData();
    sendResponse({ success: true });
    return true;
  }

  if (request.action === 'getStats') {
    sendResponse({
      yelpCount: allReviews.yelp.length,
      tripadvisorCount: allReviews.tripadvisor.length,
      googleCount: allReviews.google.length,
      lastUpdated: allReviews.lastUpdated
    });
    return true;
  }

  // Return false if we didn't handle the message
  return false;
});

/**
 * Save reviews to storage and optionally download
 */
function handleSaveReviews(data) {
  const platform = data.platform;

  // Add new reviews, handling pagination properly
  if (platform && allReviews[platform]) {
    // For TripAdvisor, check if it's the same business but different page
    const isNewPage = data.url.includes('-or') && !allReviews[platform].some(r => r.url === data.url);
    const isSameBusiness = data.businessName && allReviews[platform].some(r => r.businessName === data.businessName);

    // Check if we should add this data
    const existingUrls = allReviews[platform].map(r => r.url);
    const shouldAdd = !existingUrls.includes(data.url) || (isNewPage && isSameBusiness);

    if (shouldAdd) {
      // For paginated content, mark which page this is from
      if (data.url.includes('-or')) {
        const pageMatch = data.url.match(/or(\d+)/);
        const pageNum = pageMatch ? Math.floor(parseInt(pageMatch[1]) / 15) + 1 : 1;
        data.pageNumber = pageNum;
        console.log(`Adding reviews from page ${pageNum}`);
      } else {
        data.pageNumber = 1;
      }

      allReviews[platform].push(data);
      allReviews.lastUpdated = new Date().toISOString();

      // Calculate total unique reviews
      let totalReviews = 0;
      allReviews[platform].forEach(pageData => {
        totalReviews += (pageData.reviews ? pageData.reviews.length : 0);
      });

      // Save to chrome storage
      chrome.storage.local.set({ allReviews }, () => {
        console.log(`Saved ${data.reviews.length} reviews from ${platform} page ${data.pageNumber || 1}`);
        console.log(`Total ${platform} reviews: ${totalReviews}`);
      });

      // Auto-download individual file with page number in filename
      downloadPlatformData(platform, data);
    } else {
      console.log('Reviews from this URL already saved');
    }
  }
}

/**
 * Download data for a specific platform
 */
function downloadPlatformData(platform, data) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
  const businessName = data.businessName.replace(/[^a-z0-9]/gi, '_').toLowerCase();

  // Include page number in filename if applicable
  const pageInfo = data.pageNumber && data.pageNumber > 1 ? `_page${data.pageNumber}` : '';
  const filename = `${businessName}_${platform}${pageInfo}_${timestamp}.json`;

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  chrome.downloads.download({
    url: url,
    filename: `WishingWellReviews/${filename}`,
    saveAs: false
  }, (downloadId) => {
    console.log(`Downloaded ${filename}`);
    // Clean up
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Also create a formatted text file
  const textContent = formatDataAsText(data);
  const textBlob = new Blob([textContent], { type: 'text/plain' });
  const textUrl = URL.createObjectURL(textBlob);

  chrome.downloads.download({
    url: textUrl,
    filename: `WishingWellReviews/${businessName}_${platform}${pageInfo}_${timestamp}.txt`,
    saveAs: false
  }, () => {
    setTimeout(() => URL.revokeObjectURL(textUrl), 1000);
  });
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

  if (data.businessInfo && Object.keys(data.businessInfo).length > 0) {
    text += `BUSINESS INFORMATION\n`;
    text += `${'-'.repeat(40)}\n`;
    for (const [key, value] of Object.entries(data.businessInfo)) {
      text += `${key}: ${value}\n`;
    }
    text += `\n`;
  }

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

  if (data.menuItems && data.menuItems.length > 0) {
    text += `\nMENU ITEMS (${data.menuItems.length} found)\n`;
    text += `${'-'.repeat(40)}\n`;
    data.menuItems.forEach(item => {
      text += `- ${item}\n`;
    });
  }

  return text;
}

/**
 * Download all collected data
 */
function downloadAllData() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);

  // Create combined file
  const combinedData = {
    exportDate: new Date().toISOString(),
    totalReviews: {
      yelp: allReviews.yelp.reduce((sum, d) => sum + d.reviews.length, 0),
      tripadvisor: allReviews.tripadvisor.reduce((sum, d) => sum + d.reviews.length, 0),
      google: allReviews.google.reduce((sum, d) => sum + d.reviews.length, 0)
    },
    data: allReviews
  };

  // Download JSON
  const jsonBlob = new Blob([JSON.stringify(combinedData, null, 2)], { type: 'application/json' });
  const jsonUrl = URL.createObjectURL(jsonBlob);

  chrome.downloads.download({
    url: jsonUrl,
    filename: `WishingWellReviews/all_reviews_${timestamp}.json`,
    saveAs: true
  }, () => {
    setTimeout(() => URL.revokeObjectURL(jsonUrl), 1000);
  });

  // Create combined text file
  let textContent = `WISHING WELL - ALL EXTRACTED REVIEWS\n`;
  textContent += `${'='.repeat(80)}\n\n`;
  textContent += `Export Date: ${new Date().toISOString()}\n\n`;

  // Add summary
  textContent += `SUMMARY\n`;
  textContent += `${'-'.repeat(40)}\n`;
  textContent += `Yelp Reviews: ${combinedData.totalReviews.yelp}\n`;
  textContent += `TripAdvisor Reviews: ${combinedData.totalReviews.tripadvisor}\n`;
  textContent += `Google Reviews: ${combinedData.totalReviews.google}\n`;
  textContent += `Total: ${Object.values(combinedData.totalReviews).reduce((a, b) => a + b, 0)}\n\n`;

  // Add all reviews by platform
  ['yelp', 'tripadvisor', 'google'].forEach(platform => {
    if (allReviews[platform].length > 0) {
      textContent += `\n${'='.repeat(80)}\n`;
      textContent += `${platform.toUpperCase()} REVIEWS\n`;
      textContent += `${'='.repeat(80)}\n\n`;

      allReviews[platform].forEach(data => {
        textContent += formatDataAsText(data);
        textContent += `\n${'*'.repeat(40)}\n\n`;
      });
    }
  });

  // Download text file
  const textBlob = new Blob([textContent], { type: 'text/plain' });
  const textUrl = URL.createObjectURL(textBlob);

  chrome.downloads.download({
    url: textUrl,
    filename: `WishingWellReviews/all_reviews_${timestamp}.txt`,
    saveAs: true
  }, () => {
    setTimeout(() => URL.revokeObjectURL(textUrl), 1000);
  });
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

/**
 * Handle installation
 */
chrome.runtime.onInstalled.addListener(() => {
  console.log('Wishing Well Review Extractor installed');

  // Only create context menu if we have the permission
  if (chrome.contextMenus) {
    // Remove any existing menu items first
    chrome.contextMenus.removeAll(() => {
      // Create context menu item
      chrome.contextMenus.create({
        id: 'extractReviews',
        title: 'Extract reviews from this page',
        contexts: ['page']
      }, () => {
        if (chrome.runtime.lastError) {
          console.log('Context menu error:', chrome.runtime.lastError);
        }
      });
    });
  }
});

/**
 * Handle context menu clicks
 */
if (chrome.contextMenus) {
  chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'extractReviews') {
      chrome.tabs.sendMessage(tab.id, { action: 'extractNow' }, (response) => {
        console.log('Manual extraction response:', response);
      });
    }
  });
}