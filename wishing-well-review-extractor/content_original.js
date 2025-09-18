/**
 * Wishing Well Review Extractor - Content Script
 * Automatically extracts reviews from Yelp, TripAdvisor, and Google
 */

console.log('Wishing Well Review Extractor: Content script loaded');

// Configuration
const CONFIG = {
  autoExtract: false,  // Changed to false - use manual button instead
  scrollDelay: 2000,
  maxScrollAttempts: 5,
  debug: true,  // Enable debug mode for more detailed logging
  showFloatingButton: true  // Show floating extract button on supported sites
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
 * Extract Yelp reviews
 */
function extractYelpReviews() {
  console.log('Extracting Yelp reviews...');

  // Extract business info
  const businessName = document.querySelector('h1')?.textContent?.trim() || '';
  const rating = document.querySelector('[aria-label*="star rating"]')?.getAttribute('aria-label') || '';
  const reviewCount = document.querySelector('span:contains("reviews")')?.textContent ||
                     Array.from(document.querySelectorAll('span')).find(el => el.textContent.includes('reviews'))?.textContent || '';

  extractedData.businessName = businessName;
  extractedData.businessInfo = {
    name: businessName,
    rating: rating,
    reviewCount: reviewCount,
    address: document.querySelector('address')?.textContent?.trim() || '',
    phone: document.querySelector('a[href^="tel:"]')?.textContent?.trim() || ''
  };

  // Extract reviews using multiple selectors
  const reviewSelectors = [
    '[data-testid*="review"]',
    '[class*="review__"]',
    '[class*="comment"]',
    'div[class*="margin-b3"]:has(span[class*="star"])',
    'li[class*="list-item"]:has(div[class*="review"])'
  ];

  let reviews = [];

  for (const selector of reviewSelectors) {
    const elements = document.querySelectorAll(selector);
    if (elements.length > 0) {
      console.log(`Found ${elements.length} review elements with selector: ${selector}`);

      elements.forEach((element, index) => {
        // Try to extract review components
        const reviewText = extractReviewText(element);
        const reviewerName = extractReviewerName(element);
        const reviewDate = extractReviewDate(element);
        const reviewRating = extractReviewRating(element);

        if (reviewText && reviewText.length > 20) {
          reviews.push({
            index: index + 1,
            reviewer: reviewerName,
            date: reviewDate,
            rating: reviewRating,
            text: reviewText,
            platform: 'yelp'
          });
        }
      });

      if (reviews.length > 0) break;
    }
  }

  // Extract menu items if available
  const menuItems = [];
  document.querySelectorAll('[data-testid="menu-item"], [class*="menu-item"]').forEach(item => {
    const itemText = item.textContent?.trim();
    if (itemText) {
      menuItems.push(itemText);
    }
  });

  extractedData.reviews = reviews;
  extractedData.menuItems = menuItems;

  console.log(`Extracted ${reviews.length} reviews and ${menuItems.length} menu items from Yelp`);
  return extractedData;
}

/**
 * Extract TripAdvisor reviews
 */
function extractTripAdvisorReviews() {
  console.log('Extracting TripAdvisor reviews...');

  // Extract business info
  const businessName = document.querySelector('h1[data-test-target="top-info-header"], h1')?.textContent?.trim() || '';

  extractedData.businessName = businessName;
  extractedData.businessInfo = {
    name: businessName,
    rating: document.querySelector('[class*="bubble_rating"], [aria-label*="bubbles"]')?.getAttribute('aria-label') ||
            document.querySelector('[class*="bubble"]')?.className || '',
    reviewCount: document.querySelector('[class*="reviewCount"], [class*="count"]')?.textContent || ''
  };

  // Extract reviews - Updated selectors based on current TripAdvisor structure
  const reviews = [];

  // Multiple possible review container selectors
  const reviewSelectors = [
    'div[data-automation="reviewCard"]',
    'div[class*="review-container"]',
    'div[data-test-target="review"]',
    'div[class*="reviewSelector"]',
    'div[data-reviewid]',
    'article[class*="review"]',
    'div[class*="ui_column"][class*="is-9"]', // Common review container
    'div[class*="location-review"]',
    // More generic but targeted
    'div:has(> div[class*="bubble"]):has(span[class*="noQuotes"])',
    'div:has(> svg[class*="bubble"]):has(div[class*="prw_"])'
  ];

  // Try each selector until we find reviews
  for (const selector of reviewSelectors) {
    const containers = document.querySelectorAll(selector);
    console.log(`Trying selector "${selector}" - found ${containers.length} elements`);

    if (containers.length > 0) {
      containers.forEach((container, index) => {
        // Multiple ways to find review text
        let reviewText = '';
        const textSelectors = [
          'span[class*="noQuotes"]',
          'q[class*="expanding"]',
          'div[class*="entry"]',
          'div[data-test-target="review-body"]',
          'div[class*="partial_entry"]',
          'div[class*="reviewText"]',
          'p[class*="partial_entry"]',
          'div[class*="prw_reviews_text"]',
          'div[class*="ppr_prv_"]'
        ];

        for (const textSel of textSelectors) {
          const textElem = container.querySelector(textSel);
          if (textElem?.textContent?.trim()) {
            reviewText = textElem.textContent.trim();
            break;
          }
        }

        // If no specific text element found, try to extract from container
        if (!reviewText) {
          // Look for text after "Written" date
          const allText = container.textContent || '';
          const writtenIndex = allText.indexOf('Written');
          if (writtenIndex > -1) {
            const afterWritten = allText.substring(writtenIndex);
            const dateEndIndex = afterWritten.search(/\d{4}/);
            if (dateEndIndex > -1) {
              reviewText = afterWritten.substring(dateEndIndex + 4).trim();
            }
          }
        }

        // Extract reviewer name
        let reviewerName = 'Anonymous';
        const nameSelectors = [
          'a[class*="memberScreenName"]',
          'div[class*="username"]',
          'span[class*="username"]',
          'div[class*="member_info"] a',
          'div[class*="memberOverlay"] span',
          'div[class*="ui_header"] a'
        ];

        for (const nameSel of nameSelectors) {
          const nameElem = container.querySelector(nameSel);
          if (nameElem?.textContent?.trim()) {
            reviewerName = nameElem.textContent.trim();
            break;
          }
        }

        // Extract date
        let reviewDate = '';
        const dateSelectors = [
          'span[class*="ratingDate"]',
          'div[class*="prw_reviews_stay_date"]',
          'span:has-text("Written")',
          'div[class*="stay_date"]',
          'span[class*="stay_date_label"]'
        ];

        for (const dateSel of dateSelectors) {
          try {
            const dateElem = container.querySelector(dateSel);
            if (dateElem?.textContent?.trim()) {
              reviewDate = dateElem.textContent.trim();
              break;
            }
          } catch (e) {
            // Some selectors might not be valid, continue
          }
        }

        // Look for date pattern in text if not found
        if (!reviewDate) {
          const datePattern = /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}|Written\s+\w+\s+\d+,?\s+\d{4}/i;
          const match = container.textContent?.match(datePattern);
          if (match) {
            reviewDate = match[0].replace('Written', '').trim();
          }
        }

        // Extract rating
        let reviewRating = '';
        const ratingElem = container.querySelector('[class*="ui_bubble_rating"], svg[class*="bubble"], [aria-label*="bubble"]');
        if (ratingElem) {
          const ariaLabel = ratingElem.getAttribute('aria-label');
          const className = ratingElem.getAttribute('class');

          if (ariaLabel && ariaLabel.includes('bubble')) {
            // Extract number from "5.0 of 5 bubbles"
            const match = ariaLabel.match(/(\d+\.?\d*)\s+of\s+5/);
            if (match) {
              reviewRating = `${match[1]} of 5`;
            }
          } else if (className) {
            // Extract from class like "bubble_50" or "ui_bubble_rating bubble_45"
            const match = className.match(/bubble_(\d+)/);
            if (match) {
              const rating = parseInt(match[1]) / 10;
              reviewRating = `${rating} of 5`;
            }
          }
        }

        // Add review if we have meaningful text
        if (reviewText && reviewText.length > 20 && !reviewText.includes('Cookie Policy')) {
          // Clean up review text
          reviewText = reviewText
            .replace(/Read more$/, '')
            .replace(/Show less$/, '')
            .replace(/\.\.\.$/, '')
            .trim();

          reviews.push({
            index: reviews.length + 1,
            reviewer: reviewerName,
            date: reviewDate,
            rating: reviewRating,
            text: reviewText.substring(0, 2000),
            platform: 'tripadvisor'
          });

          console.log(`Extracted review #${reviews.length}: "${reviewText.substring(0, 50)}..."`);
        }
      });

      // If we found reviews, stop trying other selectors
      if (reviews.length > 0) {
        break;
      }
    }
  }

  // If still no reviews, try a more aggressive approach
  if (reviews.length === 0) {
    console.log('Trying aggressive extraction...');

    // Look for any element containing review-like text
    const allElements = document.querySelectorAll('div, article, section');
    const reviewPattern = /\b(great|good|bad|terrible|amazing|excellent|poor|loved|hated|enjoyed|disappointed)\b/i;

    allElements.forEach(elem => {
      const text = elem.textContent || '';
      // Check if it looks like a review (has rating words and is substantial)
      if (reviewPattern.test(text) && text.length > 100 && text.length < 3000) {
        // Check if this element contains rating bubbles
        const hasBubbles = elem.querySelector('[class*="bubble"]');
        const hasDate = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(text);

        if (hasBubbles || hasDate) {
          // Avoid duplicates
          const isDuplicate = reviews.some(r => text.includes(r.text.substring(0, 50)));

          if (!isDuplicate) {
            reviews.push({
              index: reviews.length + 1,
              reviewer: 'TripAdvisor User',
              date: '',
              rating: '',
              text: text.substring(0, 1000),
              platform: 'tripadvisor'
            });
          }
        }
      }
    });
  }

  extractedData.reviews = reviews;
  console.log(`Extracted ${reviews.length} reviews from TripAdvisor`);
  return extractedData;
}

