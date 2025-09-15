# 📚 PDF Flashcard Genius

Transform your PDF documents into interactive flashcards using AI! This web application extracts text from PDF files and uses Google Gemini AI to generate concept-based flashcards with beautiful 3D flip animations.

## ✨ Features

- **PDF Text Extraction**: Upload any PDF document and extract its text content
- **AI-Powered Flashcard Generation**: Uses Google Gemini AI to identify key concepts and create flashcards
- **Interactive 3D Flip Animation**: Click flashcards to flip between terms and definitions
- **Modern UI**: Clean, responsive design with gradient backgrounds and smooth animations
- **Drag & Drop Support**: Drag PDF files directly onto the upload area
- **Error Handling**: Comprehensive error messages and loading states

## 🚀 Quick Start

### Prerequisites

- Python 3.7 or higher
- Google Gemini API key (free at [Google AI Studio](https://makersuite.google.com/app/apikey))

### Installation

1. **Clone or download this project**
   ```bash
   cd pdf-flashcard-genius
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up your API key**
   - Copy `.env.example` to `.env`
   - Add your Gemini API key to the `.env` file:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```

4. **Run the application**
   ```bash
   python app.py
   ```

5. **Open your browser**
   - Navigate to `http://localhost:5000`
   - Upload a PDF file and generate flashcards!

## 📁 Project Structure

```
pdf-flashcard-genius/
├── app.py                 # Flask backend with PDF processing and Gemini API
├── requirements.txt       # Python dependencies
├── .env.example          # Environment variables template
├── README.md             # This file
├── templates/
│   └── index.html        # Main HTML template
└── static/
    ├── style.css         # CSS with 3D flip animations
    └── script.js         # Frontend JavaScript logic
```

## 🛠️ How It Works

1. **Upload**: User selects or drags a PDF file
2. **Extract**: PyMuPDF extracts text from all pages
3. **Generate**: Text is sent to Google Gemini AI with a specific prompt
4. **Parse**: AI response is parsed to extract flashcard data
5. **Display**: Flashcards are dynamically created with flip animations

## 🎨 Technologies Used

- **Backend**: Python, Flask
- **PDF Processing**: PyMuPDF (fitz)
- **AI**: Google Gemini API
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Styling**: CSS Grid, Flexbox, 3D Transforms

## 🔧 Configuration

### Environment Variables

- `GEMINI_API_KEY`: Your Google Gemini API key (required)

### File Limits

- Maximum file size: 16MB
- Supported format: PDF only
- Text extraction: First 8000 characters sent to AI

## 🎯 Usage Tips

- **Best Results**: Use PDFs with clear, well-structured text
- **File Size**: Smaller files process faster
- **Content**: Educational materials, textbooks, and articles work best
- **Interaction**: Click any flashcard to flip between term and definition
- **Keyboard**: Use Tab to navigate and Enter/Space to flip cards

## 🚨 Troubleshooting

### Common Issues

1. **"Gemini API key not configured"**
   - Ensure your `.env` file exists with a valid `GEMINI_API_KEY`

2. **"No text found in PDF"**
   - PDF might be image-based or encrypted
   - Try a different PDF with selectable text

3. **"Error generating flashcards"**
   - Check your internet connection
   - Verify your Gemini API key is valid and has quota

4. **File upload fails**
   - Ensure file is under 16MB
   - Check file is actually a PDF

### Getting Help

- Check the browser console for JavaScript errors
- Look at the Flask terminal output for backend errors
- Ensure all dependencies are installed correctly

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

---

**Enjoy creating flashcards with AI! 🎓✨**
