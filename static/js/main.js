/**
 * Fashion Classifier - Main JavaScript
 * Handles image upload, API communication, and result display
 */

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const imageInput = document.getElementById('imageInput');
const previewContainer = document.getElementById('previewContainer');
const previewImage = document.getElementById('previewImage');
const removeBtn = document.getElementById('removeBtn');
const modelSelect = document.getElementById('modelSelect');
const classifyBtn = document.getElementById('classifyBtn');
const resultsSection = document.getElementById('resultsSection');

// State
let selectedFile = null;

// Icon mapping for clothing classes
const classIcons = {
    'T-shirt/top': '👕',
    'Trouser': '👖',
    'Pullover': '🧥',
    'Dress': '👗',
    'Coat': '🧥',
    'Sandal': '🩴',
    'Shirt': '👔',
    'Sneaker': '👟',
    'Bag': '👜',
    'Ankle boot': '👢'
};

// ========================
// Event Listeners
// ========================

// Click to upload
uploadArea.addEventListener('click', () => {
    imageInput.click();
});

// File input change
imageInput.addEventListener('change', (e) => {
    handleFileSelect(e.target.files[0]);
});

// Drag and drop events
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        handleFileSelect(file);
    }
});

// Remove image button
removeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearImage();
});

// Classify button
classifyBtn.addEventListener('click', classifyImage);

// ========================
// Functions
// ========================

/**
 * Handle file selection
 * @param {File} file - Selected image file
 */
function handleFileSelect(file) {
    if (!file) return;
    
    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        showError('Please select a valid image file (PNG, JPG, JPEG, GIF, or WEBP)');
        return;
    }
    
    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        showError('File size must be less than 10MB');
        return;
    }
    
    selectedFile = file;
    
    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImage.src = e.target.result;
        previewContainer.classList.add('visible');
        uploadArea.style.display = 'none';
        classifyBtn.disabled = false;
    };
    reader.readAsDataURL(file);
    
    // Hide previous results
    resultsSection.classList.remove('visible');
}

/**
 * Clear selected image
 */
function clearImage() {
    selectedFile = null;
    imageInput.value = '';
    previewImage.src = '';
    previewContainer.classList.remove('visible');
    uploadArea.style.display = 'block';
    classifyBtn.disabled = true;
    resultsSection.classList.remove('visible');
}

/**
 * Send image to API for classification
 */
async function classifyImage() {
    if (!selectedFile) return;
    
    const btnText = classifyBtn.querySelector('.btn-text');
    const btnLoader = classifyBtn.querySelector('.btn-loader');
    
    // Show loading state
    classifyBtn.disabled = true;
    btnText.textContent = 'Classifying...';
    btnLoader.hidden = false;
    
    try {
        // Prepare form data
        const formData = new FormData();
        formData.append('image', selectedFile);
        formData.append('model', modelSelect.value);
        
        // Send request
        const response = await fetch('/predict', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Classification failed');
        }
        
        // Display results
        displayResults(data);
        
    } catch (error) {
        console.error('Classification error:', error);
        showError(error.message || 'Failed to classify image. Please try again.');
    } finally {
        // Reset button
        classifyBtn.disabled = false;
        btnText.textContent = 'Classify Image';
        btnLoader.hidden = true;
    }
}

/**
 * Display classification results
 * @param {Object} data - API response data
 */
function displayResults(data) {
    // Get elements
    const resultIcon = document.getElementById('resultIcon');
    const resultClass = document.getElementById('resultClass');
    const confidenceFill = document.getElementById('confidenceFill');
    const confidenceText = document.getElementById('confidenceText');
    const modelBadge = document.getElementById('modelBadge');
    const probGrid = document.getElementById('probGrid');
    const probabilitiesSection = document.getElementById('probabilitiesSection');
    
    // Set main result
    resultIcon.textContent = classIcons[data.class_name] || '❓';
    resultClass.textContent = data.class_name;
    modelBadge.textContent = data.model_used.replace('_', ' ').toUpperCase();
    
    // Set confidence
    if (data.confidence !== undefined) {
        confidenceFill.style.width = `${data.confidence}%`;
        confidenceText.textContent = `${data.confidence}% confidence`;
    } else {
        confidenceFill.style.width = '0%';
        confidenceText.textContent = 'Confidence not available';
    }
    
    // Set all probabilities
    if (data.all_probabilities) {
        probGrid.innerHTML = '';
        
        // Sort by probability
        const sorted = Object.entries(data.all_probabilities)
            .sort((a, b) => b[1] - a[1]);
        
        sorted.forEach(([className, probability]) => {
            const item = document.createElement('div');
            item.className = 'prob-item' + (className === data.class_name ? ' highlight' : '');
            item.innerHTML = `
                <span class="prob-name">${className}</span>
                <span class="prob-value">${probability}%</span>
            `;
            probGrid.appendChild(item);
        });
        
        probabilitiesSection.style.display = 'block';
    } else {
        probabilitiesSection.style.display = 'none';
    }
    
    // Show results section
    resultsSection.classList.add('visible');
    
    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
function showError(message) {
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = 'error-toast';
    toast.style.cssText = `
        position: fixed;
        bottom: 2rem;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
        color: white;
        padding: 1rem 2rem;
        border-radius: 12px;
        font-weight: 500;
        box-shadow: 0 8px 32px rgba(239, 68, 68, 0.3);
        z-index: 1000;
        animation: slideUp 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // Remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Add fadeOut animation if not exists
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        to { opacity: 0; transform: translateX(-50%) translateY(20px); }
    }
`;
document.head.appendChild(style);

// Initialize
console.log('🧥 Fashion Classifier loaded');
