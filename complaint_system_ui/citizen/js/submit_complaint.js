// ── Internal state: detected GPS coords ─────────────────────────────────────
let detectedLat = null;
let detectedLng = null;
let evidencePayload = null;
let cameraStream = null;

document.addEventListener('DOMContentLoaded', () => {
    if (!localStorage.getItem('token') || localStorage.getItem('role') !== 'CITIZEN') {
        window.location.href = '../login.html';
        return;
    }
    loadNavbar('navbar-placeholder', { rootPath: '../', activeLink: 'citizen' });
    loadCategories();

    document.getElementById('complaintForm').addEventListener('submit', submitComplaint);
    document.getElementById('evidencePhoto')?.addEventListener('change', handleEvidencePhoto);
    document.getElementById('openCameraBtn')?.addEventListener('click', openCamera);
    document.getElementById('capturePhotoBtn')?.addEventListener('click', captureCameraPhoto);
    document.getElementById('closeCameraBtn')?.addEventListener('click', closeCamera);
});

// ── Swiggy-style location detection ─────────────────────────────────────────

function detectLocation() {
    const btn = document.getElementById('detectBtn');

    if (!navigator.geolocation) {
        ui.error("Geolocation is not supported by your browser.");
        return;
    }

    btn.innerHTML = `
        <div class="loc-icon"><span class="spinner-border spinner-border-sm text-white"></span></div>
        <div><div class="fw-bold" style="color:#ff6f00">Detecting your location…</div>
        <div class="text-muted small">Please allow location access if prompted</div></div>`;
    btn.disabled = true;

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            detectedLat = position.coords.latitude;
            detectedLng = position.coords.longitude;

            // Try a free reverse-geocode (nominatim) — fallback to coords
            let address = `${detectedLat.toFixed(5)}, ${detectedLng.toFixed(5)}`;
            try {
                const geoRes = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?lat=${detectedLat}&lon=${detectedLng}&format=json`,
                    { headers: { 'Accept-Language': 'en' } }
                );
                if (geoRes.ok) {
                    const geoData = await geoRes.json();
                    const a = geoData.address || {};
                    const parts = [a.road, a.suburb, a.city_district, a.city || a.town || a.village, a.state_district].filter(Boolean);
                    if (parts.length) address = parts.join(', ');
                }
            } catch (_) { /* use coords as fallback */ }

            // Show detected address
            document.getElementById('detectedAddressText').textContent = `📍 ${address}`;
            document.getElementById('detectedAddressBox').style.display = 'flex';

            // Reset detect button
            btn.innerHTML = `
                <div class="loc-icon"><i class="bi bi-geo-alt-fill"></i></div>
                <div><div class="fw-bold" style="color:#43a047">Location detected ✓</div>
                <div class="text-muted small">Click to re-detect</div></div>
                <i class="bi bi-arrow-repeat ms-auto text-muted"></i>`;
            btn.disabled = false;
        },
        (error) => {
            ui.error("Unable to get location. Please allow location access or enter manually below.");
            btn.innerHTML = `
                <div class="loc-icon"><i class="bi bi-geo-alt-fill"></i></div>
                <div><div class="fw-bold" style="color:#ff6f00">Use my current location</div>
                <div class="text-muted small">We'll auto-fill your area address</div></div>
                <i class="bi bi-chevron-right ms-auto text-muted"></i>`;
            btn.disabled = false;
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

function clearLocation() {
    detectedLat = null;
    detectedLng = null;
    document.getElementById('detectedAddressBox').style.display = 'none';
    document.getElementById('detectedAddressText').textContent = '';
    const btn = document.getElementById('detectBtn');
    btn.innerHTML = `
        <div class="loc-icon"><i class="bi bi-geo-alt-fill"></i></div>
        <div><div class="fw-bold" style="color:#ff6f00">Use my current location</div>
        <div class="text-muted small">We'll auto-fill your area address</div></div>
        <i class="bi bi-chevron-right ms-auto text-muted"></i>`;
}

function handleEvidencePhoto(e) {
    const file = e.target.files?.[0];
    resetEvidencePreview();

    if (!file) return;
    if (!file.type.startsWith('image/')) {
        ui.error("Please select an image file for evidence.");
        e.target.value = '';
        return;
    }

    processEvidenceFile(file);
}

function resetEvidencePreview() {
    evidencePayload = null;
    const preview = document.getElementById('evidencePreview');
    if (preview) {
        preview.style.display = 'none';
        preview.removeAttribute('src');
    }
}

function processEvidenceFile(file) {
    const reader = new FileReader();
    reader.onload = () => processEvidenceImage(reader.result, file.name);
    reader.onerror = () => ui.error("Could not read the selected evidence image.");
    reader.readAsDataURL(file);
}

function processEvidenceImage(source, fileName) {
    const img = new Image();
    img.onload = () => {
        const dataUrl = compressEvidenceImage(img);
        setEvidencePayload(dataUrl, fileName);
    };
    img.onerror = () => ui.error("Could not read the selected evidence image.");
    img.src = source;
}

function compressEvidenceImage(img) {
    const maxSide = 1280;
    let { width, height } = img;
    if (width > maxSide || height > maxSide) {
        const scale = Math.min(maxSide / width, maxSide / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.78);
}

function setEvidencePayload(dataUrl, fileName) {
    evidencePayload = {
        evidenceImageData: dataUrl,
        evidenceFileName: fileName,
        evidenceContentType: 'image/jpeg'
    };

    const preview = document.getElementById('evidencePreview');
    if (preview) {
        preview.src = dataUrl;
        preview.style.display = 'block';
    }
}

async function openCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
        ui.error("Camera capture is not supported in this browser. Please upload a photo.");
        return;
    }

    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' } },
            audio: false
        });
        const video = document.getElementById('cameraVideo');
        video.srcObject = cameraStream;
        document.getElementById('cameraPanel').style.display = 'block';
    } catch (err) {
        ui.error("Unable to open camera. Please allow camera access or upload a photo.");
    }
}

function captureCameraPhoto() {
    const video = document.getElementById('cameraVideo');
    if (!video || !video.videoWidth || !video.videoHeight) {
        ui.error("Camera is still starting. Please try again.");
        return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    setEvidencePayload(canvas.toDataURL('image/jpeg', 0.78), `evidence-${Date.now()}.jpg`);
    closeCamera();
}

function closeCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
    const video = document.getElementById('cameraVideo');
    if (video) video.srcObject = null;
    const panel = document.getElementById('cameraPanel');
    if (panel) panel.style.display = 'none';
}

// ── Submit ────────────────────────────────────────────────────────────────────

async function submitComplaint(e) {
    e.preventDefault();

    const title       = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const categoryId  = parseInt(document.getElementById('categoryId').value);
    const manualLoc   = (document.getElementById('manualLocation')?.value || '').trim();
    const detail      = document.getElementById('locationDetail').value.trim();

    if (!title || !description || !categoryId) {
        ui.error("Please fill in all required fields.");
        return;
    }

    // Build location string from manual full location OR detected address + manual detail
    const detectedText = document.getElementById('detectedAddressText').textContent.replace('📍 ', '').trim();
    let location = manualLoc || detectedText || '';
    if (detail) location = location ? `${location} — ${detail}` : detail;
    if (!location) { ui.error("Please detect or enter your location."); return; }

    const body = { title, description, location, categoryId };
    // Only send coordinates when using detected GPS location
    if (!manualLoc) {
        if (detectedLat !== null) body.latitude  = detectedLat;
        if (detectedLng !== null) body.longitude = detectedLng;
    }
    if (evidencePayload) {
        Object.assign(body, evidencePayload);
    }

    ui.showLoader("Submitting Complaint...");
    try {
        const res = await apiFetch('/complaints/create', {
            method: 'POST',
            body: JSON.stringify(body)
        });

        if (res && res.ok) {
            ui.success("Complaint submitted successfully!");
            setTimeout(() => { window.location.href = 'my_complaints.html'; }, 1500);
        } else {
            const msg = res ? await res.text() : 'Submission failed';
            ui.error(msg || "Failed to submit. Try again.");
        }
    } catch (err) {
        ui.error("A network error occurred. Please try again.");
    } finally {
        ui.hideLoader();
    }
}

// ── Load categories ───────────────────────────────────────────────────────────

async function loadCategories() {
    try {
        const res = await apiFetch('/admin/categories', { method: 'GET' });
        if (res && res.ok) {
            const categories = await res.json();
            const select = document.getElementById('categoryId');
            categories.forEach(c => {
                const option = document.createElement('option');
                option.value = c.categoryId;
                option.textContent = c.name;
                select.appendChild(option);
            });
        }
    } catch (e) {
        console.error('Failed to load categories', e);
    }
}
