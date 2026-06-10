function allowOnlyAlphabetsGlobal(event) {
    const input = event.target;
    const errorId = input.dataset.error;
    const originalValue = input.value;

    // Allow letters (Latin/Devanagari) + single spaces only
    const filteredValue = originalValue
        .replace(/[^a-zA-Z\u0900-\u097F\s]/g, '')   // remove non-letters (Latin + Devanagari)
        .replace(/\s{2,}/g, ' ')       // no multiple spaces
        .replace(/^\s+/g, '');         // no starting space

    input.value = filteredValue;

    if (errorId) {
        document.getElementById(errorId).textContent =
            originalValue !== filteredValue
                ? "Only alphabets and spaces are allowed"
                : "";
    }
}

document.addEventListener("input", function (event) {
    const target = event.target;
    
    // Alpha-only restriction
    if (target.classList.contains("alpha-only")) {
        allowOnlyAlphabetsGlobal(event);
    }
    
    // PAN Uppercase auto-conversion
    const isPanField = target.id === 'pan' || target.name === 'pan' || 
                       target.id === 'pan_no' || target.name === 'pan_no' || 
                       target.id === 'pan_number' || target.name === 'pan_number' ||
                       target.classList.contains('pan-uppercase');
                       
    if (isPanField) {
        target.value = target.value.toUpperCase();
    }
});