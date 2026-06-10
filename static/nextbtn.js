// Helper to find the active form on the page
function getActiveForm() {
  return document.getElementById("ebcForm") ||
    document.getElementById("panForm") ||
    document.getElementById("udyamForm") ||
    document.getElementById("pmkisanForm") ||
    document.getElementById("gateForm") ||
    document.getElementById("pan49aform") || // Fallback for alternate ID
    document.querySelector("form");
}

const steps = document.querySelectorAll(".form-step-content");
const totalSteps = steps.length;
let currentStep = 1;
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const submitFinalBtn = document.getElementById("submitFinalBtn");

function showStep(step) {
  steps.forEach(s => {
    s.classList.add("hidden");
    s.classList.remove("current");
  });

  const activeStep = document.querySelector(`.form-step-content[data-step="${step}"]`);
  if (activeStep) {
    activeStep.classList.remove("hidden");
    activeStep.classList.add("current");
  }

  // Toggle button visibility based on step
  if (step === 1) {
    prevBtn.classList.add("hidden");
  } else {
    prevBtn.classList.remove("hidden");
  }

  nextBtn.style.display = step === totalSteps ? "none" : "inline-flex";
  submitFinalBtn.style.display = step === totalSteps ? "inline-flex" : "none";

  updateProgress(step);
}

function updateProgress(step) {
  const percent = Math.round(((step - 1) / (totalSteps - 1)) * 100);
  const fill = document.getElementById("progress-fill") || document.getElementById("progressFill");
  if (fill) fill.style.width = percent + "%";

  const text = document.getElementById("completeness-percentage");
  if (text) text.textContent = percent + "%";

  document.querySelectorAll(".step").forEach(s => {
    const sNum = Number(s.dataset.step);
    const circle = s.querySelector(".step-circle");
    if (!circle) return;

    if (sNum < step) {
      // Completed steps
      circle.classList.remove("bg-gray-300", "text-gray-700", "bg-white", "border-gray-300");
      circle.classList.add("bg-primary-600", "text-white", "border-primary-600");
    } else if (sNum === step) {
      // Current step
      circle.classList.remove("bg-gray-300", "text-gray-700", "bg-white");
      circle.classList.add("bg-primary-600", "text-white", "border-primary-600", "active");
    } else {
      // Future steps
      circle.classList.add("bg-gray-300", "text-gray-700");
      circle.classList.remove("bg-primary-600", "text-white", "border-primary-600", "active");
    }
  });
}

nextBtn.addEventListener("click", () => {
  if (!validateStep(currentStep)) return; // your existing validation
  if (currentStep < totalSteps) {
    currentStep++;
    showStep(currentStep);
  }
});

prevBtn.addEventListener("click", () => {
  if (currentStep > 1) {
    currentStep--;
    showStep(currentStep);
  }
});

// init
showStep(currentStep);

submitFinalBtn.addEventListener('click', async () => {
  // 1. Run validation for the FINAL step (Step 6)
  if (!validateStep(currentStep)) {
    return;
  }

  // 2. Declaration check
  const declarationCheckbox = document.getElementById('declaration');
  const errorDeclaration = document.getElementById('error_declaration');

  if (!declarationCheckbox.checked) {
    declarationCheckbox.focus();
    errorDeclaration.textContent = getValMsg('declaration', 'You must accept the declaration before submitting.');
    errorDeclaration.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  } else {
    errorDeclaration.textContent = ''; // Clear error if checked
  }

  // 3. Optional: Run validation for ALL steps before final submission (as good practice)
  let overallValid = true;
  for (let i = 1; i < totalSteps; i++) {
    // We do not change steps here, just validate all hidden steps
    if (!validateStep(i)) {
      // If a previous step fails, move to that step and stop
      currentStep = i;
      showStep(currentStep); // Using showStep instead of updateStepUI
      alert(getValMsg('correction_needed', 'Please correct errors in previous steps before submitting.'));
      return;
    }
  }


  // Collect form data into an object (files represented by names)
  const activeForm = getActiveForm();

  // Use custom review modal if defined in the page, else use default
  if (typeof window.openReviewModal === 'function') {
    window.openReviewModal();
  } else {
    openReviewModal();
  }

  // You could now POST the FormData to server.
});

// Run initial UI update
// updateStepUI();

/* ===============================
   PERSISTENCE LOGIC (Auto-Save)
================================ */

function getStorageKey() {
  const form = getActiveForm();
  return form ? `form_data_${form.id}` : null;
}

