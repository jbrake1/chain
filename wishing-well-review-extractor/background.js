console.log('Background script loading...');

// Test if this even runs
chrome.action.onClicked.addListener(async (tab) => {
  console.log('Icon clicked!', tab.url);

  // Try to inject a simple alert
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        alert('Extension is working! Check console for review extraction.');
        console.log('Extension executed on this page');

        // Count reviews
        const reviews = document.querySelectorAll('[data-reviewid], [class*="review"]');
        console.log('Found elements:', reviews.length);
      }
    });
  } catch (error) {
    console.error('Failed:', error);
  }
});

console.log('Background script loaded successfully');