/**
 * Extract Google reviews
 */
function extractGoogleReviews() {
  console.log('Extracting Google reviews...');

  // Extract business info
  const businessName = document.querySelector('[data-attrid="title"], h2[data-attrid="title"], [role="heading"][aria-level="1"]')?.textContent?.trim() ||
                      document.querySelector('h1')?.textContent?.trim() || '';

  extractedData.businessName = businessName;
  extractedData.businessInfo = {
    name: businessName,
    rating: document.querySelector('[aria-label*="stars"], [class*="rating"]')?.textContent || '',
    reviewCount: document.querySelector('[aria-label*="reviews"]')?.textContent || ''
  };

  // Extract reviews
  const reviews = [];
  const reviewSelectors = [
    '[data-review-id]',
    '[class*="review"][role="article"]',
    '[data-ved]:has([aria-label*="stars"])',
    'div[jscontroller]:has(span[aria-label*="star"])'
  ];

  for (const selector of reviewSelectors) {
    const reviewElements = document.querySelectorAll(selector);

    reviewElements.forEach((element, index) => {
      const reviewText = element.querySelector('[data-review-text], [class*="review-text"], [data-expandable-section]')?.textContent?.trim() ||
                        element.textContent?.trim() || '';
      const reviewerName = element.querySelector('[data-review-author], [class*="author"]')?.textContent?.trim() || 'Google User';
      const reviewDate = element.querySelector('[class*="date"], time')?.textContent?.trim() || '';
      const reviewRating = element.querySelector('[aria-label*="star"]')?.getAttribute('aria-label') || '';

      if (reviewText && reviewText.length > 20 && !reviewText.includes('Google Maps')) {
        reviews.push({
          index: index + 1,
          reviewer: reviewerName,
          date: reviewDate,
          rating: reviewRating,
          text: reviewText.substring(0, 2000),
          platform: 'google'
        });
      }
    });

    if (reviews.length > 0) break;
  }

  extractedData.reviews = reviews;
  console.log(`Extracted ${reviews.length} reviews from Google`);
  return extractedData;
}

