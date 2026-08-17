import os
from pathlib import Path

# Base Directory
BASE_DIR = Path(__file__).resolve().parent

# Database Configuration
DATABASE_PATH = BASE_DIR / "database" / "waste_management.db"

# Dataset Paths
DATASETS_DIR = BASE_DIR / "datasets"
WASTE_CATEGORIES_CSV = DATASETS_DIR / "waste_categories.csv"
RECYCLING_DATA_CSV = DATASETS_DIR / "recycling_data.csv"

# Storage Directories
STATIC_DIR = BASE_DIR / "static"
UPLOADS_DIR = STATIC_DIR / "uploads"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

(BASE_DIR / "database").mkdir(parents=True, exist_ok=True)

# API Keys & Defaults
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
APP_TITLE = "EcoSort AI - Smart Waste Management & Segregation Assistant"
DEBUG = True
