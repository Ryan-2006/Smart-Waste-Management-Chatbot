from backend.segregation import CATEGORIES, HAZARDOUS_SAFETY_ALERTS
from backend.database import get_db_connection

UPCYCLING_IDEAS = {
    "Plastic Water Bottle (PET 1)": [
        "🌱 Self-Watering Planter: Cut in half, invert top into base with a cotton wick for herbs.",
        "🎨 Bird Feeder: Insert wooden spoons through small holes and fill with birdseed.",
        "✏️ Desk Organizer: Paint cut bottle bottoms to store pens, scissors, and paintbrushes."
    ],
    "Glass Food Jar / Bottle": [
        "🫙 Kitchen Storage: Thoroughly sterilize and use to store spices, grains, or homemade jams.",
        "🕯️ Candle Lantern: Add a tealight candle or LED string lights inside for ambient decor.",
        "💐 Vase: Wrap with twine or spray paint for a charming rustic flower vase."
    ],
    "Cardboard Delivery Box": [
        "📦 Storage Bins: Wrap in fabric or wrapping paper to create stylish closet organizers.",
        "🐈 Cat Scratcher: Cut into thin strips, coil tightly, and glue into a round scratching pad.",
        "🎁 Gift Tags & Dividers: Cut into sturdy gift tags, drawer dividers, or mailing inserts."
    ],
    "Aluminum Beverage Can": [
        "🌱 Miniature Succulent Pot: Poke drainage holes in bottom, coat with paint, and plant succulents.",
        "🕯️ Punched Tin Lantern: Fill with water, freeze solid, then punch hole patterns with a nail.",
        "📎 Desk Paperclip Cup: Smooth rim and decorate as a durable metallic desk holder."
    ],
    "Milk Jug (HDPE 2)": [
        "💧 Garden Watering Can: Poke small holes in the cap to convert into a gentle watering jug.",
        "🧹 Plastic Scoop: Cut diagonally beneath the handle to create a durable garden or pet food scoop."
    ],
    "Newspapers & Magazines": [
        "🎁 Gift Wrapping Paper: Use colorful magazine pages or classic newsprint for vintage gift wrap.",
        "🌱 Seedling Starter Pots: Fold newsprint into biodegradable seedling cups that can be planted directly."
    ]
}

def get_recycling_guidance(item_name: str, category: str = None, subcategory: str = None):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute('''
        SELECT * FROM waste_catalog 
        WHERE LOWER(item_name) LIKE LOWER(?) OR LOWER(subcategory) LIKE LOWER(?)
        LIMIT 1
    ''', (f"%{item_name}%", f"%{item_name}%"))
    
    match = cursor.fetchone()
    conn.close()

    if match:
        item = dict(match)
        cat_info = CATEGORIES.get(item['category'], {})
        
        checklist = []
        if item['is_recyclable']:
            checklist.extend([
                "Empty all liquid or solid contents",
                "Rinse thoroughly with clean water",
                "Remove caps or metal lids if required separately",
                "Flatten or condense to save bin volume"
            ])
        elif item['category'] == 'Organic Waste':
            checklist.extend([
                "Separate from non-biodegradable packaging",
                "Cut large garden prunings into smaller pieces",
                "Add to compost pile or green bin"
            ])
        elif item['is_hazardous']:
            checklist.extend([
                "Keep in original container if possible",
                "Cover terminals or seal tight",
                "Deliver to certified hazardous facility"
            ])
        else:
            checklist.append("Place securely in designated disposal bin")

        safety_alert = HAZARDOUS_SAFETY_ALERTS.get(item['subcategory'], None)
        upcycling = UPCYCLING_IDEAS.get(item['item_name'], [
            "Inspect item for reusability before recycling.",
            "Donate functional items to local charity or community thrift stores."
        ])

        return {
            "item_name": item['item_name'],
            "category": item['category'],
            "subcategory": item['subcategory'],
            "bin_color": item['bin_color'],
            "bin_hex": cat_info.get("bin_hex", "#0288d1"),
            "icon": cat_info.get("icon", "🗑️"),
            "is_recyclable": bool(item['is_recyclable']),
            "is_hazardous": bool(item['is_hazardous']),
            "disposal_instructions": item['disposal_instructions'],
            "preparation_checklist": checklist,
            "eco_tip": item['eco_tip'],
            "co2_savings_kg": item['co2_savings_kg'],
            "safety_alert": safety_alert,
            "upcycling_ideas": upcycling
        }
    
    cat_info = CATEGORIES.get(category, CATEGORIES["Recyclable Waste"])
    return {
        "item_name": item_name.title(),
        "category": category or "Recyclable Waste",
        "subcategory": subcategory or "General",
        "bin_color": cat_info["bin_color"],
        "bin_hex": cat_info["bin_hex"],
        "icon": cat_info["icon"],
        "is_recyclable": category == "Recyclable Waste" or category == "Electronic Waste",
        "is_hazardous": category == "Hazardous Waste",
        "disposal_instructions": "Inspect item material code. If plastic/glass/metal/paper, rinse and place in recyclable bin. If hazardous, take to local drop-off.",
        "preparation_checklist": ["Check for recycling symbol", "Rinse clean", "Segregate into correct bin"],
        "eco_tip": "Reduce single-use items by opting for durable reusable alternatives.",
        "co2_savings_kg": 0.15,
        "safety_alert": HAZARDOUS_SAFETY_ALERTS.get(subcategory) if category == "Hazardous Waste" else None,
        "upcycling_ideas": ["Reuse containers for home organization before recycling."]
    }
