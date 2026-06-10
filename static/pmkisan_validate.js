/**
 * PM-Kisan Specific Validation Logic
 */

// getValMsg is globally defined in lang.js

const pmKisanValidators = {
    farmer_type: (val) => val ? '' : getValMsg('selectOption', 'Please select farmer type.'),
    aadhaar_no: (val) => /^\d{12}$/.test(val) ? '' : getValMsg('aadhaar_12', 'Aadhaar must be exactly 12 digits.'),
    first_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'First name must be at least 2 characters.'),
    last_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Last name must be at least 2 characters.'),
    gender: (val) => val ? '' : getValMsg('selectOption', 'Please select gender.'),
    category: (val) => val ? '' : getValMsg('selectOption', 'Please select category.'),
    dob: (val) => {
        if (!val) return getValMsg('required', 'Date of birth is required.');
        const d = new Date(val);
        const now = new Date();
        if (d > now || d.getFullYear() < 1950) return getValMsg('date_range_error', 'Invalid date (1950 to today).');
        return '';
    },
    state: (val) => val ? '' : getValMsg('selectOption', 'Please select state.'),
    district: (val) => val ? '' : getValMsg('selectOption', 'Please select district.'),
    subdistrict: (val) => val ? '' : getValMsg('selectOption', 'Please select sub-district.'),
    village: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Village name must be at least 2 characters.'),
    pincode: (val) => /^\d{6}$/.test(val) ? '' : getValMsg('pincode_6', 'Pincode must be exactly 6 digits.'),
    mobile: (val) => /^[6-9]\d{9}$/.test(val) ? '' : getValMsg('mobile_10', 'Mobile must be 10 digits starting with 6, 7, 8, or 9.'),
    account_no: (val) => /^\d{9,18}$/.test(val) ? '' : getValMsg('account_min_max', 'Account number must be 9-18 digits.'),
    confirm_account: (val, form) => {
        const acc = form.querySelector('#account_no').value;
        return val === acc ? '' : getValMsg('account_match', 'Account numbers do not match.');
    },
    ifsc: (val) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(val.toUpperCase()) ? '' : getValMsg('ifsc_format', 'Invalid IFSC format (e.g. SBIN0001234).'),
    ownership_type: (val) => val ? '' : getValMsg('selectOption', 'Please select ownership type.'),
    total_land: (val) => (parseFloat(val) > 0) ? '' : getValMsg('land_greater_zero', 'Total land area must be greater than 0.'),
    place: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Place name must be at least 2 characters.'),
    declaration: (val, form, el) => el.checked ? '' : getValMsg('declaration', 'You must accept the declaration.'),
    doc_land: (val, form, el) => (el.files && el.files.length > 0) ? '' : getValMsg('file_mandatory', 'Land ownership proof is mandatory.')
};

function getPmKisanErrorSpan(field) {
    const id = field.id || field.name;
    let span = document.getElementById('error_' + id);
    if (!span) {
        span = document.createElement('span');
        span.id = 'error_' + id;
        span.className = 'error-message text-xs text-danger-600 mt-1 block font-medium';
        const container = field.closest('.relative') || field.parentElement;
        container.appendChild(span);
    }
    return span;
}

