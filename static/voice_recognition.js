/*************************************************************************
 * VOICE + KEYBOARD TALKBACK SYSTEM (FINAL)
 * - Required-field warning voice
 * - Smart NLP ("my gender is male")
 * - Stable speech synthesis
 *************************************************************************/

/* ===============================
   BROWSER SUPPORT
================================ */
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition || null;

/* ===============================
   VOICE PHRASES DICTIONARY
================================ */
const VOICE_PHRASES = {
  en: {
    saved: "entered as",
    entered: "entered as",
    selected: "selected",
    required: "is required",
    error: "Error",
    repeat: "Repeating",
    not_recognized: "not recognized",
    must_be_number: "must be a number",
    invalid: "Invalid",
    input_failed: "Voice input failed",
    say_options: "Please say male or boy, female or girl",
    nothing_repeat: "Nothing to repeat"
  },
  hi: {
    saved: "सहेजा गया",
    entered: "दर्ज किया गया",
    selected: "चुना गया",
    required: "अनिवार्य है",
    error: "त्रुटि",
    repeat: "दोहरा रहा हूँ",
    not_recognized: "पहचाना नहीं गया",
    must_be_number: "एक संख्या होनी चाहिए",
    invalid: "अमान्य",
    input_failed: "वॉयस इनपुट विफल",
    say_options: "कृपया पुरुष या लड़का, महिला या लड़की कहें",
    nothing_repeat: "दोहराने के लिए कुछ नहीं"
  },
  mr: {
    saved: "जतन केले",
    entered: "प्रविष्ट केले",
    selected: "निवडले",
    required: "आवश्यक आहे",
    error: "त्रुटी",
    repeat: "पुन्हा सांगत आहे",
    not_recognized: "ओळखले नाही",
    must_be_number: "संख्या असणे आवश्यक आहे",
    invalid: "अवैध",
    input_failed: "आवाज इनपुट अयशस्वी",
    say_options: "कृपया पुरुष किंवा मुलगा, महिला किंवा मुलगी म्हणा",
    nothing_repeat: "पुन्हा सांगण्यासारखे काहीही नाही"
  }
};

function getVoicePhrase(key) {
  const lang = localStorage.getItem("lang") || "en";
  return VOICE_PHRASES[lang]?.[key] || VOICE_PHRASES["en"][key];
}

/**
 * Ensures date is in YYYY-MM-DD for HTML5 date inputs
 */
function formatDateForInput(val) {
  if (!val) return "";
  const str = val.toString().trim();
  
  // If already YYYY-MM-DD, return as is
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

  // Extract all digits
  const d = str.replace(/\D/g, "");
  
  if (d.length === 8) {
    // Check if it's YYYYMMDD (starts with 19 or 20)
    if (d.startsWith("19") || d.startsWith("20")) {
      return `${d.substring(0, 4)}-${d.substring(4, 6)}-${d.substring(6, 8)}`;
    }
    // Else assume DDMMYYYY
    return `${d.substring(4, 8)}-${d.substring(2, 4)}-${d.substring(0, 2)}`;
  }
  
  // Handle space separated or dash/slash separated parts
  const parts = str.split(/[\s\-\/]+/);
  if (parts.length === 3) {
    let day, month, year;
    // Find 4-digit year
    const yearIdx = parts.findIndex(p => p.length === 4);
    if (yearIdx !== -1) {
      year = parts[yearIdx];
      const others = parts.filter((_, i) => i !== yearIdx);
      // Assume DD-MM-YYYY or MM-DD-YYYY. Default to DD-MM
      if (parseInt(others[0]) > 12) {
        day = others[0].padStart(2, '0');
        month = others[1].padStart(2, '0');
      } else {
        day = others[1].padStart(2, '0');
        month = others[0].padStart(2, '0');
      }
      return `${year}-${month}-${day}`;
    }
  }

  return str;
}

/* ===============================
   LAST SPOKEN MEMORY & FLAGS
================================ */
let lastSpokenMessage = "";
let isVoiceInputProcessing = false; // Flag to prevent double feedback

