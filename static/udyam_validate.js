/**
 * Udyam Registration Specific Validation Logic
 */

// getValMsg is globally defined in lang.js

const udyamValidators = {
    aadhaar: (val) => /^\d{12}$/.test(val) ? '' : getValMsg('aadhaar_12', 'Aadhaar must be exactly 12 digits.'),
    entrepreneur_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Name must be at least 2 characters.'),
    aadhaar_otp: (val) => /^\d{6}$/.test(val) ? '' : getValMsg('otp_6', 'OTP must be exactly 6 digits.'),
    pan: (val) => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(val.toUpperCase()) ? '' : getValMsg('invalidPAN', 'Invalid PAN format.'),
    org_type: (val) => val ? '' : getValMsg('selectOption', 'Please select organization type.'),
    enterprise_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Enterprise name must be at least 2 characters.'),
    social_category: (val) => val ? '' : getValMsg('selectOption', 'Please select social category.'),
    gender: (val) => val ? '' : getValMsg('selectOption', 'Please select gender.'),
    specially_abled: (val) => val ? '' : getValMsg('selectOption', 'Please select option.'),
    addr_flat: (val) => val.trim() ? '' : getValMsg('required', 'This field is required.'),
    addr_street: (val) => val.trim() ? '' : getValMsg('required', 'This field is required.'),
    addr_city: (val) => val.trim() ? '' : getValMsg('required', 'This field is required.'),
    state: (val) => val ? '' : getValMsg('selectOption', 'Please select state.'),
    district: (val) => val ? '' : getValMsg('selectOption', 'Please select district.'),
    subdistrict: (val) => val ? '' : getValMsg('selectOption', 'Please select sub-district.'),
    pincode: (val) => /^\d{6}$/.test(val) ? '' : getValMsg('pincode_6', 'Pincode must be exactly 6 digits.'),
    mobile: (val) => /^[6-9]\d{9}$/.test(val) ? '' : getValMsg('mobile_10', 'Mobile must be 10 digits starting with 6, 7, 8, or 9.'),
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? '' : getValMsg('invalidEmail', 'Invalid email format.'),
    commencement_date: (val) => {
        if (!val) return getValMsg('required', 'Please select date.');
        const d = new Date(val);
        const now = new Date();
        if (d > now || d.getFullYear() < 1950) return getValMsg('date_range_error', 'Invalid date (1950 to today).');
        return '';
    },
    bank_name: (val) => val.trim() ? '' : getValMsg('required', 'Bank name is required.'),
    ifsc: (val) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(val.toUpperCase()) ? '' : getValMsg('ifsc_format', 'Invalid IFSC format.'),
    account_no: (val) => /^\d{9,18}$/.test(val) ? '' : getValMsg('account_min_max', 'Account number must be 9-18 digits.'),
    main_activity: (val) => val ? '' : getValMsg('selectOption', 'Please select main activity.'),
    nic_2: (val) => val.trim() ? '' : getValMsg('required', 'Required.'),
    nic_4: (val) => val.trim() ? '' : getValMsg('required', 'Required.'),
    nic_5: (val) => val.trim() ? '' : getValMsg('required', 'Required.'),
    emp_male: (val) => (parseInt(val) >= 0) ? '' : getValMsg('positiveNumber', 'Must be 0 or more.'),
    emp_female: (val) => (parseInt(val) >= 0) ? '' : getValMsg('positiveNumber', 'Must be 0 or more.'),
    emp_others: (val) => (parseInt(val) >= 0) ? '' : getValMsg('positiveNumber', 'Must be 0 or more.'),
    investment: (val) => (parseFloat(val) >= 0) ? '' : getValMsg('positiveNumber', 'Must be 0 or more.'),
    turnover: (val) => (parseFloat(val) >= 0) ? '' : getValMsg('positiveNumber', 'Must be 0 or more.'),
    declaration: (val, el) => el.checked ? '' : getValMsg('declaration', 'You must accept the declaration.')
};

function getUdyamErrorSpan(field) {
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

function updateUdyamLiveWarning(field) {
    const name = field.name || field.id;
    const value = field.type === 'checkbox' ? field.checked : field.value;
    const validator = udyamValidators[name];

    let isMandatory = field.hasAttribute('required');
    let labelAttr = document.querySelector(`label[for="${name}"]`);
    let labelWrap = field.closest('.relative') ? field.closest('.relative').querySelector('label') : null;
    let label = labelAttr || labelWrap;
    if (label && label.innerText && label.innerText.includes('*')) {
        isMandatory = true;
    }

    let error = '';

    if (validator) {
        error = validator(value, field);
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
        const span = getUdyamErrorSpan(field);
        if (error) {
            span.textContent = error;
            field.classList.add('border-danger-600', 'ring-danger-50', 'ring-4');
            field.classList.remove('border-gray-200', 'border-primary-500', 'ring-primary-50');
        } else {
            span.textContent = '';
            field.classList.remove('border-danger-600', 'ring-danger-50', 'ring-4');
            if (field.value || (field.type === 'checkbox' && field.checked)) {
                field.classList.add('border-primary-500');
            }
        }
        return !error;
    }
    return true;
}

window.refreshUdyamErrors = function () {
    const form = document.body.querySelector('form'); // General selector
    if (!form) return;
    const errors = form.querySelectorAll('.error-message');
    errors.forEach(span => {
        if (span.textContent.trim() !== '') {
            const fieldId = span.id.replace('error_', '');
            const field = document.getElementById(fieldId) || form.querySelector(`[name="${fieldId}"]`);
            if (field) {
                updateUdyamLiveWarning(field);
            }
        }
    });
};

// Language changed listener
document.addEventListener('languageChanged', () => {
    setTimeout(() => {
        if (window.refreshUdyamErrors) {
            window.refreshUdyamErrors();
        }
    }, 200);
});

document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form');
    if (!form) return;

    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', () => updateUdyamLiveWarning(input));

        if (input.tagName.toLowerCase() === 'select' || input.type === 'file' || input.type === 'checkbox') {
            input.addEventListener('change', () => updateUdyamLiveWarning(input));
        } else {
            input.addEventListener('input', () => updateUdyamLiveWarning(input));
        }
    });
});

// Hook into the global validateStep if it exists or define for nextbtn.js
window.validateStep = function (step) {
    const stepContent = document.querySelector(`.form-step-content[data-step="${step}"]`);
    if (!stepContent) return true;

    const fields = stepContent.querySelectorAll('input, select, textarea');
    let isValid = true;

    fields.forEach(field => {
        const fieldValid = updateUdyamLiveWarning(field);
        if (!fieldValid) isValid = false;
    });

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
};
