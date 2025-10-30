import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables
load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL")

if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY not found in environment")

# Configure Gemini API
genai.configure(api_key=API_KEY)
model = genai.GenerativeModel(MODEL)

app = Flask(__name__, static_folder="../frontend", static_url_path="/")
CORS(app)

@app.route("/")
def index():
    return app.send_static_file("index.html")

@app.route("/api/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        user_msg = data.get("message", "").strip()

        if not user_msg:
            return jsonify({"error": "Empty message"}), 400

        system_prompt = (
            "You are FitBot, a caring and safe AI health assistant. "
            "You give friendly, short, and safe advice for general health, posture, hydration, eye care, etc. "
            "Never diagnose or prescribe medicine. "
            "Always end with: 'If symptoms persist, please consult a doctor.'"
        )

        response = model.generate_content(f"{system_prompt}\n\nUser: {user_msg}\nAssistant:")

        return jsonify({"reply": response.text.strip()})

    except Exception as e:
        print("❌ ERROR:", e)
        return jsonify({"error": "Model request failed", "details": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=7860, debug=True)
