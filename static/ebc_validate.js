/**
 * EBC Registration Specific Validation Logic
 */

// getValMsg is globally defined in lang.js

const ebcValidators = {
    // Step 1: Personal Details
    full_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Name must be at least 2 characters.'),
    aadhaar: (val) => /^\d{12}$/.test(val) ? '' : getValMsg('aadhaar_12', 'Aadhaar must be exactly 12 digits.'),
    pan: (val) => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(val.toUpperCase()) ? '' : getValMsg('invalidPAN', 'Invalid PAN format.'),
    dob: (val) => {
        if (!val) return getValMsg('required', 'Date of birth is required.');
        const d = new Date(val);
        const now = new Date();
        if (d > now || d.getFullYear() < 1950) return getValMsg('date_range_error', 'Invalid date (1950 to today).');
        return '';
    },
    gender: (val) => val ? '' : getValMsg('selectOption', 'Please select gender.'),
    mobile: (val) => /^[6-9]\d{9}$/.test(val) ? '' : getValMsg('mobile_10', 'Mobile must be 10 digits starting with 6, 7, 8, or 9.'),
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? '' : getValMsg('invalidEmail', 'Invalid email format.'),
    parent_name: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Parent/Guardian name is required.'),
    family_income: (val) => (parseFloat(val) > 0) ? '' : getValMsg('positiveNumber', 'Income must be a positive number.'),
    income_cert: (val, el) => el.files.length > 0 ? '' : getValMsg('required', 'Income certificate is required.'),

    // Step 2: Address Information
    house_no: (val) => val.trim() ? '' : getValMsg('required', 'House/Flat No is required.'),
    street: (val) => val.trim() ? '' : getValMsg('required', 'Street/Area is required.'),
    pincode: (val) => /^\d{6}$/.test(val) ? '' : getValMsg('pincode_6', 'Pincode must be exactly 6 digits.'),
    state: (val) => val ? '' : getValMsg('selectOption', 'Please select state.'),
    district: (val) => val ? '' : getValMsg('selectOption', 'Please select district.'),
    subdistrict: (val) => val ? '' : getValMsg('selectOption', 'Please select taluka.'),

    // Step 3: Other Information
    is_orphan: (val) => val ? '' : getValMsg('selectOption', 'Please select option.'),
    religion: (val) => val ? '' : getValMsg('selectOption', 'Please select religion.'),
    caste: (val) => val.trim() ? '' : getValMsg('required', 'Caste is required.'),
    marital_status: (val) => val ? '' : getValMsg('selectOption', 'Please select marital status.'),
    is_salaried: (val) => val ? '' : getValMsg('selectOption', 'Please select option.'),
    is_hosteller_current: (val) => val ? '' : getValMsg('selectOption', 'Please select option.'),
    prev_scholarship: (val) => val ? '' : getValMsg('selectOption', 'Please select option.'),

    // Step 4: Current Course
    college_name: (val) => val.trim().length >= 3 ? '' : getValMsg('name_min', 'Institute name must be at least 3 characters.'),
    course_name: (val) => val.trim() ? '' : getValMsg('required', 'Course name is required.'),
    course_type: (val) => val ? '' : getValMsg('selectOption', 'Please select course type.'),
    year_study: (val) => val ? '' : getValMsg('selectOption', 'Please select year.'),
    admission_mode: (val) => val.trim() ? '' : getValMsg('required', 'Admission mode is required.'),
    fee_paid: (val) => (parseInt(val) >= 0) ? '' : getValMsg('positiveNumber', 'Field is required.'),
    fee_receipt: (val, el) => el.files.length > 0 ? '' : getValMsg('required', 'Fee receipt is required.'),

    // Step 5: Past Qualification
    last_exam: (val) => val.trim() ? '' : getValMsg('required', 'Last exam passed is required.'),
    board_university: (val) => val.trim() ? '' : getValMsg('required', 'Board/University is required.'),
    passing_year: (val) => (/^\d{4}$/.test(val) && val >= 1950 && val <= 2026) ? '' : getValMsg('required', 'Invalid year.'),
    marks: (val) => (parseFloat(val) >= 0) ? '' : getValMsg('required', 'Marks/Percentage is required.'),
    marksheet: (val, el) => el.files.length > 0 ? '' : getValMsg('required', 'Marksheet is required.'),

    // Step 6: Bank & Declaration
    need_hostel: (val) => val ? '' : getValMsg('selectOption', 'Please select option.'),
    bank_holder: (val) => val.trim().length >= 2 ? '' : getValMsg('name_min', 'Holder name is required.'),
    bank_name: (val) => val.trim() ? '' : getValMsg('required', 'Bank name is required.'),
    bank_branch: (val) => val.trim() ? '' : getValMsg('required', 'Branch is required.'),
    ifsc: (val) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(val.toUpperCase()) ? '' : getValMsg('ifsc_format', 'Invalid IFSC format.'),
    account_no: (val) => /^\d{9,18}$/.test(val) ? '' : getValMsg('account_min_max', 'Account number must be 9-18 digits.'),
    passbook: (val, el) => el.files.length > 0 ? '' : getValMsg('required', 'Passbook/Cheque is required.'),
    declaration: (val, el) => el.checked ? '' : getValMsg('declaration', 'You must accept the declaration.')
};

