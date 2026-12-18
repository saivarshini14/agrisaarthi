

\# AgriSaarthi 🌱

\### An Intelligent AI-Powered Crop Advisory Platform



AgriSaarthi is an AI-powered smart farming platform designed to help farmers make informed agricultural decisions through machine learning, weather information, soil analysis and crop disease screening.



\## Features



\- \*\*Crop Recommendation:\*\* Recommends suitable crops using soil and environmental parameters.

\- \*\*Soil Analysis:\*\* Provides preliminary soil condition, nutrient and moisture insights.

\- \*\*Weather Advisory:\*\* Displays current weather conditions and farming guidance.

\- \*\*Disease Detection:\*\* Uses a trained MobileNetV2 model exported to ONNX to screen supported leaf images.

\- \*\*Multilingual Interface:\*\* Supports English and Telugu.

\- \*\*Farming Dashboard:\*\* Displays recent farming analysis results.



\## Technology Stack



\### Frontend

\- React.js

\- Vite

\- JavaScript

\- Axios

\- React Router

\- Lucide React

\- ONNX Runtime Web



\### Backend

\- Python

\- FastAPI

\- Pydantic



\### Machine Learning

\- Gaussian Naive Bayes – Crop Recommendation

\- MobileNetV2 – Leaf Disease Classification

\- ONNX – Browser-based model inference



\## Project Structure



```text

agrisaarthi/

├── backend/

│   ├── main.py

│   └── ml/

│       ├── crop\_model.json

│       ├── Crop\_recommendation.csv

│       └── train\_model.py

├── frontend/

│   ├── public/

│   │   ├── models/

│   │   └── ort/

│   └── src/

├── documentation/

├── .gitignore

└── README.md

```



\## Running the Project



\### 1. Backend



```bash

cd backend

python -m venv venv

```



Activate the environment on Windows:



```bash

venv\\Scripts\\activate

```



Install dependencies:



```bash

pip install fastapi uvicorn pydantic

```



Start the backend:



```bash

python -m uvicorn main:app --reload

```



Backend URL: http://127.0.0.1:8000



API documentation: http://127.0.0.1:8000/docs



\### 2. Frontend



Open another terminal:



```bash

cd frontend

npm install

npm run dev

```



Frontend URL: http://localhost:5173



\## Machine Learning Model Scope



The crop recommendation model uses the Crop Recommendation dataset.



The disease detection model currently supports six PlantVillage classes. Its output is an AI screening result and should not be treated as a confirmed field diagnosis.



\## Future Improvements



\- MySQL database integration

\- Farming activity history

\- Additional crop disease classes

\- Deployment and cloud hosting



\## Disclaimer



AgriSaarthi provides decision-support information. Farmers should validate recommendations with local agricultural experts and soil testing services.



\## Project



Developed for InnovateX'26.



