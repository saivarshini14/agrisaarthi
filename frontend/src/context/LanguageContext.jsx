
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

const LanguageContext = createContext();

const translations = {
  en: {
    appName: "AgriSaarthi",
    tagline: "Smart Farming Assistant",
    welcome: "WELCOME TO AGRISAARTHI",
    heading: "Grow Smarter, Farm Better.",
    description:
      "Your intelligent farming companion for better agricultural decisions.",
    crop: "Crop Advisory",
    weather: "Weather Updates",
    soil: "Soil Analysis",
    disease: "Disease Detection",
    overview: "Your Farming Overview",
    insights: "Smart Farming Insights",
    getStarted: "Get Started",
    explore: "Explore Crop Advisory",
  },

  te: {
    appName: "అగ్రిసారథి",
    tagline: "స్మార్ట్ వ్యవసాయ సహాయకుడు",
    welcome: "అగ్రిసారథికి స్వాగతం",
    heading: "తెలివిగా సాగు చేయండి, మెరుగ్గా పండించండి.",
    description:
      "మెరుగైన వ్యవసాయ నిర్ణయాల కోసం మీ తెలివైన వ్యవసాయ సహాయకుడు.",
    crop: "పంట సలహా",
    weather: "వాతావరణ సమాచారం",
    soil: "నేల విశ్లేషణ",
    disease: "వ్యాధి గుర్తింపు",
    overview: "మీ వ్యవసాయ సమీక్ష",
    insights: "స్మార్ట్ వ్యవసాయ సూచనలు",
    getStarted: "ప్రారంభించండి",
    explore: "పంట సలహా చూడండి",
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(
    () => localStorage.getItem("agrisaarthi-language") || "en"
  );

  const [farmingData, setFarmingData] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("agrisaarthi-data")
      ) || {
        crop: null,
        soil: null,
        weather: null,
        disease: null,
      };
    } catch {
      return {
        crop: null,
        soil: null,
        weather: null,
        disease: null,
      };
    }
  });

  const setLanguage = (value) => {
    localStorage.setItem("agrisaarthi-language", value);
    setLanguageState(value);
  };

  const updateFarmingData = (key, value) => {
    setFarmingData((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  useEffect(() => {
    localStorage.setItem(
      "agrisaarthi-data",
      JSON.stringify(farmingData)
    );
  }, [farmingData]);

  const t = (key) => translations[language]?.[key] || key;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        farmingData,
        updateFarmingData,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