/**
 * Helper functions to extract review components
 */
function extractReviewText(element) {
  const selectors = [
    '[data-testid="review-comment"]',
    '[class*="comment"]',
    '[class*="reviewText"]',
    'p:not(:has(*))',
    'span[class*="raw__"]'
  ];

  for (const selector of selectors) {
    const textElement = element.querySelector(selector);
    if (textElement?.textContent?.trim()) {
      return textElement.textContent.trim();
    }
  }

  // Fallback to full text
  return element.textContent?.trim() || '';
}

function extractReviewerName(element) {
  const selectors = [
    'a[href*="/user_details"]',
    '[data-testid="review-byline"] a',
    '[class*="user-name"]',
    '[class*="reviewer"]',
    'a[class*="user"]'
  ];

  for (const selector of selectors) {
    const nameElement = element.querySelector(selector);
    if (nameElement?.textContent?.trim()) {
      return nameElement.textContent.trim();
    }
  }

  return 'Anonymous';
}

function extractReviewDate(element) {
  const selectors = [
    '[data-testid="review-date"]',
    'span:has-text("/")',
    '[class*="date"]',
    'time'
  ];

  for (const selector of selectors) {
    try {
      const dateElement = element.querySelector(selector);
      if (dateElement?.textContent?.trim()) {
        return dateElement.textContent.trim();
      }
    } catch (e) {
      // Continue to next selector
    }
  }

  // Look for date patterns in text
  const text = element.textContent || '';
  const datePattern = /\d{1,2}\/\d{1,2}\/\d{4}|\w+ \d{1,2}, \d{4}/;
  const match = text.match(datePattern);
  return match ? match[0] : '';
}

