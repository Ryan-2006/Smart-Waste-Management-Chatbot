import re

def clean_text(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s]', '', text)
    return text

def extract_intent(cleaned_text: str) -> str:
    if any(k in cleaned_text for k in ['battery', 'batteries', 'chemical', 'paint', 'medicine', 'hazard', 'toxic', 'dangerous', 'flammable']):
        return "HAZARDOUS_SAFETY"
    elif any(k in cleaned_text for k in ['where', 'location', 'center', 'facility', 'drop off', 'point', 'map', 'near me', 'dump']):
        return "LOCATION_QUERY"
    elif any(k in cleaned_text for k in ['how to recycle', 'can i recycle', 'recycle', 'reusable', 'upcycle', 'recyclable']):
        return "RECYCLING_GUIDANCE"
    elif any(k in cleaned_text for k in ['bin', 'color', 'which bin', 'where to throw', 'segregate', 'sort', 'separate']):
        return "SEGREGATION_QUERY"
    elif any(k in cleaned_text for k in ['compost', 'food', 'organic', 'peel', 'garden', 'leaves', 'decay']):
        return "COMPOST_QUERY"
    elif any(k in cleaned_text for k in ['e waste', 'phone', 'laptop', 'cable', 'electronics', 'charger']):
        return "EWASTE_QUERY"
    elif any(k in cleaned_text for k in ['tip', 'eco', 'save', 'environment', 'stat', 'co2', 'streak']):
        return "ECO_TIPS"
    else:
        return "GENERAL_INQUIRY"
