"""
Waste Segregation & Classification Specifications
"""

CATEGORIES = {
    "Organic Waste": {
        "subcategories": ["Food Waste", "Garden Waste"],
        "bin_color": "Green",
        "bin_hex": "#2e7d32",
        "description": "Biodegradable organic matter suitable for composting.",
        "icon": "🌱"
    },
    "Recyclable Waste": {
        "subcategories": ["Plastic", "Paper", "Glass", "Metal"],
        "bin_color": "Yellow / Blue",
        "bin_hex": "#0288d1",
        "description": "Materials that can be reprocessed into raw materials for manufacturing.",
        "icon": "♻️"
    },
    "Hazardous Waste": {
        "subcategories": ["Batteries", "Chemicals", "Medical Waste"],
        "bin_color": "Red",
        "bin_hex": "#d32f2f",
        "description": "Dangerous materials posing toxic, flammable, or biohazard risks.",
        "icon": "⚠️"
    },
    "Electronic Waste": {
        "subcategories": ["Phones", "Cables", "Electronic Components"],
        "bin_color": "Purple / Black",
        "bin_hex": "#7b1fa2",
        "description": "Discarded electrical devices containing heavy metals and circuit boards.",
        "icon": "📱"
    }
}

HAZARDOUS_SAFETY_ALERTS = {
    "Batteries": "DO NOT place in normal trash! Damaged batteries cause landfill fires. Tape battery terminals with electrical tape and bring to an authorized collection point.",
    "Chemicals": "Keep in original labeled containers. Never mix different household chemicals! Dispose at certified municipal chemical drop-offs.",
    "Medical Waste": "Enclose needles/syringes in a puncture-proof sharp container. Return unused medicines to pharmacy take-back stations."
}

BIN_SYSTEM_GUIDE = [
    {
        "color": "Green Bin",
        "accepted": "Food leftovers, fruit peels, coffee grounds, garden prunings, leaves",
        "prohibited": "Plastics, metals, diapers, animal feces, plastic bags",
        "hex": "#2e7d32"
    },
    {
        "color": "Blue / Yellow Bin",
        "accepted": "Clean plastic bottles, cardboard boxes, aluminum cans, glass containers, clean paper",
        "prohibited": "Greasy pizza boxes, plastic film/bags, hazardous containers, ceramics",
        "hex": "#0288d1"
    },
    {
        "color": "Red Bin",
        "accepted": "Household batteries, light bulbs, paint tins, bleach bottles, medical sharps",
        "prohibited": "Regular food waste, clean paper, non-hazardous electronics",
        "hex": "#d32f2f"
    },
    {
        "color": "Purple / E-Waste Bin",
        "accepted": "Smartphones, chargers, cables, circuit boards, small appliances",
        "prohibited": "Wet organic waste, standard batteries without protection, glass bottles",
        "hex": "#7b1fa2"
    }
]