function extractReviewRating(element) {
  // Check for aria-label
  const ratingElement = element.querySelector('[aria-label*="star"], [aria-label*="rating"]');
  if (ratingElement) {
    return ratingElement.getAttribute('aria-label');
  }

  // Check for class names
  const bubbleRating = element.querySelector('[class*="bubble_"], [class*="star"]');
  if (bubbleRating) {
    const className = bubbleRating.className;
    const match = className.match(/(\d+)/);
    if (match) {
      return `${match[1]} stars`;
    }
  }

  return '';
}

/**
 * Auto-scroll to load more reviews
 */
async function autoScroll() {
  console.log('Starting auto-scroll to load more reviews...');
  let scrollCount = 0;
  let lastHeight = document.body.scrollHeight;

  while (scrollCount < CONFIG.maxScrollAttempts) {
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise(resolve => setTimeout(resolve, CONFIG.scrollDelay));

    const newHeight = document.body.scrollHeight;
    if (newHeight === lastHeight) {
      console.log('No more content to load');
      break;
    }

    lastHeight = newHeight;
    scrollCount++;
    console.log(`Scroll attempt ${scrollCount}/${CONFIG.maxScrollAttempts}`);
  }
}

/**
 * Main extraction function
 */
async function extractReviews() {
  if (isExtracting) {
    console.log('Already extracting, skipping...');
    return;
  }

  isExtracting = true;
  const platform = detectPlatform();
  extractedData.platform = platform;
  extractedData.url = window.location.href; // Update URL for current page

  console.log(`Detected platform: ${platform}`);

  // Get current page number for TripAdvisor
  let pageInfo = '';
  if (platform === 'tripadvisor') {
    const pageMatch = window.location.href.match(/or(\d+)/);
    const pageNum = pageMatch ? Math.floor(parseInt(pageMatch[1]) / 15) + 1 : 1;
    pageInfo = ` (Page ${pageNum})`;

    // Check pagination info on page
    const paginationText = document.querySelector('*:contains("Showing results")');
    if (paginationText && paginationText.textContent) {
      console.log('Pagination info:', paginationText.textContent);
    }
  }

  // Auto-scroll to load more content (only for page 1 or non-paginated sites)
  if (CONFIG.autoExtract && !window.location.href.includes('-or')) {
    await autoScroll();
  }

  // Clear previous reviews for new page (but keep them in storage)
  const previousReviewCount = extractedData.reviews.length;
  extractedData.reviews = []; // Clear for new page extraction

  // Extract based on platform
  switch (platform) {
    case 'yelp':
      extractYelpReviews();
      break;
    case 'tripadvisor':
      extractTripAdvisorReviews();
      break;
    case 'google':
      extractGoogleReviews();
      break;
    default:
      console.log('Unknown platform');
  }

  // Send data to background script
  if (extractedData.reviews.length > 0) {
    chrome.runtime.sendMessage({
      action: 'saveReviews',
      data: extractedData
    }, response => {
      console.log('Data sent to background script:', response);
    });

    // Show notification with page info
    showNotification(`Extracted ${extractedData.reviews.length} reviews${pageInfo}!`, 'success');
  } else {
    showNotification(`No reviews found on this page${pageInfo}`, 'error');
  }

  // Reset extraction flag after a delay
  setTimeout(() => {
    isExtracting = false;
  }, 1000);

  return extractedData;
}

