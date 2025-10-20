// Select elements
const video = document.getElementById('camera');
const captureBtn = document.getElementById('captureBtn');
const canvas = document.getElementById('canvas');
const outputText = document.getElementById('outputText');
const copyBtn = document.getElementById('copyBtn');

// 1️⃣ Start camera
async function startCamera() {
  try {
    // Try to get back camera on mobile devices
    let constraints = {
      video: { facingMode: 'environment' },
      audio: false
    };

    // Fallback for desktop or if back camera is not available
    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      video.srcObject = stream;
    } catch (firstError) {
      console.log('Back camera not available, trying front camera...');
      constraints.video = { facingMode: 'user' };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      video.srcObject = stream;
    }
  } catch (error) {
    alert('⚠ Camera access denied or unavailable. Please allow camera permissions and try again.');
    console.error(error);
  }
}

// 2️⃣ Capture image & read text
captureBtn.addEventListener('click', async () => {
  const context = canvas.getContext('2d');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  const imageData = canvas.toDataURL('image/png');
  outputText.textContent = '⏳ Scanning image for text...';
  copyBtn.style.display = 'none';

  try {
    // OCR process
    const result = await Tesseract.recognize(imageData, 'eng', {
      logger: function(m) {
        if (m.status === 'recognizing text') {
          outputText.textContent = '🔍 Reading text... (' + Math.round(m.progress * 100) + '%)';
        }
      }
    });

    const text = result.data.text.trim();
    if (text) {
      outputText.textContent = text;
      copyBtn.style.display = 'inline-block';
    } else {
      outputText.textContent = '❌ No text found in image.';
    }

  } catch (err) {
    console.error(err);
    outputText.textContent = '⚠ Error reading text.';
  }
});

// 3️⃣ Copy text to clipboard
copyBtn.addEventListener('click', async () => {
  const text = outputText.textContent;
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = '✅ Copied!';
    setTimeout(() => (copyBtn.textContent = '📋 Copy Text'), 2000);
  } catch (err) {
    alert('Failed to copy text.');
  }
});

// Start camera
startCamera();