#!/usr/bin/env python3
"""
Optimized Yelp Scraper with Anti-Detection Measures
Based on 2024 best practices research
"""

import asyncio
import json
import random
import time
from datetime import datetime
from typing import Dict, List, Optional
import re

from playwright.async_api import async_playwright, Page, BrowserContext
from playwright_stealth import Stealth


class OptimizedYelpScraper:
    """
    Optimized Yelp scraper with anti-detection measures
    """

    def __init__(self):
        self.user_agents = [
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_1) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15",
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:122.0) Gecko/20100101 Firefox/122.0",
        ]
        self.results = {
            "business_info": {},
            "reviews": [],
            "menu_items": [],
            "photos": []
        }

    async def random_delay(self, min_seconds: float = 1.5, max_seconds: float = 4.5):
        """Add random human-like delay"""
        delay = random.uniform(min_seconds, max_seconds)
        await asyncio.sleep(delay)

    async def human_like_scroll(self, page: Page):
        """Perform human-like scrolling"""
        # Random scroll patterns
        scroll_patterns = [
            {"x": 0, "y": random.randint(300, 500)},
            {"x": 0, "y": random.randint(200, 400)},
            {"x": 0, "y": random.randint(100, 300)},
        ]

        for pattern in scroll_patterns:
            await page.mouse.wheel(pattern["x"], pattern["y"])
            await self.random_delay(0.5, 1.5)

    async def setup_browser(self):
        """Setup browser with anti-detection measures"""
        playwright = await async_playwright().start()

        # Browser launch arguments for stealth
        browser_args = [
            '--disable-blink-features=AutomationControlled',
            '--disable-features=IsolateOrigins,site-per-process',
            '--disable-site-isolation-trials',
            '--disable-dev-shm-usage',
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-background-timer-throttling',
            '--disable-backgrounding-occluded-windows',
            '--disable-renderer-backgrounding',
            '--disable-features=TranslateUI',
            '--disable-ipc-flooding-protection',
            '--password-store=basic',
            '--use-mock-keychain',
            '--force-color-profile=srgb',
        ]

        browser = await playwright.chromium.launch(
            headless=False,  # Headless mode is easier to detect
            args=browser_args,
            chromium_sandbox=False
        )

        # Create context with random user agent
        context = await browser.new_context(
            viewport={'width': 1920, 'height': 1080},
            user_agent=random.choice(self.user_agents),
            locale='en-US',
            timezone_id='America/Los_Angeles',
            permissions=['geolocation'],
            geolocation={'latitude': 22.2019, 'longitude': -159.4783},  # Hanalei
            accept_downloads=False,
            has_touch=False,
            is_mobile=False,
            reduced_motion='no-preference',
            device_scale_factor=1,
            offline=False,
            http_credentials=None,
            color_scheme='light',
        )

        # Add extra headers
        await context.set_extra_http_headers({
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept-Encoding': 'gzip, deflate, br',
            'DNT': '1',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'none',
            'Sec-Fetch-User': '?1',
            'Cache-Control': 'max-age=0',
        })

        return playwright, browser, context

    async def scrape_yelp_business(self, page: Page, url: str):
        """Scrape a Yelp business page with anti-detection measures"""
        try:
            print(f"Navigating to: {url}")

            # Navigate with timeout and wait for network idle
            await page.goto(url, wait_until='networkidle', timeout=60000)

            # Apply stealth modifications
            stealth = Stealth()
            await page.add_init_script(stealth.min_js())

            # Wait for content to load with human-like delay
            await self.random_delay(3, 5)

            # Check for CAPTCHA or blocking
            if await page.locator('text=/verify|captcha|blocked/i').count() > 0:
                print("Warning: Possible CAPTCHA or block detected")
                # Take screenshot for debugging
                await page.screenshot(path='captcha_detected.png')
                return False

            # Extract business information
            try:
                business_name = await page.locator('h1').first.text_content()
                rating_element = await page.locator('[aria-label*="star rating"]').first
                rating = await rating_element.get_attribute('aria-label') if rating_element else None
                review_count = await page.locator('text=/\d+ reviews?/i').first.text_content()

                self.results["business_info"] = {
                    "name": business_name.strip() if business_name else "",
                    "rating": rating,
                    "review_count": review_count.strip() if review_count else "",
                    "url": url
                }
                print(f"Found business: {business_name}")
            except Exception as e:
                print(f"Error extracting business info: {e}")

            # Scroll to load reviews with human-like behavior
            print("Scrolling to load reviews...")
            for _ in range(3):
                await self.human_like_scroll(page)
                await self.random_delay(1, 2)

            # Extract reviews
            await self.extract_reviews(page)

            # Extract menu if available
            await self.extract_menu(page)

            return True

        except Exception as e:
            print(f"Error scraping {url}: {e}")
            return False

    async def extract_reviews(self, page: Page):
        """Extract reviews from the current page"""
        try:
            # Wait for reviews to be visible
            await page.wait_for_selector('[class*="review"]', timeout=10000)

            # Multiple possible selectors for reviews
            review_selectors = [
                '[data-testid*="review"]',
                '[class*="review__"]',
                '[class*="review-content"]',
                'div[class*="margin-b3"] div[class*="arrange-unit"]'
            ]

            reviews_found = False
            for selector in review_selectors:
                review_elements = await page.locator(selector).all()
                if review_elements:
                    print(f"Found {len(review_elements)} potential review elements with selector: {selector}")
                    reviews_found = True
                    break

            if not reviews_found:
                print("No review elements found")
                return

            # Extract review text (limit to prevent overwhelming data)
            for i, review_elem in enumerate(review_elements[:20]):
                try:
                    # Extract review text
                    review_text = await review_elem.text_content()

                    if review_text and len(review_text) > 50:
                        # Try to extract reviewer name and date
                        reviewer_name = "Anonymous"
                        review_date = ""
                        review_rating = ""

                        # Attempt to find reviewer info
                        parent = review_elem
                        parent_text = await parent.text_content()

                        # Extract rating if present
                        rating_match = re.search(r'(\d+) star', parent_text)
                        if rating_match:
                            review_rating = f"{rating_match.group(1)} stars"

                        # Clean up review text
                        review_text = review_text.strip()
                        if len(review_text) > 1000:
                            review_text = review_text[:1000] + "..."

                        review_data = {
                            "reviewer": reviewer_name,
                            "date": review_date,
                            "rating": review_rating,
                            "text": review_text,
                            "index": i + 1
                        }

                        self.results["reviews"].append(review_data)
                        print(f"Extracted review #{i+1}")

                        # Random delay between extractions
                        await self.random_delay(0.2, 0.5)

                except Exception as e:
                    print(f"Error extracting review {i}: {e}")
                    continue

            print(f"Total reviews extracted: {len(self.results['reviews'])}")

        except Exception as e:
            print(f"Error extracting reviews: {e}")

    async def extract_menu(self, page: Page):
        """Extract menu items if available"""
        try:
            # Check if menu section exists
            menu_section = await page.locator('text=/menu|Menu/i').first
            if not menu_section:
                print("No menu section found")
                return

            # Look for menu items
            menu_item_selectors = [
                '[data-testid="menu-item"]',
                '[class*="menu-item"]',
                'div[class*="menu"] div[class*="arrange"]'
            ]

            for selector in menu_item_selectors:
                menu_items = await page.locator(selector).all()
                if menu_items:
                    print(f"Found {len(menu_items)} menu items")

                    for item in menu_items[:20]:
                        try:
                            item_text = await item.text_content()
                            if item_text:
                                self.results["menu_items"].append(item_text.strip())
                        except:
                            continue
                    break

        except Exception as e:
            print(f"Error extracting menu: {e}")

    async def save_results(self, business_name: str):
        """Save scraped results to files"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

        # Save JSON
        json_filename = f"yelp_{business_name.replace(' ', '_').lower()}_{timestamp}.json"
        with open(json_filename, 'w', encoding='utf-8') as f:
            json.dump(self.results, f, indent=2, ensure_ascii=False)

        # Save text report
        text_filename = f"yelp_{business_name.replace(' ', '_').lower()}_{timestamp}.txt"
        with open(text_filename, 'w', encoding='utf-8') as f:
            f.write(f"YELP SCRAPING RESULTS - {business_name.upper()}\n")
            f.write("="*80 + "\n\n")

            # Business info
            f.write("BUSINESS INFORMATION:\n")
            f.write("-"*40 + "\n")
            for key, value in self.results["business_info"].items():
                f.write(f"{key}: {value}\n")
            f.write("\n")

            # Reviews
            if self.results["reviews"]:
                f.write(f"REVIEWS ({len(self.results['reviews'])} extracted):\n")
                f.write("-"*40 + "\n\n")

                for review in self.results["reviews"]:
                    f.write(f"Review #{review['index']}\n")
                    if review['rating']:
                        f.write(f"Rating: {review['rating']}\n")
                    f.write(f"Text: {review['text']}\n")
                    f.write("\n" + "-"*40 + "\n\n")

            # Menu items
            if self.results["menu_items"]:
                f.write(f"\nMENU ITEMS ({len(self.results['menu_items'])} found):\n")
                f.write("-"*40 + "\n")
                for item in self.results["menu_items"]:
                    f.write(f"- {item}\n")

        print(f"\nResults saved to:")
        print(f"  - {json_filename}")
        print(f"  - {text_filename}")

        return json_filename, text_filename


async def main():
    """Main function to run the optimized scraper"""
    scraper = OptimizedYelpScraper()

    # URLs to scrape
    urls = [
        "https://www.yelp.com/biz/wishing-well-shave-ice-hanalei-3",
        # Can add more URLs here
    ]

    playwright = None
    browser = None

    try:
        # Setup browser with anti-detection
        playwright, browser, context = await scraper.setup_browser()

        for url in urls:
            # Create new page for each URL
            page = await context.new_page()

            # Apply stealth to page
            stealth = Stealth()
            await page.add_init_script(stealth.min_js())

            # Scrape the business
            success = await scraper.scrape_yelp_business(page, url)

            if success:
                # Save results
                await scraper.save_results("wishing_well_shave_ice")

            # Close page
            await page.close()

            # Delay between URLs
            if len(urls) > 1:
                print("\nWaiting before next URL...")
                await scraper.random_delay(5, 10)

    except Exception as e:
        print(f"Main error: {e}")

    finally:
        if browser:
            await browser.close()
        if playwright:
            await playwright.stop()

    # Print summary
    print("\n" + "="*80)
    print("SCRAPING SUMMARY")
    print("="*80)
    print(f"Business: {scraper.results['business_info'].get('name', 'Unknown')}")
    print(f"Reviews extracted: {len(scraper.results['reviews'])}")
    print(f"Menu items found: {len(scraper.results['menu_items'])}")


if __name__ == "__main__":
    print("Starting Optimized Yelp Scraper...")
    print("Using anti-detection measures based on 2024 best practices\n")
    asyncio.run(main())