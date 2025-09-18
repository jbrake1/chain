#!/usr/bin/env python3
"""
Wishing Well Reviews & Menu Scraper
Scrapes reviews and menu data from Yelp, TripAdvisor, and Google Reviews
Uses Playwright in stealth mode to avoid detection
"""

import asyncio
import json
import time
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional
import re

from playwright.async_api import async_playwright, Page, Browser


class WishingWellScraper:
    def __init__(self):
        self.browser: Optional[Browser] = None
        self.context = None
        self.results = {
            "shave_ice": {
                "yelp_reviews": [],
                "tripadvisor_reviews": [],
                "google_reviews": [],
                "menu": {},
                "info": {}
            },
            "coffee": {
                "yelp_reviews": [],
                "tripadvisor_reviews": [],
                "google_reviews": [],
                "menu": {},
                "info": {}
            }
        }

        # URLs for both locations
        self.urls = {
            "shave_ice": {
                "yelp": "https://www.yelp.com/biz/wishing-well-shave-ice-hanalei-3",
                "tripadvisor": "https://www.tripadvisor.com/Restaurant_Review-g60612-d4085315-Reviews-Wishing_Well_Shave_Ice-Hanalei_Kauai_Hawaii.html",
                "google": "https://www.google.com/search?q=Wishing+Well+Shave+Ice+Hanalei+reviews&tbm=lcl"
            },
            "coffee": {
                "yelp": "https://www.yelp.com/biz/wishing-well-coffee-hanalei",
                "tripadvisor": "https://www.tripadvisor.com/Restaurant_Review-g60612-d23775815-Reviews-Wishing_Well_Coffee-Hanalei_Kauai_Hawaii.html",
                "google": "https://www.google.com/search?q=Wishing+Well+Coffee+Hanalei+reviews&tbm=lcl"
            }
        }

    async def setup_browser(self):
        """Initialize browser with stealth settings"""
        self.playwright = await async_playwright().start()

        # Launch browser with stealth settings
        self.browser = await self.playwright.chromium.launch(
            headless=True,  # Run in headless mode to avoid display issues
            args=[
                '--disable-blink-features=AutomationControlled',
                '--disable-features=IsolateOrigins,site-per-process',
                '--disable-site-isolation-trials',
                '--disable-web-security',
                '--disable-features=IsolateOrigins',
                '--disable-site-isolation-trials',
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--no-first-run',
                '--no-zygote',
                '--use-gl=egl',
                '--window-size=1920,1080',
            ]
        )

        # Create context with realistic viewport and user agent
        self.context = await self.browser.new_context(
            viewport={'width': 1920, 'height': 1080},
            user_agent='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            locale='en-US',
            timezone_id='Pacific/Honolulu',
            permissions=['geolocation'],
            geolocation={'latitude': 22.2019, 'longitude': -159.4783},  # Hanalei coordinates
        )

        # Add cookies to appear more legitimate
        await self.context.add_cookies([
            {
                "name": "session",
                "value": "active",
                "domain": ".yelp.com",
                "path": "/"
            }
        ])

    async def apply_stealth(self, page: Page):
        """Apply stealth techniques to avoid detection"""
        # Apply stealth techniques manually since playwright-stealth may not work with async

        # Additional evasion techniques
        await page.add_init_script("""
            // Override navigator properties
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined
            });

            // Override chrome property
            window.chrome = {
                runtime: {},
            };

            // Override permissions
            const originalQuery = window.navigator.permissions.query;
            window.navigator.permissions.query = (parameters) => (
                parameters.name === 'notifications' ?
                    Promise.resolve({ state: Notification.permission }) :
                    originalQuery(parameters)
            );

            // Override plugins
            Object.defineProperty(navigator, 'plugins', {
                get: () => [1, 2, 3, 4, 5],
            });

            // Override languages
            Object.defineProperty(navigator, 'languages', {
                get: () => ['en-US', 'en'],
            });
        """)

    async def random_delay(self, min_seconds: float = 1, max_seconds: float = 3):
        """Add random delay to mimic human behavior"""
        delay = min_seconds + (max_seconds - min_seconds) * asyncio.get_event_loop().time()
        await asyncio.sleep(delay)

    async def scrape_yelp(self, page: Page, business_type: str):
        """Scrape Yelp reviews and menu"""
        try:
            url = self.urls[business_type]["yelp"]
            print(f"Scraping Yelp for {business_type}: {url}")

            await page.goto(url, wait_until='networkidle', timeout=60000)
            await self.apply_stealth(page)
            await self.random_delay(2, 4)

            # Scroll to load reviews
            for _ in range(3):
                await page.evaluate("window.scrollBy(0, window.innerHeight)")
                await self.random_delay(1, 2)

            # Extract business info
            try:
                business_name = await page.locator('h1').first.text_content()
                rating = await page.locator('[aria-label*="star rating"]').first.get_attribute('aria-label')
                review_count = await page.locator('span:has-text("reviews")').first.text_content()

                self.results[business_type]["info"]["yelp"] = {
                    "name": business_name.strip() if business_name else "",
                    "rating": rating,
                    "review_count": review_count
                }
            except Exception as e:
                print(f"Error extracting business info: {e}")

            # Extract reviews
            review_elements = await page.locator('[data-testid="review-comment"]').all()

            for i, review_elem in enumerate(review_elements[:20]):  # Limit to first 20 reviews
                try:
                    review_container = review_elem.locator('xpath=ancestor::div[contains(@class, "review")]').first

                    # Extract review details
                    reviewer_name = await review_container.locator('[data-testid="review-byline"] a').first.text_content()
                    date_text = await review_container.locator('[data-testid="review-byline"] span:has-text("/")').text_content()
                    rating_elem = await review_container.locator('[aria-label*="star rating"]').first.get_attribute('aria-label')
                    review_text = await review_elem.text_content()

                    review_data = {
                        "reviewer": reviewer_name.strip() if reviewer_name else "Anonymous",
                        "date": date_text.strip() if date_text else "",
                        "rating": rating_elem if rating_elem else "",
                        "text": review_text.strip() if review_text else ""
                    }

                    self.results[business_type]["yelp_reviews"].append(review_data)

                except Exception as e:
                    print(f"Error extracting review {i}: {e}")
                    continue

            # Try to extract menu items
            try:
                menu_section = await page.locator('section:has-text("Menu")').first
                if menu_section:
                    menu_items = await menu_section.locator('[data-testid="menu-item"]').all()

                    menu_data = {}
                    for item in menu_items[:30]:  # Limit menu items
                        try:
                            name = await item.locator('[data-testid="menu-item-name"]').text_content()
                            price = await item.locator('[data-testid="menu-item-price"]').text_content()
                            description = await item.locator('[data-testid="menu-item-description"]').text_content()

                            if name:
                                menu_data[name.strip()] = {
                                    "price": price.strip() if price else "",
                                    "description": description.strip() if description else ""
                                }
                        except:
                            continue

                    self.results[business_type]["menu"]["yelp"] = menu_data
            except Exception as e:
                print(f"No menu found on Yelp: {e}")

            print(f"Scraped {len(self.results[business_type]['yelp_reviews'])} Yelp reviews for {business_type}")

        except Exception as e:
            print(f"Error scraping Yelp for {business_type}: {e}")

    async def scrape_tripadvisor(self, page: Page, business_type: str):
        """Scrape TripAdvisor reviews"""
        try:
            url = self.urls[business_type]["tripadvisor"]
            print(f"Scraping TripAdvisor for {business_type}: {url}")

            await page.goto(url, wait_until='networkidle', timeout=60000)
            await self.apply_stealth(page)
            await self.random_delay(2, 4)

            # Extract business info
            try:
                business_name = await page.locator('h1[data-test-target="top-info-header"]').text_content()
                rating = await page.locator('[class*="bubble_rating"]').first.get_attribute('class')
                review_count = await page.locator('[class*="reviewCount"]').text_content()

                self.results[business_type]["info"]["tripadvisor"] = {
                    "name": business_name.strip() if business_name else "",
                    "rating": rating,
                    "review_count": review_count
                }
            except Exception as e:
                print(f"Error extracting TripAdvisor business info: {e}")

            # Scroll to load reviews
            for _ in range(3):
                await page.evaluate("window.scrollBy(0, window.innerHeight)")
                await self.random_delay(1, 2)

            # Extract reviews
            review_containers = await page.locator('[data-test-target="review-container"]').all()

            for i, container in enumerate(review_containers[:20]):
                try:
                    # Extract review details
                    reviewer_elem = container.locator('[class*="memberScreenName"]').first
                    reviewer_name = await reviewer_elem.text_content() if reviewer_elem else "Anonymous"

                    date_elem = container.locator('[class*="ratingDate"]').first
                    date_text = await date_elem.text_content() if date_elem else ""

                    rating_elem = container.locator('[class*="bubble_rating"]').first
                    rating_class = await rating_elem.get_attribute('class') if rating_elem else ""

                    # Extract rating number from class name
                    rating_match = re.search(r'bubble_(\d+)', rating_class)
                    rating = f"{int(rating_match.group(1))/10} stars" if rating_match else ""

                    review_elem = container.locator('[data-test-target="review-body"]').first
                    review_text = await review_elem.text_content() if review_elem else ""

                    review_data = {
                        "reviewer": reviewer_name.strip() if reviewer_name else "Anonymous",
                        "date": date_text.strip() if date_text else "",
                        "rating": rating,
                        "text": review_text.strip() if review_text else ""
                    }

                    self.results[business_type]["tripadvisor_reviews"].append(review_data)

                except Exception as e:
                    print(f"Error extracting TripAdvisor review {i}: {e}")
                    continue

            print(f"Scraped {len(self.results[business_type]['tripadvisor_reviews'])} TripAdvisor reviews for {business_type}")

        except Exception as e:
            print(f"Error scraping TripAdvisor for {business_type}: {e}")

    async def scrape_google(self, page: Page, business_type: str):
        """Scrape Google Reviews"""
        try:
            search_query = f"Wishing Well {business_type.replace('_', ' ').title()} Hanalei reviews"
            url = f"https://www.google.com/search?q={search_query.replace(' ', '+')}"

            print(f"Scraping Google for {business_type}: {url}")

            await page.goto(url, wait_until='networkidle', timeout=60000)
            await self.apply_stealth(page)
            await self.random_delay(2, 4)

            # Click on the reviews section if available
            try:
                reviews_button = await page.locator('text=/\\d+ reviews?/i').first
                if reviews_button:
                    await reviews_button.click()
                    await self.random_delay(2, 3)
            except:
                print("Could not find reviews button")

            # Try to find and click "More reviews" or similar
            try:
                more_reviews = await page.locator('text=/more reviews/i').first
                if more_reviews:
                    await more_reviews.click()
                    await self.random_delay(2, 3)
            except:
                pass

            # Extract reviews from Google's review panel
            review_elements = await page.locator('[data-review-id], [class*="review"], [role="article"]').all()

            for i, review_elem in enumerate(review_elements[:15]):
                try:
                    # Try different selectors for Google reviews
                    reviewer_name = ""
                    date_text = ""
                    rating = ""
                    review_text = ""

                    # Try to get reviewer name
                    try:
                        reviewer_name = await review_elem.locator('[class*="reviewer"], [class*="author"]').first.text_content()
                    except:
                        pass

                    # Try to get date
                    try:
                        date_text = await review_elem.locator('[class*="date"], [class*="time"]').first.text_content()
                    except:
                        pass

                    # Try to get rating
                    try:
                        rating_elem = await review_elem.locator('[role="img"][aria-label*="star"], [class*="rating"]').first
                        rating = await rating_elem.get_attribute('aria-label')
                    except:
                        pass

                    # Try to get review text
                    try:
                        review_text = await review_elem.locator('[class*="review-text"], [class*="content"], [data-review-text]').first.text_content()
                    except:
                        # Fallback to full text
                        review_text = await review_elem.text_content()

                    if review_text and len(review_text) > 10:
                        review_data = {
                            "reviewer": reviewer_name.strip() if reviewer_name else "Google User",
                            "date": date_text.strip() if date_text else "",
                            "rating": rating.strip() if rating else "",
                            "text": review_text.strip()
                        }

                        self.results[business_type]["google_reviews"].append(review_data)

                except Exception as e:
                    print(f"Error extracting Google review {i}: {e}")
                    continue

            print(f"Scraped {len(self.results[business_type]['google_reviews'])} Google reviews for {business_type}")

        except Exception as e:
            print(f"Error scraping Google for {business_type}: {e}")

    async def scrape_all(self):
        """Main scraping function"""
        await self.setup_browser()

        for business_type in ["shave_ice", "coffee"]:
            print(f"\n{'='*50}")
            print(f"Scraping data for: {business_type.replace('_', ' ').title()}")
            print('='*50)

            # Create a new page for each platform
            page = await self.context.new_page()

            # Scrape each platform
            await self.scrape_yelp(page, business_type)
            await self.random_delay(3, 5)

            await self.scrape_tripadvisor(page, business_type)
            await self.random_delay(3, 5)

            await self.scrape_google(page, business_type)

            await page.close()

            # Longer delay between businesses
            if business_type == "shave_ice":
                print("\nWaiting before scraping next business...")
                await self.random_delay(5, 8)

        if self.browser:
            await self.browser.close()
        if hasattr(self, 'playwright'):
            await self.playwright.stop()

    def save_results(self):
        """Save results to JSON files"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

        # Save raw JSON data
        with open(f'wishing_well_data_{timestamp}.json', 'w', encoding='utf-8') as f:
            json.dump(self.results, f, indent=2, ensure_ascii=False)

        # Create formatted review files
        for business_type, data in self.results.items():
            business_name = business_type.replace('_', ' ').title()

            # Create reviews file
            with open(f'wishing_well_{business_type}_reviews.txt', 'w', encoding='utf-8') as f:
                f.write(f"WISHING WELL {business_name.upper()} - REVIEWS\n")
                f.write("="*80 + "\n\n")

                # Write business info
                if data.get("info"):
                    f.write("BUSINESS INFORMATION:\n")
                    f.write("-"*40 + "\n")
                    for platform, info in data["info"].items():
                        f.write(f"\n{platform.upper()}:\n")
                        for key, value in info.items():
                            f.write(f"  {key}: {value}\n")
                    f.write("\n" + "="*80 + "\n\n")

                # Write Yelp reviews
                if data["yelp_reviews"]:
                    f.write(f"YELP REVIEWS ({len(data['yelp_reviews'])} reviews)\n")
                    f.write("-"*40 + "\n\n")
                    for i, review in enumerate(data["yelp_reviews"], 1):
                        f.write(f"Review #{i}\n")
                        f.write(f"Reviewer: {review['reviewer']}\n")
                        f.write(f"Date: {review['date']}\n")
                        f.write(f"Rating: {review['rating']}\n")
                        f.write(f"Review: {review['text']}\n")
                        f.write("\n" + "-"*40 + "\n\n")

                # Write TripAdvisor reviews
                if data["tripadvisor_reviews"]:
                    f.write(f"\nTRIPADVISOR REVIEWS ({len(data['tripadvisor_reviews'])} reviews)\n")
                    f.write("-"*40 + "\n\n")
                    for i, review in enumerate(data["tripadvisor_reviews"], 1):
                        f.write(f"Review #{i}\n")
                        f.write(f"Reviewer: {review['reviewer']}\n")
                        f.write(f"Date: {review['date']}\n")
                        f.write(f"Rating: {review['rating']}\n")
                        f.write(f"Review: {review['text']}\n")
                        f.write("\n" + "-"*40 + "\n\n")

                # Write Google reviews
                if data["google_reviews"]:
                    f.write(f"\nGOOGLE REVIEWS ({len(data['google_reviews'])} reviews)\n")
                    f.write("-"*40 + "\n\n")
                    for i, review in enumerate(data["google_reviews"], 1):
                        f.write(f"Review #{i}\n")
                        f.write(f"Reviewer: {review['reviewer']}\n")
                        f.write(f"Date: {review['date']}\n")
                        f.write(f"Rating: {review['rating']}\n")
                        f.write(f"Review: {review['text']}\n")
                        f.write("\n" + "-"*40 + "\n\n")

            # Create menu file
            if data.get("menu"):
                with open(f'wishing_well_{business_type}_menu.txt', 'w', encoding='utf-8') as f:
                    f.write(f"WISHING WELL {business_name.upper()} - MENU\n")
                    f.write("="*80 + "\n\n")

                    for platform, menu_items in data["menu"].items():
                        if menu_items:
                            f.write(f"{platform.upper()} MENU:\n")
                            f.write("-"*40 + "\n\n")
                            for item_name, item_data in menu_items.items():
                                f.write(f"Item: {item_name}\n")
                                if item_data.get("price"):
                                    f.write(f"Price: {item_data['price']}\n")
                                if item_data.get("description"):
                                    f.write(f"Description: {item_data['description']}\n")
                                f.write("\n")
                            f.write("\n" + "="*80 + "\n\n")

        print(f"\nResults saved to:")
        print(f"  - wishing_well_data_{timestamp}.json (raw data)")
        print(f"  - wishing_well_shave_ice_reviews.txt")
        print(f"  - wishing_well_coffee_reviews.txt")
        print(f"  - wishing_well_shave_ice_menu.txt")
        print(f"  - wishing_well_coffee_menu.txt")


async def main():
    """Main function"""
    print("Starting Wishing Well scraper...")
    print("This will scrape reviews from Yelp, TripAdvisor, and Google")
    print("Browser will run in visible mode for monitoring\n")

    scraper = WishingWellScraper()

    try:
        await scraper.scrape_all()
        scraper.save_results()
        print("\nScraping completed successfully!")

        # Print summary
        for business_type, data in scraper.results.items():
            business_name = business_type.replace('_', ' ').title()
            print(f"\n{business_name}:")
            print(f"  Yelp reviews: {len(data['yelp_reviews'])}")
            print(f"  TripAdvisor reviews: {len(data['tripadvisor_reviews'])}")
            print(f"  Google reviews: {len(data['google_reviews'])}")
            if data.get('menu'):
                total_menu_items = sum(len(items) for items in data['menu'].values())
                print(f"  Menu items: {total_menu_items}")

    except Exception as e:
        print(f"Error during scraping: {e}")
        raise


if __name__ == "__main__":
    asyncio.run(main())