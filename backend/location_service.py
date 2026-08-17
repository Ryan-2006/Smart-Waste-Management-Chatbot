import math
from backend.database import get_db_connection

def haversine_distance(lat1, lon1, lat2, lon2):
    """
    Calculates distance in kilometers between two latitude/longitude points.
    """
    R = 6371.0 # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)

def get_collection_points(category: str = None, user_lat: float = 37.7749, user_lon: float = -122.4194, search: str = None):
    conn = get_db_connection()
    cursor = conn.cursor()

    query = 'SELECT * FROM collection_points WHERE 1=1'
    params = []

    if category and category.lower() != 'all':
        query += ' AND LOWER(accepted_categories) LIKE LOWER(?)'
        params.append(f"%{category}%")

    if search:
        query += ' AND (LOWER(name) LIKE LOWER(?) OR LOWER(address) LIKE LOWER(?))'
        params.append(f"%{search}%")
        params.append(f"%{search}%")

    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()

    results = []
    for row in rows:
        facility = dict(row)
        dist_km = haversine_distance(user_lat, user_lon, facility['latitude'], facility['longitude'])
        facility['distance_km'] = dist_km
        results.append(facility)

    # Sort facilities by proximity (closest first)
    results.sort(key=lambda x: x['distance_km'])
    return results
