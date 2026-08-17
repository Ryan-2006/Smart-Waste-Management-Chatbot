import uvicorn
import webbrowser
import threading
import time
import sys

def open_browser():
    time.sleep(1.5)
    webbrowser.open("http://127.0.0.1:8000")

if __name__ == "__main__":
    print("==================================================================")
    print("  ♻️ EcoSort AI - Smart Waste Management & Segregation Assistant")
    print("==================================================================")
    print("🚀 Starting local server at http://127.0.0.1:8000 ...")
    print("Press CTRL+C in this terminal to stop the application.\n")
    
    # Automatically open web browser
    threading.Thread(target=open_browser, daemon=True).start()
    
    try:
        uvicorn.run("backend.app:app", host="127.0.0.1", port=8000, reload=True)
    except Exception as e:
        print(f"\n⚠️ Port 8000 busy, trying fallback port 8080...")
        uvicorn.run("backend.app:app", host="127.0.0.1", port=8080, reload=True)
