
import { useState } from "react";
import axios from "axios";
import {
  CloudSun,
  Droplets,
  Wind,
  Thermometer,
  CloudRain,
  Search,
  MapPin,
  RefreshCw
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function WeatherAdvisory() {
  const { language, updateFarmingData } = useLanguage();
  const te = language === "te";

  const text = {
    title: te ? "వాతావరణ సలహా" : "Weather Advisory",
    description: te
      ? "మెరుగైన వ్యవసాయ నిర్ణయాల కోసం ప్రత్యక్ష వాతావరణ సమాచారం."
      : "Live weather updates for smarter farming decisions.",
    city: te ? "నగరం పేరు నమోదు చేయండి" : "Enter city name",
    search: te ? "వెతకండి" : "Search",
    loading: te ? "లోడ్ అవుతోంది..." : "Loading...",
    getting: te ? "తాజా వాతావరణ సమాచారం పొందుతోంది..." : "Getting latest weather...",
    current: te ? "ప్రస్తుత వాతావరణం" : "Current Weather",
    conditions: te ? "వాతావరణ పరిస్థితులు" : "Weather Conditions",
    humidity: te ? "తేమ" : "Humidity",
    rainfall: te ? "వర్షపాతం" : "Rainfall",
    wind: te ? "గాలి వేగం" : "Wind Speed",
    temperature: te ? "ఉష్ణోగ్రత" : "Temperature",
    advice: te ? "వ్యవసాయ సలహా" : "Farming Advisory",
    forecast: te ? "5 రోజుల వాతావరణ అంచనా" : "5-Day Forecast",
    rainChance: te ? "వర్షం పడే అవకాశం" : "Rain chance",
    updated: te ? "నవీకరించబడింది" : "Updated",
    provider: "Weather data provided by Open-Meteo.",
    error: te ? "వాతావరణ సమాచారం పొందలేకపోయాము." : "Unable to load weather data.",
    empty: te ? "దయచేసి నగరం పేరును నమోదు చేయండి." : "Please enter a city name.",
    notFound: te ? "నగరం కనుగొనబడలేదు. పేరును తనిఖీ చేయండి." : "City not found. Please check the spelling.",
    note: te
      ? "ఇవి సాధారణ వాతావరణ ఆధారిత సూచనలు మాత్రమే. వ్యవసాయ నిర్ణయాలకు ముందు స్థానిక వాతావరణ అంచనాలు మరియు నిపుణుల సలహాలను పరిశీలించండి."
      : "General weather-based guidance only. Check local forecasts and agricultural expert advice before making farm decisions."
  };

  const [city, setCity] = useState("Hyderabad");
  const [weather, setWeather] = useState(null);
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getWeatherDescription = (code) => {
    const descriptions = {
      clear: te ? "ఆకాశం నిర్మలంగా ఉంది" : "Clear Sky",
      cloudy: te ? "పాక్షికంగా మేఘావృతం" : "Partly Cloudy",
      fog: te ? "పొగమంచు" : "Foggy",
      drizzle: te ? "చినుకులు" : "Drizzle",
      rain: te ? "వర్షం" : "Rain",
      snow: te ? "మంచు" : "Snow",
      showers: te ? "జల్లులు" : "Rain Showers",
      storm: te ? "ఉరుములతో కూడిన వర్షం" : "Thunderstorm",
      other: te ? "వాతావరణ సమాచారం" : "Weather Update"
    };

    if (code === 0) return descriptions.clear;
    if ([1, 2, 3].includes(code)) return descriptions.cloudy;
    if ([45, 48].includes(code)) return descriptions.fog;
    if ([51, 53, 55, 56, 57].includes(code)) return descriptions.drizzle;
    if ([61, 63, 65, 66, 67].includes(code)) return descriptions.rain;
    if ([71, 73, 75, 77].includes(code)) return descriptions.snow;
    if ([80, 81, 82].includes(code)) return descriptions.showers;
    if ([95, 96, 99].includes(code)) return descriptions.storm;

    return descriptions.other;
  };

  const getAdvice = (data) => {
    const rain = data.current.precipitation;
    const temp = data.current.temperature_2m;
    const wind = data.current.wind_speed_10m;

    if (rain >= 5) {
      return te
        ? "ప్రస్తుతం వర్షపాతం నమోదవుతోంది. పొలంలో నీరు నిల్వ ఉండకుండా చూసుకోండి. అవసరం లేని నీటిపారుదలను నివారించండి."
        : "Rain is currently reported. Check field drainage and avoid unnecessary irrigation.";
    }

    if (wind >= 30) {
      return te
        ? "బలమైన గాలులు వీస్తున్నాయి. పంటలకు మందులు పిచికారీ చేసేటప్పుడు జాగ్రత్త వహించండి."
        : "Strong winds are reported. Take care when spraying crops and handling tall plants.";
    }

    if (temp >= 35) {
      return te
        ? "అధిక ఉష్ణోగ్రతలు ఉన్నాయి. నేల తేమను గమనించి అవసరమైనప్పుడు నీరు పెట్టండి."
        : "High temperature conditions. Monitor soil moisture and irrigate crops when appropriate.";
    }

    if (temp <= 10) {
      return te
        ? "చల్లని వాతావరణం ఉంది. సున్నితమైన పంటలను గమనించండి."
        : "Cool conditions. Monitor sensitive crops and follow local agricultural guidance.";
    }

    return te
      ? "వాతావరణ పరిస్థితులు సాధారణంగా ఉన్నాయి. నేల తేమ మరియు స్థానిక వాతావరణ అంచనాలను గమనించండి."
      : "Conditions appear moderate. Continue monitoring soil moisture and local forecasts.";
  };

  const searchWeather = async (event) => {
    event.preventDefault();

    if (!city.trim()) {
      setError(text.empty);
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const geoResponse = await axios.get(
        "https://geocoding-api.open-meteo.com/v1/search",
        {
          params: {
            name: city.trim(),
            count: 1,
            language: "en",
            format: "json"
          }
        }
      );

      const place = geoResponse.data.results?.[0];

      if (!place) {
        throw new Error(text.notFound);
      }

      const weatherResponse = await axios.get(
        "https://api.open-meteo.com/v1/forecast",
        {
          params: {
            latitude: place.latitude,
            longitude: place.longitude,
            current: "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code",
            daily: "precipitation_probability_max,precipitation_sum,temperature_2m_max,temperature_2m_min",
            timezone: "auto",
            forecast_days: 5
          }
        }
      );

      const weatherData = weatherResponse.data;
      const cityLocation = `${place.name}, ${place.admin1 || place.country}`;

      setWeather(weatherData);
      setLocation(cityLocation);

      // Save the latest weather information for the Dashboard
      updateFarmingData("weather", {
        location: cityLocation,
        temperature: weatherData.current.temperature_2m,
        humidity: weatherData.current.relative_humidity_2m,
        rainfall: weatherData.current.precipitation,
        windSpeed: weatherData.current.wind_speed_10m,
        weatherCode: weatherData.current.weather_code,
        advice: getAdvice(weatherData),
        updatedAt: weatherData.current.time
      });

    } catch (err) {
      setError(err.response?.data?.reason || err.message || text.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="weather-page">

      <header className="weather-header">
        <div>
          <h1><CloudSun /> {text.title}</h1>
          <p>{text.description}</p>
        </div>
      </header>

      <form className="weather-search" onSubmit={searchWeather}>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder={text.city}
        />

        <button type="submit" disabled={loading}>
          {loading ? text.loading : <><Search size={18} /> {text.search}</>}
        </button>
      </form>

      {error && <p className="error-message">{error}</p>}

      {loading && <p className="weather-loading">{text.getting}</p>}

      {weather && (
        <>
          <section className="weather-location">
            <MapPin size={19} />
            <h2>{location}</h2>
            <button
              onClick={searchWeather}
              type="button"
              title="Refresh"
            >
              <RefreshCw size={17} />
            </button>
          </section>

          <section className="weather-main-card">
            <div>
              <p>{text.current}</p>
              <h1>{Math.round(weather.current.temperature_2m)}°C</h1>
              <h3>{getWeatherDescription(weather.current.weather_code)}</h3>
              <small>
                {text.updated}: {weather.current.time.replace("T", " ")}
              </small>
            </div>
            <CloudSun size={85} />
          </section>

          <h2 className="weather-section-title">{text.conditions}</h2>

          <section className="weather-stats">
            <div className="weather-stat-card">
              <Droplets />
              <p>{text.humidity}</p>
              <h2>{weather.current.relative_humidity_2m}%</h2>
            </div>

            <div className="weather-stat-card">
              <CloudRain />
              <p>{text.rainfall}</p>
              <h2>{weather.current.precipitation} mm</h2>
            </div>

            <div className="weather-stat-card">
              <Wind />
              <p>{text.wind}</p>
              <h2>{weather.current.wind_speed_10m} km/h</h2>
            </div>

            <div className="weather-stat-card">
              <Thermometer />
              <p>{text.temperature}</p>
              <h2>{weather.current.temperature_2m}°C</h2>
            </div>
          </section>

          <section className="farm-advice">
            <h2>🌱 {text.advice}</h2>
            <p>{getAdvice(weather)}</p>
            <small>{text.note}</small>
          </section>

          <h2 className="weather-section-title">{text.forecast}</h2>

          <section className="forecast-list">
            {weather.daily.time.map((day, index) => (
              <div className="forecast-card" key={day}>
                <h3>
                  {new Date(day + "T00:00:00").toLocaleDateString(
                    te ? "te-IN" : "en-IN",
                    {
                      weekday: "short",
                      day: "numeric",
                      month: "short"
                    }
                  )}
                </h3>

                <CloudSun size={27} />

                <p>
                  {weather.daily.temperature_2m_max[index]}° /
                  {weather.daily.temperature_2m_min[index]}°
                </p>

                <span>
                  {text.rainChance}: {weather.daily.precipitation_probability_max[index] ?? "--"}%
                </span>

                <span>
                  {text.rainfall}: {weather.daily.precipitation_sum[index]} mm
                </span>
              </div>
            ))}
          </section>
        </>
      )}

      <footer className="weather-footer">
        {text.provider}
      </footer>
    </div>
  );
}

export default WeatherAdvisory;
