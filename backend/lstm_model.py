import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import joblib
from pathlib import Path
import logging

logger = logging.getLogger(__name__)

class AccidentSeverityPredictor:
    def __init__(self, model_path="lstm_model.h5", scaler_path="scaler.pkl"):
        self.model_path = Path("/app/backend") / model_path
        self.scaler_path = Path("/app/backend") / scaler_path
        self.model = None
        self.scaler = None
        self.severity_labels = ["Minor", "Serious", "Critical"]
        
    def create_model(self, input_shape=(10, 3)):
        """Create a basic LSTM model for accident severity prediction"""
        model = keras.Sequential([
            layers.LSTM(64, return_sequences=True, input_shape=input_shape),
            layers.Dropout(0.2),
            layers.LSTM(32),
            layers.Dropout(0.2),
            layers.Dense(16, activation='relu'),
            layers.Dense(3, activation='softmax')
        ])
        model.compile(
            optimizer='adam',
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        return model
    
    def train_with_synthetic_data(self, num_samples=1000):
        """Train model with synthetic data for demonstration"""
        logger.info("Generating synthetic training data...")
        
        X_train = []
        y_train = []
        
        for _ in range(num_samples):
            severity = np.random.randint(0, 3)
            
            if severity == 0:
                speed = np.random.uniform(10, 40, 10)
                acceleration = np.random.uniform(-2, 2, 10)
                impact = np.random.uniform(0, 30, 10)
            elif severity == 1:
                speed = np.random.uniform(40, 80, 10)
                acceleration = np.random.uniform(-5, 3, 10)
                impact = np.random.uniform(30, 70, 10)
            else:
                speed = np.random.uniform(80, 150, 10)
                acceleration = np.random.uniform(-10, 0, 10)
                impact = np.random.uniform(70, 100, 10)
            
            sample = np.column_stack([speed, acceleration, impact])
            X_train.append(sample)
            y_train.append(severity)
        
        X_train = np.array(X_train)
        y_train = keras.utils.to_categorical(y_train, num_classes=3)
        
        logger.info("Training LSTM model...")
        self.model = self.create_model()
        self.model.fit(X_train, y_train, epochs=10, batch_size=32, verbose=0)
        
        self.model.save(str(self.model_path))
        logger.info(f"Model saved to {self.model_path}")
        
        from sklearn.preprocessing import StandardScaler
        self.scaler = StandardScaler()
        X_flat = X_train.reshape(-1, 3)
        self.scaler.fit(X_flat)
        joblib.dump(self.scaler, str(self.scaler_path))
        logger.info(f"Scaler saved to {self.scaler_path}")
    
    def load_model(self):
        """Load trained model and scaler"""
        if self.model_path.exists():
            self.model = keras.models.load_model(str(self.model_path))
            logger.info("Model loaded successfully")
        else:
            logger.warning("Model not found, training with synthetic data...")
            self.train_with_synthetic_data()
        
        if self.scaler_path.exists():
            self.scaler = joblib.load(str(self.scaler_path))
            logger.info("Scaler loaded successfully")
    
    def predict_severity(self, speed: list, acceleration: list, impact: list) -> dict:
        """Predict accident severity from time-series data"""
        if self.model is None:
            self.load_model()
        
        try:
            data = np.column_stack([speed, acceleration, impact])
            
            if self.scaler:
                data_scaled = self.scaler.transform(data)
            else:
                data_scaled = data
            
            data_input = data_scaled.reshape(1, -1, 3)
            
            prediction = self.model.predict(data_input, verbose=0)
            severity_idx = np.argmax(prediction[0])
            confidence = float(prediction[0][severity_idx])
            
            return {
                "severity": self.severity_labels[severity_idx],
                "confidence": confidence,
                "probabilities": {
                    "Minor": float(prediction[0][0]),
                    "Serious": float(prediction[0][1]),
                    "Critical": float(prediction[0][2])
                }
            }
        except Exception as e:
            logger.error(f"Prediction error: {str(e)}")
            raise

predictor = AccidentSeverityPredictor()