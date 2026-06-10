/* ===============================
   Voice Input – Mic Button Logic
   Using Backend Python NLP
================================ */

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
  alert("Speech Recognition not supported in this browser. Use Chrome.");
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
        field_type: element.type
      })
    });
    const data = await response.json();
    return data.extracted || text;
  } catch (error) {
    console.error('NLP Extraction Error:', error);
    return text;
  }
}

document.addEventListener("click", function (e) {
  const btn = e.target.closest(".mic-btn");
  if (!btn) return;

  const targetId = btn.dataset.target;
  const input = document.getElementById(targetId);
  if (!input) return;

  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  btn.classList.add("recording");

  recognition.onresult = async function (event) {
    let rawText = event.results[0][0].transcript.trim();

    // Call Backend NLP
    const extractedText = await extractNLP(rawText, input);

    if (input.tagName === "SELECT") {
      const option = [...input.options].find(
        o => o.text.toLowerCase() === extractedText.toLowerCase()
      );
      if (option) input.value = option.value;
      if (window.speakFeedback) {
        speakFeedback(`${input.options[input.selectedIndex].text} selected`);
      }

    } else {
      input.value = extractedText;
      input.dispatchEvent(new Event("input", { bubbles: true }));

      // 🔊 Talkback feedback
      if (window.speakFeedback) {
        const label = document.querySelector(`label[for="${targetId}"]`);
        const fieldName = label ? label.innerText.replace("*", "").trim() : "Field";
        speakFeedback(`${fieldName} entered as ${extractedText}`);
      }
    }
  };

  recognition.onerror = function (err) {
    console.error("Voice error:", err);
    alert("Mic error or permission denied");
  };

  recognition.onend = function () {
    btn.classList.remove("recording");
  };

  recognition.start();
});