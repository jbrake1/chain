/**
 * Wishing Well Review Extractor - Optimized Content Script
 * Manual extraction only - no auto features to prevent hanging
 */

console.log('Wishing Well Review Extractor: Content script loaded (optimized)');

// Configuration
const CONFIG = {
  autoExtract: false,  // DISABLED - manual only
  scrollDelay: 2000,
  maxScrollAttempts: 2,  // Reduced
  debug: false,  // Disabled to reduce overhead
  showFloatingButton: true,
  enableAutoScroll: false  // DISABLED - no auto scrolling
};

// Storage for extracted data
let extractedData = {
  url: window.location.href,
  timestamp: new Date().toISOString(),
  businessName: '',
  platform: '',
  businessInfo: {},
  reviews: [],
  menuItems: []
};

let isExtracting = false;

/**
 * Detect which platform we're on
 */
function detectPlatform() {
  const hostname = window.location.hostname;
  if (hostname.includes('yelp.com')) return 'yelp';
  if (hostname.includes('tripadvisor.com')) return 'tripadvisor';
  if (hostname.includes('google.com')) return 'google';
  return 'unknown';
}

/**
 * Simple notification system
 */
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 14px;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 1000000;
    animation: slideInRight 0.3s ease-out;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

/**
 * Extract TripAdvisor reviews (simplified)
 */
function extractTripAdvisorReviews() {
  console.log('Extracting TripAdvisor reviews...');

  // Get business name
  const businessName = document.querySelector('h1')?.textContent?.trim() ||
                      document.querySelector('[data-test-target="top-info-header"]')?.textContent?.trim() || '';

  // Simple review extraction - no complex selectors
  const reviewElements = document.querySelectorAll('[data-reviewid], [class*="review"], [data-test-target="review"]');
  const reviews = [];
  const seenTexts = new Set();

  reviewElements.forEach((element, index) => {
    try {
      const textElement = element.querySelector('[class*="reviewText"], [data-test-target="review-text"], q, blockquote') ||
                         element.querySelector('[class*="entry"], [class*="partial_entry"]');
      const text = textElement?.textContent?.trim() || '';

      if (text && text.length > 20 && !seenTexts.has(text)) {
        seenTexts.add(text);

        const ratingElement = element.querySelector('[class*="ui_bubble_rating"], [aria-label*="star"], [class*="rating"]');
        const rating = ratingElement?.getAttribute('class')?.match(/bubble_(\d)/)?.[1] ||
                      ratingElement?.getAttribute('aria-label') || '';

        const dateElement = element.querySelector('[class*="ratingDate"], [class*="stay-date"], time');
        const date = dateElement?.textContent?.trim() || '';

        const reviewerElement = element.querySelector('[class*="username"], [class*="reviewer"], a[href*="/Profile/"]');
        const reviewer = reviewerElement?.textContent?.trim() || `Reviewer ${index + 1}`;

        reviews.push({
          index: reviews.length + 1,
          reviewer,
          date,
          rating: rating ? `${rating} stars` : '',
          text
        });
      }
    } catch (e) {
      console.log('Error extracting review:', e);
    }
  });

  return {
    businessName,
    reviews
  };
}

/**
 * Extract Yelp reviews (simplified)
 */
function extractYelpReviews() {
  console.log('Extracting Yelp reviews...');

  const businessName = document.querySelector('h1')?.textContent?.trim() || '';
  const reviews = [];
  const seenTexts = new Set();

  // Simple selectors
  const reviewElements = document.querySelectorAll('[data-testid*="review"], [class*="review-container"], [class*="review__"]');

  reviewElements.forEach((element, index) => {
    try {
      const textElement = element.querySelector('p, [class*="comment"], span[lang="en"]');
      const text = textElement?.textContent?.trim() || '';

      if (text && text.length > 20 && !seenTexts.has(text)) {
        seenTexts.add(text);

        const ratingElement = element.querySelector('[aria-label*="star"], [class*="rating"]');
        const rating = ratingElement?.getAttribute('aria-label') || '';

        const dateElement = element.querySelector('[class*="date"], time');
        const date = dateElement?.textContent?.trim() || '';

        const reviewerElement = element.querySelector('a[href*="/user_details"], [class*="user-name"]');
        const reviewer = reviewerElement?.textContent?.trim() || `Reviewer ${index + 1}`;

        reviews.push({
          index: reviews.length + 1,
          reviewer,
          date,
          rating,
          text
        });
      }
    } catch (e) {
      console.log('Error extracting review:', e);
    }
  });

  return {
    businessName,
    reviews
  };
}

/**
 * Extract Google reviews (simplified)
 */
