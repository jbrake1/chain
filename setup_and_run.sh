#!/bin/bash

echo "Setting up Wishing Well scraper..."

# Install Python dependencies
echo "Installing Python packages..."
pip install -r requirements.txt

# Install Playwright browsers
echo "Installing Playwright browsers..."
playwright install chromium

# Install playwright-stealth if not already installed
pip install playwright-stealth

echo "Setup complete!"
echo ""
echo "Running the scraper..."
python wishing_well_scraper.py