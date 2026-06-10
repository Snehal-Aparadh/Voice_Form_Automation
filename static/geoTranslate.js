/* ===============================
   GOOGLE TRANSLATE FOR GEO DROPDOWNS
   =============================== */

const GEO_TRANSLATE_CACHE = {}; // { lang: { text: translated } }
const GOOGLE_TRANSLATE_ENDPOINT = "/translate";
// ⬆️ Backend proxy REQUIRED (see step 3)

async function translateText(text, targetLang) {
  if (!text || targetLang === "en") return text;

  GEO_TRANSLATE_CACHE[targetLang] ??= {};
  if (GEO_TRANSLATE_CACHE[targetLang][text]) {
    return GEO_TRANSLATE_CACHE[targetLang][text];
  }

  const res = await fetch(GOOGLE_TRANSLATE_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: text, target: targetLang })
  });

  const data = await res.json();
  const translated = data.translatedText || text;

  GEO_TRANSLATE_CACHE[targetLang][text] = translated;
  return translated;
}

/* ===============================
   TRANSLATE STATE / DISTRICT / TALUKA
   =============================== */

async function translateGeoDropdown(lang) {
  if (lang === "en") {
    restoreEnglishGeo();
    return;
  }

  await translateButton("stateBtn", lang);
  await translateButton("districtBtn", lang);
  await translateButton("subdistrictBtn", lang);

  await translateList("stateOptions", lang);
  await translateList("districtOptions", lang);
  await translateList("subdistrictOptions", lang);
}

async function translateButton(btnId, lang) {
  const btn = document.getElementById(btnId);
  if (!btn) return;

  // If nothing is selected, the label should be handled by lang.js placeholders
  if (!btn.dataset.selected) {
    if (btn.dataset.original) {
      // If we are restoring to English and it was a placeholder
      if (lang === "en") btn.textContent = btn.dataset.original;
    }
    return;
  }

  // If a value IS selected, we should have an English version in dataset.original
  if (!btn.dataset.original) {
    btn.dataset.original = btn.textContent.trim();
  }

  // Re-translate from English original to current target language
  if (lang !== "en") {
    btn.textContent = await translateText(btn.dataset.original, lang);
  } else {
    btn.textContent = btn.dataset.original;
  }
}

async function translateBatch(texts, targetLang) {
  if (!texts || !texts.length || targetLang === "en") return texts;

  GEO_TRANSLATE_CACHE[targetLang] ??= {};

  const neededIndices = [];
  const neededTexts = [];
  const results = new Array(texts.length).fill(null);

  texts.forEach((text, i) => {
    if (GEO_TRANSLATE_CACHE[targetLang][text]) {
      results[i] = GEO_TRANSLATE_CACHE[targetLang][text];
    } else {
      neededIndices.push(i);
      neededTexts.push(text);
    }
  });

  if (neededTexts.length === 0) return results;

  try {
    const res = await fetch(GOOGLE_TRANSLATE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q_list: neededTexts, target: targetLang })
    });

    const data = await res.json();
    const translatedList = data.translatedList || neededTexts;

    translatedList.forEach((trans, idx) => {
      const originalIndex = neededIndices[idx];
      const originalText = neededTexts[idx];
      results[originalIndex] = trans;
      GEO_TRANSLATE_CACHE[targetLang][originalText] = trans;
    });

    return results;
  } catch (e) {
    console.error("Batch translation failed", e);
    // Fallback to original
    neededIndices.forEach((origIdx, i) => {
      results[origIdx] = neededTexts[i];
    });
    return results;
  }
}

// Expose to window
window.translateBatch = translateBatch;
window.GEO_TRANSLATE_CACHE = GEO_TRANSLATE_CACHE;

async function translateList(listId, lang) {
  const list = document.getElementById(listId);
  if (!list) return;

  const children = Array.from(list.children);
  const textsToTranslate = children.map(li => {
    if (!li.dataset.original) {
      li.dataset.original = li.textContent.trim();
    }
    return li.dataset.original;
  });

  const translatedTexts = await translateBatch(textsToTranslate, lang);

  children.forEach((li, i) => {
    li.textContent = translatedTexts[i];
  });
}

/* ===============================
   RESTORE ENGLISH
   =============================== */

function restoreEnglishGeo() {
  ["stateBtn", "districtBtn", "subdistrictBtn"].forEach(id => {
    const el = document.getElementById(id);
    if (el && el.dataset.original) {
      el.textContent = el.dataset.original;
    }
  });

  ["stateOptions", "districtOptions", "subdistrictOptions"].forEach(id => {
    const list = document.getElementById(id);
    if (!list) return;
    [...list.children].forEach(li => {
      if (li.dataset.original) li.textContent = li.dataset.original;
    });
  });
}

/* ===============================
   AUTO HOOK INTO LANGUAGE CHANGE
   =============================== */
document.addEventListener("languageChanged", async e => {
  const lang = e.detail.lang;
  window.currentLang = lang;

  // Update Buttons
  if (lang === "en") {
    restoreEnglishGeo();
  } else {
    // Translate active buttons
    await translateButton("stateBtn", lang);
    await translateButton("districtBtn", lang);
    await translateButton("subdistrictBtn", lang);
  }

  // wait until geo CSVs are ready
  if (!window.geoDataReady) return;

  if (typeof renderStateDropdown === "function") {
    await renderStateDropdown(states);
  }

  if (stateSelect.value) {
    await renderDistricts(
      districts.filter(d => d["State Code"] === stateSelect.value)
    );
  }

  if (districtSelect.value) {
    await renderSubdistricts(
      subdistricts.filter(sd => sd["District Code"] === districtSelect.value)
    );
  }
});

