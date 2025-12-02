import os

class Config:
    DEBUG = os.getenv("DEBUG", "False") == "True"
    TESTING = os.getenv("TESTING", "False") == "True"
    SECRET_KEY = os.getenv("SECRET_KEY", "your_secret_key")
    MODEL_PATH = os.getenv("MODEL_PATH", "path/to/your/model")  # Update with the actual model path if needed
    MAX_CONTENT_LENGTH = 16 * 1024  # Limit request size to 16KB
    ALLOWED_EXTENSIONS = {'txt', 'csv'}  # Define allowed file extensions if needed