/* ===============================
   SPEAK FEEDBACK (STABLE)
================================ */
function speakFeedback(message) {
  if (!window.speechSynthesis) return;

  // Robust check for voices loading
  let voices = speechSynthesis.getVoices();
  if (voices.length === 0) {
    speechSynthesis.onvoiceschanged = () => {
      speakFeedback(message);
      speechSynthesis.onvoiceschanged = null;
    };
    return;
  }

  lastSpokenMessage = message;

  // Force resume in case it's paused/stuck
  window.speechSynthesis.resume();
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(message);

  const lang = localStorage.getItem("lang") || "en";
  utterance.lang =
    lang === "hi" ? "hi-IN" :
      lang === "mr" ? "mr-IN" :
        "en-IN";

  utterance.rate = 0.95;
  utterance.pitch = 1;
  utterance.volume = 1;
  
  function getMatchedVoice() {
    // 1. Try exact lang match (e.g. "hi-IN")
    let v = voices.find(v => v.lang === utterance.lang || v.lang.replace('_', '-') === utterance.lang);
    if (v) return v;

    // 2. Try partial match (e.g. "hi" for "hi-IN")
    v = voices.find(v => v.lang.startsWith(lang));
    if (v) return v;

    // 3. Name-based match
    const searchName = lang === "hi" ? "hindi" : lang === "mr" ? "marathi" : "english";
    v = voices.find(v => v.name.toLowerCase().includes(searchName));
    if (v) return v;

    // 4. Special fallback for Marathi to Hindi
    if (lang === "mr") {
      v = voices.find(v => v.lang.startsWith("hi") || v.name.toLowerCase().includes("hindi"));
      if (v) return v;
    }

    return null;
  }

  const matched = getMatchedVoice();

  if (matched) {
    utterance.voice = matched;
    // Set lang to voice's lang for better compatibility
    utterance.lang = matched.lang;
  }

  // Final speak call - wrap in a small timeout to ensure cancel() has settled
  setTimeout(() => {
    window.speechSynthesis.speak(utterance);
  }, 50);
}

/* ===============================
   ERROR SPEECH
================================ */
function speakError(message) {
  const errPrefix = getVoicePhrase("error");
  speakFeedback(`${errPrefix}. ${message}`);
}

/* ===============================
   REPEAT LAST SPOKEN (R KEY)
================================ */
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "r") {
    speakFeedback(lastSpokenMessage || getVoicePhrase("nothing_repeat"));
  }
});

/* ===============================
   GET FIELD LABEL (ROBUST)
================================ */
function getFieldLabel(el) {
  // 1. Try finding label by 'for' attribute
  if (el.id) {
    const label = document.querySelector(`label[for="${el.id}"]`);
    if (label) return label.innerText.replace("*", "").trim();
  }

  // 2. Try searching ancestors for a label
  let parent = el.parentElement;
  while (parent && parent !== document.body) {
    const label = parent.querySelector("label");
    // Ensure the label we found isn't for something else
    if (label && (!label.getAttribute("for") || label.getAttribute("for") === el.id)) {
      return label.innerText.replace("*", "").trim();
    }
    parent = parent.parentElement;
  }

  // 3. Try name attribute as fallback before "This field"
  if (el.name) {
    return el.name.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
  }

  return "This field";
}

/**
 * Call backend Python NLP API
 */
async function extractNLP(text, element) {
  try {
    const response = await fetch('/api/extract-nlp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: text,
        field_id: element.id,
        field_name: element.name,
        field_type: element.type,
        target_lang: localStorage.getItem("lang") || "en",
        label: getFieldLabel(element)
      })
    });
    const data = await response.json();
    // If backend returned an error object (e.g. invalid date range)
    if (data.extracted && typeof data.extracted === 'object' && data.extracted.error) {
      return data.extracted;
    }
    return data.extracted || text;
  } catch (error) {
    console.error('NLP Extraction Error:', error);
    return text;
  }
}

