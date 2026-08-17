// Computer Vision Image Scanner Interface
document.addEventListener('DOMContentLoaded', () => {
    initScanner();
});

function initScanner() {
    const dropzone = document.getElementById('upload-dropzone');
    const fileInput = document.getElementById('file-input');
    const cameraBtn = document.getElementById('camera-btn');
    const sampleItems = document.querySelectorAll('.sample-chip');

    if (!dropzone || !fileInput) return;

    dropzone.addEventListener('click', () => fileInput.click());

    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileUpload(e.target.files[0]);
        }
    });

    if (cameraBtn) {
        cameraBtn.addEventListener('click', startWebcamCapture);
    }

    sampleItems.forEach(chip => {
        chip.addEventListener('click', () => {
            const sampleName = chip.getAttribute('data-sample');
            loadSampleImage(sampleName);
        });
    });
}

async function handleFileUpload(file) {
    const previewContainer = document.getElementById('preview-container');
    const previewImg = document.getElementById('preview-img');
    const resultsContainer = document.getElementById('scan-results');

    // Show image preview
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImg.src = e.target.result;
        previewContainer.style.display = 'block';
    };
    reader.readAsDataURL(file);

    // Show Loading state
    resultsContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: #34d399;">
            <div style="font-size: 2.5rem; animation: spin 1s infinite linear;">🔍</div>
            <p style="margin-top: 1rem; font-weight: 600;">AI Analyzing Waste Image & Edge Features...</p>
        </div>
    `;

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch('/api/classify', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();
        renderScanResults(data);
        drawBoundingBox(data.bounding_box);
    } catch (err) {
        resultsContainer.innerHTML = `<p style="color: #ef4444;">Failed to analyze image. Please try again.</p>`;
    }
}

function renderScanResults(data) {
    const resultsContainer = document.getElementById('scan-results');
    const guidance = data.guidance;

    const binHex = guidance.bin_hex || '#0288d1';
    const isHazardous = guidance.is_hazardous;
    const isRecyclable = guidance.is_recyclable;

    let statusBadge = isRecyclable ? '♻️ Recyclable' : (isHazardous ? '⚠️ Hazardous Waste' : '🌱 Organic / Compostable');
    let badgeBg = isHazardous ? '#ef4444' : (isRecyclable ? '#0288d1' : '#2e7d32');

    let checklistHTML = guidance.preparation_checklist.map(item => `<li>✅ ${item}</li>`).join('');
    let alertHTML = guidance.safety_alert ? `
        <div style="background: rgba(239,68,68,0.15); border: 1px solid #ef4444; border-radius: 8px; padding: 12px; margin: 12px 0; color: #fca5a5;">
            <strong>🚨 Safety Warning:</strong> ${guidance.safety_alert}
        </div>
    ` : '';

    let upcyclingHTML = (guidance.upcycling_ideas && guidance.upcycling_ideas.length > 0) ? `
        <div style="margin-top: 1rem; background: rgba(168, 85, 247, 0.12); border: 1px solid rgba(168, 85, 247, 0.3); padding: 12px; border-radius: 8px;">
            <h4 style="color: #c084fc; font-size: 0.95rem; margin-bottom: 6px;">💡 Upcycling & Creative Reuses:</h4>
            <ul style="padding-left: 18px; margin: 0; font-size: 0.88rem; color: #e9d5ff; line-height: 1.6;">
                ${guidance.upcycling_ideas.map(u => `<li>${u}</li>`).join('')}
            </ul>
        </div>
    ` : '';

    resultsContainer.innerHTML = `
        <div style="background: rgba(255,255,255,0.08); border-radius: 16px; padding: 1.5rem; border: 1px solid var(--border-color);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <h3 style="font-size: 1.4rem; font-family: var(--font-heading); display: flex; align-items: center; gap: 8px;">
                    ${guidance.icon} ${guidance.item_name}
                </h3>
                <span style="background: ${badgeBg}; color: white; padding: 4px 12px; border-radius: 20px; font-weight: 700; font-size: 0.85rem;">
                    ${statusBadge}
                </span>
            </div>

            <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem; background: rgba(0,0,0,0.2); padding: 10px 14px; border-radius: 10px;">
                <div style="width: 14px; height: 14px; background: ${binHex}; border-radius: 50%;"></div>
                <div style="font-size: 0.95rem;">
                    Recommended Bin: <strong style="color: ${binHex};">${guidance.bin_color}</strong>
                    <span style="margin-left: 10px; color: #94a3b8;">(Confidence: ${data.confidence_percentage})</span>
                </div>
            </div>

            ${alertHTML}

            <div style="margin-top: 1rem;">
                <h4 style="margin-bottom: 0.5rem; color: #34d399; font-size: 1rem;">📋 Segregation Steps:</h4>
                <ul style="list-style: none; padding-left: 0; line-height: 1.8; color: #cbd5e1; font-size: 0.95rem;">
                    ${checklistHTML}
                </ul>
            </div>

            ${upcyclingHTML}

            <div style="margin-top: 1.2rem; background: rgba(16, 185, 129, 0.1); border-left: 4px solid #10b981; padding: 10px 14px; border-radius: 6px;">
                <strong style="color: #34d399;">🌱 Eco Tip:</strong> ${guidance.eco_tip}
                <div style="margin-top: 4px; font-size: 0.85rem; color: #94a3b8;">Impact: ~${guidance.co2_savings_kg} kg CO₂ saved</div>
            </div>
        </div>
    `;

    if (window.loadDashboardData) window.loadDashboardData();
}

function drawBoundingBox(box) {
    const previewContainer = document.getElementById('preview-container');
    const existing = document.querySelector('.bounding-box-overlay');
    if (existing) existing.remove();

    if (!box) return;

    const overlay = document.createElement('div');
    overlay.className = 'bounding-box-overlay';
    overlay.style.top = `${box.ymin}%`;
    overlay.style.left = `${box.xmin}%`;
    overlay.style.height = `${box.ymax - box.ymin}%`;
    overlay.style.width = `${box.xmax - box.xmin}%`;

    const tag = document.createElement('div');
    tag.className = 'bounding-box-tag';
    tag.innerText = `${box.label} (${(box.confidence * 100).toFixed(0)}%)`;

    overlay.appendChild(tag);
    previewContainer.appendChild(overlay);
}

function loadSampleImage(itemKey) {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 400, 400);

    ctx.fillStyle = itemKey.includes('bottle') ? '#0288d1' : (itemKey.includes('battery') ? '#ef4444' : '#10b981');
    ctx.beginPath();
    ctx.arc(200, 200, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Outfit';
    ctx.textAlign = 'center';
    ctx.fillText(itemKey.toUpperCase(), 200, 205);

    canvas.toBlob((blob) => {
        const file = new File([blob], `${itemKey}_sample.jpg`, { type: 'image/jpeg' });
        handleFileUpload(file);
    }, 'image/jpeg');
}

function startWebcamCapture() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert("Webcam capture not supported on this browser.");
        return;
    }
    navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
        const video = document.createElement('video');
        video.srcObject = stream;
        video.play();

        setTimeout(() => {
            const canvas = document.createElement('canvas');
            canvas.width = 640;
            canvas.height = 480;
            canvas.getContext('2d').drawImage(video, 0, 0, 640, 480);
            stream.getTracks().forEach(track => track.stop());

            canvas.toBlob((blob) => {
                const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
                handleFileUpload(file);
            }, "image/jpeg");
        }, 1500);
    });
}
