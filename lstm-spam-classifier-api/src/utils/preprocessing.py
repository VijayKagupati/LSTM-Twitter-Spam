import re

def preprocess_text(text: str) -> str:
    """Preprocess text by lowercasing, removing URLs, HTML entities, and extra whitespace."""
    text = text.lower()
    text = re.sub(r"http\S+|www\.\S+", " url ", text)
    text = re.sub(r"&\w+;", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text