/* ===============================
   CREATE SPEECH RECOGNITION
================================ */
function createRecognition(lang) {
  if (!SpeechRecognition) return null;
  const r = new SpeechRecognition();
  r.lang = lang || "en-IN";
  r.interimResults = false;
  r.maxAlternatives = 1;
  return r;
}

/* ===============================
   MIC BUTTON HANDLING (EVENT DELEGATION)
================================ */
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".mic-btn");
  if (!btn) return;

  e.preventDefault();
  const targetId = btn.getAttribute("data-target");
  if (!targetId) return;

  const el = document.getElementById(targetId);
  if (!el) return;

  const langSelect = document.getElementById("languageSelect");
  const lang = langSelect ? langSelect.value : (localStorage.getItem("lang") || "en");
  let speechLang =
    lang === "hi" ? "hi-IN" :
      lang === "mr" ? "mr-IN" :
        "en-IN";

  // Force English for email and numeric fields to ensure accuracy (STT handles digits/emails better in English)
  const isNumeric = el.type === "number" || el.type === "tel" || 
                    targetId.toLowerCase().includes("aadhaar") || 
                    targetId.toLowerCase().includes("mobile") || 
                    targetId.toLowerCase().includes("phone") ||
                    targetId.toLowerCase().includes("pincode") ||
                    targetId.toLowerCase().includes("account") ||
                    targetId.toLowerCase().includes("ifsc") ||
                    targetId.toLowerCase().includes("survey") ||
                    targetId.toLowerCase().includes("khata") ||
                    targetId.toLowerCase().includes("area") ||
                    targetId.toLowerCase().includes("id_number") ||
                    targetId.toLowerCase().includes("poi_number") ||
                    targetId.toLowerCase().includes("pan") ||
                    targetId.toLowerCase().includes("fee") ||
                    targetId.toLowerCase().includes("marks") ||
                    targetId.toLowerCase().includes("investment") ||
                    targetId.toLowerCase().includes("turnover") ||
                    targetId.toLowerCase().includes("emp") ||
                    targetId.toLowerCase().includes("percentage") ||
                    targetId.toLowerCase().includes("gstin") ||
                    targetId.toLowerCase().includes("nic");

  if (el.type === "email" || targetId.toLowerCase().includes("email") || isNumeric) {
    speechLang = "en-IN";
  }

  const recognition = createRecognition(speechLang);
  if (!recognition) {
    alert("Speech recognition not supported");
    return;
  }

  btn.classList.add("recording");

  // Ensure voices are loaded before we might need them
  if (window.speechSynthesis && window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.getVoices();
  }

  recognition.onresult = async (event) => {
    isVoiceInputProcessing = true;
    const speech = event.results[0][0].transcript.trim();
    const fieldName = getFieldLabel(el);
    const savedMsg = getVoicePhrase("saved");
    let feedback = "";

    try {
      console.log("🎤 Voice Result (Raw):", speech);
      let extractedValue = await extractNLP(speech, el);
      console.log("✨ NLP Extracted:", extractedValue);

      // Handle Validation Errors from NLP Engine (e.g. Date Range)
      if (extractedValue && typeof extractedValue === 'object' && extractedValue.error) {
        const errorMsg = extractedValue.error;
        if (window.showToast) {
          let translatedError = errorMsg;
          if (errorMsg.includes("1950") || errorMsg.includes("future")) {
            translatedError = getValMsg('date_range_error', errorMsg);
          }
          window.showToast(translatedError, "error");
        }
        btn.classList.remove("recording");
        isVoiceInputProcessing = false;
        return;
      }

      // Fallback to raw speech if NLP returned empty result
      if (!extractedValue || (typeof extractedValue === 'string' && extractedValue.trim() === "")) {
        extractedValue = speech;
      }

      if (el.id === "income_source_voice") {
        const checkboxes = document.querySelectorAll('input[name="income_source"]');
        const normalizedInput = extractedValue.toLowerCase();
        let matched = [];
        checkboxes.forEach(cb => {
          if (normalizedInput.includes(cb.value.toLowerCase())) {
            cb.checked = true;
            cb.dispatchEvent(new Event('change', { bubbles: true }));
            matched.push(cb.value);
          }
        });
        
        if (matched.length > 0) {
          speakFeedback(savedMsg + ": " + matched.join(", "));
        } else {
          speakFeedback(extractedValue);
        }
        btn.classList.remove("recording");
        isVoiceInputProcessing = false;
        return;
      }

      if (el.tagName.toLowerCase() === "select") {
        if (el.id === "stateSelect" || el.id === "districtSelect" || el.id === "subdistrictSelect") {
          let searchFunc = null;
          if (el.id === "stateSelect") searchFunc = window.selectStateByVoice;
          else if (el.id === "districtSelect") searchFunc = window.selectDistrictByVoice;
          else if (el.id === "subdistrictSelect") searchFunc = window.selectSubdistrictByVoice;

          const selected = searchFunc ? searchFunc(extractedValue) : null;

          if (!selected) {
            const options = Array.from(el.options);
            let found = options.find(o =>
              extractedValue.toLowerCase() === o.text.toLowerCase() ||
              extractedValue.toLowerCase() === o.value.toLowerCase() ||
              (o.dataset.original && extractedValue.toLowerCase() === o.dataset.original.toLowerCase())
            );

            if (!found) {
              found = options.find(o => extractedValue.toLowerCase().includes(o.text.toLowerCase()));
            }
            if (found) {
              el.selectedIndex = found.index;
              el.value = found.value;
              el.dispatchEvent(new Event("change", { bubbles: true }));

              const btnId = el.id.replace("Select", "Btn");
              const customBtn = document.getElementById(btnId);
              if (customBtn && customBtn !== el) {
                customBtn.textContent = found.text;
                customBtn.dataset.selected = "true";
                customBtn.dataset.original = found.dataset.original || found.text;
              }

              const lang = localStorage.getItem("lang") || "en";
              feedback = (lang === "en") ? `${fieldName} entered as ${found.text}` : `${found.text} ${getVoicePhrase("selected")}`;
            } else {
              feedback = `${getVoicePhrase("not_recognized")}: ${extractedValue}`;
            }
          } else {
            const lang = localStorage.getItem("lang") || "en";
            feedback = (lang === "en") ? `${fieldName} entered as ${selected}` : `${selected} ${getVoicePhrase("selected")}`;
            el.dispatchEvent(new Event("change", { bubbles: true }));
          }
        }
        else {
          const options = Array.from(el.options);
          const extractedValueText = (typeof extractedValue === 'object' ? extractedValue.value : extractedValue) || "";
          
          const normalize = (str) => {
            if (!str) return "";
            const normalized = str.toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            return normalized.replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, "").trim();
          };

          const extValNorm = normalize(extractedValue);
          const extValOriginalNorm = normalize(extractedValueText);

          let found = options.find(o => {
            const optTextNorm = normalize(o.text);
            const optValNorm = normalize(o.value);
            return optTextNorm === extValNorm || optValNorm === extValNorm || 
                   optTextNorm === extValOriginalNorm || optValNorm === extValOriginalNorm;
          });

          // Fallback fuzzy match
          if (!found) {
            found = options.find(o => {
              const optTextNorm = normalize(o.text);
              const wordMatch = extValNorm.split(' ').some(word => word.length > 2 && optTextNorm.includes(word));
              return optTextNorm.includes(extValNorm) || extValNorm.includes(optTextNorm) || wordMatch;
            });
          }

          if (found) {
            el.selectedIndex = found.index;
            el.value = found.value;
            
            // Trigger events in sequence
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));

            // Update custom buttons if any
            const btnId = el.id.replace("Select", "Btn");
            const btnId2 = el.id + "Btn";
            const customBtn = document.getElementById(btnId) || document.getElementById(btnId2);

            if (customBtn && customBtn !== el) {
              customBtn.textContent = found.text;
              customBtn.dataset.selected = "true";
            }

            const lang = localStorage.getItem("lang") || "en";
            feedback = (lang === "en") ? `${fieldName} entered as ${found.text}` : `${fieldName} ${found.text} ${getVoicePhrase("selected")}`;
          } else {
            feedback = `${getVoicePhrase("invalid")} ${fieldName}: ${extractedValue}`;
          }
        }
      }
      else {
        // Handle date input formatting
        if (el.type === "date") {
          const formatted = formatDateForInput(extractedValue);
          el.value = formatted;
        } else {
          el.value = extractedValue;
        }

        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));

        const lang = localStorage.getItem("lang") || "en";
        if (el.type === "date") {
          if (!el.value) {
            feedback = `${getVoicePhrase("invalid")} Date. Please say Day Month Year (e.g. 20 January 2000)`;
          } else {
            feedback = (lang === "en") ? `${fieldName} entered as ${el.value}` : `${fieldName} ${el.value} ${getVoicePhrase("saved")}`;
          }
        } else {
          feedback = (lang === "en") ? `${fieldName} entered as ${extractedValue}` : `${fieldName} ${extractedValue} ${getVoicePhrase("saved")}`;
        }
      }

    } catch (err) {
      console.error("Voice processing error:", err);
      feedback = "Error processing input";
    }

    recognition.stop();
    setTimeout(() => {
      if (feedback) speakFeedback(feedback);
      setTimeout(() => { isVoiceInputProcessing = false; }, 500);
    }, 400);
  };

  recognition.onerror = () => {
    speakError(getVoicePhrase("input_failed"));
    isVoiceInputProcessing = false;
  };

  recognition.onend = () => {
    btn.classList.remove("recording");
  };

  recognition.start();
});

