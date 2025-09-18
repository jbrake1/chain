#!/usr/bin/env python3
"""
Create simple icon files for the Chrome extension
"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, filename):
    """Create a simple icon with gradient and emoji"""
    # Create image with gradient background
    img = Image.new('RGB', (size, size), color=(102, 126, 234))
    draw = ImageDraw.Draw(img)

    # Draw gradient effect
    for i in range(size):
        color_value = int(102 + (118 * i / size))
        purple_value = int(126 - (50 * i / size))
        draw.rectangle([(0, i), (size, i+1)], fill=(color_value, purple_value, 162))

    # Draw a white circle in center
    margin = size // 8
    draw.ellipse(
        [(margin, margin), (size - margin, size - margin)],
        fill='white'
    )

    # Draw "WW" text in center
    try:
        # Try to use a nice font if available
        font_size = size // 3
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
    except:
        font = ImageFont.load_default()

    text = "WW"
    # Get text size
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]

    # Draw text centered
    text_x = (size - text_width) // 2
    text_y = (size - text_height) // 2
    draw.text((text_x, text_y), text, fill=(102, 126, 234), font=font)

    # Save image
    img.save(filename, 'PNG')
    print(f"Created {filename}")

# Create icons in different sizes
sizes = {
    16: 'icon16.png',
    48: 'icon48.png',
    128: 'icon128.png'
}

for size, filename in sizes.items():
    create_icon(size, filename)

print("All icons created successfully!")