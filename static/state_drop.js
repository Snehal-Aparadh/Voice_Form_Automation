/* ===== STATE → DISTRICT → SUBDISTRICT (FIXED FOR GOV CSVs) ===== */

// Initialize current language from localStorage immediately
if (!window.currentLang) {
  window.currentLang = localStorage.getItem("lang") || "en";
}

const stateSelect = document.getElementById("stateSelect");
const districtSelect = document.getElementById("districtSelect");
const subdistrictSelect = document.getElementById("subdistrictSelect");

// Declare DOM elements at top level so they are accessible globally
const stateBtn = document.getElementById("stateBtn");
const stateMenu = document.getElementById("stateMenu");
const stateSearch = document.getElementById("stateSearch");
const stateOptions = document.getElementById("stateOptions");

const districtBtn = document.getElementById("districtBtn");
const districtMenu = document.getElementById("districtMenu");
const districtSearch = document.getElementById("districtSearch");
const districtOptions = document.getElementById("districtOptions");

const subdistrictBtn = document.getElementById("subdistrictBtn");
const subdistrictMenu = document.getElementById("subdistrictMenu");
const subdistrictSearch = document.getElementById("subdistrictSearch");
const subdistrictOptions = document.getElementById("subdistrictOptions");

// Expose to window for geoTranslate.js access
var states = [];
var districts = [];
var subdistricts = [];

window.states = states;
window.districts = districts;
window.subdistricts = subdistricts;

/* Robust CSV parser (handles quotes + commas) */
function parseCSV(text) {
  const rows = [];
  let current = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      current.push(value.trim());
      value = "";
    } else if (char === "\n" && !insideQuotes) {
      current.push(value.trim());
      rows.push(current);
      current = [];
      value = "";
    } else {
      value += char;
    }
  }
  if (value) {
    current.push(value.trim());
    rows.push(current);
  }

  const headers = rows.shift();
  return rows.map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h.replace(/"/g, "").trim()] = row[i] || "";
    });
    return obj;
  });
}

/* RENDER FUNCTIONS MOVED TO TOP LEVEL */

async function renderStateDropdown(list) {
  if (!stateOptions) return;
  stateOptions.innerHTML = "";

  // Prepare data for batch translation
  const validList = list.filter(st => st["State Name"] && st["State Name"].trim() !== "");
  const names = validList.map(st => st["State Name"]);

  let translatedNames = [...names];
  if (window.currentLang !== "en") {
    const staticMap = window.GEO_NAMES?.[window.currentLang] || {};

    // 1. Try static map first
    translatedNames = names.map(n => staticMap[n.toUpperCase().trim()] || null);

    // 2. Identify missing ones
    const missingIndices = [];
    const missingTexts = [];
    translatedNames.forEach((t, i) => {
      if (!t) {
        missingIndices.push(i);
        missingTexts.push(names[i]);
      }
    });

    // 3. Batch translate missing
    if (missingTexts.length > 0 && typeof window.translateBatch === "function") {
      const batchResults = await window.translateBatch(missingTexts, window.currentLang);
      batchResults.forEach((res, idx) => {
        const originalIndex = missingIndices[idx];
        translatedNames[originalIndex] = res;
      });
    }

    // 4. Fallback to original
    translatedNames = translatedNames.map((t, i) => t || names[i]);
  }

  validList.forEach((st, i) => {
    const li = document.createElement("li");

    // CRITICAL: Alway store original English name
    li.dataset.original = st["State Name"];
    li.dataset.code = st["State Code"];

    // Use batch result OR original as fallback
    li.textContent = translatedNames[i] || st["State Name"];

    li.className = "px-4 py-2 cursor-pointer hover:bg-primary-100";

    li.onclick = () => {
      stateBtn.textContent = li.textContent;
      stateBtn.dataset.selected = "true";
      stateBtn.dataset.original = li.dataset.original; // English copy
      stateSelect.value = li.dataset.code;
      stateMenu.classList.add("hidden");

      // Trigger update for district
      stateSelect.dispatchEvent(new Event("change"));
    };

    stateOptions.appendChild(li);
  });
}
window.renderStateDropdown = renderStateDropdown;