/**
 * Show notification on page
 */
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');

  // Choose color based on type
  let background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  if (type === 'error') {
    background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
  } else if (type === 'success') {
    background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
  } else if (type === 'debug') {
    background = 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
  }

  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${background};
    color: white;
    padding: 15px 25px;
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    z-index: 999999;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 14px;
    font-weight: 500;
    animation: slideIn 0.3s ease-out;
    max-width: 400px;
    word-wrap: break-word;
  `;

  notification.textContent = `🌺 Wishing Well Extractor: ${message}`;

  // Add animation
  if (!document.getElementById('ww-extractor-styles')) {
    const style = document.createElement('style');
    style.id = 'ww-extractor-styles';
    style.textContent = `
      @keyframes slideIn {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
    `;
    document.head.appendChild(style);
  }

  document.body.appendChild(notification);

  // Remove after 5 seconds (longer for debug messages)
  const duration = type === 'debug' ? 8000 : 5000;
  setTimeout(() => {
    notification.style.animation = 'slideIn 0.3s ease-out reverse';
    setTimeout(() => notification.remove(), 300);
  }, duration);
}

/**
 * Debug helper - show what elements were found
 */
function debugShowElements(selector, description) {
  if (!CONFIG.debug) return;

  const elements = document.querySelectorAll(selector);
  console.log(`[DEBUG] ${description}: Found ${elements.length} elements with selector "${selector}"`);

  // Highlight elements on page
  elements.forEach(el => {
    el.style.border = '2px solid red';
    el.style.backgroundColor = 'rgba(255,0,0,0.1)';
  });

  if (elements.length > 0) {
    showNotification(`Found ${elements.length} ${description}`, 'debug');
  }
}

/**
 * Listen for messages from popup
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Content script received message:', request);

  if (request.action === 'extractNow') {
    extractReviews().then(data => {
      sendResponse({ success: true, data: data });
    }).catch(error => {
      sendResponse({ success: false, error: error.message });
    });
    return true; // Keep message channel open for async response
  }

  if (request.action === 'getStatus') {
    sendResponse({
      platform: detectPlatform(),
      reviewCount: extractedData.reviews.length,
      businessName: extractedData.businessName
    });
  }
});

/**
 * Track URL changes for pagination
 */
let lastUrl = window.location.href;
let isExtracting = false;

// Check for URL changes (pagination)
const urlObserver = new MutationObserver(async () => {
  const currentUrl = window.location.href;

  // Check if URL has changed (pagination on TripAdvisor)
  if (currentUrl !== lastUrl && !isExtracting) {
    console.log('URL changed, checking for new reviews...');
    lastUrl = currentUrl;

    // Extract page number from URL
    const pageMatch = currentUrl.match(/or(\d+)/);
    const pageNum = pageMatch ? Math.floor(parseInt(pageMatch[1]) / 15) + 1 : 1;

    showNotification(`Detected page ${pageNum} - Extracting reviews...`, 'info');

    // Wait a bit for content to load
    setTimeout(() => {
      if (!isExtracting) {
        extractReviews();
      }
    }, 2000);
  }
});

// Start observing URL changes
if (detectPlatform() === 'tripadvisor') {
  urlObserver.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Also listen for popstate events (back/forward navigation)
  window.addEventListener('popstate', () => {
    console.log('Navigation detected via popstate');
    setTimeout(() => {
      if (!isExtracting) {
        extractReviews();
      }
    }, 2000);
  });
}

/**
 * Auto-extract on page load if enabled
 */
if (CONFIG.autoExtract) {
  // Wait for page to fully load
  if (document.readyState === 'complete') {
    setTimeout(extractReviews, 2000);
  } else {
    window.addEventListener('load', () => {
      setTimeout(extractReviews, 2000);
    });
  }
}

// Watch for pagination button clicks on TripAdvisor
if (detectPlatform() === 'tripadvisor') {
  document.addEventListener('click', (event) => {
    // Check if a pagination link was clicked
    const target = event.target;
    const isPaginationClick =
      target.closest('a[href*="/Restaurant_Review"]') ||
      target.closest('div[class*="pagination"]') ||
      target.closest('a[class*="pageNum"]') ||
      target.closest('a[class*="next"]') ||
      target.closest('a[class*="previous"]');

    if (isPaginationClick) {
      console.log('Pagination click detected');
      showNotification('Loading next page...', 'info');

      // Wait for new content to load
      setTimeout(() => {
        if (!isExtracting) {
          extractReviews();
        }
      }, 3000);
    }
  }, true);
}

/**
 * Create floating extraction button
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
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: flex-end;
  `;

  // Create main extract button
  const extractButton = document.createElement('button');
  extractButton.id = 'ww-extract-main';
  extractButton.innerHTML = `
    <span style="margin-right: 8px;">🌺</span>
    <span>Extract Reviews</span>
    <span id="ww-review-count" style="margin-left: 8px; background: rgba(255,255,255,0.2); padding: 2px 8px; border-radius: 12px;"></span>
  `;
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
    display: flex;
    align-items: center;
    animation: slideInRight 0.5s ease-out;
  `;

  // Add hover effect
  extractButton.addEventListener('mouseover', () => {
    extractButton.style.transform = 'scale(1.05)';
    extractButton.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
  });
  extractButton.addEventListener('mouseout', () => {
    extractButton.style.transform = 'scale(1)';
    extractButton.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
  });

  // Add click handler
  extractButton.addEventListener('click', async () => {
    extractButton.disabled = true;
    extractButton.style.opacity = '0.7';
    const originalText = extractButton.innerHTML;
    extractButton.innerHTML = '<span>🔄 Extracting...</span>';

    try {
      await extractReviews();
      updateReviewCount();
    } finally {
      extractButton.disabled = false;
      extractButton.style.opacity = '1';
      extractButton.innerHTML = originalText;
    }
  });

  // Create settings button (smaller)
  const settingsButton = document.createElement('button');
  settingsButton.innerHTML = '⚙️';
  settingsButton.style.cssText = `
    background: white;
    color: #667eea;
    border: 2px solid #667eea;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    font-size: 18px;
    cursor: pointer;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    transition: all 0.3s ease;
  `;

  // Set initial button state
  settingsButton.style.background = CONFIG.autoExtract ? '#667eea' : 'white';
  settingsButton.style.color = CONFIG.autoExtract ? 'white' : '#667eea';

  settingsButton.addEventListener('click', () => {
    // Toggle auto-extract
    CONFIG.autoExtract = !CONFIG.autoExtract;
    showNotification(`Auto-extract ${CONFIG.autoExtract ? 'enabled' : 'disabled'}`, 'info');
    settingsButton.style.background = CONFIG.autoExtract ? '#667eea' : 'white';
    settingsButton.style.color = CONFIG.autoExtract ? 'white' : '#667eea';
  });

  // Add page info display
  const pageInfo = document.createElement('div');
  pageInfo.id = 'ww-page-info';
  pageInfo.style.cssText = `
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 8px 16px;
    border-radius: 20px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 12px;
    margin-bottom: 5px;
    display: none;
  `;

  buttonContainer.appendChild(pageInfo);
  buttonContainer.appendChild(extractButton);
  buttonContainer.appendChild(settingsButton);

  // Add animation styles
  if (!document.getElementById('ww-button-styles')) {
    const style = document.createElement('style');
    style.id = 'ww-button-styles';
    style.textContent = `
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }

      #ww-extract-button {
        animation: slideInRight 0.5s ease-out;
      }

      @media (max-width: 768px) {
        #ww-extract-button {
          bottom: 20px;
          right: 20px;
        }
        #ww-extract-main {
          padding: 12px 20px;
          font-size: 14px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  document.body.appendChild(buttonContainer);

  // Update page info for TripAdvisor
  updatePageInfo();
  updateReviewCount();
}

