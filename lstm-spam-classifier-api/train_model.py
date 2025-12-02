"""
Training script for LSTM Spam Classifier.
Run this once to train the model and save it for the API to use.
"""

import re
import os
import pickle
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

import tensorflow as tf
from tensorflow.keras.preprocessing.text import Tokenizer
from tensorflow.keras.preprocessing.sequence import pad_sequences
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Embedding, LSTM, Dense, Dropout

# Reproducibility
np.random.seed(42)
tf.random.set_seed(42)

# Configuration
NUM_WORDS = 10000
MAX_LEN = 50
EMBEDDING_DIM = 64
EPOCHS = 20  # Increased from 8
BATCH_SIZE = 32  # Reduced from 64 for better updates

def preprocess_text(text: str) -> str:
    """Preprocess text."""
    text = text.lower()
    text = re.sub(r"http\S+|www\.\S+", " url ", text)
    text = re.sub(r"&\w+;", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text

def load_data():
    """Load YouTube comments dataset."""
    files = [
        "data/Youtube01-Psy.csv",
        "data/Youtube02-KatyPerry.csv",
        "data/Youtube03-LMFAO.csv",
        "data/Youtube04-Eminem.csv",
        "data/Youtube05-Shakira.csv",
    ]
    
    dfs = [pd.read_csv(f) for f in files if os.path.exists(f)]
    df = pd.concat(dfs, ignore_index=True)
    df = df[["CONTENT", "CLASS"]].dropna()
    df["CLASS"] = df["CLASS"].astype(int)
    
    return df

def train():
    """Train the LSTM model."""
    print("Loading data...")
    df = load_data()
    print(f"Total rows: {len(df)}")
    print(f"Class balance:\n{df['CLASS'].value_counts()}\n")
    
    # Preprocess
    print("Preprocessing text...")
    df["clean_text"] = df["CONTENT"].astype(str).apply(preprocess_text)
    
    # Train-test split
    X = df["clean_text"].values
    y = df["CLASS"].values
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"Train size: {len(X_train)}, Test size: {len(X_test)}\n")
    
    # Tokenization
    print("Tokenizing...")
    tokenizer = Tokenizer(num_words=NUM_WORDS, oov_token="<OOV>")
    tokenizer.fit_on_texts(X_train)
    X_train_seq = tokenizer.texts_to_sequences(X_train)
    X_test_seq = tokenizer.texts_to_sequences(X_test)
    X_train_pad = pad_sequences(X_train_seq, maxlen=MAX_LEN, padding="post", truncating="post")
    X_test_pad = pad_sequences(X_test_seq, maxlen=MAX_LEN, padding="post", truncating="post")
    print(f"Padded shape: {X_train_pad.shape}, {X_test_pad.shape}\n")
    
    # Build model
    print("Building model...")
    model = Sequential([
        Embedding(input_dim=NUM_WORDS + 1, output_dim=EMBEDDING_DIM, input_length=MAX_LEN),
        LSTM(64, dropout=0.3, recurrent_dropout=0.3),
        Dense(64, activation="relu"),
        Dropout(0.4),
        Dense(32, activation="relu"),
        Dropout(0.3),
        Dense(1, activation="sigmoid"),
    ])
    model.compile(loss="binary_crossentropy", optimizer="adam", metrics=["accuracy"])
    model.summary()
    
    # Train
    print("\nTraining...")
    history = model.fit(
        X_train_pad, y_train,
        epochs=EPOCHS,
        batch_size=BATCH_SIZE,
        validation_split=0.2,
        verbose=1,
    )
    
    # Evaluate
    print("\nEvaluating...")
    y_pred_prob = model.predict(X_test_pad)
    y_pred = (y_pred_prob > 0.5).astype("int32").flatten()
    test_acc = (y_pred == y_test).mean()
    print(f"Test accuracy: {test_acc:.4f}\n")
    
    # Save model and tokenizer
    os.makedirs("models", exist_ok=True)
    model_path = "models/spam_classifier_model.h5"
    tokenizer_path = "models/tokenizer.pkl"
    
    print(f"Saving model to {model_path}...")
    model.save(model_path)
    
    print(f"Saving tokenizer to {tokenizer_path}...")
    with open(tokenizer_path, 'wb') as f:
        pickle.dump(tokenizer, f)
    
    print("✓ Model and tokenizer saved successfully!")
    print(f"Move them to your project and set MODEL_PATH and TOKENIZER_PATH env vars.")

if __name__ == '__main__':
    train()
