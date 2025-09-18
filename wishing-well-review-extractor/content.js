/**
 * Wishing Well Review Extractor - Ultra Simple Content Script
 * Just extract and log to console - no UI at all
 */

console.log('🌺 Wishing Well Review Extractor loaded on:', window.location.hostname);

// Detect platform
function detectPlatform() {
  const hostname = window.location.hostname;
  if (hostname.includes('yelp.com')) return 'yelp';
  if (hostname.includes('tripadvisor.com')) return 'tripadvisor';
  if (hostname.includes('google.com')) return 'google';
  return 'unknown';
}

// Extract TripAdvisor reviews
function extractTripAdvisorReviews() {
  const businessName = document.querySelector('h1')?.textContent?.trim() || 'Unknown Business';
  const reviewElements = document.querySelectorAll('[data-reviewid], [class*="review"], [data-test-target="review"]');
  const reviews = [];

  reviewElements.forEach((element, index) => {
    const textEl = element.querySelector('q, blockquote, [class*="entry"], [class*="reviewText"]');
    const text = textEl?.textContent?.trim() || '';

    if (text && text.length > 20) {
      const ratingClass = element.querySelector('[class*="ui_bubble_rating"]')?.className || '';
      const ratingMatch = ratingClass.match(/bubble_(\d)/);
      const rating = ratingMatch ? `${ratingMatch[1]} stars` : '';

      reviews.push({
        reviewer: element.querySelector('[class*="username"], a[href*="/Profile/"]')?.textContent?.trim() || `Reviewer ${index + 1}`,
        date: element.querySelector('[class*="ratingDate"], time')?.textContent?.trim() || '',
        rating: rating,
        text: text
      });
    }
  });

  return { businessName, reviews };
}

// Extract Yelp reviews
function extractYelpReviews() {
  const businessName = document.querySelector('h1')?.textContent?.trim() || 'Unknown Business';
  const reviewElements = document.querySelectorAll('[data-testid*="review"], [class*="review-container"]');
  const reviews = [];

  reviewElements.forEach((element, index) => {
    const text = element.querySelector('p, span[lang="en"]')?.textContent?.trim() || '';

    if (text && text.length > 20) {
      reviews.push({
        reviewer: element.querySelector('a[href*="/user_details"]')?.textContent?.trim() || `Reviewer ${index + 1}`,
        date: element.querySelector('[class*="date"], time')?.textContent?.trim() || '',
        rating: element.querySelector('[aria-label*="star"]')?.getAttribute('aria-label') || '',
        text: text
      });
    }
  });

  return { businessName, reviews };
}

// Extract Google reviews
function extractGoogleReviews() {
  const businessName = document.querySelector('h1')?.textContent?.trim() || 'Unknown Business';
  const reviewElements = document.querySelectorAll('[data-review-id], [jslog*="review"]');
  const reviews = [];

  reviewElements.forEach((element, index) => {
    const text = element.querySelector('[data-review-text], [class*="review-text"]')?.textContent?.trim() || '';

    if (text && text.length > 10) {
      reviews.push({
        reviewer: element.querySelector('[class*="author"]')?.textContent?.trim() || `Reviewer ${index + 1}`,
        date: element.querySelector('[class*="publish"], span[class*="ago"]')?.textContent?.trim() || '',
        rating: element.querySelector('[aria-label*="star"]')?.getAttribute('aria-label') || '',
        text: text
      });
    }
  });

  return { businessName, reviews };
}

// Main extraction - make globally available
window.extractReviews = function extractReviews() {
  const platform = detectPlatform();

  if (platform === 'unknown') {
    console.log('❌ Not on a supported review page');
    return null;
  }

  let result;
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
  }

  const data = {
    url: window.location.href,
    timestamp: new Date().toISOString(),
    businessName: result.businessName,
    platform: platform,
    reviews: result.reviews
  };

  console.log(`✅ Found and extracted ${result.reviews.length} reviews from ${result.businessName}`);

  // Send to background for saving
  chrome.runtime.sendMessage({
    action: 'saveReviews',
    data: data
  });

  return data;
}

// Listen for extraction trigger
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 Received message:', request.action);

  if (request.action === 'extractNow') {
    try {
      const data = extractReviews();
      sendResponse({
        success: data !== null,
        reviewCount: data?.reviews?.length || 0
      });
    } catch (error) {
      console.error('Extraction error:', error);
      sendResponse({
        success: false,
        error: error.message
      });
    }
    return true; // Keep message channel open
  }
});