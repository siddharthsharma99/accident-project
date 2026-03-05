#from emergentintegrations.llm.chat import LlmChat, UserMessage
import os
import logging
from datetime import datetime, timezone

logger = logging.getLogger(__name__)

class EmergentAIReasoning:
    def __init__(self):
        self.api_key = os.environ.get("EMERGENT_LLM_KEY")
        
    async def analyze_accident(self, lstm_prediction: dict, location: dict, time_series_data: dict) -> dict:
        """Emergent AI reasoning layer combining ML output with contextual factors"""
        
        try:
            current_time = datetime.now(timezone.utc)
            hour = current_time.hour
            
            time_context = "night" if hour < 6 or hour > 20 else "day"
            
            avg_speed = sum(time_series_data['speed']) / len(time_series_data['speed'])
            max_impact = max(time_series_data['impact'])
            min_acceleration = min(time_series_data['acceleration'])
            
            system_message = """You are an Emergent AI system for accident analysis. 
            Your role is to combine ML predictions with contextual reasoning to make autonomous decisions about emergency alerts.
            Analyze all factors and provide:
            1. Final severity assessment (Minor, Serious, or Critical)
            2. Whether emergency alerts should be sent (yes/no)
            3. Intelligent reasoning explaining your decision
            4. Recommended emergency response actions
            
            Be concise but thorough. Your analysis will be used for emergency response."""
            
            user_prompt = f"""Accident Detection Analysis:
            
            LSTM Model Prediction:
            - Severity: {lstm_prediction['severity']}
            - Confidence: {lstm_prediction['confidence']:.2f}
            - Probabilities: Minor={lstm_prediction['probabilities']['Minor']:.2f}, Serious={lstm_prediction['probabilities']['Serious']:.2f}, Critical={lstm_prediction['probabilities']['Critical']:.2f}
            
            Contextual Data:
            - Time of day: {time_context} ({hour}:00 hours)
            - Average speed: {avg_speed:.1f} km/h
            - Maximum impact force: {max_impact:.1f}G
            - Minimum acceleration: {min_acceleration:.1f} m/s²
            - Location: Lat {location.get('lat', 'unknown')}, Lng {location.get('lng', 'unknown')}
            
            Provide your emergent AI analysis and decision."""
            
            chat = LlmChat(
                api_key=self.api_key,
                session_id=f"accident_{datetime.now(timezone.utc).timestamp()}",
                system_message=system_message
            ).with_model("openai", "gpt-5.2")
            
            message = UserMessage(text=user_prompt)
            response = await chat.send_message(message)
            
            should_alert = "yes" in response.lower() or "critical" in response.lower() or "serious" in response.lower()
            
            return {
                "ai_reasoning": response,
                "should_send_alert": should_alert,
                "analysis_timestamp": current_time.isoformat()
            }
            
        except Exception as e:
            logger.error(f"AI reasoning error: {str(e)}")
            return {
                "ai_reasoning": f"AI reasoning failed: {str(e)}. Defaulting to LSTM prediction.",
                "should_send_alert": lstm_prediction['severity'] in ['Serious', 'Critical'],
                "analysis_timestamp": datetime.now(timezone.utc).isoformat()
            }

ai_reasoning = EmergentAIReasoning()