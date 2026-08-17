def format_chatbot_response(intent: str, query: str, guidance: dict = None, custom_text: str = None) -> dict:
    if custom_text:
        return {
            "intent": intent,
            "reply": custom_text,
            "suggestions": [
                "How do I recycle plastic bottles?",
                "Where can I throw old batteries?",
                "Find nearest e-waste center",
                "Give me an eco tip"
            ]
        }

    if intent == "HAZARDOUS_SAFETY":
        reply = (
            "⚠️ **Hazardous Waste Safety Notice**\n\n"
            "Hazardous items like batteries, electronics, chemicals, and medical waste should **never** be placed into regular household trash or standard recycling bins.\n\n"
            "• **Batteries**: Tape the terminal contacts and take them to a retail battery drop-box.\n"
            "• **Chemicals**: Keep in original labeled containers and take to a municipal chemical collection day.\n"
            "• **Medicines**: Return to pharmacy take-back stations.\n\n"
            "📍 *Use the Collection Point Finder tab to locate your nearest hazardous waste depot.*"
        )
        suggestions = ["Find nearest hazardous center", "Can I recycle lithium batteries?", "Which bin for paint cans?"]

    elif intent == "LOCATION_QUERY":
        reply = (
            "📍 **Recycling Collection Facilities**\n\n"
            "You can locate verified local collection points, scrap yards, e-waste drop boxes, and hazardous disposal depots on our interactive map!\n\n"
            "👉 Switch to the **Collection Finder** tab above to view opening hours, accepted waste types, directions, and phone numbers."
        )
        suggestions = ["Show nearest e-waste center", "Where to drop off glass bottles?", "EcoCentral Recycling Hub hours"]

    elif intent == "COMPOST_QUERY":
        reply = (
            "🌱 **Organic Waste & Composting Guide**\n\n"
            "Organic waste includes fruit/vegetable scraps, coffee grounds, eggshells, garden leaves, and prunings.\n\n"
            "**Bin Assignment**: Green Organic Bin 🟢\n"
            "**Home Composting**: Layer green moist materials (food scraps) with brown dry materials (leaves/paper). Keep moist and aerate weekly!\n"
            "**Environmental Impact**: Saves ~0.08 kg of CO₂ per kg diverted from landfills."
        )
        suggestions = ["Can coffee grounds go in garden?", "Are tea bags compostable?", "What cannot go in compost?"]

    elif intent == "EWASTE_QUERY":
        reply = (
            "📱 **Electronic Waste (E-Waste) Segregation**\n\n"
            "E-waste includes smartphones, chargers, laptops, cables, circuit boards, and appliances.\n\n"
            "**Bin Assignment**: Purple / Special E-Waste Drop Box 🟣\n"
            "**Instructions**: Always erase personal data before recycling. Cables can be bundled together.\n"
            "**Recycling Potential**: Reclaims valuable copper, gold, silver, and rare earth metals!"
        )
        suggestions = ["Where to recycle old cables?", "How to prepare smartphone for trade-in?", "Find e-waste collection center"]

    elif intent == "ECO_TIPS":
        reply = (
            "🌱 **Smart Eco Tip of the Day**\n\n"
            "**Did you know?** Recycling a single aluminum beverage can saves enough electricity to run a TV for over 3 hours! ⚡\n\n"
            "💡 *Top Action*: Always rinse out food/drink containers before tossing them in the recycling bin to prevent contamination of an entire batch!"
        )
        suggestions = ["Another eco tip", "Check my CO2 savings", "How does plastic recycling work?"]

    else:
        reply = (
            "🤖 **EcoSort AI Assistant**\n\n"
            "I can help you segregate, recycle, and safely dispose of any household waste item!\n\n"
            "Try asking me about:\n"
            "• Specific items (e.g. *'How to recycle pizza boxes?'*)\n"
            "• Bin colors (e.g. *'Which bin for light bulbs?'*)\n"
            "• Hazardous materials (e.g. *'Where to throw rechargeable batteries?'*)\n"
            "• Or **upload an image** in the Scanner tab for instant visual AI identification!"
        )
        suggestions = [
            "How to recycle plastic water bottles?",
            "Where to throw batteries?",
            "Is cardboard recyclable?",
            "Find collection points nearby"
        ]

    return {
        "intent": intent,
        "reply": reply,
        "suggestions": suggestions
    }