/* ===============================
   KEYBOARD INPUT TALKBACK
================================ */
document.addEventListener("change", (e) => {
  // If this change was triggered by voice, do NOT double-speak
  if (isVoiceInputProcessing) return;

  const el = e.target;
  // Match inputs, selects, textareas
  if (!el.matches("input, select, textarea")) return;

  if (!el.value) return;

  let val = el.value;

  if (el.type === "file") {
    // just read filename
    if (el.files && el.files.length > 0) {
      val = el.files[0].name;
    }
  } else if (el.tagName === "SELECT") {
    if (el.selectedOptions[0]) {
      val = el.selectedOptions[0].text;
    }
  }

  const enteredMsg = getVoicePhrase("entered");
  speakFeedback(`${getFieldLabel(el)} ${enteredMsg} ${val}`);
});

/* ===============================
   REQUIRED FIELD WARNING (VOICE)
================================ */
document.addEventListener("blur", (e) => {
  const el = e.target;
  // Check if required
  if (!el.hasAttribute("required")) return;

  if (!el.value) {
    speakFeedback(`${getFieldLabel(el)} ${getVoicePhrase("required")}`);
  }
}, true);

/* ===============================
   GLOBAL FORMATTING HELPERS
================================ */
document.addEventListener('input', function (e) {
  const target = e.target;
  if (!target) return;

  // Auto-uppercase PAN Card numbers
  const isPanField = target.id === 'pan' || target.name === 'pan' ||
    target.id === 'pan_no' || target.name === 'pan_no' ||
    target.id === 'pan_number' || target.name === 'pan_number' ||
    target.classList.contains('pan-uppercase') ||
    (target.id === 'id_number' && document.getElementById('id_type')?.value === 'PAN Card');

  if (isPanField) {
    target.value = target.value.toUpperCase();
  }
});

