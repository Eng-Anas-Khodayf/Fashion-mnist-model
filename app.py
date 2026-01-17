import os
import numpy as np
from PIL import Image
import joblib
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import io
import base64

app = Flask(__name__)
CORS(app)

# Configuration
MODELS_DIR = 'models'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

# Class labels for Fashion-MNIST
CLASS_NAMES = {
    0: 'T-shirt/top',
    1: 'Trouser',
    2: 'Pullover',
    3: 'Dress',
    4: 'Coat',
    5: 'Sandal',
    6: 'Shirt',
    7: 'Sneaker',
    8: 'Bag',
    9: 'Ankle boot'
}

# Available models
AVAILABLE_MODELS = {
    'xgboost': 'xgboost_model.pkl',
    'lightgbm': 'lightgbm_model.pkl'
}

# Cache for loaded models
loaded_models = {}


def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def load_model(model_name):
    """Load model from disk or return cached version"""
    if model_name not in AVAILABLE_MODELS:
        raise ValueError(f"Model '{model_name}' not found")
    
    if model_name not in loaded_models:
        model_path = os.path.join(MODELS_DIR, AVAILABLE_MODELS[model_name])
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model file not found: {model_path}")
        loaded_models[model_name] = joblib.load(model_path)
    
    return loaded_models[model_name]


def preprocess_image(image):
    """
    Preprocess image for Fashion-MNIST model
    - Convert to grayscale
    - Resize to 28x28
    - Normalize to 0-1     
    - Invert if background is light
    - Flatten to 784 features
    """
    # Convert to grayscale
    img = image.convert('L')
    
    # Resize to 28x28 pixels
    img = img.resize((28, 28))
    
    # Convert to numpy array and normalize
    img_array = np.array(img) / 255.0
    
    # Invert if background is light (Fashion-MNIST has dark background)
    if np.mean(img_array) > 0.5:
        img_array = 1 - img_array
    
    # Flatten to 1D array
    img_array = img_array.flatten()
    
    return img_array


@app.route('/')
def index():
    """Serve the main webpage"""
    return render_template('index.html')


@app.route('/models', methods=['GET'])
def get_models():
    """Return list of available models"""
    models = []
    for name, filename in AVAILABLE_MODELS.items():
        path = os.path.join(MODELS_DIR, filename)
        models.append({
            'name': name,
            'display_name': name.replace('_', ' ').title(),
            'available': os.path.exists(path)
        })
    return jsonify({'models': models})


@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict clothing class from uploaded image
    
    Expects:
        - image: File upload or base64 encoded image
        - model: Model name (xgboost, lightgbm, random_forest)
    
    Returns:
        - class_id: Predicted class ID (0-9)
        - class_name: Human-readable class name
        - confidence: Prediction confidence (if available)
        - all_probabilities: Probabilities for all classes (if available)
    """
    try:
        # Get model selection
        model_name = request.form.get('model', 'xgboost')
        
        # Load the model
        model = load_model(model_name)
        
        # Get image from request
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        
        if file.filename == '':
            return jsonify({'error': 'No image selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type. Allowed: png, jpg, jpeg, gif, webp'}), 400
        
        # Read and preprocess image
        image = Image.open(io.BytesIO(file.read()))
        img_array = preprocess_image(image)
        
        # Make prediction
        prediction = model.predict([img_array])
        class_id = int(prediction[0])
        class_name = CLASS_NAMES.get(class_id, 'Unknown')
        
        # Build response
        result = {
            'success': True,
            'class_id': class_id,
            'class_name': class_name,
            'model_used': model_name
        }
        
        # Add confidence if model supports predict_proba
        if hasattr(model, 'predict_proba'):
            probabilities = model.predict_proba([img_array])[0]
            confidence = float(np.max(probabilities)) * 100
            result['confidence'] = round(confidence, 2)
            result['all_probabilities'] = {
                CLASS_NAMES[i]: round(float(p) * 100, 2) 
                for i, p in enumerate(probabilities)
            }
        
        return jsonify(result)
    
    except FileNotFoundError as e:
        return jsonify({'error': str(e)}), 404
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'Prediction failed: {str(e)}'}), 500


@app.route('/classes', methods=['GET'])
def get_classes():
    """Return all class names"""
    return jsonify({'classes': CLASS_NAMES})


if __name__ == '__main__':
    print("🧥 Fashion-MNIST Classifier API")
    print("=" * 40)
    print("Available models:")
    for name, filename in AVAILABLE_MODELS.items():
        path = os.path.join(MODELS_DIR, filename)
        status = "✓" if os.path.exists(path) else "✗"
        print(f"  {status} {name}: {filename}")
    print("=" * 40)
    print("Starting server at http://127.0.0.1:5000")
    app.run(debug= False , host='127.0.0.1', port=5000)
