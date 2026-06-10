/* ============================
   VOICE FIX FOR DROPDOWNS
   ============================ */

function setSelectByVoice(selectId, spokenText) {
    const select = document.getElementById(selectId);
    if (!select) return;

    const normalizedSpeech = spokenText.toLowerCase().trim();

    let matched = false;

    Array.from(select.options).forEach(option => {
        const optionText = option.text.toLowerCase().trim();
        const optionValue = option.value.toLowerCase().trim();

        if (
            normalizedSpeech === optionText ||
            normalizedSpeech === optionValue ||
            optionText.includes(normalizedSpeech)
        ) {
            select.value = option.value;
            matched = true;
        }
    });

    if (matched) {
        select.dispatchEvent(new Event('change'));
    } else {
        alert(`"${spokenText}" not found in dropdown`);
    }
}

const el = document.getElementById(fieldId);

if (el.tagName === "SELECT") {
  selectOptionByText(el, transcript);
} else {
  el.value = transcript;
}
