import os
import uuid
from fastapi import FastAPI, UploadFile, File, Form, Query, Request, Response
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from config import BASE_DIR, STATIC_DIR, UPLOADS_DIR, APP_TITLE
from backend.database import init_db, log_scan, get_dashboard_data, get_db_connection
from backend.waste_classifier import classify_waste_image
from backend.chatbot import process_chat_message
from backend.location_service import get_collection_points

app = FastAPI(title=APP_TITLE, version="1.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))

@app.on_event("startup")
def startup_event():
    init_db()

@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    svg_content = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">♻️</text></svg>'
    return Response(content=svg_content, media_type="image/svg+xml")

# --- Page Routes ---
@app.get("/")
def render_home(request: Request):
    return templates.TemplateResponse(request=request, name="index.html", context={"active_tab": "home"})

@app.get("/chatbot")
def render_chatbot(request: Request):
    return templates.TemplateResponse(request=request, name="index.html", context={"active_tab": "chatbot"})

@app.get("/dashboard")
def render_dashboard(request: Request):
    return templates.TemplateResponse(request=request, name="index.html", context={"active_tab": "dashboard"})

@app.get("/location")
def render_location(request: Request):
    return templates.TemplateResponse(request=request, name="index.html", context={"active_tab": "location"})

@app.get("/catalog")
def render_catalog(request: Request):
    return templates.TemplateResponse(request=request, name="index.html", context={"active_tab": "catalog"})

@app.get("/quiz")
def render_quiz(request: Request):
    return templates.TemplateResponse(request=request, name="index.html", context={"active_tab": "quiz"})


# --- REST API Endpoints ---

class ChatRequest(BaseModel):
    message: str

@app.post("/api/classify")
async def api_classify_waste(file: UploadFile = File(...)):
    contents = await file.read()
    filename = f"{uuid.uuid4().hex[:8]}_{file.filename}"
    file_path = UPLOADS_DIR / filename
    with open(file_path, "wb") as f:
        f.write(contents)
    
    result = classify_waste_image(contents, file.filename)
    guidance = result["guidance"]

    log_scan(
        item_name=guidance["item_name"],
        category=guidance["category"],
        subcategory=guidance["subcategory"],
        confidence=result["confidence"],
        is_recyclable=guidance["is_recyclable"],
        is_hazardous=guidance["is_hazardous"],
        image_path=f"/static/uploads/{filename}",
        co2_saved=guidance["co2_savings_kg"]
    )

    result["uploaded_image_url"] = f"/static/uploads/{filename}"
    return result

@app.post("/api/chat")
def api_chat(payload: ChatRequest):
    if not payload.message or not payload.message.strip():
        return {"error": "Message cannot be empty"}
    return process_chat_message(payload.message)

@app.get("/api/locations")
def api_locations(
    category: str = Query("all"),
    user_lat: float = Query(37.7749),
    user_lon: float = Query(-122.4194),
    search: str = Query(None)
):
    return get_collection_points(category=category, user_lat=user_lat, user_lon=user_lon, search=search)

@app.get("/api/dashboard")
def api_dashboard():
    return get_dashboard_data()

@app.get("/api/catalog")
def api_catalog(search: str = Query(None), category: str = Query(None)):
    conn = get_db_connection()
    cursor = conn.cursor()
    query = 'SELECT * FROM waste_catalog WHERE 1=1'
    params = []
    
    if search:
        query += ' AND (LOWER(item_name) LIKE LOWER(?) OR LOWER(subcategory) LIKE LOWER(?))'
        params.extend([f"%{search}%", f"%{search}%"])
    if category and category.lower() != 'all':
        query += ' AND LOWER(category) = LOWER(?)'
        params.append(category)

    cursor.execute(query, params)
    items = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return items

@app.get("/api/quiz")
def api_quiz():
    return [
        {
            "id": 1,
            "question": "Can pizza boxes with heavy grease stains be placed in standard paper recycling bins?",
            "options": [
                "Yes, paper is recyclable regardless of grease",
                "No, grease contaminates paper pulp; compost or trim clean parts",
                "Yes, if you rinse the box with water first",
                "Only if the cardboard is cut into small pieces"
            ],
            "correct_index": 1,
            "explanation": "Grease and oil ruin paper fibers during recycling process. Clean cardboard is recyclable, but greasy sections must be composted or discarded."
        },
        {
            "id": 2,
            "question": "Where should old AA, AAA, and rechargeable lithium-ion batteries be disposed of?",
            "options": [
                "Regular blue paper recycling bin",
                "Standard green organic trash bin",
                "Red hazardous waste depot or retail battery collection box",
                "Flush down the drain"
            ],
            "correct_index": 2,
            "explanation": "Batteries can short-circuit, spark, and cause dangerous landfill or recycling truck fires. Always take them to designated battery drop boxes!"
        },
        {
            "id": 3,
            "question": "Why is it essential to rinse out food containers before recycling them?",
            "options": [
                "To make the bin smell better",
                "To prevent leftover food from contaminating an entire batch of recyclables",
                "Because unwashed plastic turns into glass",
                "It isn't necessary; recycling facilities wash everything"
            ],
            "correct_index": 1,
            "explanation": "Food residue can rot, attract pests, and cause entire truckloads of recyclable plastic or glass to be rejected and sent to landfills."
        },
        {
            "id": 4,
            "question": "Which bin color is typically assigned to organic food scraps and garden waste?",
            "options": [
                "Green Bin 🟢",
                "Red Bin 🔴",
                "Purple Bin 🟣",
                "Yellow Bin 🟡"
            ],
            "correct_index": 0,
            "explanation": "Green bins are universally designated for compostable organic waste, such as vegetable scraps, coffee grounds, and garden leaves."
        },
        {
            "id": 5,
            "question": "What is the best way to handle electronic waste (old smartphones, cables, chargers)?",
            "options": [
                "Throw them in the ocean",
                "Burn them in a backyard incinerator",
                "Take to authorized E-waste collection centers to reclaim precious metals",
                "Store them in the attic forever"
            ],
            "correct_index": 2,
            "explanation": "E-waste contains valuable gold, silver, copper, and rare earth elements that can be safely extracted and reused in new technology."
        }
    ]