async function renderDistricts(list) {
  if (!districtOptions) return;
  districtOptions.innerHTML = "";

  const validList = list.filter(d => d["District Name"] && d["District Name"].trim() !== "");
  const names = validList.map(d => d["District Name"]);

  let translatedNames = [...names];
  if (window.currentLang !== "en") {
    const staticMap = window.GEO_NAMES?.[window.currentLang] || {};
    translatedNames = names.map(n => staticMap[n.toUpperCase().trim()] || null);

    const missingIndices = [];
    const missingTexts = [];
    translatedNames.forEach((t, i) => {
      if (!t) {
        missingIndices.push(i);
        missingTexts.push(names[i]);
      }
    });

    if (missingTexts.length > 0 && typeof window.translateBatch === "function") {
      const batchResults = await window.translateBatch(missingTexts, window.currentLang);
      batchResults.forEach((res, idx) => {
        const originalIndex = missingIndices[idx];
        translatedNames[originalIndex] = res;
      });
    }

    translatedNames = translatedNames.map((t, i) => t || names[i]);
  }

  validList.forEach((d, i) => {
    const li = document.createElement("li");
    li.dataset.original = d["District Name"];
    li.dataset.code = d["District Code"];

    li.textContent = translatedNames[i] || d["District Name"];

    li.className = "px-4 py-2 cursor-pointer hover:bg-primary-100";

    li.onclick = () => {
      districtBtn.textContent = li.textContent;
      districtBtn.dataset.selected = "true";
      districtBtn.dataset.original = li.dataset.original;
      districtSelect.value = li.dataset.code;
      districtMenu.classList.add("hidden");
      districtSelect.dispatchEvent(new Event("change"));
    };

    districtOptions.appendChild(li);
  });
}
window.renderDistricts = renderDistricts;

async function renderSubdistricts(list) {
  if (!subdistrictOptions) return;
  subdistrictOptions.innerHTML = "";

  const validList = list.filter(sd => sd["Sub-district Name"] && sd["Sub-district Name"].trim() !== "");
  const names = validList.map(sd => sd["Sub-district Name"]);

  let translatedNames = [...names];
  if (window.currentLang !== "en") {
    const staticMap = window.GEO_NAMES?.[window.currentLang] || {};
    translatedNames = names.map(n => staticMap[n.toUpperCase().trim()] || null);

    const missingIndices = [];
    const missingTexts = [];
    translatedNames.forEach((t, i) => {
      if (!t) {
        missingIndices.push(i);
        missingTexts.push(names[i]);
      }
    });

    if (missingTexts.length > 0 && typeof window.translateBatch === "function") {
      const batchResults = await window.translateBatch(missingTexts, window.currentLang);
      batchResults.forEach((res, idx) => {
        const originalIndex = missingIndices[idx];
        translatedNames[originalIndex] = res;
      });
    }

    translatedNames = translatedNames.map((t, i) => t || names[i]);
  }

  validList.forEach((sd, i) => {
    const li = document.createElement("li");
    li.dataset.original = sd["Sub-district Name"];
    li.dataset.code = sd["Sub-district Code"];

    li.textContent = translatedNames[i] || sd["Sub-district Name"];

    li.className = "px-4 py-2 cursor-pointer hover:bg-primary-100";

    li.onclick = () => {
      subdistrictBtn.textContent = li.textContent;
      subdistrictBtn.dataset.selected = "true";
      subdistrictBtn.dataset.original = li.dataset.original;
      subdistrictSelect.value = li.dataset.code;
      subdistrictMenu.classList.add("hidden");
      subdistrictSelect.dispatchEvent(new Event("change"));
    };

    subdistrictOptions.appendChild(li);
  });
}
window.renderSubdistricts = renderSubdistricts;

/* FETCH AND INITIALIZE */

