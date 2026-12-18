
import { useState, useEffect } from "react";
import * as ort from "onnxruntime-web";
import { useLanguage } from "../context/LanguageContext";

// ONNX Runtime configuration
ort.env.wasm.wasmPaths = {
  mjs: `${window.location.origin}/ort/ort-wasm-simd-threaded.jsep.mjs`,
  wasm: `${window.location.origin}/ort/ort-wasm-simd-threaded.jsep.wasm`
};

// Supported model classes
const CLASS_NAMES = [
  "Apple___Apple_scab",
  "Apple___Black_rot",
  "Apple___Cedar_apple_rust",
  "Apple___healthy",
  "Blueberry___healthy",
  "Cherry_(including_sour)___Powdery_mildew"
];

// Disease advisory information
const DISEASE_ADVISORY = {
  Apple___Apple_scab: {
    description:
      "Apple scab is a fungal disease that affects apple leaves and fruits.",
    symptoms: [
      "Dark olive or brown spots on leaves",
      "Leaves may become yellow and fall",
      "Dark scabby lesions on fruits"
    ],
    prevention: [
      "Remove fallen infected leaves.",
      "Maintain proper spacing and airflow between trees.",
      "Avoid unnecessary overhead watering."
    ]
  },

  Apple___Black_rot: {
    description:
      "Apple black rot is a fungal disease that can affect leaves, fruits and branches.",
    symptoms: [
      "Brown circular leaf spots",
      "Dark rotten areas on fruits",
      "Dead or damaged branches"
    ],
    prevention: [
      "Remove infected fruits and branches.",
      "Keep the orchard clean.",
      "Prune damaged branches using proper sanitation."
    ]
  },

  Apple___Cedar_apple_rust: {
    description:
      "Cedar apple rust is a fungal disease that affects apple leaves and sometimes fruits.",
    symptoms: [
      "Bright yellow-orange spots on leaves",
      "Orange structures on the underside of leaves",
      "Premature leaf dropping in severe cases"
    ],
    prevention: [
      "Monitor apple trees regularly.",
      "Remove nearby infected juniper hosts where appropriate and permitted.",
      "Maintain good orchard sanitation."
    ]
  },

  Apple___healthy: {
    description:
      "The model identifies this image as a healthy apple leaf.",
    symptoms: [
      "No supported disease symptoms detected by the model."
    ],
    prevention: [
      "Continue regular plant monitoring.",
      "Maintain balanced irrigation and nutrition.",
      "Inspect leaves regularly for new symptoms."
    ]
  },

  Blueberry___healthy: {
    description:
      "The model identifies this image as a healthy blueberry leaf.",
    symptoms: [
      "No supported disease symptoms detected by the model."
    ],
    prevention: [
      "Maintain suitable soil moisture.",
      "Monitor leaves and stems regularly.",
      "Maintain good growing conditions."
    ]
  },

  "Cherry_(including_sour)___Powdery_mildew": {
    description:
      "Powdery mildew is a fungal disease that affects cherry leaves and shoots.",
    symptoms: [
      "White powder-like growth on leaves",
      "Leaf curling or distortion",
      "Affected young shoots"
    ],
    prevention: [
      "Remove heavily infected plant material.",
      "Improve airflow through proper pruning.",
      "Avoid excessive nitrogen fertilization."
    ]
  }
};

// Format prediction names
const formatName = (name) => {
  const [crop, condition] = name.split("___");

  return {
    crop: crop.replaceAll("_", " "),
    condition: condition.replaceAll("_", " ")
  };
};