function saveFormToStorage() {
  const form = getActiveForm();
  if (!form) return;
  
  const key = getStorageKey();
  const formData = {};
  const inputs = form.querySelectorAll("input, select, textarea");
  
  inputs.forEach(input => {
    if (!input.name || ['password', 'file', 'hidden'].includes(input.type)) return;
    
    if (input.type === 'checkbox') {
      formData[input.name] = input.checked;
    } else if (input.type === 'radio') {
      if (input.checked) formData[input.name] = input.value;
    } else {
      formData[input.name] = input.value;
    }
  });

  // Also save current step
  const data = {
    fields: formData,
    step: currentStep,
    timestamp: Date.now()
  };
  
  localStorage.setItem(key, JSON.stringify(data));
}

function loadFormFromStorage() {
  const key = getStorageKey();
  const saved = localStorage.getItem(key);
  if (!saved) return;

  try {
    const data = JSON.parse(saved);
    const form = getActiveForm();
    if (!form) return;

    // Restore fields
    for (const [name, value] of Object.entries(data.fields)) {
      const inputs = form.querySelectorAll(`[name="${name}"]`);
      inputs.forEach(input => {
        if (input.type === 'checkbox') {
          input.checked = value;
        } else if (input.type === 'radio') {
          if (input.value === value) input.checked = true;
        } else {
          input.value = value;
        }
        // Trigger events to clear validation and run dependent logic
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }

    // Restore step if it's within range
    if (data.step && data.step > 0 && data.step <= totalSteps) {
      currentStep = data.step;
      showStep(currentStep);
    }
  } catch (e) {
    console.error("Error loading saved form data:", e);
  }
}

function clearFormStorage() {
  const key = getStorageKey();
  if (key) localStorage.removeItem(key);
}

/* ===============================
   PROFILE AUTO-FILL LOGIC
================================ */

const GLOBAL_PROFILE = {
  aadhaar: "123456789012",
  name: "Pranav Salunkhe",
  firstName: "Pranav",
  lastName: "Salunkhe",
  mobile: "9876543210",
  email: "pranav.salunkhe@example.com"
};

function autoFillProfile() {
  const form = getActiveForm();
  if (!form) return;

  const mappings = [
    // Aadhaar
    { fields: ['aadhaar', 'aadhaar_no', 'aadhaar_number'], value: GLOBAL_PROFILE.aadhaar },
    // Mobile
    { fields: ['mobile', 'mobile_no', 'phone', 'contact'], value: GLOBAL_PROFILE.mobile },
    // Email
    { fields: ['email', 'email_id'], value: GLOBAL_PROFILE.email },
    // Full Name
    { fields: ['full_name', 'name', 'name_per_aadhaar', 'farmer_name', 'applicant_name'], value: GLOBAL_PROFILE.name },
    // First Name
    { fields: ['first_name'], value: GLOBAL_PROFILE.firstName },
    // Last Name
    { fields: ['last_name'], value: GLOBAL_PROFILE.lastName }
  ];

  mappings.forEach(m => {
    m.fields.forEach(fId => {
      const el = document.getElementById(fId) || form.querySelector(`[name="${fId}"]`);
      if (el && !el.value) {
        el.value = m.value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });
}

// Add auto-save listeners
document.addEventListener('DOMContentLoaded', () => {
  const form = getActiveForm();
  if (form) {
    form.addEventListener('input', () => saveFormToStorage());
    form.addEventListener('change', () => saveFormToStorage());
    
    // Load data on start
    setTimeout(() => {
      loadFormFromStorage();
      
      // After loading draft, fill missing profile fields
      autoFillProfile();
      
      // Force today's date for declaration
      const declDateInput = document.getElementById('decl_date');
      if (declDateInput) {
        const today = new Date().toISOString().split('T')[0];
        declDateInput.value = today;
        declDateInput.setAttribute('readonly', true);
      }
    }, 150);
  }
});

/* ===============================
   REVIEW POPUP LOGIC
================================ */

function formatLabel(key) {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, l => l.toUpperCase());
}

async function openReviewModal() {
  const form = getActiveForm();
  const inputs = form.querySelectorAll("input, select, textarea");

  const toCamel = str => str.replace(/_([a-z0-9])/g, g => g[1].toUpperCase());

  // Helper: read file as data URL (returns null if not an image)
  function readFileAsDataURL(file) {
    return new Promise(resolve => {
      if (!file || !file.type.startsWith('image/')) { resolve(null); return; }
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  // Collect all card data (async for file previews)
  const cards = [];

  for (const input of inputs) {
    if (!input.name || ['hidden', 'submit', 'button', 'reset'].includes(input.type)) continue;

    let label = formatLabel(input.name);
    let value = "";
    let imgSrc = null;

    /* ---------- LABEL RESOLUTION ---------- */
    let labelEl =
      form.querySelector(`label[for="${input.id}"]`) ||
      input.closest(".relative")?.querySelector("label");

    if (labelEl) {
      label = labelEl.innerText.replace(/\*/g, "").trim();
    } else {
      const camelKey = toCamel(input.name);
      if (window.langData?.fields?.[camelKey]) {
        label = window.langData.fields[camelKey];
      }
    }

    /* ---------- VALUE RESOLUTION ---------- */
    if (input.type === "file") {
      const file = input.files?.[0];
      value = file?.name || "";
      if (file) imgSrc = await readFileAsDataURL(file);
    }
    else if (input.type === "checkbox") {
      value = input.checked ? "Yes" : "";
    }
    else if (input.type === "radio") {
      if (!input.checked) continue;
      value = input.value;
    }
    else if (input.tagName === "SELECT") {
      value = (input.selectedIndex >= 0 && input.value) ? input.selectedOptions[0]?.textContent : "";
    }
    else {
      value = input.value?.trim() || "";
    }

    if (!value || value === "undefined" || value === "—" || value === "Select Option") continue;

    cards.push({ label, value, imgSrc });
  }

  // Build HTML
  let html = `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">`;

  for (const card of cards) {
    const imgHtml = card.imgSrc
      ? `<div class="mt-3 rounded-xl overflow-hidden border border-gray-200" style="max-width:200px;">
           <img src="${card.imgSrc}" alt="${card.label}" style="width:100%;height:auto;display:block;border-radius:8px;">
         </div>`
      : '';

    html += `
      <div class="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex gap-4">
        <div class="text-primary-600 text-xl mt-1 opacity-80">
          <i class="fas ${card.imgSrc ? 'fa-image' : 'fa-id-card'}"></i>
        </div>
        <div class="flex-grow">
          <span class="text-[10px] font-black text-primary-600 uppercase tracking-widest block mb-1.5 opacity-70">${card.label}</span>
          <span class="text-sm font-bold text-gray-900 block break-words">${card.value}</span>
          ${imgHtml}
        </div>
      </div>
    `;
  }

  html += `</div>`;

  document.getElementById("reviewContent").innerHTML = html;
  document.getElementById("reviewModal").classList.remove("hidden");
}


function closeReviewModal() {
  document.getElementById("reviewModal").classList.add("hidden");
}






function readFormAloud() {

  const container = document.getElementById("reviewContent");
  if (!container) return;

  const rows = container.querySelectorAll(".grid > div");
  let segments = [];

  const lang = localStorage.getItem("lang") || "en";
  const translations = {
    en: { is: " is ", joiner: ". " },
    hi: { is: " है ", joiner: ", " },
    mr: { is: " आहे ", joiner: ", " }
  };
  const t = translations[lang] || translations.en;

  rows.forEach(r => {

    const spans = r.querySelectorAll("span");
    if (spans.length >= 2) {
      let title = spans[0].innerText.trim().replace(/[\/\\]/g, " ");
      let val = spans[1].innerText.trim();

      const isPlaceholder = !val || /^[\\/\-\s\u2014]+$/.test(val) || val === "undefined" || val === "—";
      if (!isPlaceholder) {
        val = val.replace(/[\/\\]/g, " ");
        segments.push(title + t.is + val);
      }
    }
  });

  let finalText = segments.join(t.joiner);

  if (!finalText) {
    const emptyMsg = {
      en: "The form details are not available.",
      hi: "फॉर्म का विवरण उपलब्ध नहीं है।",
      mr: "फॉर्मचा तपशील उपलब्ध नाही."
    };
    finalText = emptyMsg[lang] || emptyMsg.en;
  }

  // Use the global robust speakFeedback if available
  if (typeof window.speakFeedback === 'function') {
    window.speechSynthesis.cancel();
    window.speakFeedback(finalText);
    return;
  }

  // Fallback if voice_recognition.js is not loaded
  const utterance = new SpeechSynthesisUtterance(finalText);
  window.currentUtterance = utterance;

  const targetLocale = lang === 'hi' ? 'hi-IN' : (lang === 'mr' ? 'mr-IN' : 'en-IN');
  utterance.lang = targetLocale;
  utterance.rate = 1.0;

  const speakNow = () => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      // Robust matching fallback
      let bestVoice = voices.find(v => v.lang === targetLocale || v.lang.replace('_', '-') === targetLocale) ||
        voices.find(v => v.lang.startsWith(lang));
      
      if (!bestVoice && lang === "mr") {
        bestVoice = voices.find(v => v.lang.startsWith("hi"));
      }

      if (bestVoice) {
        utterance.voice = bestVoice;
        utterance.lang = bestVoice.lang;
      }
    }
    window.speechSynthesis.resume();
    window.speechSynthesis.cancel();
    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
    }, 150);
  };

  if (window.speechSynthesis.getVoices().length > 0) {
    speakNow();
  } else {
    window.speechSynthesis.onvoiceschanged = speakNow;
  }
}

async function finalSubmitForm() {
  const form = getActiveForm();
  const formData = new FormData(form);

  // Determine endpoint based on form ID
  let endpoint = "/submit_ebc"; // default
  if (form.id === "panForm") endpoint = "/submit_form/pan49a";
  if (form.id === "udyamForm") endpoint = "/submit_form/udyam_reg";
  if (form.id === "pmkisanForm") endpoint = "/submit_form/pmkisan";
  if (form.id === "gateForm") endpoint = "/submit_form/gate_reg";

  // Show loading state or disable button
  const submitBtn = document.querySelector('button[onclick="finalSubmitForm()"]');
  const originalText = submitBtn ? submitBtn.innerHTML : "Submit";
  if (submitBtn) {
    submitBtn.disabled = true;
    const submittingText = getValMsg('submitting', 'Submitting...');
    submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin mr-2"></i> ${submittingText}`;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData
    });

    const result = await response.json();

    // Map common server messages to translation keys
    const serverMsgMap = {
      "EBC form submitted successfully": "ebc_submitted",
      "PAN Application submitted successfully": "pan_submitted",
      "Udyam Registration submitted successfully": "udyam_submitted",
      "PM-Kisan Enrollment submitted successfully": "pmkisan_submitted",
      "GATE Registration submitted successfully": "gate_submitted",
      "Invalid Aadhaar": "invalid_aadhaar",
      "Invalid OTP": "invalid_otp",
      "Aadhaar verified successfully": "aadhaar_verified"
    };

    let displayMsg = result.message;
    if (serverMsgMap[displayMsg]) {
      displayMsg = getValMsg(serverMsgMap[displayMsg], displayMsg);
    } else if (result.status === 'success' || result.id) {
      displayMsg = displayMsg || getValMsg('submitSuccess', "Form submitted successfully!");
    } else {
      displayMsg = displayMsg || getValMsg('submitError', "Something went wrong");
    }

    if (response.ok && (result.status === 'success' || result.id)) {
      clearFormStorage(); // Clear saved data on success
      closeReviewModal();
      if (typeof showToast === 'function') {
        showToast(displayMsg, "success");
      } else {
        alert("✅ " + displayMsg);
      }
      form.reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => {
        window.location.href = "/index";
      }, 2000);
    } else {
      if (typeof showToast === 'function') {
        showToast(displayMsg, "error");
      } else {
        alert("❌ Error: " + displayMsg);
      }
    }
  } catch (error) {
    console.error("Submission error:", error);
    alert("❌ " + getValMsg('server_error', "Failed to connect to server. Please try again."));
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  }
}

