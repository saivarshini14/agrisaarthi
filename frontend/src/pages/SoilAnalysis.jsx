
import { useState } from "react";
import axios from "axios";
import { ArrowLeft, Sprout, Droplets } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

function SoilAnalysis() {
  const navigate = useNavigate();
  const { language, updateFarmingData } = useLanguage();
  const te = language === "te";

  const labels = {
    back: te ? "డాష్‌బోర్డ్‌కు తిరిగి వెళ్లండి" : "Back to Dashboard",
    title: te ? "నేల విశ్లేషణ" : "Soil Analysis",
    description: te
      ? "మీ నేల పరిస్థితిని తెలుసుకుని మెరుగుదల సూచనలు పొందండి."
      : "Understand your soil condition and get improvement suggestions.",
    ph: te ? "నేల pH" : "Soil pH",
    nitrogen: te ? "నత్రజని (N)" : "Nitrogen (N)",
    phosphorus: te ? "భాస్వరం (P)" : "Phosphorus (P)",
    potassium: te ? "పొటాషియం (K)" : "Potassium (K)",
    moisture: te ? "నేల తేమ (%)" : "Soil Moisture (%)",
    analyzing: te ? "నేలను విశ్లేషిస్తోంది..." : "Analyzing Soil...",
    analyze: te ? "నేలను విశ్లేషించండి" : "Analyze Soil",
    result: te ? "నేల విశ్లేషణ ఫలితం" : "Soil Analysis Result",
    moistureStatus: te ? "తేమ స్థితి:" : "Moisture Status:",
    nutrients: te ? "పోషకాల స్థితి" : "Nutrient Status",
    recommendations: te ? "సిఫార్సులు" : "Recommendations",
    error: te
      ? "నేలను విశ్లేషించలేకపోయాము. దయచేసి బ్యాకెండ్ కనెక్షన్‌ను తనిఖీ చేయండి."
      : "Unable to analyze soil. Please check your backend connection.",
    note: te
      ? "ఇవి ప్రాథమిక నియమాల ఆధారిత సూచనలు మాత్రమే. ఖచ్చితమైన ఎరువులు మరియు నేల చికిత్స నిర్ణయాల కోసం ప్రయోగశాల నేల పరీక్ష మరియు స్థానిక వ్యవసాయ నిపుణుల సలహా తీసుకోండి."
      : "These are preliminary rule-based suggestions. For accurate fertilizer and soil treatment decisions, consult a laboratory soil test and local agricultural expert.",
  };

  const nutrientNames = {
    Nitrogen: te ? "నత్రజని" : "Nitrogen",
    Phosphorus: te ? "భాస్వరం" : "Phosphorus",
    Potassium: te ? "పొటాషియం" : "Potassium",
  };

  const statusNames = {
    Low: te ? "తక్కువ" : "Low",
    "Not flagged as low": te ? "తక్కువగా గుర్తించబడలేదు" : "Not flagged as low",
    Moderate: te ? "మధ్యస్థం" : "Moderate",
    High: te ? "ఎక్కువ" : "High",
  };

  const conditionNames = {
    "Balanced Soil": te ? "సమతుల్య నేల" : "Balanced Soil",
    "Acidic Soil": te ? "ఆమ్ల నేల" : "Acidic Soil",
    "Alkaline Soil": te ? "క్షార నేల" : "Alkaline Soil",
  };

  const adviceTranslations = {
    "Consider a soil-test-guided lime application.":
      "నేల పరీక్ష ఆధారంగా తగినంత సున్నం వేయడాన్ని పరిశీలించండి.",
    "Check soil salinity and consider a suitable soil amendment.":
      "నేలలో లవణీయతను తనిఖీ చేసి తగిన నేల మెరుగుదల పద్ధతులను పరిశీలించండి.",
    "Soil pH is within a generally suitable range for many crops.":
      "నేల pH అనేక పంటలకు సాధారణంగా అనుకూలమైన పరిధిలో ఉంది.",
    "Nitrogen level appears low.": "నత్రజని స్థాయి తక్కువగా కనిపిస్తోంది.",
    "Phosphorus level appears low.": "భాస్వరం స్థాయి తక్కువగా కనిపిస్తోంది.",
    "Potassium level appears low.": "పొటాషియం స్థాయి తక్కువగా కనిపిస్తోంది.",
    "Check irrigation requirements.": "నీటిపారుదల అవసరాలను పరిశీలించండి.",
    "Check soil drainage.": "నేలలో నీటి పారుదల సదుపాయాన్ని పరిశీలించండి.",
  };

  const [form, setForm] = useState({
    ph: "",
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    moisture: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const analyzeSoil = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(
        "https://agrisaarthi-backend-ajeh.onrender.com/analyze-soil",
        {
          ph: Number(form.ph),
          nitrogen: Number(form.nitrogen),
          phosphorus: Number(form.phosphorus),
          potassium: Number(form.potassium),
          moisture: Number(form.moisture),
        }
      );

      setResult(response.data);

      updateFarmingData("soil", {
        soilCondition: response.data.soil_condition,
        moistureStatus: response.data.moisture_status,
        nutrientStatus: response.data.nutrient_status,
        advice: response.data.advice,
        inputs: {
          ph: Number(form.ph),
          nitrogen: Number(form.nitrogen),
          phosphorus: Number(form.phosphorus),
          potassium: Number(form.potassium),
          moisture: Number(form.moisture),
        },
        date: new Date().toLocaleDateString(),
      });

    } catch (err) {
      setError(
        err.response?.data?.detail || labels.error
      );
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    ["ph", labels.ph, "6.5", 0, 14],
    ["nitrogen", labels.nitrogen, "90", 0],
    ["phosphorus", labels.phosphorus, "42", 0],
    ["potassium", labels.potassium, "43", 0],
    ["moisture", labels.moisture, "65", 0, 100],
  ];

  return (
    <div className="soil-page">

      <button
        className="crop-back"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={18} /> {labels.back}
      </button>

      <div className="soil-heading">
        <Droplets size={38} />
        <h1>{labels.title}</h1>
        <p>{labels.description}</p>
      </div>

      <form className="soil-form" onSubmit={analyzeSoil}>
        <div className="soil-input-grid">
          {fields.map(([name, label, placeholder, min, max]) => (
            <div className="soil-field" key={name}>
              <label>{label}</label>
              <input
                type="number"
                name={name}
                value={form[name]}
                onChange={handleChange}
                placeholder={placeholder}
                min={min}
                max={max}
                step="any"
                required
              />
            </div>
          ))}
        </div>

        <button
          className="crop-submit"
          type="submit"
          disabled={loading}
        >
          <Sprout size={18} />
          {loading ? labels.analyzing : labels.analyze}
        </button>
      </form>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {result && (
        <div className="soil-result">
          <h2>{labels.result}</h2>

          <h3>
            {conditionNames[result.soil_condition] || result.soil_condition}
          </h3>

          <p>
            <strong>{labels.moistureStatus}</strong>{" "}
            {statusNames[result.moisture_status] || result.moisture_status}
          </p>

          <h4>{labels.nutrients}</h4>

          <ul>
            {Object.entries(result.nutrient_status).map(
              ([nutrient, status]) => (
                <li key={nutrient}>
                  <strong>
                    {nutrientNames[nutrient] || nutrient}:
                  </strong>{" "}
                  {statusNames[status] || status}
                </li>
              )
            )}
          </ul>

          <h4>{labels.recommendations}</h4>

          <ul>
            {result.advice.map((item, index) => (
              <li key={index}>
                {te ? (adviceTranslations[item] || item) : item}
              </li>
            ))}
          </ul>

          <p className="result-note">
            {labels.note}
          </p>
        </div>
      )}

    </div>
  );
}

export default SoilAnalysis;