function getEbcErrorSpan(field) {
    const id = field.id || field.name;
    let span = document.getElementById('error_' + id);
    if (!span) {
        span = document.createElement('span');
        span.id = 'error_' + id;
        span.className = 'error-message text-[10px] text-danger-600 mt-2 block font-bold';
        const container = field.closest('.relative') || field.parentElement;
        container.appendChild(span);
    }
    return span;
}

function updateEbcLiveWarning(field) {
    const name = field.name || field.id;
    const value = field.type === 'checkbox' ? field.checked : (field.type === 'file' ? (field.files.length > 0 ? 'file' : '') : field.value);
    const validator = ebcValidators[name];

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
        const span = getEbcErrorSpan(field);
        if (error) {
            span.textContent = error;
            field.classList.add('border-danger-600', 'ring-danger-50', 'ring-4');
            field.classList.remove('border-gray-200', 'border-primary-500', 'ring-primary-50');
        } else {
            span.textContent = '';
            field.classList.remove('border-danger-600', 'ring-danger-50', 'ring-4');
            if (field.value || (field.type === 'checkbox' && field.checked) || (field.type === 'file' && field.files.length > 0)) {
                field.classList.add('border-primary-500');
            }
        }
        return !error;
    }
    return true;
}

window.refreshEbcErrors = function () {
    const form = document.getElementById('ebcForm');
    if (!form) return;
    const errors = form.querySelectorAll('.error-message');
    errors.forEach(span => {
        if (span.textContent.trim() !== '') {
            const fieldId = span.id.replace('error_', '');
            const field = document.getElementById(fieldId) || form.querySelector(`[name="${fieldId}"]`);
            if (field) {
                updateEbcLiveWarning(field);
            }
        }
    });
};

// Language changed listener
document.addEventListener('languageChanged', () => {
    setTimeout(() => {
        if (window.refreshEbcErrors) {
            window.refreshEbcErrors();
        }
    }, 200);
});

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('ebcForm');
    if (!form) return;

    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', () => updateEbcLiveWarning(input));

        if (input.tagName.toLowerCase() === 'select' || input.type === 'file' || input.type === 'checkbox') {
            input.addEventListener('change', () => updateEbcLiveWarning(input));
        } else {
            input.addEventListener('input', () => updateEbcLiveWarning(input));
        }
    });
});

window.validateStep = function (step) {
    const stepContent = document.querySelector(`.form-step-content[data-step="${step}"]`);
    if (!stepContent) return true;

    const fields = stepContent.querySelectorAll('input, select, textarea');
    let isValid = true;

    fields.forEach(field => {
        const fieldValid = updateEbcLiveWarning(field);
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
