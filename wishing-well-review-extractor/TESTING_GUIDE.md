# Testing Guide for Manual Extraction Button

## Quick Installation Steps

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Reload" on the extension if already installed, or "Load unpacked" if new
4. Select the `/Users/james/chain/wishing-well-review-extractor` folder

## Testing the Manual Extraction Button

### Test Sites
- **TripAdvisor**: https://www.tripadvisor.com/Restaurant_Review-g60982-d10755493-Reviews-Wishing_Well_Shave_Ice-Hanalei_Kauai_Hawaii.html
- **Yelp**: https://www.yelp.com/biz/wishing-well-shave-ice-hanalei
- **Google**: Search "Wishing Well Shave Ice Hanalei" and click on reviews

### What to Look For

1. **Manual Button Appearance**
   - Purple gradient button should appear in bottom-right corner
   - Shows "🌺 Extract Reviews" text
   - Displays review count if any saved

2. **Manual Extraction Process**
   - Navigate to any review page
   - Click the floating purple "Extract Reviews" button
   - Button should change to "🔄 Extracting..."
   - Watch for auto-scrolling (loading more reviews)
   - Green notification appears when complete
   - Files auto-download to Downloads/WishingWellReviews/

3. **Pagination Testing (TripAdvisor)**
   - Go to page 1, click "Extract Reviews" button
   - Navigate to page 2 (click "Next" or page number)
   - Click "Extract Reviews" button again
   - Each page should save as separate file with page number

4. **Settings Toggle**
   - Click the ⚙️ settings icon on the floating button
   - Can toggle between Manual and Auto mode
   - In Manual mode: Must click button to extract
   - In Auto mode: Extraction starts automatically

## Expected File Output

After extracting from TripAdvisor page 1 and 2:
```
Downloads/WishingWellReviews/
├── wishing_well_shave_ice_tripadvisor_2025-01-17-12-30-45.json
├── wishing_well_shave_ice_tripadvisor_2025-01-17-12-30-45.txt
├── wishing_well_shave_ice_tripadvisor_page2_2025-01-17-12-31-15.json
└── wishing_well_shave_ice_tripadvisor_page2_2025-01-17-12-31-15.txt
```

## Troubleshooting

- **Button not appearing?**
  - Reload the extension in chrome://extensions/
  - Refresh the review page

- **Extraction not working?**
  - Check Chrome DevTools Console (F12) for errors
  - Make sure you're on a supported review page

- **Files not downloading?**
  - Check Chrome download settings
  - Look in Downloads/WishingWellReviews folder

## Success Indicators

✅ Manual button visible on review pages
✅ Click button triggers extraction
✅ Auto-scrolling loads more reviews
✅ Files download automatically
✅ Each pagination saves as separate file
✅ Review counts update in extension popup