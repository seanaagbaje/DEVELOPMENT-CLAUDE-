from app import app, mail, ScheduledEmail, PDF_FOLDER
from flask_mail import Message
import os

with app.app_context():
    # Get the most recent email entry
    latest_email = ScheduledEmail.query.order_by(ScheduledEmail.id.desc()).first()
    
    if latest_email:
        try:
            pdf_path = os.path.join(PDF_FOLDER, latest_email.pdf_filename)
            if os.path.exists(pdf_path):
                file_size = os.path.getsize(pdf_path)
                print(f"Found PDF: {latest_email.pdf_filename} ({file_size} bytes)")
                
                # Create a simpler test email with the PDF
                msg = Message(
                    subject="TEST - Your TradeIT PDF Report",
                    recipients=[latest_email.email],
                    body=f"This is a test email with your PDF attachment ({file_size} bytes)"
                )
                
                # Attach the PDF
                with open(pdf_path, 'rb') as f:
                    pdf_data = f.read()
                    msg.attach(latest_email.pdf_filename, "application/pdf", pdf_data)
                
                print(f"Sending test email to {latest_email.email}...")
                mail.send(msg)
                print("Test email sent successfully!")
            else:
                print(f"PDF file not found: {pdf_path}")
        except Exception as e:
            print(f"Error sending email: {str(e)}")
            import traceback
            traceback.print_exc()
    else:
        print("No scheduled emails found in database")