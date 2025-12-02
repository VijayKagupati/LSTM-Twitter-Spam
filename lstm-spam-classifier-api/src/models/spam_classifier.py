from tensorflow.keras.models import Sequential
from tensorflow.keras.preprocessing.text import Tokenizer
from tensorflow.keras.preprocessing.sequence import pad_sequences
import pickle
import os
from ..utils.preprocessing import preprocess_text

class SpamClassifier:
    """LSTM-based spam classifier for text/comments."""
    
    def __init__(self, model=None, tokenizer=None, max_len=50, threshold=0.55):
        self.model = model
        self.tokenizer = tokenizer
        self.max_len = max_len
        self.threshold = threshold  # 0.55 = 55% confidence for spam detection
    
    @classmethod
    def load(cls, model_path: str, tokenizer_path: str, max_len=50):
        """Load model and tokenizer from disk."""
        from tensorflow.keras.models import load_model
        
        model = load_model(model_path)
        with open(tokenizer_path, 'rb') as f:
            tokenizer = pickle.load(f)
        
        return cls(model=model, tokenizer=tokenizer, max_len=max_len)
    
    def predict(self, text: str) -> dict:
        """Predict whether text is spam or not."""
        if not text or not self.model or not self.tokenizer:
            return {'error': 'Model not initialized or empty text'}
        
        cleaned = preprocess_text(text)
        seq = self.tokenizer.texts_to_sequences([cleaned])
        pad = pad_sequences(seq, maxlen=self.max_len, padding="post", truncating="post")
        prob = float(self.model.predict(pad)[0][0])
        label = "spam" if prob > self.threshold else "not spam"
        
        return {
            'label': label,
            'probability': prob,
            'confidence': max(prob, 1 - prob)
        }