Promise.all([
  fetch("/static/state/state.csv").then(r => r.text()),
  fetch("/static/state/district.csv").then(r => r.text()),
  fetch("/static/state/subdistrict.csv").then(r => r.text())
]).then(async ([s, d, sd]) => {
  states = parseCSV(s).filter(st => st["State Name"] && st["State Name"].trim());
  districts = parseCSV(d).filter(d => d["District Name"] && d["District Name"].trim());
  subdistricts = parseCSV(sd).filter(sd => sd["Sub-district Name"] && sd["Sub-district Name"].trim());

  // Update window properties
  window.states = states;
  window.districts = districts;
  window.subdistricts = subdistricts;

  window.geoDataReady = true;

  // Initial render with current language
  await renderStateDropdown(states);

  /* POPULATE HIDDEN STATE DROPDOWN */
  if (stateSelect) {
    stateSelect.innerHTML = '<option value="">Select State</option>';
    states.forEach(st => {
      stateSelect.innerHTML += `
          <option value="${st["State Code"]}">
            ${st["State Name"]}
          </option>`;
    });
  }
});

// Listen for language changes directly to ensure dropdowns refresh
document.addEventListener("languageChanged", async (e) => {
  const lang = e.detail.lang;
  window.currentLang = lang;
  
  if (window.states && window.states.length > 0) {
    await renderStateDropdown(window.states);
  }
  
  if (stateSelect && stateSelect.value && window.districts) {
    await renderDistricts(window.districts.filter(d => d["State Code"] === stateSelect.value));
  }
});


/* EVENT LISTENERS */

/* TOGGLE */
if (stateBtn) {
  stateBtn.onclick = () => {
    stateMenu.classList.toggle("hidden");
    stateSearch.focus();
  };
}

/* CLOSE ON OUTSIDE CLICK */
document.addEventListener("click", e => {
  const stateDropdown = document.getElementById("stateDropdown");
  if (stateDropdown && !stateDropdown.contains(e.target)) {
    if (stateMenu) stateMenu.classList.add("hidden");
  }

  const districtDropdown = document.getElementById("districtDropdown");
  if (districtDropdown && !districtDropdown.contains(e.target)) {
    if (districtMenu) districtMenu.classList.add("hidden");
  }

  const subdistrictDropdown = document.getElementById("subdistrictDropdown");
  if (subdistrictDropdown && !subdistrictDropdown.contains(e.target)) {
    if (subdistrictMenu) subdistrictMenu.classList.add("hidden");
  }
});


/* SEARCH WITH TRANSLATION SUPPORT */
if (stateSearch) {
  stateSearch.oninput = async () => {
    const q = stateSearch.value.toLowerCase().trim();
    if (!q) {
      renderStateDropdown(states);
      return;
    }

    const filtered = states.filter(s => {
      const original = s["State Name"].toLowerCase();
      // Also match against cached translation if exists
      const targetLang = window.currentLang || "en";
      const translated = (window.GEO_TRANSLATE_CACHE?.[targetLang]?.[s["State Name"]] || "").toLowerCase();
      return original.includes(q) || translated.includes(q);
    });

    // We don't want to trigger another batch translate inside search results if possible
    // but the render function handles it. To be faster, we could pass a flag.
    renderStateDropdown(filtered);
  };
}

if (districtBtn) {
  districtBtn.onclick = () => {
    if (!districtBtn.disabled) {
      districtMenu.classList.toggle("hidden");
      districtSearch.focus();
    }
  };
}

if (districtSearch) {
  districtSearch.oninput = () => {
    const q = districtSearch.value.toLowerCase().trim();
    const stateCode = stateSelect.value;

    const filtered = districts.filter(d => {
      if (d["State Code"] !== stateCode) return false;
      if (!q) return true;

      const original = d["District Name"].toLowerCase();
      const targetLang = window.currentLang || "en";
      const translated = (window.GEO_TRANSLATE_CACHE?.[targetLang]?.[d["District Name"]] || "").toLowerCase();
      return original.includes(q) || translated.includes(q);
    });

    renderDistricts(filtered);
  };
}

