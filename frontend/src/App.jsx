
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { LanguageProvider } from "./context/LanguageContext";

import Dashboard from "./pages/Dashboard";
import CropRecommendation from "./pages/CropRecommendation";
import WeatherAdvisory from "./pages/WeatherAdvisory";
import SoilAnalysis from "./pages/SoilAnalysis";
import DiseaseDetection from "./pages/DiseaseDetection";

import "./App.css";

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/crop-recommendation" element={<CropRecommendation />} />
          <Route path="/weather" element={<WeatherAdvisory />} />
          <Route path="/soil-analysis" element={<SoilAnalysis />} />
          <Route path="/disease-detection" element={<DiseaseDetection />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
