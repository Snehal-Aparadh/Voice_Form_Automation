function clearAllFields() {
  // Text, number, email, password, etc.
  document.querySelectorAll('input').forEach(input => {
    if (input.type === 'checkbox' || input.type === 'radio') {
      input.checked = false;
    } else if (input.type === 'file') {
      input.value = '';
      // Reset file name display if present
      const span = document.getElementById('fileName_' + input.id);
      if (span) span.textContent = '';
    } else {
      input.value = '';
    }
  });

  // Textareas
  document.querySelectorAll('textarea').forEach(textarea => {
    textarea.value = '';
  });

  // Select dropdowns
  document.querySelectorAll('select').forEach(select => {
    select.selectedIndex = 0;
    select.dispatchEvent(new Event('change'));
  });

  // Reset Custom Dropdowns (State, District, Subdistrict)
  // We access global langData for correct placeholders if available
  const ld = window.langData && window.langData.placeholders ? window.langData.placeholders : {};

  const stateBtn = document.getElementById('stateBtn');
  if (stateBtn) {
    stateBtn.textContent = ld.selectState || "Select State";
    stateBtn.dataset.original = "Select State";
    delete stateBtn.dataset.selected;
    stateBtn.classList.remove("bg-white");
    stateBtn.classList.add("bg-gray-100");
  }

  const districtBtn = document.getElementById('districtBtn');
  if (districtBtn) {
    districtBtn.textContent = ld.selectDistrict || "Select District";
    districtBtn.dataset.original = "Select District";
    delete districtBtn.dataset.selected;
    districtBtn.disabled = true; // Usually disabled until state selected
    districtBtn.classList.remove("bg-white");
    districtBtn.classList.add("bg-gray-100");
  }

  const subdistrictBtn = document.getElementById('subdistrictBtn');
  if (subdistrictBtn) {
    subdistrictBtn.textContent = ld.selectSubdistrict || "Select Sub-District";
    subdistrictBtn.dataset.original = "Select Sub-District";
    delete subdistrictBtn.dataset.selected;
    subdistrictBtn.disabled = true;
    subdistrictBtn.classList.remove("bg-white");
    subdistrictBtn.classList.add("bg-gray-100");
  }
}