if (subdistrictBtn) {
  subdistrictBtn.onclick = () => {
    if (!subdistrictBtn.disabled) {
      subdistrictMenu.classList.toggle("hidden");
      subdistrictSearch.focus();
    }
  };
}

if (subdistrictSearch) {
  subdistrictSearch.oninput = () => {
    const q = subdistrictSearch.value.toLowerCase().trim();
    const distCode = districtSelect.value;

    const filtered = subdistricts.filter(sd => {
      if (sd["District Code"] !== distCode) return false;
      if (!q) return true;

      const original = sd["Sub-district Name"].toLowerCase();
      const targetLang = window.currentLang || "en";
      const translated = (window.GEO_TRANSLATE_CACHE?.[targetLang]?.[sd["Sub-district Name"]] || "").toLowerCase();
      return original.includes(q) || translated.includes(q);
    });

    renderSubdistricts(filtered);
  };
}


/* ================= ENABLE ON CHANGE ================= */
if (stateSelect) {
  stateSelect.addEventListener("change", () => {
    if (districtBtn) {
      districtBtn.disabled = false;
      // Use langData if available, global otherwise fallback
      const defaultSelect = (typeof langData !== 'undefined' && langData.placeholders) ? langData.placeholders.selectDistrict : "Select District";
      districtBtn.textContent = defaultSelect;
      districtBtn.dataset.selected = "";

      districtBtn.classList.remove("bg-gray-100");
      districtBtn.classList.add("bg-white");
    }
    renderDistricts(districts.filter(d => d["State Code"] === stateSelect.value));
  });
}


if (districtSelect) {
  districtSelect.addEventListener("change", () => {
    if (subdistrictBtn) {
      subdistrictBtn.disabled = false;
      const defaultSelect = (typeof langData !== 'undefined' && langData.placeholders) ? langData.placeholders.selectSubdistrict : "Select Sub-District";
      subdistrictBtn.textContent = defaultSelect;
      subdistrictBtn.classList.remove("bg-gray-100");
      subdistrictBtn.classList.add("bg-white");
    }
    renderSubdistricts(subdistricts.filter(sd => sd["District Code"] === districtSelect.value));
  });
}

/* STATE → DISTRICT (Hidden select logic) */
if (stateSelect) {
  stateSelect.addEventListener("change", e => {
    const stateCode = e.target.value;

    if (districtSelect) {
      districtSelect.innerHTML = '<option value="">Select District</option>';
      districtSelect.disabled = !stateCode;
    }
    if (subdistrictSelect) {
      subdistrictSelect.innerHTML = '<option value="">Select Sub-District</option>';
      subdistrictSelect.disabled = true;
    }

    districts
      .filter(d => d["State Code"] === stateCode)
      .forEach(d => {
        if (districtSelect) {
          districtSelect.innerHTML += `
                <option value="${d["District Code"]}">
                  ${d["District Name"]}
                </option>`;
        }
      });
  });
}

/* DISTRICT → SUBDISTRICT (Hidden select logic) */
if (districtSelect) {
  districtSelect.addEventListener("change", e => {
    const distCode = e.target.value;

    if (subdistrictSelect) {
      subdistrictSelect.innerHTML = '<option value="">Select Sub-District</option>';
      subdistrictSelect.disabled = !distCode;
    }

    subdistricts
      .filter(sd => sd["District Code"] === distCode)
      .forEach(sd => {
        if (subdistrictSelect) {
          subdistrictSelect.innerHTML += `
                <option value="${sd["Sub-district Code"]}">
                  ${sd["Sub-district Name"]}
                </option>`;
        }
      });
  });
}


