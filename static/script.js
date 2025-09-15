document.addEventListener('DOMContentLoaded', function() {
    const uploadForm = document.getElementById('upload-form');
    const fileInput = document.getElementById('pdf-upload');
    const fileLabel = document.querySelector('.file-input-label');
    const generateBtn = document.querySelector('.generate-btn');
    const loadingSpinner = document.getElementById('loading-spinner');
    const errorMessage = document.getElementById('error-message');
    const flashcardContainer = document.getElementById('flashcard-container');

    // Handle file input change
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            fileLabel.classList.add('file-selected');
            fileLabel.querySelector('.file-text').textContent = file.name;
        } else {
            fileLabel.classList.remove('file-selected');
            fileLabel.querySelector('.file-text').textContent = 'Choose PDF File';
        }
    });

    // Handle form submission
    uploadForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const file = fileInput.files[0];
        if (!file) {
            showError('Please select a PDF file');
            return;
        }

        if (!file.name.toLowerCase().endsWith('.pdf')) {
            showError('Please select a valid PDF file');
            return;
        }

        generateFlashcards(file);
    });

    function generateFlashcards(file) {
        // Show loading state
        showLoading();
        hideError();
        clearFlashcards();
        
        // Disable form elements
        generateBtn.disabled = true;
        fileInput.disabled = true;

        // Create FormData object
        const formData = new FormData();
        formData.append('pdf-file', file);

        // Send request to backend
        fetch('/generate', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(data => {
                    throw new Error(data.error || 'Server error occurred');
                });
            }
            return response.json();
        })
        .then(data => {
            hideLoading();
            displayFlashcards(data.flashcards);
        })
        .catch(error => {
            hideLoading();
            showError(error.message);
        })
        .finally(() => {
            // Re-enable form elements
            generateBtn.disabled = false;
            fileInput.disabled = false;
        });
    }

    function displayFlashcards(flashcards) {
        if (!flashcards || flashcards.length === 0) {
            showError('No flashcards were generated from the PDF');
            return;
        }

        flashcards.forEach((card, index) => {
            const flashcardElement = createFlashcardElement(card.term, card.definition, index);
            flashcardContainer.appendChild(flashcardElement);
        });

        // Scroll to flashcards
        flashcardContainer.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }

    function createFlashcardElement(term, definition, index) {
        const flashcard = document.createElement('div');
        flashcard.className = 'flashcard';
        
        flashcard.innerHTML = `
            <div class="flashcard-inner">
                <div class="flashcard-front">
                    <div>${escapeHtml(term)}</div>
                </div>
                <div class="flashcard-back">
                    <div>${escapeHtml(definition)}</div>
                </div>
            </div>
        `;

        // Add click event listener for flipping
        flashcard.addEventListener('click', function() {
            this.classList.toggle('is-flipped');
        });

        // Add keyboard support
        flashcard.setAttribute('tabindex', '0');
        flashcard.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.classList.toggle('is-flipped');
            }
        });

        return flashcard;
    }

    function showLoading() {
        loadingSpinner.style.display = 'block';
    }

    function hideLoading() {
        loadingSpinner.style.display = 'none';
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        
        // Auto-hide error after 10 seconds
        setTimeout(() => {
            hideError();
        }, 10000);
    }

    function hideError() {
        errorMessage.style.display = 'none';
    }

    function clearFlashcards() {
        flashcardContainer.innerHTML = '';
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Add drag and drop functionality
    const uploadSection = document.querySelector('.upload-section');
    
    uploadSection.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.style.backgroundColor = '#f0f8ff';
        this.style.borderColor = '#667eea';
    });

    uploadSection.addEventListener('dragleave', function(e) {
        e.preventDefault();
        this.style.backgroundColor = '';
        this.style.borderColor = '';
    });

    uploadSection.addEventListener('drop', function(e) {
        e.preventDefault();
        this.style.backgroundColor = '';
        this.style.borderColor = '';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
                fileInput.files = files;
                fileLabel.classList.add('file-selected');
                fileLabel.querySelector('.file-text').textContent = file.name;
            } else {
                showError('Please drop a PDF file');
            }
        }
    });
});
