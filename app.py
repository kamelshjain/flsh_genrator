import os
import json
import PyPDF2
import google.generativeai as genai
from flask import Flask, render_template, request, jsonify
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
import io

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Configure Gemini API
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
if not GEMINI_API_KEY:
    print("Warning: GEMINI_API_KEY not found in environment variables")
    print("Please create a .env file with your Gemini API key")
elif GEMINI_API_KEY == 'your_gemini_api_key_here':
    print("Warning: Please replace the placeholder API key with your actual Gemini API key")
else:
    print(f"Configuring Gemini API with key: {GEMINI_API_KEY[:10]}...")
    genai.configure(api_key=GEMINI_API_KEY)

def extract_text_from_pdf(pdf_file):
    """Extract text from PDF file using PyPDF2"""
    try:
        # Read the PDF file content
        pdf_content = pdf_file.read()
        
        # Create a BytesIO object from the PDF content
        pdf_stream = io.BytesIO(pdf_content)
        
        # Create a PDF reader object
        pdf_reader = PyPDF2.PdfReader(pdf_stream)
        
        text_content = ""
        for page in pdf_reader.pages:
            text_content += page.extract_text() + "\n"
        
        return text_content
    except Exception as e:
        raise Exception(f"Error extracting text from PDF: {str(e)}")

def generate_flashcards_with_gemini(text_content):
    """Generate flashcards using Google Gemini API"""
    try:
        # Try different model names in case of API changes
        model_names = ['gemini-1.5-flash', 'gemini-pro', 'gemini-1.0-pro']
        
        for model_name in model_names:
            try:
                model = genai.GenerativeModel(model_name)
                break
            except Exception:
                continue
        else:
            raise Exception("No valid Gemini model found")
        
        prompt = f"""Based on the following text, identify the 10 most important key concepts and their concise definitions. Your response MUST be a valid JSON array of objects, with no extra text or explanations before or after the JSON. Each object in the array should have exactly two keys: "term" and "definition".

Example format:
[
  {{"term": "Concept 1", "definition": "A brief explanation of concept 1."}},
  {{"term": "Concept 2", "definition": "A brief explanation of concept 2."}}
]

Here is the text:
---
{text_content[:8000]}
---"""

        # Add generation config for better reliability
        generation_config = {
            "temperature": 0.3,
            "top_p": 0.8,
            "top_k": 40,
            "max_output_tokens": 2048,
        }

        response = model.generate_content(prompt, generation_config=generation_config)
        
        # Extract JSON from response
        response_text = response.text.strip()
        
        # Try to find JSON in the response
        start_idx = response_text.find('[')
        end_idx = response_text.rfind(']') + 1
        
        if start_idx != -1 and end_idx != 0:
            json_str = response_text[start_idx:end_idx]
            flashcards = json.loads(json_str)
            return flashcards
        else:
            raise Exception("Could not find valid JSON in Gemini response")
            
    except Exception as e:
        raise Exception(f"Error generating flashcards with Gemini: {str(e)}")

@app.route('/')
def index():
    """Render the main page"""
    return render_template('index.html')

@app.route('/generate', methods=['POST'])
def generate_flashcards():
    """Handle PDF upload and generate flashcards"""
    try:
        # Check if file was uploaded
        if 'pdf-file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['pdf-file']
        
        # Check if file was selected
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Check if file is PDF
        if not file.filename.lower().endswith('.pdf'):
            return jsonify({'error': 'Please upload a PDF file'}), 400
        
        # Check if Gemini API key is configured
        if not GEMINI_API_KEY:
            return jsonify({'error': 'Gemini API key not configured. Please add GEMINI_API_KEY to your .env file'}), 500
        
        # Extract text from PDF
        text_content = extract_text_from_pdf(file)
        
        if not text_content.strip():
            return jsonify({'error': 'No text found in the PDF file'}), 400
        
        # Generate flashcards using Gemini
        flashcards = generate_flashcards_with_gemini(text_content)
        
        return jsonify({'flashcards': flashcards})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.errorhandler(413)
def too_large(e):
    return jsonify({'error': 'File too large. Maximum size is 16MB'}), 413

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
