/**
 * PAN Card Registration Specific Validation Logic
 */

const panValidators = {
    // Step 1
    applicant_category: (val) => val ? '' : getValMsg('selectOption', 'Please select applicant category.'),
    last_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Last name must be at least 2 characters.'),
    first_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'First name must be at least 2 characters.'),
    printed_name: (val) => val.trim().length >= 2 ? '' : getValMsg('required', 'Name on card is required.'),
    dob: (val) => {
        if (!val) return getValMsg('required', 'Please select date of birth.');
        const d = new Date(val);
        const now = new Date();
        if (d > now || d.getFullYear() < 1950) return getValMsg('date_range_error', 'Invalid date (1950 to today).');
        return '';
    },
    gender: (val) => val ? '' : getValMsg('selectOption', 'Please select gender.'),

    // Step 2
    res_flat: (val) => val.trim() ? '' : getValMsg('required', 'Flat/Door/Block is required.'),
    res_town: (val) => val.trim() ? '' : getValMsg('required', 'Town/City is required.'),
    res_state: (val) => val.trim() ? '' : getValMsg('required', 'State is required.'),
    res_pin: (val) => /^\d{6}$/.test(val) ? '' : getValMsg('pincode_6', 'Pincode must be exactly 6 digits.'),

    // Step 3
    phone: (val) => /^[6-9]\d{9}$/.test(val) ? '' : getValMsg('mobile_10', 'Phone must be 10 digits starting with 6, 7, 8, or 9.'),
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? '' : getValMsg('invalidEmail', 'Invalid email format.'),
    poi_type: (val) => val ? '' : getValMsg('selectOption', 'Select PoI Type.'),
    poi_number: (val) => val.trim() ? '' : getValMsg('required', 'PoI Number is required.'),
    poa_type: (val) => val ? '' : getValMsg('selectOption', 'Select PoA Type.'),
    aadhaar: (val) => /^\d{12}$/.test(val) ? '' : getValMsg('aadhaar_12', 'Aadhaar must be 12 digits.'),
    aadhaar_name: (val) => val.trim() ? '' : getValMsg('required', 'Aadhaar name is required.'),
    aadhaar_consent: (val, form, el) => el.checked ? '' : getValMsg('declaration', 'Aadhaar consent is required.'),

    // Step 4
    income_source: (val, form) => {
        const checked = form.querySelectorAll('input[name="income_source"]:checked');
        return checked.length > 0 ? '' : getValMsg('selectOption', 'Select at least one income source.');
    },

    // Step 5
    upload_photo: (val, form, el) => (el.files && el.files.length > 0) ? '' : getValMsg('file_mandatory', 'Photo is required.'),
    upload_sign: (val, form, el) => (el.files && el.files.length > 0) ? '' : getValMsg('file_mandatory', 'Signature is required.'),
    declaration: (val, form, el) => el.checked ? '' : getValMsg('declaration', 'You must accept the declaration.'),
    decl_place: (val) => val.trim() ? '' : getValMsg('required', 'Place is required.'),
    decl_date: (val) => {
        if (!val) return getValMsg('required', 'Date is required.');
        const d = new Date(val);
        const now = new Date();
        if (d > now || d.getFullYear() < 1950) return getValMsg('date_range_error', 'Invalid date (1950 to today).');
        return '';
    }
};

function getPanErrorSpan(field) {
    const name = field.name || field.id;
    let span = document.getElementById('error_' + name);
    if (!span) {
        span = document.createElement('span');
        span.id = 'error_' + name;
        span.className = 'error-message text-[10px] text-danger-600 mt-1 block font-bold';

        // Find a suitable container for the error message
        const container = field.closest('.relative') || field.parentElement;
        container.appendChild(span);
    }
    return span;
}

function updatePanLiveWarning(field) {
    const name = field.name || field.id;
    const value = field.type === 'checkbox' ? field.checked : field.value;
    const form = field.closest('form') || document.getElementById('panForm');
    const validator = panValidators[name];

    let isMandatory = field.hasAttribute('required');
    let labelAttr = document.querySelector(`label[for="${name}"]`);
    let labelWrap = field.closest('.relative') ? field.closest('.relative').querySelector('label') : null;
    let label = labelAttr || labelWrap;
    if (label && label.innerText && label.innerText.includes('*')) {
        isMandatory = true;
    }

    let error = '';

    if (validator) {
        error = validator(value, form, field);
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
        const span = getPanErrorSpan(field);
        if (error) {
            span.textContent = error;
            field.classList.add('border-danger-600');
            field.classList.remove('border-gray-200', 'focus:border-primary-500');
        } else {
            span.textContent = '';
            field.classList.remove('border-danger-600');
            if (field.value || (field.type === 'checkbox' && field.checked) || (field.type === 'file' && field.files.length > 0)) {
                field.classList.add('border-primary-500');
            }
        }
        return !error;
    }
    return true;
}

window.refreshPanErrors = function () {
    const form = document.getElementById('panForm');
    if (!form) return;
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        const id = input.id || input.name;
        const span = document.getElementById('error_' + id);
        if (span && span.textContent.trim() !== '') {
            updatePanLiveWarning(input);
        }
    });
};

document.addEventListener('languageChanged', () => {
    setTimeout(() => { if (window.refreshPanErrors) window.refreshPanErrors(); }, 250);
});

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('panForm');
    if (!form) return;
    const allInputs = form.querySelectorAll('input, select, textarea');
    allInputs.forEach(input => {
        input.addEventListener('blur', () => updatePanLiveWarning(input));
        if (input.tagName.toLowerCase() === 'select' || input.type === 'file' || input.type === 'checkbox' || input.type === 'radio') {
            input.addEventListener('change', () => updatePanLiveWarning(input));
        } else {
            input.addEventListener('input', () => updatePanLiveWarning(input));
        }
    });
});

// Stepper integration
window.validateStep = function (step) {
    const form = document.getElementById('panForm');
    if (form) {
        const stepContent = document.querySelector(`.form-step-content[data-step="${step}"]`);
        if (!stepContent) return true;
        const fields = stepContent.querySelectorAll('input, select, textarea');
        let isValid = true;
        fields.forEach(field => {
            const fieldValid = updatePanLiveWarning(field);
            if (!fieldValid) isValid = false;
        });
        if (!isValid) {
            const firstError = stepContent.querySelector('.border-danger-600');
            if (firstError) firstError.focus();
            if (typeof showToast === 'function') showToast(getValMsg('highlighted_errors', "Please correct common errors"), "error");
        }
        return isValid;
    }
    return true;
};