/**
 * Update page info display
 */
function updatePageInfo() {
  const platform = detectPlatform();
  const pageInfoEl = document.getElementById('ww-page-info');

  if (platform === 'tripadvisor' && pageInfoEl) {
    const pageMatch = window.location.href.match(/or(\d+)/);
    const pageNum = pageMatch ? Math.floor(parseInt(pageMatch[1]) / 15) + 1 : 1;

    // Look for "Showing results X-Y of Z"
    const resultsText = Array.from(document.querySelectorAll('*')).find(el =>
      el.textContent && el.textContent.includes('Showing results')
    );

    if (resultsText) {
      pageInfoEl.textContent = resultsText.textContent.trim();
      pageInfoEl.style.display = 'block';
    } else if (pageNum > 1) {
      pageInfoEl.textContent = `Page ${pageNum}`;
      pageInfoEl.style.display = 'block';
    }
  }
}

/**
 * Update review count on button
 */
function updateReviewCount() {
  const countEl = document.getElementById('ww-review-count');
  if (countEl) {
    // Get total reviews from storage
    chrome.runtime.sendMessage({ action: 'getStats' }, (response) => {
      if (response) {
        const platform = detectPlatform();
        let count = 0;

        if (platform === 'yelp') count = response.yelpCount;
        else if (platform === 'tripadvisor') count = response.tripadvisorCount;
        else if (platform === 'google') count = response.googleCount;

        if (count > 0) {
          countEl.textContent = `${count} saved`;
          countEl.style.display = 'inline-block';
        } else {
          countEl.style.display = 'none';
        }
      }
    });
  }
}

// Create floating button on page load
if (detectPlatform() !== 'unknown') {
  // Wait a bit for page to stabilize
  setTimeout(createFloatingButton, 1000);

  // Also recreate button if page changes (SPA navigation)
  const observer = new MutationObserver(() => {
    if (!document.getElementById('ww-extract-button')) {
      createFloatingButton();
    }
    updatePageInfo();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

console.log('Wishing Well Review Extractor ready!');