from flask import Blueprint, request, jsonify

predictions_bp = Blueprint('predictions', __name__, url_prefix='/api')

# Global classifier instance (set in app.py)
classifier = None

def set_classifier(clf):
    """Set the classifier instance."""
    global classifier
    classifier = clf

@predictions_bp.route('/predict', methods=['POST'])
def predict():
    """Predict spam classification for input text."""
    if classifier is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    data = request.get_json()
    if not data or 'text' not in data:
        return jsonify({'error': 'No text provided'}), 400
    
    text = data['text'].strip()
    if not text:
        return jsonify({'error': 'Empty text'}), 400
    
    result = classifier.predict(text)
    return jsonify(result)