function DiseaseDetection() {
  const { updateFarmingData } = useLanguage();

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState("");
  const [modelStatus, setModelStatus] = useState("Loading AI model...");

  const advisory = prediction
    ? DISEASE_ADVISORY[prediction.className]
    : null;

  // Load trained ONNX model
  useEffect(() => {
    let active = true;
    let loadedSession = null;

    async function loadModel() {
      try {
        loadedSession = await ort.InferenceSession.create(
          "/models/disease_model.onnx",
          {
            executionProviders: ["wasm"]
          }
        );

        if (active) {
          setSession(loadedSession);
          setModelStatus("AI model ready");
          console.log("Disease detection model loaded successfully!");
        } else {
          await loadedSession.release();
        }
      } catch (err) {
        console.error("Model loading error:", err);

        if (active) {
          setModelStatus("Model loading failed");
          setError(
            "Unable to load AI model. Please check the browser console."
          );
        }
      }
    }

    loadModel();

    return () => {
      active = false;
      if (loadedSession) {
        loadedSession.release();
      }
    };
  }, []);

  // Handle image upload
  const handleImageChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setPrediction(null);
    setError("");
  };

  // Run disease prediction
  const predictDisease = async () => {
    if (!image || !session) {
      setError("Please select an image and wait for the AI model to load.");
      return;
    }

    setLoading(true);
    setError("");
    setPrediction(null);

    let imageUrl = null;

    try {
      const img = new Image();

      imageUrl = URL.createObjectURL(image);
      img.src = imageUrl;

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const canvas = document.createElement("canvas");
      canvas.width = 224;
      canvas.height = 224;

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Unable to create image canvas.");
      }

      ctx.drawImage(img, 0, 0, 224, 224);

      const imageData = ctx.getImageData(0, 0, 224, 224);
      const floatData = new Float32Array(3 * 224 * 224);

      const mean = [0.485, 0.456, 0.406];
      const std = [0.229, 0.224, 0.225];

      for (let i = 0; i < 224 * 224; i++) {
        const pixel = i * 4;

        floatData[i] =
          (imageData.data[pixel] / 255 - mean[0]) / std[0];

        floatData[224 * 224 + i] =
          (imageData.data[pixel + 1] / 255 - mean[1]) / std[1];

        floatData[2 * 224 * 224 + i] =
          (imageData.data[pixel + 2] / 255 - mean[2]) / std[2];
      }

      const inputTensor = new ort.Tensor(
        "float32",
        floatData,
        [1, 3, 224, 224]
      );

      const inputName = session.inputNames[0];

      const results = await session.run({
        [inputName]: inputTensor
      });

      const output = results[session.outputNames[0]].data;

      const maxLogit = Math.max(...output);

      const expValues = Array.from(output, value =>
        Math.exp(value - maxLogit)
      );

      const sum = expValues.reduce((a, b) => a + b, 0);

      const probabilities = expValues.map(value => value / sum);

      const bestIndex = probabilities.indexOf(
        Math.max(...probabilities)
      );

      if (bestIndex < 0 || bestIndex >= CLASS_NAMES.length) {
        throw new Error("Unexpected model output.");
      }

      const result = {
        className: CLASS_NAMES[bestIndex],
        confidence: probabilities[bestIndex] * 100
      };

      // Display prediction
      setPrediction(result);

      // Save latest disease result for the Dashboard
      const formattedResult = formatName(result.className);

      updateFarmingData("disease", {
        className: result.className,
        crop: formattedResult.crop,
        condition: formattedResult.condition,
        confidence: result.confidence,
        description: DISEASE_ADVISORY[result.className].description,
        date: new Date().toLocaleString()
      });

    } catch (err) {
      console.error("Prediction error:", err);
      setError("Prediction failed. Please try another leaf image.");
    } finally {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }

      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "35px 20px",
        background: "#f5f8f2"
      }}
    >
      <div
        style={{
          maxWidth: "850px",
          margin: "auto",
          background: "white",
          padding: "30px",
          borderRadius: "16px",
          boxShadow: "0 4px 18px rgba(0,0,0,0.07)"
        }}
      >
        <h1 style={{ color: "#237a3b", marginBottom: "10px" }}>
          Plant Disease Detection
        </h1>

        <p style={{ color: "#666", marginBottom: "20px" }}>
          Upload a plant leaf image to identify supported diseases
          using our trained AI model.
        </p>

        <p
          style={{
            color: session ? "green" : "#b7791f",
            fontWeight: "bold",
            marginBottom: "20px"
          }}
        >
          ● {modelStatus}
        </p>

        <div
          style={{
            border: "2px dashed #83b78c",
            padding: "30px",
            borderRadius: "12px",
            textAlign: "center"
          }}
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />

          {preview && (
            <div style={{ marginTop: "20px" }}>
              <img
                src={preview}
                alt="Selected plant leaf"
                style={{
                  width: "100%",
                  maxWidth: "350px",
                  maxHeight: "300px",
                  objectFit: "contain",
                  borderRadius: "10px"
                }}
              />
            </div>
          )}

          <div style={{ marginTop: "20px" }}>
            <button
              onClick={predictDisease}
              disabled={!session || !image || loading}
              style={{
                padding: "13px 28px",
                background: "#23823c",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "16px",
                fontWeight: "bold",
                cursor: "pointer",
                opacity: !session || !image || loading ? 0.6 : 1
              }}
            >
              {loading ? "Analyzing..." : "Detect Disease"}
            </button>
          </div>
        </div>

        {error && (
          <p style={{ color: "#d32f2f", marginTop: "20px" }}>
            {error}
          </p>
        )}

        {prediction && (
          <div
            style={{
              marginTop: "25px",
              padding: "22px",
              background: "#edf8ef",
              borderRadius: "12px",
              border: "1px solid #b8dfc0"
            }}
          >
            <h2 style={{ color: "#237a3b" }}>
              Prediction Result
            </h2>

            <p style={{ marginTop: "15px" }}>
              <strong>Crop:</strong>{" "}
              {formatName(prediction.className).crop}
            </p>

            <p style={{ marginTop: "10px" }}>
              <strong>Condition:</strong>{" "}
              {formatName(prediction.className).condition}
            </p>

            <p style={{ marginTop: "10px" }}>
              <strong>Model confidence:</strong>{" "}
              {prediction.confidence.toFixed(2)}%
            </p>

            <p
              style={{
                marginTop: "15px",
                fontSize: "13px",
                color: "#555"
              }}
            >
              This model supports only six PlantVillage categories.
              Its prediction is an AI screening result, not a
              confirmed field diagnosis.
            </p>

            {advisory && (
              <div
                style={{
                  marginTop: "25px",
                  textAlign: "left",
                  borderTop: "1px solid #b8dfc0",
                  paddingTop: "20px"
                }}
              >
                <h3 style={{ color: "#237a3b" }}>
                  Disease Advisory
                </h3>

                <p style={{ marginTop: "12px" }}>
                  <strong>Description:</strong>{" "}
                  {advisory.description}
                </p>

                <h4 style={{ marginTop: "18px" }}>
                  Common Symptoms
                </h4>

                <ul style={{ paddingLeft: "22px", marginTop: "8px" }}>
                  {advisory.symptoms.map((symptom, index) => (
                    <li key={index} style={{ marginBottom: "7px" }}>
                      {symptom}
                    </li>
                  ))}
                </ul>

                <h4 style={{ marginTop: "18px" }}>
                  Preventive Measures
                </h4>

                <ul style={{ paddingLeft: "22px", marginTop: "8px" }}>
                  {advisory.prevention.map((measure, index) => (
                    <li key={index} style={{ marginBottom: "7px" }}>
                      {measure}
                    </li>
                  ))}
                </ul>

                {prediction.confidence < 70 && (
                  <p
                    style={{
                      marginTop: "18px",
                      padding: "12px",
                      background: "#fff3cd",
                      color: "#856404",
                      borderRadius: "8px"
                    }}
                  >
                    Low confidence prediction. Please upload a
                    clearer leaf image or seek expert verification
                    before taking crop protection measures.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <div
          style={{
            marginTop: "25px",
            padding: "15px",
            background: "#fff8e6",
            borderRadius: "8px",
            color: "#755b20",
            fontSize: "13px"
          }}
        >
          Note: The model currently supports Apple, Blueberry
          and Cherry categories represented in its training dataset.
          It cannot identify diseases outside these six classes.
        </div>
      </div>
    </div>
  );
}

export default DiseaseDetection;