// ===== VOICE → GEO BRIDGES =====
window.selectStateByVoice = function (spokenText) {
  if (!states || !states.length) return false;
  const text = spokenText.toLowerCase().trim();
  const targetLang = window.currentLang || "en";

  const map = window.GEO_NAMES?.[window.currentLang];

  const match = states.find(s => {
    const original = s["State Name"].toLowerCase();
    // 1. Check against cached translation
    const translatedCache = (window.GEO_TRANSLATE_CACHE?.[targetLang]?.[s["State Name"]] || "").toLowerCase();
    // 2. Check against static map
    const translatedStatic = (map?.[s["State Name"].toUpperCase()] || "").toLowerCase();

    return original === text || original.includes(text) ||
      translatedCache === text || translatedCache.includes(text) ||
      translatedStatic === text || translatedStatic.includes(text);
  });

  if (!match) return false;

  const nameToDisplay = map?.[match["State Name"].toUpperCase()] ||
    window.GEO_TRANSLATE_CACHE?.[targetLang]?.[match["State Name"]] ||
    match["State Name"];

  if (stateBtn) {
    stateBtn.textContent = nameToDisplay;
    stateBtn.dataset.selected = "true";
    stateBtn.dataset.original = match["State Name"];
  }
  if (stateSelect) {
    stateSelect.value = match["State Code"];
    stateSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }
  return nameToDisplay;
};

window.selectDistrictByVoice = function (spokenText) {
  if (!districts || !districts.length) return false;
  const text = spokenText.toLowerCase().trim();
  const targetLang = window.currentLang || "en";
  const stateCode = stateSelect.value;

  const map = window.GEO_NAMES?.[window.currentLang];

  const match = districts.find(d => {
    if (d["State Code"] !== stateCode) return false;
    const original = d["District Name"].toLowerCase();
    const translatedCache = (window.GEO_TRANSLATE_CACHE?.[targetLang]?.[d["District Name"]] || "").toLowerCase();
    const translatedStatic = (map?.[d["District Name"].toUpperCase()] || "").toLowerCase();

    return original === text || original.includes(text) ||
      translatedCache === text || translatedCache.includes(text) ||
      translatedStatic === text || translatedStatic.includes(text);
  });

  if (!match) return false;

  const nameToDisplay = map?.[match["District Name"].toUpperCase()] ||
    window.GEO_TRANSLATE_CACHE?.[targetLang]?.[match["District Name"]] ||
    match["District Name"];

  if (districtBtn) {
    districtBtn.textContent = nameToDisplay;
    districtBtn.dataset.selected = "true";
    districtBtn.dataset.original = match["District Name"];
  }
  if (districtSelect) {
    districtSelect.value = match["District Code"];
    districtSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }
  return nameToDisplay;
};

window.selectSubdistrictByVoice = function (spokenText) {
  if (!subdistricts || !subdistricts.length) return false;
  const text = spokenText.toLowerCase().trim();
  const targetLang = window.currentLang || "en";
  const distCode = districtSelect.value;

  const map = window.GEO_NAMES?.[window.currentLang];

  const match = subdistricts.find(sd => {
    if (sd["District Code"] !== distCode) return false;
    const original = sd["Sub-district Name"].toLowerCase();
    const translatedCache = (window.GEO_TRANSLATE_CACHE?.[targetLang]?.[sd["Sub-district Name"]] || "").toLowerCase();
    const translatedStatic = (map?.[sd["Sub-district Name"].toUpperCase()] || "").toLowerCase();

    return original === text || original.includes(text) ||
      translatedCache === text || translatedCache.includes(text) ||
      translatedStatic === text || translatedStatic.includes(text);
  });

  if (!match) return false;

  const nameToDisplay = map?.[match["Sub-district Name"].toUpperCase()] ||
    window.GEO_TRANSLATE_CACHE?.[targetLang]?.[match["Sub-district Name"]] ||
    match["Sub-district Name"];

  if (subdistrictBtn) {
    subdistrictBtn.textContent = nameToDisplay;
    subdistrictBtn.dataset.selected = "true";
    subdistrictBtn.dataset.original = match["Sub-district Name"];
  }
  if (subdistrictSelect) {
    subdistrictSelect.value = match["Sub-district Code"];
    subdistrictSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }
  return nameToDisplay;
};
