
import { useNavigate } from "react-router-dom";
import {
  Sprout,
  CloudSun,
  Droplets,
  Leaf,
  TrendingUp,
  ArrowRight,
  ScanSearch,
  Languages,
  ShieldCheck,
  BookOpen,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function Dashboard() {
  const navigate = useNavigate();

  const {
    language,
    setLanguage,
    t,
    farmingData,
  } = useLanguage();

  const te = language === "te";

  const features = [
    {
      icon: <Leaf size={30} />,
      title: t("crop"),
      description: te
        ? "మీ నేల మరియు వాతావరణానికి అనువైన పంటలను కనుగొనండి."
        : "Find suitable crops based on soil and weather conditions.",
      path: "/crop-recommendation",
    },
    {
      icon: <CloudSun size={30} />,
      title: t("weather"),
      description: te
        ? "వాతావరణ ఆధారంగా వ్యవసాయ సూచనలు పొందండి."
        : "Get weather updates and farming guidance.",
      path: "/weather",
    },
    {
      icon: <Droplets size={30} />,
      title: t("soil"),
      description: te
        ? "నేలలోని పోషకాలు మరియు తేమ స్థాయిని తెలుసుకోండి."
        : "Understand soil nutrients, pH and moisture.",
      path: "/soil-analysis",
    },
    {
      icon: <ScanSearch size={30} />,
      title: t("disease"),
      description: te
        ? "ఆకుల చిత్రాల ద్వారా మద్దతు ఉన్న వ్యాధులను పరీక్షించండి."
        : "Screen supported crop diseases using leaf images.",
      path: "/disease-detection",
    },
  ];

  const hasActivity = Object.values(farmingData).some(Boolean);

  return (
    <div className="dashboard">

      {/* Header */}

      <header className="topbar">
        <h2>
          <Sprout size={27} />
          {t("appName")}
        </h2>

        <div className="language-switch">
          <Languages size={19} />

          <button
            className={language === "en" ? "active-language" : ""}
            onClick={() => setLanguage("en")}
          >
            English
          </button>

          <button
            className={language === "te" ? "active-language" : ""}
            onClick={() => setLanguage("te")}
          >
            తెలుగు
          </button>
        </div>

        <span>{t("tagline")}</span>
      </header>

      {/* Welcome Banner */}

      <section className="welcome">
        <div>
          <p className="subtitle">{t("welcome")}</p>

          <h1>{t("heading")}</h1>

          <p>{t("description")}</p>

          <button onClick={() => navigate("/crop-recommendation")}>
            {t("explore")}
            <ArrowRight size={18} />
          </button>
        </div>

        <Sprout size={110} />
      </section>

      {/* Smart Farming Services */}

      <h2 className="section-title">
        {te ? "వ్యవసాయ సేవలు" : "Smart Farming Services"}
      </h2>

      <section className="stats">
        {features.map((feature, index) => (
          <div
            className="stat-card clickable-card"
            key={index}
            onClick={() => navigate(feature.path)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate(feature.path);
              }
            }}
          >
            <div className="feature-icon">
              {feature.icon}
            </div>

            <h3>{feature.title}</h3>

            <p>{feature.description}</p>

            <span>
              {te ? "ఇప్పుడు ప్రారంభించండి" : "Explore Now"} →
            </span>
          </div>
        ))}
      </section>

      {/* Recent Farming Activity */}

      <h2 className="section-title">
        <BookOpen size={23} />
        {te ? "మీ వ్యవసాయ నివేదిక" : "Your Recent Farming Activity"}
      </h2>

      {!hasActivity ? (
        <section className="location-card">
          <Sprout size={35} />

          <div>
            <h3>
              {te ? "ఇంకా సమాచారం లేదు" : "No Farming Activity Yet"}
            </h3>

            <p>
              {te
                ? "నేల విశ్లేషణ, పంట సిఫార్సులు లేదా వ్యాధి గుర్తింపును ప్రారంభించండి."
                : "Start soil analysis, crop recommendations or disease screening to see your results here."}
            </p>

            <button onClick={() => navigate("/soil-analysis")}>
              {te ? "నేల విశ్లేషణ ప్రారంభించండి" : "Start Soil Analysis"}
              <ArrowRight size={16} />
            </button>
          </div>
        </section>
      ) : (
        <section className="stats">

          {farmingData.crop && (
            <div className="stat-card">
              <div className="feature-icon">
                <Leaf size={28} />
              </div>

              <h3>{te ? "పంట సిఫార్సు" : "Crop Recommendation"}</h3>

              <h2>{farmingData.crop.recommendedCrop}</h2>

              <p>
                {te ? "ప్రత్యామ్నాయ పంటలు: " : "Alternative crops: "}
                {farmingData.crop.alternativeCrops?.join(", ") || "—"}
              </p>

              <p>
                {te ? "ప్రాంతం: " : "Location: "}
                {farmingData.crop.location || "—"}
              </p>

              <span>{farmingData.crop.date}</span>
            </div>
          )}

          {farmingData.soil && (
            <div className="stat-card">
              <div className="feature-icon">
                <Droplets size={28} />
              </div>

              <h3>{te ? "నేల విశ్లేషణ" : "Soil Analysis"}</h3>

              <h2>{farmingData.soil.soilCondition}</h2>

              <p>
                {te ? "తేమ స్థాయి: " : "Moisture: "}
                {farmingData.soil.moistureStatus}
              </p>

              <p>
                {te ? "పోషకాలు: " : "Nutrients: "}
                {Object.entries(farmingData.soil.nutrientStatus || {})
                  .map(([name, value]) => `${name}: ${value}`)
                  .join(" | ")}
              </p>

              <span>{farmingData.soil.date}</span>
            </div>
          )}

          {farmingData.weather && (
            <div className="stat-card">
              <div className="feature-icon">
                <CloudSun size={28} />
              </div>

              <h3>{te ? "వాతావరణ నివేదిక" : "Weather Report"}</h3>

              <h2>{farmingData.weather.temperature}°C</h2>

              <p>
                {te ? "ప్రాంతం: " : "Location: "}
                {farmingData.weather.location}
              </p>

              <p>
                {te ? "తేమ: " : "Humidity: "}
                {farmingData.weather.humidity}%
              </p>

              <p>
                {te ? "వర్షపాతం: " : "Rainfall: "}
                {farmingData.weather.rainfall} mm
              </p>

              <span>{farmingData.weather.updatedAt}</span>
            </div>
          )}

          {farmingData.disease && (
            <div className="stat-card">
              <div className="feature-icon">
                <ShieldCheck size={28} />
              </div>

              <h3>{te ? "వ్యాధి స్క్రీనింగ్" : "Disease Screening"}</h3>

              <h2>{farmingData.disease.crop}</h2>

              <p>
                {te ? "పరిస్థితి: " : "Condition: "}
                {farmingData.disease.condition}
              </p>

              <p>
                {te ? "మోడల్ విశ్వాసం: " : "Model confidence: "}
                {Number(farmingData.disease.confidence).toFixed(2)}%
              </p>

              <p>{farmingData.disease.description}</p>

              <span>{farmingData.disease.date}</span>
            </div>
          )}

        </section>
      )}

      {/* Smart Farming Insights */}

      <section className="location-card">
        <TrendingUp size={35} />

        <div>
          <h3>
            {te ? "తెలివైన వ్యవసాయ సూచనలు" : "Smart Farming Insights"}
          </h3>

          <p>
            {te
              ? "నేల పరిస్థితులు, వాతావరణం మరియు పంట ఆరోగ్యాన్ని క్రమం తప్పకుండా పరిశీలించండి. మెరుగైన వ్యవసాయ నిర్ణయాలు తీసుకోండి."
              : "Regularly monitor soil conditions, weather and crop health to make better farming decisions."}
          </p>

          <button onClick={() => navigate("/weather")}>
            {te ? "వాతావరణం చూడండి" : "Check Weather"}
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Footer */}

      <footer className="dashboard-footer">
        <p>
          AgriSaarthi © 2026 |{" "}
          {te
            ? "మెరుగైన భవిష్యత్తు కోసం తెలివైన వ్యవసాయం"
            : "Intelligent Farming for a Better Tomorrow"}
        </p>
      </footer>

    </div>
  );
}

export default Dashboard;
