# 🌱 AgriSaarthi – AI-Powered Smart Crop Advisory Platform

### An Intelligent AI-Based Farming Assistance System

## 🚀 Live Demo

**Website:** https://agrisaarthi-fawn.vercel.app/

**GitHub Repository:** https://github.com/saivarshini14/agrisaarthi

**Backend API Documentation:** https://agrisaarthi-backend-ajeh.onrender.com/docs

---

## 📌 Project Overview

AgriSaarthi is an AI-powered smart crop advisory platform designed to support farmers in making informed agricultural decisions.

The platform combines Machine Learning, weather information, soil analysis, and plant disease detection to provide useful farming insights through a simple and user-friendly interface.

Our goal is to make smart farming assistance more accessible through technology.

## ✨ Key Features

### 1. 🌾 AI-Based Crop Recommendation
- Recommends suitable crops based on soil nutrients and environmental conditions.
- Uses a Gaussian Naive Bayes Machine Learning model.
- Provides alternative crop suggestions.
- Supports 22 crop categories.

### 2. 🌱 Soil Analysis
- Analyzes soil pH.
- Evaluates nitrogen, phosphorus, and potassium values.
- Checks soil moisture.
- Provides basic soil condition insights and advisory suggestions.

### 3. 🌦️ Weather Advisory
- Provides weather information.
- Helps farmers understand environmental conditions.
- Uses the Open-Meteo API.

### 4. 🍃 Plant Disease Detection
- Uses an ONNX-based deep learning model.
- Analyzes uploaded plant leaf images.
- Provides prediction results and disease advisory information.
- Currently supports six PlantVillage categories.

## 🛠️ Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS
- Axios
- React Router
- Lucide React

**Backend**
- Python
- FastAPI
- Pydantic
- REST API

**Machine Learning & AI**
- Gaussian Naive Bayes
- ONNX Runtime Web
- Deep Learning

**External API**
- Open-Meteo Weather API

**Deployment**
- Vercel – Frontend
- Render – Backend
- GitHub – Version Control

## 🏗️ Project Structure

```text
AgriSaarthi/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── ml/
│       ├── crop_model.json
│       ├── Crop_recommendation.csv
│       └── disease_dataset/
│
├── frontend/
│   ├── public/
│   │   ├── models/
│   │   └── ort/
│   ├── src/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites
- Python
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/saivarshini14/agrisaarthi.git
cd agrisaarthi
```

### 2. Start the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 3. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

http://localhost:5173

## 🎯 Project Objective

To develop an intelligent agricultural assistance platform that combines AI and digital technologies to help farmers make better-informed decisions about crop selection, soil conditions, weather, and plant health.

## 🔮 Future Enhancements

- Multilingual farming assistance.
- Personalized crop advisory.
- Expanded plant disease coverage.
- Farming history and analytics.
- More advanced AI-based agricultural recommendations.

## 👩‍💻 Developed For

**InnovateX'26 Hackathon**

**Project Name:** AgriSaarthi

**Domain:** Artificial Intelligence, Machine Learning and Smart Agriculture

---

*AgriSaarthi – Grow Smarter, Farm Better. 🌱*
