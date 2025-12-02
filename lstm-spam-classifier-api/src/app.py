from flask import Flask, jsonify
from flask_cors import CORS
from src.routes.predictions import predictions_bp, set_classifier
from src.models.spam_classifier import SpamClassifier
from src.config import Config
import os
app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

# Load model and tokenizer
def init_classifier():
    """Initialize the spam classifier with trained model and tokenizer."""
    try:
        # Update these paths to your actual model and tokenizer locations
        model_path = os.getenv('MODEL_PATH', 'models/spam_classifier_model.h5')
        tokenizer_path = os.getenv('TOKENIZER_PATH', 'models/tokenizer.pkl')
        
        if os.path.exists(model_path) and os.path.exists(tokenizer_path):
            classifier = SpamClassifier.load(model_path, tokenizer_path)
            set_classifier(classifier)
            print(f"✓ Model loaded from {model_path}")
        else:
            print(f"⚠ Model files not found. Expected paths:")
            print(f"  - Model: {model_path}")
            print(f"  - Tokenizer: {tokenizer_path}")
    except Exception as e:
        print(f"✗ Error loading model: {str(e)}")

app.register_blueprint(predictions_bp)

@app.route('/')
def home():
    return jsonify({
        'message': 'Welcome to the LSTM Spam Classifier API!',
        'endpoints': {
            'predict': '/api/predict (POST)'
        },
        'example': {
            'method': 'POST',
            'url': '/api/predict',
            'body': {'text': 'Your comment text here'}
        }
    })

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    init_classifier()
    app.run(debug=True, host='0.0.0.0', port=5000)