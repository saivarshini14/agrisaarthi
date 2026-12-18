
import { useState } from "react";
import axios from "axios";
import {
  Sprout,
  MapPin,
  Leaf,
  LoaderCircle,
  CheckCircle,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function CropRecommendation() {
  const { language, updateFarmingData } = useLanguage();
  const te = language === "te";

  const labels = {
    title: te ? "స్మార్ట్ పంట సిఫార్సు" : "Smart Crop Recommendation",
    description: te
      ? "నేల పోషకాలు మరియు వాతావరణ పరిస్థితుల ఆధారంగా అనువైన పంటలను కనుగొనండి."
      : "Discover suitable crops using soil nutrients and environmental conditions.",
    farm: te ? "వ్యవసాయ వివరాలు" : "Farm Information",
    location: te ? "వ్యవసాయ ప్రాంతం" : "Farm Location",
    locationPlaceholder: te ? "మీ ప్రాంతాన్ని నమోదు చేయండి" : "Enter your location",
    soil: te ? "నేల రకం" : "Soil Type",
    nutrients: te ? "నేల పోషక విలువలు" : "Soil Nutrient Values",
    nitrogen: te ? "నత్రజని (N)" : "Nitrogen (N)",
    phosphorus: te ? "భాస్వరం (P)" : "Phosphorus (P)",
    potassium: te ? "పొటాషియం (K)" : "Potassium (K)",
    ph: te ? "నేల pH" : "Soil pH",
    environment: te ? "పర్యావరణ పరిస్థితులు" : "Environmental Conditions",
    temperature: te ? "ఉష్ణోగ్రత (°C)" : "Temperature (°C)",
    humidity: te ? "తేమ (%)" : "Humidity (%)",
    rainfall: te ? "వర్షపాతం (mm)" : "Rainfall (mm)",
    analyzing: te ? "విశ్లేషిస్తోంది..." : "Analyzing...",
    submit: te ? "పంట సిఫార్సు పొందండి" : "Get Crop Recommendation",
    success: te ? "పంట సిఫార్సు రూపొందించబడింది!" : "Crop Recommendation Generated!",
    recommended: te ? "మా ML మోడల్ సూచిస్తున్న పంట:" : "Our ML model recommends:",
    alternatives: te ? "ప్రత్యామ్నాయ పంటలు" : "Alternative Crops",
    note: te
      ? "ఈ అంచనా మీరు నమోదు చేసిన నేల పోషకాలు మరియు పర్యావరణ విలువల ఆధారంగా రూపొందించబడింది."
      : "This prediction is based on the soil nutrient and environmental values entered.",
    footer: te ? "అగ్రిసారథి – స్మార్ట్ వ్యవసాయ సహాయకుడు" : "AgriSaarthi – Smart Farming Assistant",
    error: te
      ? "పంట సిఫార్సు పొందలేకపోయాము. దయచేసి బ్యాకెండ్‌ను తనిఖీ చేయండి."
      : "Unable to get crop recommendation. Please check your backend.",
  };

  const [formData, setFormData] = useState({
    location: "",
    soilType: "Loamy",
    N: "",
    P: "",
    K: "",
    temperature: "",
    humidity: "",
    ph: "",
    rainfall: "",
  });

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "https://agrisaarthi-backend-ajeh.onrender.com/recommend-crop",
        {
          N: Number(formData.N),
          P: Number(formData.P),
          K: Number(formData.K),
          temperature: Number(formData.temperature),
          humidity: Number(formData.humidity),
          ph: Number(formData.ph),
          rainfall: Number(formData.rainfall),
        }
      );

      setResult(response.data);

      updateFarmingData("crop", {
        recommendedCrop: response.data.recommended_crop,
        alternativeCrops: response.data.alternative_crops,
        location: formData.location,
        soilType: formData.soilType,
        date: new Date().toLocaleDateString(),
      });

    } catch (err) {
      console.error("Prediction error:", err);
      setError(err.response?.data?.detail || labels.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="crop-page">

      <div className="crop-heading">
        <Sprout size={42} />
        <h1>{labels.title}</h1>
        <p>{labels.description}</p>
      </div>

      <form className="crop-form" onSubmit={handleSubmit}>

        <h2>{labels.farm}</h2>

        <div className="crop-grid">
          <div>
            <label>{labels.location}</label>
            <input
              type="text"
              name="location"
              placeholder={labels.locationPlaceholder}
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>{labels.soil}</label>
            <select
              name="soilType"
              value={formData.soilType}
              onChange={handleChange}
            >
              <option value="Loamy">{te ? "లోమీ నేల" : "Loamy"}</option>
              <option value="Clay">{te ? "బంకమట్టి" : "Clay"}</option>
              <option value="Sandy">{te ? "ఇసుక నేల" : "Sandy"}</option>
              <option value="Black">{te ? "నల్ల నేల" : "Black Soil"}</option>
              <option value="Red">{te ? "ఎర్ర నేల" : "Red Soil"}</option>
              <option value="Alluvial">{te ? "ఒండ్రు నేల" : "Alluvial"}</option>
            </select>
          </div>
        </div>

        <h2>{labels.nutrients}</h2>

        <div className="crop-grid">
          {[
            ["N", labels.nitrogen],
            ["P", labels.phosphorus],
            ["K", labels.potassium],
            ["ph", labels.ph],
          ].map(([name, label]) => (
            <div key={name}>
              <label>{label}</label>
              <input
                type="number"
                name={name}
                value={formData[name]}
                onChange={handleChange}
                min="0"
                max={name === "ph" ? "14" : undefined}
                step="any"
                required
              />
            </div>
          ))}
        </div>

        <h2>{labels.environment}</h2>

        <div className="crop-grid">
          {[
            ["temperature", labels.temperature],
            ["humidity", labels.humidity],
            ["rainfall", labels.rainfall],
          ].map(([name, label]) => (
            <div key={name}>
              <label>{label}</label>
              <input
                type="number"
                name={name}
                value={formData[name]}
                onChange={handleChange}
                min={name === "temperature" ? undefined : "0"}
                max={name === "humidity" ? "100" : undefined}
                step="any"
                required
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          className="crop-submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle size={18} />
              {labels.analyzing}
            </>
          ) : (
            <>
              <Sprout size={18} />
              {labels.submit}
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="result-message error-message">
          {error}
        </div>
      )}

      {result && (
        <div className="crop-result">
          <CheckCircle size={35} />
          <h2>{labels.success}</h2>
          <p>{labels.recommended}</p>
          <h1>{result.recommended_crop}</h1>

          <div className="alternative-crops">
            <h3>{labels.alternatives}</h3>
            {result.alternative_crops.map((crop) => (
              <span key={crop}>
                <Leaf size={16} />
                {crop}
              </span>
            ))}
          </div>

          <p className="result-note">{labels.note}</p>
        </div>
      )}

      <p className="crop-back">
        <MapPin size={15} />
        {labels.footer}
      </p>

    </div>
  );
}

export default CropRecommendation;
