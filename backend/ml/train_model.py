
import csv
import json
import math
import random

from pathlib import Path
from collections import defaultdict

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "Crop_recommendation.csv"
MODEL_PATH = BASE_DIR / "crop_model.json"

FEATURES = [
    "N",
    "P",
    "K",
    "temperature",
    "humidity",
    "ph",
    "rainfall"
]


# Load dataset
data = []

with open(DATASET_PATH, "r", newline="") as file:
    reader = csv.DictReader(file)

    for row in reader:
        values = [float(row[feature]) for feature in FEATURES]
        label = row["label"].strip()

        data.append((values, label))

print("Dataset loaded successfully!")
print("Total records:", len(data))


# Shuffle and split dataset
random.seed(42)
random.shuffle(data)

split_index = int(len(data) * 0.8)

train_data = data[:split_index]
test_data = data[split_index:]


# Group training data by crop
groups = defaultdict(list)

for values, label in train_data:
    groups[label].append(values)


# Train Gaussian Naive Bayes
model = {
    "features": FEATURES,
    "classes": {}
}

total = len(train_data)

for label, samples in groups.items():

    feature_stats = []

    for index in range(len(FEATURES)):

        column = [sample[index] for sample in samples]

        mean = sum(column) / len(column)

        variance = sum(
            (value - mean) ** 2 for value in column
        ) / len(column)

        variance = max(variance, 1e-9)

        feature_stats.append({
            "mean": mean,
            "variance": variance
        })

    model["classes"][label] = {
        "prior": len(samples) / total,
        "features": feature_stats
    }


# Prediction function
def predict(values):

    scores = {}

    for label, details in model["classes"].items():

        score = math.log(details["prior"])

        for index, value in enumerate(values):

            stats = details["features"][index]

            mean = stats["mean"]
            variance = stats["variance"]

            probability = -0.5 * math.log(
                2 * math.pi * variance
            ) - ((value - mean) ** 2) / (
                2 * variance
            )

            score += probability

        scores[label] = score

    return max(scores, key=scores.get)


# Evaluate model
correct = 0

for values, actual_label in test_data:

    predicted_label = predict(values)

    if predicted_label == actual_label:
        correct += 1

accuracy = (correct / len(test_data)) * 100

print("\nModel training completed!")
print("Test records:", len(test_data))
print("Model accuracy:", round(accuracy, 2), "%")


# Save trained model
with open(MODEL_PATH, "w") as file:
    json.dump(model, file, indent=4)

print("\nModel saved successfully!")
print("Model location:", MODEL_PATH)
