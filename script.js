const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const statusBox = document.getElementById('status-message');
const progressContainer = document.getElementById('progress-container');
const progressBar = document.getElementById('progress-bar');
const gallery = document.getElementById('gallery');

// 20 Distinct Status Messages categorized by type
const MESSAGES = {
    INIT: { text: "Waiting for files...", type: "info" },
    DRAG_ENTER: { text: "Drop your files right here!", type: "info" },
    DRAG_LEAVE: { text: "Drag cancelled.", type: "warning" },
    PROCESSING: { text: "Analyzing files...", type: "info" },
    ERR_NO_FILES: { text: "No files were selected.", type: "error" },
    ERR_INVALID_TYPE: { text: "Invalid format. Only JPG, PNG, GIF allowed.", type: "error" },
    ERR_FILE_TOO_LARGE: { text: "File is too large (Max 5MB).", type: "error" },
    ERR_EMPTY_FILE: { text: "File appears to be empty.", type: "error" },
    INFO_UPLOADING: { text: "Uploading files...", type: "info" },
    INFO_READING: { text: "Reading image data...", type: "info" },
    WARN_SLOW_NETWORK: { text: "Upload is taking longer than usual...", type: "warning" },
    SUCCESS_UPLOADED: { text: "Upload simulated successfully!", type: "success" },
    INFO_GENERATING_PREVIEW: { text: "Generating high-quality preview...", type: "info" },
    SUCCESS_PREVIEW: { text: "Preview rendered successfully.", type: "success" },
    ERR_PREVIEW_FAIL: { text: "Failed to render image preview.", type: "error" },
    INFO_SAVING: { text: "Saving to local storage...", type: "info" },
    SUCCESS_SAVED: { text: "Image securely saved to local storage.", type: "success" },
    ERR_QUOTA_EXCEEDED: { text: "Storage full! Cannot save more images.", type: "error" },
    WARN_DUPLICATE: { text: "This image might already be uploaded.", type: "warning" },
    SUCCESS_ALL_DONE: { text: "All processes completed successfully!", type: "success" }
};

const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

window.addEventListener('DOMContentLoaded', () => {
    loadPersistedImages();
    setStatus(MESSAGES.INIT);
});

dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
    setStatus(MESSAGES.DRAG_ENTER);
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
    setStatus(MESSAGES.DRAG_LEAVE);
    setTimeout(() => setStatus(MESSAGES.INIT), 1500);
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    setStatus(MESSAGES.PROCESSING);
    handleFiles(e.dataTransfer.files);
});

fileInput.addEventListener('change', (e) => {
    setStatus(MESSAGES.PROCESSING);
    handleFiles(e.target.files);
    fileInput.value = ''; 
});

function setStatus(msgObj) {
    statusBox.textContent = msgObj.text;
    statusBox.className = `status-message ${msgObj.type}`;
    
    // Trigger re-animation
    statusBox.style.animation = 'none';
    statusBox.offsetHeight; 
    statusBox.style.animation = null;
}

function handleFiles(files) {
    if (files.length === 0) return setStatus(MESSAGES.ERR_NO_FILES);

    const file = files[0]; // Processing single file for smoother UI demonstration

    if (!validTypes.includes(file.type)) return setStatus(MESSAGES.ERR_INVALID_TYPE);
    if (file.size > MAX_SIZE) return setStatus(MESSAGES.ERR_FILE_TOO_LARGE);
    if (file.size === 0) return setStatus(MESSAGES.ERR_EMPTY_FILE);

    simulateUpload(file);
}

function simulateUpload(file) {
    setStatus(MESSAGES.INFO_UPLOADING);
    progressContainer.hidden = false;
    let progress = 0;
    
    const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 15) + 5;
        if (progress > 100) progress = 100;
        
        progressBar.style.width = `${progress}%`;

        if (progress > 50 && progress < 80) {
            setStatus(MESSAGES.WARN_SLOW_NETWORK);
        }

        if (progress === 100) {
            clearInterval(interval);
            setStatus(MESSAGES.SUCCESS_UPLOADED);
            
            setTimeout(() => {
                progressContainer.hidden = true;
                progressBar.style.width = '0%';
                readAndPreview(file);
            }, 500);
        }
    }, 200);
}

function readAndPreview(file) {
    setStatus(MESSAGES.INFO_READING);
    const reader = new FileReader();
    
    reader.onload = (e) => {
        setStatus(MESSAGES.INFO_GENERATING_PREVIEW);
        const base64Image = e.target.result;
        
        setTimeout(() => {
            displayImage(base64Image);
            setStatus(MESSAGES.SUCCESS_PREVIEW);
            saveToStorage(base64Image);
        }, 300);
    };

    reader.onerror = () => setStatus(MESSAGES.ERR_PREVIEW_FAIL);
    reader.readAsDataURL(file);
}

function displayImage(src) {
    const img = document.createElement('img');
    img.src = src;
    gallery.insertBefore(img, gallery.firstChild); // Add newest first
}

function saveToStorage(base64Image) {
    setStatus(MESSAGES.INFO_SAVING);
    let savedImages = JSON.parse(localStorage.getItem('modernUploads')) || [];
    
    if (savedImages.includes(base64Image)) {
        setStatus(MESSAGES.WARN_DUPLICATE);
        setTimeout(() => setStatus(MESSAGES.SUCCESS_ALL_DONE), 1500);
        return;
    }

    savedImages.push(base64Image);
    
    try {
        localStorage.setItem('modernUploads', JSON.stringify(savedImages));
        setStatus(MESSAGES.SUCCESS_SAVED);
        setTimeout(() => setStatus(MESSAGES.SUCCESS_ALL_DONE), 1500);
    } catch (e) {
        setStatus(MESSAGES.ERR_QUOTA_EXCEEDED);
    }
}

function loadPersistedImages() {
    const savedImages = JSON.parse(localStorage.getItem('modernUploads')) || [];
    savedImages.forEach(src => displayImage(src));
}