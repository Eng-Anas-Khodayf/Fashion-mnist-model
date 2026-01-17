# 🧥 Fashion Classifier

An AI-powered web application that classifies clothing images into 10 fashion categories using machine learning models trained on the Fashion-MNIST dataset.

![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-2.0+-green.svg)
![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## ✨ Features

- 📸 **Drag & Drop Upload** - Easy image upload with preview
- 🤖 **Multiple ML Models** - Choose between XGBoost and LightGBM
- 🎯 **Real-time Predictions** - Instant classification with confidence scores
- 📊 **Probability Breakdown** - View probabilities for all 10 categories
- 🎨 **Modern UI** - Beautiful glassmorphism dark theme
- 🐳 **Docker Ready** - Easy deployment with Docker

## 🏷️ Fashion Categories

| Icon | Category | Icon | Category |
|------|----------|------|----------|
| 👕 | T-shirt/top | 🩴 | Sandal |
| 👖 | Trouser | 👔 | Shirt |
| 🧥 | Pullover | 👟 | Sneaker |
| 👗 | Dress | 👜 | Bag |
| 🧥 | Coat | 👢 | Ankle boot |

## 🚀 Quick Start

### Prerequisites

- Python 3.9+
- pip

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/fashion-classifier.git
   cd fashion-classifier
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**
   ```bash
   python app.py
   ```

4. **Open in browser**
   ```
   http://127.0.0.1:5000
   ```

### 🐳 Docker

```bash
# Build the image
docker build -t fashion-classifier .

# Run the container
docker run -p 5001:5001 fashion-classifier
```

## 📁 Project Structure

```
fashion-classifier/
├── app.py                 # Flask backend API
├── Dockerfile             # Docker configuration
├── requirements.txt       # Python dependencies
├── README.md
├── models/
│   ├── xgboost_model.pkl  # XGBoost trained model
│   └── lightgbm_model.pkl # LightGBM trained model
├── static/
│   ├── css/style.css      # Styles
│   └── js/main.js         # Frontend logic
└── templates/
    └── index.html         # Web interface
```

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Main web interface |
| `/predict` | POST | Classify an image |
| `/models` | GET | List available models |
| `/classes` | GET | Get all class names |

### Example: Predict Endpoint

**Request:**
```bash
curl -X POST -F "image=@shirt.jpg" -F "model=xgboost" http://localhost:5000/predict
```

**Response:**
```json
{
  "success": true,
  "class_id": 6,
  "class_name": "Shirt",
  "confidence": 95.5,
  "model_used": "xgboost",
  "all_probabilities": {
    "T-shirt/top": 2.1,
    "Trouser": 0.3,
    "Shirt": 95.5,
    ...
  }
}
```

## 🔧 Tech Stack

- **Backend:** Flask, Flask-CORS
- **ML Models:** XGBoost, LightGBM
- **Image Processing:** Pillow, NumPy
- **Model Serialization:** Joblib
- **Frontend:** HTML5, CSS3, JavaScript
- **Deployment:** Docker

## 📊 Model Performance

Models were trained on the [Fashion-MNIST dataset](https://github.com/zalandoresearch/fashion-mnist) containing 70,000 grayscale images (60,000 training, 10,000 test).

| Model | Accuracy |
|-------|----------|
| XGBoost | ~89% |
| LightGBM | ~88% |

## 🖼️ Image Preprocessing

Images are automatically preprocessed to match Fashion-MNIST format:

1. Convert to grayscale
2. Resize to 28×28 pixels
3. Normalize values to 0-1
4. Invert colors (if background is light)
5. Flatten to 784 features

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.