function updatePmKisanLiveWarning(field) {
    const name = field.name || field.id;
    const value = field.type === 'checkbox' ? field.checked : field.value;

    // Handle repeater fields
    if (name.includes('land_')) {
        const error = (typeof value === 'string' && value.trim()) ? '' : getValMsg('required', 'This field is required.');
        const span = getPmKisanErrorSpan(field);
        if (error) {
            span.textContent = error;
            field.classList.add('border-danger-600');
            field.classList.remove('border-gray-300', 'border-primary-500');
        } else {
            span.textContent = '';
            field.classList.remove('border-danger-600');
            if (field.value) {
                field.classList.add('border-primary-500');
            }
        }
        return !error;
    }

    const validator = pmKisanValidators[name];

    let isMandatory = field.hasAttribute('required');
    let labelAttr = document.querySelector(`label[for="${name}"]`);
    let labelWrap = field.closest('.relative') ? field.closest('.relative').querySelector('label') : null;
    let label = labelAttr || labelWrap;
    if (label && label.innerText && label.innerText.includes('*')) {
        isMandatory = true;
    }

    let error = '';

    if (validator) {
        error = validator(value, field.closest('form') || document.getElementById('pmkisanForm'), field);
    } else if (isMandatory) {
        if (field.type === 'file' && (!field.files || field.files.length === 0)) {
            error = getValMsg('file_mandatory', 'File upload is mandatory.');
        } else if (field.type === 'checkbox' && !field.checked) {
            error = getValMsg('required', 'This field is mandatory.');
        } else if (field.type !== 'file' && field.type !== 'checkbox' && (!field.value || (typeof field.value === 'string' && field.value.trim() === ''))) {
            error = getValMsg('required', 'This field is mandatory.');
        }
    }

    if (validator || isMandatory) {
        const span = getPmKisanErrorSpan(field);
        if (error) {
            span.textContent = error;
            field.classList.add('border-danger-600');
            field.classList.remove('border-gray-300', 'border-primary-500');
        } else {
            span.textContent = '';
            field.classList.remove('border-danger-600');
            if (field.value) {
                field.classList.add('border-primary-500');
            }
        }
        return !error;
    }
    return true;
}

// Function to refresh all current errors on language change
window.refreshPmKisanErrors = function () {
    const form = document.getElementById('pmkisanForm');
    if (!form) return;
    const errors = form.querySelectorAll('.error-message');
    errors.forEach(span => {
        if (span.textContent.trim() !== '') {
            // Find the associated field and re-validate
            const fieldId = span.id.replace('error_', '');
            const field = document.getElementById(fieldId) || form.querySelector(`[name="${fieldId}"]`);
            if (field) {
                updatePmKisanLiveWarning(field);
            }
        }
    });
};

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('pmkisanForm');
    if (!form) return;

    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', () => updatePmKisanLiveWarning(input));
        if (input.tagName.toLowerCase() === 'select' || input.type === 'file' || input.type === 'checkbox') {
            input.addEventListener('change', () => updatePmKisanLiveWarning(input));
        } else {
            input.addEventListener('input', () => updatePmKisanLiveWarning(input));
        }
    });

    // Listen for language changes to refresh error messages
    document.addEventListener('languageChanged', () => {
        setTimeout(window.refreshPmKisanErrors, 100);
    });
});

window._originalValidateStep = window.validateStep;
window.validateStep = function (step) {
    if (document.getElementById('pmkisanForm')) {
        const stepContent = document.querySelector(`.form-step-content[data-step="${step}"]`);
        if (!stepContent) return true;

        const fields = stepContent.querySelectorAll('input, select, textarea');
        let isValid = true;

        fields.forEach(field => {
            const fieldValid = updatePmKisanLiveWarning(field);
            if (!fieldValid) isValid = false;
        });

        if (step === 5) {
            const landInputs = stepContent.querySelectorAll('input[name^="land_"]');
            landInputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    const span = getPmKisanErrorSpan(input);
                    span.textContent = getValMsg('required', 'This field is required.');
                    input.classList.add('border-danger-600');
                } else {
                    const span = getPmKisanErrorSpan(input);
                    span.textContent = '';
                    input.classList.remove('border-danger-600');
                }
            });
        }

        if (!isValid) {
            const firstError = stepContent.querySelector('.border-danger-600');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstError.focus();
            }
            if (window.showToast) {
                window.showToast(getValMsg('highlighted_errors', "Please correct the highlighted errors."), "error");
            }
        }

        return isValid;
    }

    if (typeof window._originalValidateStep === 'function') {
        return window._originalValidateStep(step);
    }
    return true;
};
