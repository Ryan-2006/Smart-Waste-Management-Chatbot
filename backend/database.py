import sqlite3
import csv
import os
from pathlib import Path
from config import DATABASE_PATH, WASTE_CATEGORIES_CSV, RECYCLING_DATA_CSV

def get_db_connection():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Table 1: Waste Items Catalog
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS waste_catalog (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            item_name TEXT UNIQUE NOT NULL,
            category TEXT NOT NULL,
            subcategory TEXT NOT NULL,
            bin_color TEXT NOT NULL,
            is_recyclable BOOLEAN NOT NULL,
            is_hazardous BOOLEAN NOT NULL,
            disposal_instructions TEXT NOT NULL,
            eco_tip TEXT NOT NULL,
            co2_savings_kg REAL DEFAULT 0.1
        )
    ''')

    # Table 2: Collection Points
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS collection_points (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            facility_type TEXT NOT NULL,
            accepted_categories TEXT NOT NULL,
            address TEXT NOT NULL,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            phone TEXT,
            hours TEXT,
            rating REAL DEFAULT 4.5
        )
    ''')

    # Table 3: User Scan History
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS scan_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            item_name TEXT NOT NULL,
            category TEXT NOT NULL,
            subcategory TEXT NOT NULL,
            confidence REAL NOT NULL,
            is_recyclable BOOLEAN NOT NULL,
            is_hazardous BOOLEAN NOT NULL,
            image_path TEXT,
            co2_saved REAL DEFAULT 0.15,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # Table 4: Chat Messages History
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sender TEXT NOT NULL,
            message TEXT NOT NULL,
            intent TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # Table 5: Eco Dashboard Statistics Cache
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS eco_stats (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            stat_key TEXT UNIQUE NOT NULL,
            stat_value REAL NOT NULL
        )
    ''')

    conn.commit()

    # Seed Database if empty
    seed_database(conn)
    conn.close()

def seed_database(conn):
    cursor = conn.cursor()
    
    # Check catalog count
    cursor.execute('SELECT COUNT(*) FROM waste_catalog')
    if cursor.fetchone()[0] == 0 and WASTE_CATEGORIES_CSV.exists():
        with open(WASTE_CATEGORIES_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                cursor.execute('''
                    INSERT OR IGNORE INTO waste_catalog (
                        item_name, category, subcategory, bin_color,
                        is_recyclable, is_hazardous, disposal_instructions, eco_tip, co2_savings_kg
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    row['item_name'], row['category'], row['subcategory'], row['bin_color'],
                    row['is_recyclable'].lower() == 'true',
                    row['is_hazardous'].lower() == 'true',
                    row['disposal_instructions'], row['eco_tip'],
                    float(row['co2_savings_kg'])
                ))
    
    # Check collection points count
    cursor.execute('SELECT COUNT(*) FROM collection_points')
    if cursor.fetchone()[0] == 0 and RECYCLING_DATA_CSV.exists():
        with open(RECYCLING_DATA_CSV, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                cursor.execute('''
                    INSERT OR IGNORE INTO collection_points (
                        name, facility_type, accepted_categories, address,
                        latitude, longitude, phone, hours, rating
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    row['name'], row['facility_type'], row['accepted_categories'], row['address'],
                    float(row['latitude']), float(row['longitude']),
                    row['phone'], row['hours'], float(row['rating'])
                ))

    # Initialize default eco stats if not existing
    default_stats = [
        ('total_scans', 24),
        ('items_recycled', 19),
        ('co2_saved_kg', 4.85),
        ('streak_days', 5)
    ]
    for key, val in default_stats:
        cursor.execute('INSERT OR IGNORE INTO eco_stats (stat_key, stat_value) VALUES (?, ?)', (key, val))

    conn.commit()

def log_scan(item_name, category, subcategory, confidence, is_recyclable, is_hazardous, image_path, co2_saved):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO scan_history (
            item_name, category, subcategory, confidence, is_recyclable, is_hazardous, image_path, co2_saved
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (item_name, category, subcategory, confidence, is_recyclable, is_hazardous, image_path, co2_saved))
    
    # Update Eco Stats counters
    cursor.execute('UPDATE eco_stats SET stat_value = stat_value + 1 WHERE stat_key = "total_scans"')
    if is_recyclable:
        cursor.execute('UPDATE eco_stats SET stat_value = stat_value + 1 WHERE stat_key = "items_recycled"')
    cursor.execute('UPDATE eco_stats SET stat_value = stat_value + ? WHERE stat_key = "co2_saved_kg"', (co2_saved,))

    conn.commit()
    conn.close()

def get_dashboard_data():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute('SELECT stat_key, stat_value FROM eco_stats')
    stats = {row['stat_key']: row['stat_value'] for row in cursor.fetchall()}

    cursor.execute('''
        SELECT category, COUNT(*) as count 
        FROM scan_history 
        GROUP BY category
    ''')
    category_counts = {row['category']: row['count'] for row in cursor.fetchall()}

    cursor.execute('''
        SELECT * FROM scan_history 
        ORDER BY timestamp DESC 
        LIMIT 10
    ''')
    recent_scans = [dict(row) for row in cursor.fetchall()]

    conn.close()
    return {
        "stats": stats,
        "category_counts": category_counts,
        "recent_scans": recent_scans
    }