async function downloadFormPDF() {
  const element = document.getElementById("reviewContent");
  if (!element || !element.innerHTML.trim()) {
    alert("Review content is empty.");
    return;
  }

  const form = getActiveForm();
  const formTitle = (form?.id || "FORM").replace("Form", "").toUpperCase();
  const timestamp = new Date().toLocaleString();
  const filename = `${formTitle}_Review_${Date.now()}.pdf`;

  // 1. Extract Data from Review Modal
  const dataPairs = [];
  const spans = Array.from(element.querySelectorAll("span"));
  const ps = Array.from(element.querySelectorAll("p"));
  
  // Try pairing spans first
  for (let i = 0; i < spans.length - 1; i += 2) {
    const l = spans[i].innerText.trim();
    const v = spans[i+1].innerText.trim();
    if (l && v && l.length < 100) dataPairs.push({ label: l, value: v });
  }
  
  if (dataPairs.length === 0) {
    for (let i = 0; i < ps.length - 1; i += 2) {
      const l = ps[i].innerText.trim();
      const v = ps[i+1].innerText.trim();
      if (l && v && l.length < 100) dataPairs.push({ label: l, value: v });
    }
  }

  if (dataPairs.length === 0) {
    alert("No data found to download.");
    return;
  }

  // 2. Collect uploaded images from all file inputs as base64 data URLs
  const uploadedImages = [];
  if (form) {
    const fileInputs = form.querySelectorAll('input[type="file"]');
    const imageReadPromises = Array.from(fileInputs).map(input => {
      return new Promise(resolve => {
        const file = input.files?.[0];
        if (!file || !file.type.startsWith('image/')) { resolve(null); return; }
        // Get a label for this file input
        let imgLabel = input.name || input.id || 'Document';
        const labelEl =
          form.querySelector(`label[for="${input.id}"]`) ||
          input.closest(".relative")?.querySelector("label");
        if (labelEl) imgLabel = labelEl.innerText.replace(/\*/g, "").trim();

        const reader = new FileReader();
        reader.onload = e => resolve({ label: imgLabel, src: e.target.result, name: file.name });
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    });
    const results = await Promise.all(imageReadPromises);
    results.forEach(r => { if (r) uploadedImages.push(r); });
  }

  // 3. Build uploaded documents HTML section
  const uploadedDocsHtml = uploadedImages.length > 0
    ? `
      <div style="margin-top: 40px; page-break-before: auto;">
        <h2 style="color: #1e3a8a; font-size: 16pt; font-weight: bold; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; margin-bottom: 20px;">
          Uploaded Documents
        </h2>
        <div style="display: flex; flex-wrap: wrap; gap: 20px;">
          ${uploadedImages.map(img => `
            <div style="border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; text-align: center; width: 200px; background: #f8fafc;">
              <img src="${img.src}" alt="${img.label}"
                style="width: 180px; height: 150px; object-fit: contain; border-radius: 6px; border: 1px solid #e2e8f0; background:#fff;"
              >
              <p style="margin: 8px 0 2px; font-size: 9pt; font-weight: bold; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.05em;">${img.label}</p>
              <p style="margin: 0; font-size: 8pt; color: #64748b; word-break: break-all;">${img.name}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `
    : '';

  // 4. Build High-Quality HTML String
  const pdfHtml = `
    <div style="font-family: sans-serif; padding: 40px; color: #111;">
      <style>
        .pdf-header { text-align: center; border-bottom: 3px solid #1e3a8a; padding-bottom: 20px; margin-bottom: 30px; }
        .pdf-title { color: #1e3a8a; margin: 0; font-size: 24pt; font-weight: bold; }
        .pdf-meta { color: #666; font-size: 10pt; margin: 5px 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th { background-color: #f1f5f9; color: #475569; font-size: 10pt; text-transform: uppercase; text-align: left; padding: 12px; border: 1px solid #cbd5e1; }
        td { padding: 12px; border: 1px solid #cbd5e1; font-size: 11pt; color: #1e293b; }
        .label { font-weight: bold; color: #1e3a8a; background-color: #f8fafc; }
        .footer { margin-top: 50px; text-align: center; font-size: 9pt; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
      </style>

      <div class="pdf-header">
        <h1 class="pdf-title">${formTitle} APPLICATION</h1>
        <p class="pdf-meta">OFFICIAL REVIEW SUMMARY | ${timestamp}</p>
      </div>

      <table>
        <thead>
          <tr>
            <th>Application Field</th>
            <th>Registered Details</th>
          </tr>
        </thead>
        <tbody>
          ${dataPairs.map(p => `
            <tr>
              <td class="label">${p.label}</td>
              <td>${p.value}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      ${uploadedDocsHtml}

      <div class="footer">
        <p>This document was generated by AI Form Filler. Please verify all information before final submission.</p>
        <p>&copy; ${new Date().getFullYear()} AI Form Filler Platform</p>
      </div>
    </div>
  `;

  const opt = {
    margin: [15, 10],
    filename: filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, letterRendering: true, logging: false },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  const prefix = form?.id?.replace("Form", "").toLowerCase() || "ebc";
  const downloadBtn = document.getElementById(`${prefix}DownloadPdfBtn`) || document.getElementById("udyamDownloadPdfBtn") || document.getElementById("ebcDownloadPdfBtn");
  const originalHtml = downloadBtn ? downloadBtn.innerHTML : "";

  try {
    if (downloadBtn) {
      downloadBtn.disabled = true;
      downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Generating PDF...';
    }

    await html2pdf().from(pdfHtml).set(opt).save();

    if (typeof showToast === 'function') showToast("PDF Downloaded", "success");
  } catch (err) {
    console.error("PDF Export Failure:", err);
    alert("Could not generate PDF: " + err.message);
  } finally {
    if (downloadBtn) {
      downloadBtn.disabled = false;
      downloadBtn.innerHTML = originalHtml;
    }
  }
}