/* ===============================
   REFRESH VOICE ENGINE
================================ */
/* ===============================
   REFRESH VOICE ENGINE
 ================================ */
function refreshVoiceEngine() {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  
  // Try to stop any active recognition
  try {
    if (window.recognition) {
        window.recognition.abort();
    }
  } catch (e) {
    console.log("No active recognition to stop");
  }

  // Visual feedback via a small notification if possible, otherwise just voice
  const lang = localStorage.getItem("lang") || "en";
  const msg = lang === 'hi' ? "वॉयस इंजन रिफ्रेश हो गया" : 
              lang === 'mr' ? "व्हॉइस इंजिन रिफ्रेश झाले" : 
              "Voice engine refreshed";
  
  speakFeedback(msg);
  
  // Show a temporary visual indicator
  const btn = document.getElementById('refreshVoiceBtn');
  if (btn) {
    const icon = btn.querySelector('i');
    if (icon) {
      icon.classList.add('fa-spin');
      setTimeout(() => icon.classList.remove('fa-spin'), 1000);
    }
  }
}

/**
 * Consolidated Read Aloud function for all forms
 */
function readFormAloud() {
  const container = document.getElementById('reviewContent');
  if (!container) return;

  const lang = localStorage.getItem("lang") || "en";
  const translations = {
    en: { is: " is ", joiner: ". " },
    hi: { is: " है ", joiner: ", " },
    mr: { is: " आहे ", joiner: ", " }
  };
  const t = translations[lang] || translations.en;

  let segments = [];
  
  // Find all field containers. We look for divs that are "leaf" containers 
  // (no nested divs) and contain at least 2 text elements (p or span)
  const allDivs = container.querySelectorAll('div');
  allDivs.forEach(div => {
    const ps = Array.from(div.children).filter(el => 
      (el.tagName === 'P' || el.tagName === 'SPAN') && el.innerText.trim().length > 0
    );
    
    // If a div has at least 2 text children and no nested divs, it's likely a field row
    const hasNestedDiv = div.querySelector('div');
    if (ps.length >= 2 && !hasNestedDiv) {
      const label = ps[0].innerText.trim();
      const value = ps[1].innerText.trim();
      
      // Skip empty or placeholder values
      const placeholders = ["—", "not provided", "not-provided", "none", "null"];
      if (label && value && !placeholders.includes(value.toLowerCase())) {
        segments.push(label + t.is + value);
      }
    }
  });

  // Final text construction
  const text = segments.length > 0 ? segments.join(t.joiner) : container.innerText;
  
  if (text) {
    // Provide a small intro
    const intros = {
      en: "Please review your application details. ",
      hi: "कृपया अपने आवेदन विवरण की समीक्षा करें। ",
      mr: "कृपया आपल्या अर्जाच्या तपशीलांचे पुनरावलोकन करा. "
    };
    speakFeedback((intros[lang] || intros.en) + text);
  }
}