function extractGoogleReviews() {
  console.log('Extracting Google reviews...');

  const businessName = document.querySelector('[role="main"] h1, h1[class*="fontHeadlineLarge"]')?.textContent?.trim() || '';
  const reviews = [];
  const seenTexts = new Set();

  const reviewElements = document.querySelectorAll('[data-review-id], [jslog*="review"], [role="article"]');

  reviewElements.forEach((element, index) => {
    try {
      const textElement = element.querySelector('[data-review-text], [class*="review-text"], [class*="snippet"]');
      const text = textElement?.textContent?.trim() || '';

      if (text && text.length > 10 && !seenTexts.has(text)) {
        seenTexts.add(text);

        const ratingElement = element.querySelector('[aria-label*="star"], [role="img"][aria-label*="star"]');
        const rating = ratingElement?.getAttribute('aria-label') || '';

        const dateElement = element.querySelector('[class*="publish"], span[class*="ago"]');
        const date = dateElement?.textContent?.trim() || '';

        const reviewerElement = element.querySelector('[class*="author"], [aria-label*="Review by"]');
        const reviewer = reviewerElement?.textContent?.trim() || `Reviewer ${index + 1}`;

        reviews.push({
          index: reviews.length + 1,
          reviewer,
          date,
          rating,
          text
        });
      }
    } catch (e) {
      console.log('Error extracting review:', e);
    }
  });

  return {
    businessName,
    reviews
  };
}

/**
 * Main extraction function - simplified
 */
async function extractReviews() {
  if (isExtracting) {
    console.log('Already extracting, please wait...');
    return;
  }

  isExtracting = true;
  const platform = detectPlatform();

  console.log(`Starting extraction for ${platform}...`);
  showNotification(`Extracting ${platform} reviews...`, 'info');

  try {
    let result = { businessName: '', reviews: [] };

    // Simple extraction without scrolling
    switch (platform) {
      case 'tripadvisor':
        result = extractTripAdvisorReviews();
        break;
      case 'yelp':
        result = extractYelpReviews();
        break;
      case 'google':
        result = extractGoogleReviews();
        break;
      default:
        showNotification('Not a supported review site', 'error');
        isExtracting = false;
        return;
    }

    // Prepare data
    extractedData = {
      url: window.location.href,
      timestamp: new Date().toISOString(),
      businessName: result.businessName,
      platform,
      businessInfo: {},
      reviews: result.reviews,
      menuItems: []
    };

    console.log(`Extracted ${result.reviews.length} reviews`);

    // Save data
    if (result.reviews.length > 0) {
      chrome.runtime.sendMessage({
        action: 'saveReviews',
        data: extractedData
      }, (response) => {
        if (response && response.success) {
          showNotification(`✓ Saved ${result.reviews.length} reviews from ${result.businessName}`, 'success');
        }
      });
    } else {
      showNotification('No reviews found on this page', 'error');
    }

  } catch (error) {
    console.error('Extraction error:', error);
    showNotification('Error extracting reviews', 'error');
  } finally {
    isExtracting = false;
  }
}

/**
 * Create floating manual extraction button
 */
function createFloatingButton() {
  if (!CONFIG.showFloatingButton) return;
  const platform = detectPlatform();
  if (platform === 'unknown') return;

  // Check if button already exists
  if (document.getElementById('ww-extract-button')) return;

  // Create button container
  const buttonContainer = document.createElement('div');
  buttonContainer.id = 'ww-extract-button';
  buttonContainer.style.cssText = `
    position: fixed;
    bottom: 30px;
    right: 30px;
    z-index: 999999;
  `;

  // Create main extract button
  const extractButton = document.createElement('button');
  extractButton.innerHTML = '🌺 Extract Reviews';
  extractButton.style.cssText = `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 16px 24px;
    border-radius: 50px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    transition: all 0.3s ease;
  `;

  // Add click handler
  extractButton.addEventListener('click', async () => {
    extractButton.disabled = true;
    extractButton.innerHTML = '🔄 Extracting...';

    try {
      await extractReviews();
    } finally {
      extractButton.disabled = false;
      extractButton.innerHTML = '🌺 Extract Reviews';
    }
  });

  buttonContainer.appendChild(extractButton);
  document.body.appendChild(buttonContainer);

  console.log('Manual extraction button created');
}

/**
 * Listen for messages from popup/background
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractNow') {
    extractReviews().then(() => {
      sendResponse({
        success: true,
        data: extractedData
      });
    });
    return true;
  }

  if (request.action === 'getStatus') {
    sendResponse({
      platform: detectPlatform(),
      businessName: extractedData.businessName || 'Not extracted yet',
      reviewCount: extractedData.reviews.length
    });
  }
});

/**
 * Initialize on page load
 */
if (detectPlatform() !== 'unknown') {
  // Wait for page to load then create button
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(createFloatingButton, 1000);
    });
  } else {
    setTimeout(createFloatingButton, 1000);
  }
}

console.log('Wishing Well Review Extractor ready (optimized version)!');