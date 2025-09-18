/**
 * Wishing Well Review Extractor - Popup Script
 */

// Update stats on load
updateStats();
getCurrentPageInfo();

// Update stats function
function updateStats() {
  chrome.runtime.sendMessage({ action: 'getStats' }, (response) => {
    if (response) {
      document.getElementById('yelpCount').textContent = response.yelpCount || 0;
      document.getElementById('tripadvisorCount').textContent = response.tripadvisorCount || 0;
      document.getElementById('googleCount').textContent = response.googleCount || 0;

      const total = (response.yelpCount || 0) + (response.tripadvisorCount || 0) + (response.googleCount || 0);
      document.getElementById('totalReviews').textContent = `Total: ${total} Reviews`;
    }
  });
}

// Get current page info
function getCurrentPageInfo() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'getStatus' }, (response) => {
        if (response && response.platform !== 'unknown') {
          document.getElementById('currentPage').style.display = 'block';
          document.getElementById('platform').textContent = response.platform.toUpperCase();
          document.getElementById('businessName').textContent = response.businessName || 'Ready to extract';
        }
      });
    }
  });
}

// Extract button
document.getElementById('extractBtn').addEventListener('click', () => {
  showStatus('Extracting reviews... This may take a moment while scrolling to load more content.');

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'extractNow' }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus('Error: Not on a supported page. Please navigate to Yelp, TripAdvisor, or Google reviews.', 'error');
        return;
      }

      if (response && response.success) {
        const reviewCount = response.data.reviews ? response.data.reviews.length : 0;
        showStatus(`Success! Extracted ${reviewCount} reviews from ${response.data.businessName || 'page'}`, 'success');
        setTimeout(updateStats, 1000);
      } else {
        showStatus('Failed to extract reviews. Please try again.', 'error');
      }
    });
  });
});

// Download button
document.getElementById('downloadBtn').addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: 'downloadData' }, (response) => {
    showStatus('All data downloaded to Downloads/WishingWellReviews folder!', 'success');
  });
});

// Clear button
document.getElementById('clearBtn').addEventListener('click', () => {
  if (confirm('Are you sure you want to clear all stored reviews?')) {
    chrome.runtime.sendMessage({ action: 'clearData' }, (response) => {
      showStatus('All data cleared!', 'success');
      updateStats();
    });
  }
});

// Show status message
function showStatus(message, type = 'info') {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.className = 'status show';

  if (type === 'error') {
    statusEl.style.background = 'rgba(239, 68, 68, 0.2)';
  } else if (type === 'success') {
    statusEl.style.background = 'rgba(34, 197, 94, 0.2)';
  } else {
    statusEl.style.background = 'rgba(255, 255, 255, 0.1)';
  }

  setTimeout(() => {
    statusEl.classList.remove('show');
  }, 5000);
}

// Auto-refresh stats every 2 seconds when popup is open
setInterval(updateStats, 2000);