#!/usr/bin/env python3
"""
Simple synchronous scraper for Wishing Well
"""

import json
import time
from datetime import datetime
from pathlib import Path
import re

from playwright.sync_api import sync_playwright


def scrape_wishing_well():
    """Main scraping function"""

    results = {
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

    with sync_playwright() as p:
        # Launch browser
        browser = p.chromium.launch(
            headless=True,
            args=['--disable-blink-features=AutomationControlled']
        )

        # Create context
        context = browser.new_context(
            viewport={'width': 1920, 'height': 1080},
            user_agent='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        )

        # Scrape Wishing Well Shave Ice from Yelp
        print("Scraping Wishing Well Shave Ice from Yelp...")
        page = context.new_page()

        try:
            page.goto("https://www.yelp.com/biz/wishing-well-shave-ice-hanalei-3", wait_until='domcontentloaded', timeout=30000)
            time.sleep(3)

            # Scroll to load content
            for _ in range(3):
                page.evaluate("window.scrollBy(0, window.innerHeight)")
                time.sleep(1)

            # Extract reviews
            reviews = page.query_selector_all('[data-testid*="review"] >> text=/.*/')[:10]
            for review in reviews:
                try:
                    text = review.text_content()
                    if text and len(text) > 20:
                        results["shave_ice"]["yelp_reviews"].append({
                            "text": text.strip()[:500]  # Limit length
                        })
                except:
                    continue

            print(f"Found {len(results['shave_ice']['yelp_reviews'])} Yelp reviews for Shave Ice")

        except Exception as e:
            print(f"Error scraping Yelp for Shave Ice: {e}")

        page.close()

        # Scrape from TripAdvisor
        print("Scraping Wishing Well Shave Ice from TripAdvisor...")
        page = context.new_page()

        try:
            page.goto("https://www.tripadvisor.com/Restaurant_Review-g60612-d4085315-Reviews-Wishing_Well_Shave_Ice-Hanalei_Kauai_Hawaii.html",
                     wait_until='domcontentloaded', timeout=30000)
            time.sleep(3)

            # Extract reviews
            review_containers = page.query_selector_all('[data-test-target*="review"], [class*="review"]')[:10]
            for container in review_containers:
                try:
                    text = container.text_content()
                    if text and len(text) > 20:
                        results["shave_ice"]["tripadvisor_reviews"].append({
                            "text": text.strip()[:500]  # Limit length
                        })
                except:
                    continue

            print(f"Found {len(results['shave_ice']['tripadvisor_reviews'])} TripAdvisor reviews for Shave Ice")

        except Exception as e:
            print(f"Error scraping TripAdvisor: {e}")

        page.close()

        # Search for Coffee Shop
        print("\nSearching for Wishing Well Coffee information...")
        page = context.new_page()

        try:
            page.goto("https://www.google.com/search?q=Wishing+Well+Coffee+Hanalei+Kauai",
                     wait_until='domcontentloaded', timeout=30000)
            time.sleep(2)

            # Get search results
            search_results = page.query_selector_all('[data-async-context], [class*="g "]')[:5]
            for result in search_results:
                try:
                    text = result.text_content()
                    if text and "coffee" in text.lower():
                        results["coffee"]["google_reviews"].append({
                            "text": text.strip()[:300]
                        })
                except:
                    continue

            print(f"Found {len(results['coffee']['google_reviews'])} Google results for Coffee")

        except Exception as e:
            print(f"Error searching Google: {e}")

        page.close()
        browser.close()

    # Save results
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

    # Save JSON
    with open(f'wishing_well_scraped_data_{timestamp}.json', 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    # Save text files
    for business_type, data in results.items():
        business_name = business_type.replace('_', ' ').title()

        with open(f'wishing_well_{business_type}_reviews_scraped.txt', 'w', encoding='utf-8') as f:
            f.write(f"WISHING WELL {business_name.upper()} - SCRAPED REVIEWS\n")
            f.write("="*80 + "\n\n")

            if data["yelp_reviews"]:
                f.write(f"YELP REVIEWS ({len(data['yelp_reviews'])} found)\n")
                f.write("-"*40 + "\n\n")
                for i, review in enumerate(data["yelp_reviews"], 1):
                    f.write(f"Review #{i}\n")
                    f.write(f"{review['text']}\n")
                    f.write("\n" + "-"*40 + "\n\n")

            if data["tripadvisor_reviews"]:
                f.write(f"\nTRIPADVISOR REVIEWS ({len(data['tripadvisor_reviews'])} found)\n")
                f.write("-"*40 + "\n\n")
                for i, review in enumerate(data["tripadvisor_reviews"], 1):
                    f.write(f"Review #{i}\n")
                    f.write(f"{review['text']}\n")
                    f.write("\n" + "-"*40 + "\n\n")

            if data["google_reviews"]:
                f.write(f"\nGOOGLE SEARCH RESULTS ({len(data['google_reviews'])} found)\n")
                f.write("-"*40 + "\n\n")
                for i, review in enumerate(data["google_reviews"], 1):
                    f.write(f"Result #{i}\n")
                    f.write(f"{review['text']}\n")
                    f.write("\n" + "-"*40 + "\n\n")

    print(f"\nResults saved to:")
    print(f"  - wishing_well_scraped_data_{timestamp}.json")
    print(f"  - wishing_well_shave_ice_reviews_scraped.txt")
    print(f"  - wishing_well_coffee_reviews_scraped.txt")

    return results


if __name__ == "__main__":
    print("Starting simple Wishing Well scraper...")
    print("This will attempt to scrape available data\n")

    try:
        results = scrape_wishing_well()
        print("\nScraping completed!")

        # Print summary
        for business_type, data in results.items():
            business_name = business_type.replace('_', ' ').title()
            total_reviews = (len(data.get("yelp_reviews", [])) +
                           len(data.get("tripadvisor_reviews", [])) +
                           len(data.get("google_reviews", [])))
            print(f"\n{business_name}: {total_reviews} total items found")

    except Exception as e:
        print(f"Error: {e}")