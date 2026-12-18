
import json
import math
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# --------------------------------------------------
# 1. CREATE FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="AgriSaarthi API",
    description="AI-Powered Smart Crop Advisory System",
    version="1.0.0"
)


# --------------------------------------------------
# 2. ENABLE FRONTEND CONNECTION (CORS)
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://agrisaarthi-fawn.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# 3. LOAD CROP RECOMMENDATION MODEL
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "ml" / "crop_model.json"

with open(MODEL_PATH, "r") as file:
    model = json.load(file)


# --------------------------------------------------
# 4. CROP INPUT MODEL
# --------------------------------------------------

class CropInput(BaseModel):
    N: float = Field(ge=0)
    P: float = Field(ge=0)
    K: float = Field(ge=0)
    temperature: float
    humidity: float = Field(ge=0, le=100)
    ph: float = Field(ge=0, le=14)
    rainfall: float = Field(ge=0)


# --------------------------------------------------
# 5. SOIL INPUT MODEL
# --------------------------------------------------

class SoilInput(BaseModel):
    ph: float = Field(ge=0, le=14)
    nitrogen: float = Field(ge=0)
    phosphorus: float = Field(ge=0)
    potassium: float = Field(ge=0)
    moisture: float = Field(ge=0, le=100)


# --------------------------------------------------
# 6. CROP PREDICTION FUNCTION
# --------------------------------------------------

def predict_crop(values):

    scores = {}

    for label, details in model["classes"].items():

        score = math.log(details["prior"])

        for index, value in enumerate(values):

            stats = details["features"][index]

            mean = stats["mean"]
            variance = stats["variance"]

            probability = (
                -0.5 * math.log(2 * math.pi * variance)
                - ((value - mean) ** 2) / (2 * variance)
            )

            score += probability

        scores[label] = score

    return sorted(
        scores.items(),
        key=lambda item: item[1],
        reverse=True
    )


# --------------------------------------------------
# 7. HOME API
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "message": "Welcome to AgriSaarthi Backend!",
        "status": "Running successfully"
    }


# --------------------------------------------------
# 8. HEALTH CHECK API
# --------------------------------------------------

@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "project": "AgriSaarthi"
    }


# --------------------------------------------------
# 9. MODEL STATUS API
# --------------------------------------------------

@app.get("/model-status")
def model_status():

    return {
        "model": "Gaussian Naive Bayes",
        "status": "loaded",
        "available_crops": len(model["classes"]),
        "features": model["features"]
    }


# --------------------------------------------------
# 10. CROP RECOMMENDATION API
# --------------------------------------------------

@app.post("/recommend-crop")
def recommend_crop(data: CropInput):

    try:

        values = [
            data.N,
            data.P,
            data.K,
            data.temperature,
            data.humidity,
            data.ph,
            data.rainfall
        ]

        predictions = predict_crop(values)

        return {
            "success": True,
            "recommended_crop": predictions[0][0],
            "alternative_crops": [
                crop for crop, score in predictions[1:4]
            ],
            "message": "Crop recommendation generated successfully"
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# --------------------------------------------------
# 11. SOIL ANALYSIS API
# --------------------------------------------------

@app.post("/analyze-soil")
def analyze_soil(data: SoilInput):

    advice = []

    # Check soil pH

    if data.ph < 5.5:

        condition = "Acidic Soil"

        advice.append(
            "Consider a soil-test-guided lime application."
        )

    elif data.ph > 7.5:

        condition = "Alkaline Soil"

        advice.append(
            "Check soil salinity and consider a suitable soil amendment."
        )

    else:

        condition = "Balanced Soil"

        advice.append(
            "Soil pH is within a generally suitable range for many crops."
        )

    # Check nutrients

    nutrient_status = {}

    nutrients = [
        ("Nitrogen", data.nitrogen),
        ("Phosphorus", data.phosphorus),
        ("Potassium", data.potassium)
    ]

    for nutrient, value in nutrients:

        if value < 20:

            nutrient_status[nutrient] = "Low"

            advice.append(
                f"{nutrient} level appears low."
            )

        else:

            nutrient_status[nutrient] = "Not flagged as low"

    # Check moisture

    if data.moisture < 30:

        moisture_status = "Low"

        advice.append(
            "Check irrigation requirements."
        )

    elif data.moisture > 80:

        moisture_status = "High"

        advice.append(
            "Check soil drainage."
        )

    else:

        moisture_status = "Moderate"

    return {
        "success": True,
        "soil_condition": condition,
        "nutrient_status": nutrient_status,
        "moisture_status": moisture_status,
        "advice": advice,
        "message": "Soil analysis completed successfully."
    }
