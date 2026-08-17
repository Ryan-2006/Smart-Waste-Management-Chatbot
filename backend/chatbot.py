from utils.preprocessing import clean_text, extract_intent
from utils.response_generator import format_chatbot_response
from backend.recycling_engine import get_recycling_guidance
from backend.database import get_db_connection

def process_chat_message(user_message: str):
    cleaned = clean_text(user_message)
    intent = extract_intent(cleaned)
    
    # Store user query in database
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('INSERT INTO chat_history (sender, message, intent) VALUES (?, ?, ?)', ('user', user_message, intent))
    conn.commit()

    # Search catalog for specific item mentioned in query
    cursor.execute('SELECT item_name FROM waste_catalog')
    catalog_items = [row['item_name'] for row in cursor.fetchall()]
    conn.close()

    matched_item = None
    for item in catalog_items:
        # Check if item keywords present in cleaned query
        keywords = clean_text(item).split()
        if any(kw in cleaned for kw in keywords if len(kw) > 3):
            matched_item = item
            break

    if matched_item:
        guidance = get_recycling_guidance(matched_item)
        bin_emoji = guidance["icon"]
        recyclable_str = "✅ Recyclable" if guidance["is_recyclable"] else ("⚠️ Hazardous" if guidance["is_hazardous"] else "♻️ Special Handling")
        
        reply_text = (
            f"### {bin_emoji} Waste Segregation Guide: **{guidance['item_name']}**\n\n"
            f"• **Category**: {guidance['category']} ({guidance['subcategory']})\n"
            f"• **Bin Color**: **{guidance['bin_color']}**\n"
            f"• **Recyclability**: {recyclable_str}\n\n"
            f"📋 **Step-by-step Handling**:\n"
            f"{guidance['disposal_instructions']}\n\n"
            f"🌱 **Eco Tip**: {guidance['eco_tip']}\n"
            f"⚡ **CO₂ Saved**: ~{guidance['co2_savings_kg']} kg"
        )
        if guidance.get("safety_alert"):
            reply_text += f"\n\n🚨 **Safety Warning**: {guidance['safety_alert']}"

        response_data = format_chatbot_response(intent, user_message, guidance=guidance, custom_text=reply_text)
    else:
        response_data = format_chatbot_response(intent, user_message)

    # Log bot reply to DB
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('INSERT INTO chat_history (sender, message, intent) VALUES (?, ?, ?)', ('bot', response_data['reply'], intent))
    conn.commit()
    conn.close()

    return response_data
