/* =========================================================
   VOICE INPUT FIX FOR EMAIL FIELD
   Converts:
   "at / at the rate / at sign" → @
   "dot" → .
   "underscore" → _
   "dash / hyphen" → -
========================================================= */

(function () {

    // Convert spoken email words to symbols
    function normalizeEmailSpeech(text) {
        return text
            .toLowerCase()
            .replace(/\s+/g, '')                  // remove spaces
            .replace(/attherate|atthesign/gi, '@')
            .replace(/\bat\b/gi, '@')
            .replace(/dot/gi, '.')
            .replace(/underscore/gi, '_')
            .replace(/dash|hyphen/gi, '-');
    }

    // Hook into mic buttons
    document.addEventListener("click", function (e) {
        const micBtn = e.target.closest(".mic-btn");
        if (!micBtn) return;

        const fieldId = micBtn.getAttribute("data-target");
        const input = document.getElementById(fieldId);
        if (!input) return;

        // Web Speech API
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert("Speech recognition not supported in this browser");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        micBtn.classList.add("recording");

        recognition.onresult = function (event) {
            let transcript = event.results[0][0].transcript;

            // ✅ EMAIL FIX APPLIED ONLY HERE
            if (fieldId === "email") {
                transcript = normalizeEmailSpeech(transcript);
            } else {
                transcript = transcript.replace(/\s+/g, " ").trim();
            }

            input.value = transcript;
            input.dispatchEvent(new Event("input", { bubbles: true }));
        };

        recognition.onerror = function () {
            micBtn.classList.remove("recording");
        };

        recognition.onend = function () {
            micBtn.classList.remove("recording");
        };

        recognition.start();
    });

})();