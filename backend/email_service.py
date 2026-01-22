import resend
import asyncio
import os
import logging
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

RESEND_API_KEY = os.environ.get("RESEND_API_KEY")
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")

if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY

async def send_emergency_alert_email(recipient_email: str, subject: str, message: str, severity: str) -> dict:
    """Send emergency alert email"""
    
    severity_colors = {
        "Minor": "#0D9488",
        "Serious": "#F59E0B",
        "Critical": "#DC2626"
    }
    
    color = severity_colors.get(severity, "#0F172A")
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #0F172A; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background-color: {color}; color: white; padding: 20px; text-align: center; }}
            .content {{ background-color: #F8FAFC; padding: 20px; border: 1px solid #E2E8F0; }}
            .severity-badge {{ display: inline-block; padding: 8px 16px; background-color: {color}; color: white; font-weight: bold; border-radius: 4px; margin: 10px 0; }}
            .footer {{ text-align: center; padding: 20px; color: #64748B; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🚨 Emergency Alert - EmergentGuard</h1>
            </div>
            <div class="content">
                <p><strong>Subject:</strong> {subject}</p>
                <div class="severity-badge">Severity: {severity}</div>
                <p>{message}</p>
                <p style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #E2E8F0;">
                    <strong>Action Required:</strong> Please check the EmergentGuard dashboard for more details and take appropriate emergency response actions.
                </p>
            </div>
            <div class="footer">
                <p>This is an automated emergency alert from EmergentGuard AI System.</p>
                <p>Do not reply to this email.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    try:
        params = {
            "from": SENDER_EMAIL,
            "to": [recipient_email],
            "subject": subject,
            "html": html_content
        }
        
        email = await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Email sent to {recipient_email}, ID: {email.get('id')}")
        
        return {
            "status": "success",
            "email_id": email.get("id"),
            "recipient": recipient_email
        }
    except Exception as e:
        logger.error(f"Failed to send email to {recipient_email}: {str(e)}")
        return {
            "status": "failed",
            "error": str(e),
            "recipient": recipient_email
        }