/**
 * Stops any active speech synthesis
 */
function stopReadAloud() {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Setup a generic View Photo button for OCR uploads
 */
function setupOcrPhotoViewer(file, ocrBtnId) {
  if (!file) return;
  const url = URL.createObjectURL(file);
  const ocrBtn = document.getElementById(ocrBtnId);
  if (!ocrBtn) return;

  let viewBtn = document.getElementById(ocrBtnId + "_viewBtn");
  if (!viewBtn) {
    viewBtn = document.createElement("button");
    viewBtn.id = ocrBtnId + "_viewBtn";
    viewBtn.className = "bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-2 transition-all font-bold ml-2";
    viewBtn.innerHTML = '<i class="fas fa-eye text-primary-600"></i><span class="text-sm">View Photo</span>';
    
    // Insert after OCR button
    if (ocrBtn.parentNode) {
      ocrBtn.parentNode.insertBefore(viewBtn, ocrBtn.nextSibling);
    }
  }

  viewBtn.onclick = () => {
    let modal = document.getElementById("ocrPhotoModalGlobal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ocrPhotoModalGlobal";
      modal.className = "fixed inset-0 z-[100] flex items-center justify-center bg-black/80 hidden";
      modal.innerHTML = `
        <div class="relative w-11/12 max-w-4xl max-h-[90vh] flex flex-col items-center justify-center">
          <button onclick="document.getElementById('ocrPhotoModalGlobal').classList.add('hidden')" class="absolute -top-12 right-0 text-white hover:text-gray-300 text-3xl transition-transform hover:scale-110"><i class="fas fa-times"></i></button>
          <img id="ocrPhotoImgGlobal" src="" class="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl">
        </div>
      `;
      document.body.appendChild(modal);
    }
    document.getElementById("ocrPhotoImgGlobal").src = url;
    document.getElementById("ocrPhotoModalGlobal").classList.remove("hidden");
  };
}
