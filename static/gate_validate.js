/**
 * GATE Registration Specific Validation Logic - COMPREHENSIVE
 */

// getValMsg is globally defined in lang.js

const gateValidators = {
    // Step 1: Account Details
    first_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'First name must be at least 2 characters.'),
    middle_name: (val) => '', // Optional, no specific validation
    last_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Last name must be at least 2 characters.'),
    email_id: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? '' : getValMsg('invalidEmail', 'Invalid email format.'),
    mobile_no: (val) => /^[6-9]\d{9}$/.test(val) ? '' : getValMsg('mobile_10', 'Mobile must be 10 digits starting with 6, 7, 8, or 9.'),
    password: (val) => val.length >= 8 ? '' : getValMsg('password_min', 'Password must be at least 8 characters.'),
    confirm_password: (val, form) => {
        const pass = form.querySelector('[name="password"]').value;
        return val === pass ? '' : getValMsg('password_match', 'Passwords do not match.');
    },

    // Step 2: Personal Details
    full_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Full name must be at least 2 characters.'),
    gender: (val) => val ? '' : getValMsg('selectOption', 'Please select gender.'),
    dob: (val) => {
        if (!val) return getValMsg('required', 'Please select date of birth.');
        const d = new Date(val);
        const now = new Date();
        if (d > now || d.getFullYear() < 1950) return getValMsg('date_range_error', 'Invalid date (1950 to today).');
        return '';
    },
    nationality: (val) => val ? '' : getValMsg('selectOption', 'Please select nationality.'),
    category: (val) => val ? '' : getValMsg('selectOption', 'Please select category.'),
    is_pwd: (val) => val ? '' : getValMsg('selectOption', 'Please select if you have a disability.'),
    pwd_type: (val, form) => {
        const isPwd = form.querySelector('[name="is_pwd"]').value;
        if (isPwd === 'Yes' && !val) return getValMsg('selectOption', 'Please select disability type.');
        return '';
    },

    // Step 3: Identity & Address
    id_type: (val) => val ? '' : getValMsg('selectOption', 'Please select identity document type.'),
    id_number: (val) => val.trim() ? '' : getValMsg('required', 'ID number is required.'),
    addr_line1: (val) => val.trim() ? '' : getValMsg('required', 'Address Line 1 is required.'),
    addr_line2: (val) => '', // Optional
    city: (val) => val.trim() ? '' : getValMsg('required', 'City is required.'),
    district: (val) => val.trim() ? '' : getValMsg('required', 'District is required.'),
    state: (val) => val.trim() ? '' : getValMsg('required', 'State is required.'),
    pincode: (val) => /^\d{6}$/.test(val) ? '' : getValMsg('pincode_6', 'Pincode must be exactly 6 digits.'),

    // Step 4: Academic Details
    degree: (val) => val ? '' : getValMsg('selectOption', 'Please select qualifying degree.'),
    stream: (val) => val ? '' : getValMsg('selectOption', 'Please select discipline/stream.'),
    passing_year: (val) => {
        const yr = parseInt(val);
        return (yr >= 1950 && yr <= 2030) ? '' : getValMsg('year_range', 'Invalid year (1950-2030).');
    },
    college_name: (val) => val.trim() ? '' : getValMsg('required', 'College name is required.'),
    college_city: (val) => val.trim() ? '' : getValMsg('required', 'College city is required.'),
    college_state: (val) => val.trim() ? '' : getValMsg('required', 'College state is required.'),

    // Step 5: Examination Details
    gate_paper1: (val) => val ? '' : getValMsg('selectOption', 'Please select primary GATE paper.'),
    gate_paper2: (val) => '', // Optional
    exam_city1: (val) => val ? '' : getValMsg('selectOption', 'Please select choice 1.'),
    exam_city2: (val) => val ? '' : getValMsg('selectOption', 'Please select choice 2.'),
    exam_city3: (val) => val ? '' : getValMsg('selectOption', 'Please select choice 3.'),

    // Step 6: Finish & Submission
    photo: (val, form, el) => (el.files && el.files.length > 0) ? '' : getValMsg('file_mandatory', 'Photograph is required.'),
    sign: (val, form, el) => (el.files && el.files.length > 0) ? '' : getValMsg('file_mandatory', 'Signature is required.'),
    declaration: (val, form, el) => el.checked ? '' : getValMsg('declaration', 'You must accept the declaration.')
};

function getGateErrorSpan(field) {
    const id = field.id || field.name;
    let span = document.getElementById('error_' + id);
    if (!span) {
        span = document.createElement('span');
        span.id = 'error_' + id;
        span.className = 'error-message text-[10px] text-danger-600 mt-1 block font-bold';

        // Find a suitable container for the error message
        const container = field.closest('.relative') || field.parentElement;
        container.appendChild(span);
    }
    return span;
}

function updateGateLiveWarning(field) {
    const name = field.name || field.id;
    const value = field.type === 'checkbox' ? field.checked : field.value;
    const form = field.closest('form') || document.getElementById('gateForm');
    const validator = gateValidators[name];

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
        const span = getGateErrorSpan(field);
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

window.refreshGateErrors = function () {
    const form = document.getElementById('gateForm');
    if (!form) return;
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        // Only refresh if it has a non-empty value or is known to have an error
        const id = input.id || input.name;
        const span = document.getElementById('error_' + id);
        if (span && span.textContent.trim() !== '') {
            updateGateLiveWarning(input);
        }
    });
};

document.addEventListener('languageChanged', () => {
    console.log("GATE: Language changed, refreshing all warnings...");
    setTimeout(() => {
        if (window.refreshGateErrors) window.refreshGateErrors();
    }, 250);
});

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('gateForm');
    if (!form) return;

    const allInputs = form.querySelectorAll('input, select, textarea');
    allInputs.forEach(input => {
        // Blur event for immediate feedback
        input.addEventListener('blur', () => updateGateLiveWarning(input));

        // Input/Change event for live updates
        if (input.tagName.toLowerCase() === 'select' || input.type === 'file' || input.type === 'checkbox') {
            input.addEventListener('change', () => updateGateLiveWarning(input));
        } else {
            input.addEventListener('input', () => updateGateLiveWarning(input));
        }
    });
});

// Stepper integration
window._originalValidateStepGate = window.validateStep;
window.validateStep = function (step) {
    const form = document.getElementById('gateForm');
    if (form) {
        const stepContent = document.querySelector(`.form-step-content[data-step="${step}"]`);
        if (!stepContent) return true;

        const fields = stepContent.querySelectorAll('input, select, textarea');
        let isValid = true;

        fields.forEach(field => {
            const fieldValid = updateGateLiveWarning(field);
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
    }

    if (typeof window._originalValidateStepGate === 'function') {
        return window._originalValidateStepGate(step);
    }
    return true;
};
