# ♻️ Smart Waste Management Chatbot (EcoSort AI)

An AI-powered waste identification, segregation guidance, recycling facility finder, and user eco tracking platform built with **Python (FastAPI)**, **Computer Vision**, **NLP Chatbot Assistant**, **Leaflet Maps**, and a **Glassmorphism Web UI**.

---

## 🤖 Key Features

1. **📷 Waste Image Recognition**: Identifies waste types (Organic, Recyclable, Hazardous, E-Waste) with bounding boxes and confidence scores using Computer Vision heuristics and deep feature analysis.
2. **💬 AI Waste Assistant**: Answers queries on how to dispose of items, bin color coding, recycling codes (PET 1, HDPE 2, etc.), with voice speech-to-text input support.
3. **🗑️ Smart Segregation & Recycling Guidance**: Generates step-by-step preparation checklists (rinse, flatten, remove lids), bin assignment, and environmental impact (CO₂ savings).
4. **⚠️ Hazardous Waste Detection**: Detects dangerous items like Lithium-ion batteries, chemicals, bulbs, and medical waste, delivering safety protocols.
5. **📍 Collection Point Finder**: Interactive Leaflet map displaying nearby recycling hubs, e-waste drop boxes, and scrap yards with distance calculations and category filters.
6. **📊 User Eco Dashboard**: Tracks total items scanned, CO₂ diverted, recycling streaks, waste breakdown charts, and unlocks gamified eco achievement badges.

---

## 📁 Architecture Overview

```
Smart-Waste-Management-Chatbot/
│
├── backend/
│   ├── app.py               # Main FastAPI application & REST endpoints
│   ├── chatbot.py           # NLP Intent parser & Chatbot engine
│   ├── waste_classifier.py  # Computer Vision waste classification engine
│   ├── recycling_engine.py  # Segregation & recycling guidance processor
│   ├── segregation.py       # Waste category definitions & hazardous safety rules
│   ├── location_service.py  # Haversine distance search & facility finder
│   └── database.py          # SQLite database connection, tables & seed logic
│
├── ai_models/
│   └── labels.json          # Waste class mapping and metadata
│
├── datasets/
│   ├── waste_categories.csv # Master dataset of 16+ waste items with disposal rules
│   └── recycling_data.csv   # Verified recycling facilities & drop-off locations
│
├── static/
│   ├── css/
│   │   └── style.css        # Glassmorphism UI styling, dark/light theme
│   └── js/
│       ├── main.js          # SPA tab navigation & notifications
│       ├── chatbot.js       # Chat UI, voice input, markdown renderer
│       ├── scanner.js       # File drag-and-drop, camera preview, bounding boxes
│       ├── map.js           # Leaflet map, geolocation, category markers
│       └── dashboard.js     # Stats animation, charts, history log, badges
│
├── templates/
│   ├── index.html           # Main SPA layout
│   ├── chatbot.html         # Redirect view
│   ├── dashboard.html       # Redirect view
│   └── location.html        # Redirect view
│
├── database/
│   └── waste_management.db  # SQLite database instance
│
├── utils/
│   ├── image_processing.py  # PIL image analysis & edge detection
│   ├── preprocessing.py     # Text cleaning & intent extractor
│   └── response_generator.py # Formatted chatbot markdown responses
│
├── requirements.txt         # Dependencies
├── config.py                # Configuration & paths
└── README.md                # Documentation
```

---

## 🚀 Quick Start & Installation

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the FastAPI Server
```bash
python -m uvicorn backend.app:app --reload --port 8000
```
or
```bash
python -c "import uvicorn; from backend.app import app; uvicorn.run(app, host='127.0.0.1', port=8000)"
```

### 3. Open in Browser
Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your web browser.

---

## 🧪 Testing API Endpoints

- **GET `/api/dashboard`**: Returns user statistics and scan logs.
- **GET `/api/locations?category=Plastic`**: Returns nearby facilities filtered by waste type.
- **POST `/api/chat`**: Sends user question to AI assistant.
  ```json
  { "message": "Where should I throw rechargeable AA batteries?" }
  ```
- **POST `/api/classify`**: Uploads image file (`file=@bottle.jpg`) to classify waste.
