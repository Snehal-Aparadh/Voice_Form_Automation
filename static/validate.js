/*************************************************************************
 * NEW: Validation Logic
 *************************************************************************/

// Helper to reset error state
function resetError(element) {
    element.classList.remove('error');
    const id = element.id || element.name;
    const errorMsgEl = document.getElementById('error_' + id);
    if (errorMsgEl) errorMsgEl.textContent = '';
}

// Helper to set error state
function setError(element, message) {
    element.classList.add('error');
    const id = element.id || element.name;
    const errorMsgEl = document.getElementById('error_' + id);
    if (errorMsgEl) errorMsgEl.textContent = message;
}

// getValMsg is now globally defined in lang.js

function validateField(field) {
    const id = field.id || field.name;
    const value = field.value.trim();
    const type = field.type;
    let required = field.hasAttribute('required');

    // Automatically infer required if the label has a red asterisk (*)
    if (!required) {
        let labelAttr = document.querySelector(`label[for="${id}"]`);
        let labelWrap = field.closest('.relative') ? field.closest('.relative').querySelector('label') : null;
        let label = labelAttr || labelWrap;
        if (label && label.innerText && label.innerText.includes('*')) {
            required = true;
        }
    }

    resetError(field);

    const v = {
        mandatory: getValMsg('required', 'This field is mandatory.'),
        mobileDigits: getValMsg('mobile_10', 'Mobile number must be 10 digits starting with 6, 7, 8, or 9.'),
        aadhaarDigits: getValMsg('aadhaar_12', 'Aadhaar number must be exactly 12 digits.'),
        invalidPAN: getValMsg('invalidPAN', 'Invalid PAN format (e.g., ABCDE1234F).'),
        invalidEmail: getValMsg('invalidEmail', 'Invalid email format.'),
        pincodeDigits: getValMsg('pincode_6', 'Pincode must be exactly 6 digits.'),
        positiveNumber: getValMsg('land_greater_zero', 'Value must be a positive number.'),
        yearStudyRange: getValMsg('yearStudyRange', 'Year of Study must be between 1 and 5.'),
        dobRange: getValMsg('date_range_error', 'Date must be between 1950 and today.'),
        invalidAddress: getValMsg('invalidAddress', 'Address cannot contain only numbers.'),
        fileMandatory: getValMsg('file_mandatory', 'File upload is mandatory.'),
        invalidFileType: getValMsg('invalidFileType', 'Invalid file type. Only PDF/JPG/PNG are allowed.'),
        invalidIFSC: getValMsg('ifsc_format', 'Invalid IFSC Code format (e.g., SBIN0001234).'),
        invalidAccountNo: getValMsg('account_min_max', 'Account number must be between 9 and 18 digits.')
    };

    if (required && (type !== 'file' && value === '')) {
        setError(field, v.mandatory);
        return false;
    }

    if (type === 'file' && required) {
        if (field.files.length === 0) {
            setError(field, v.fileMandatory);
            return false;
        }
        const file = field.files[0];
        const allowedTypes = ['.pdf', '.jpg', '.jpeg', '.png'];
        const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
        if (!allowedTypes.includes(fileExtension)) {
            setError(field, v.invalidFileType);
            return false;
        }
    }

    if (value === '') return true;

    switch (id) {
        case 'mobile':
        case 'mobile_no':
            if (!/^[6-9]\d{9}$/.test(value)) {
                setError(field, v.mobileDigits);
                return false;
            }
            break;
        case 'aadhaar':
        case 'aadhaar_no':
            if (!/^\d{12}$/.test(value)) {
                setError(field, v.aadhaarDigits);
                return false;
            }
            break;
        case 'pan':
        case 'pan_no':
            if (value && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value)) {
                setError(field, v.invalidPAN);
                return false;
            }
            break;
        case 'email':
        case 'email_id':
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                setError(field, v.invalidEmail);
                return false;
            }
            break;
        case 'pincode':
        case 'perm_pincode':
        case 'res_pin':
        case 'off_pin':
            if (!/^\d{6}$/.test(value)) {
                setError(field, v.pincodeDigits);
                return false;
            }
            break;
        case 'annual_income':
        case 'fee_paid':
        case 'hostel_fee':
        case 'total_land':
            const numVal = Number(value);
            if (isNaN(numVal) || numVal < 0) {
                setError(field, v.positiveNumber);
                return false;
            }
            break;
        case 'year_study':
            if (Number(value) < 1 || Number(value) > 5) {
                setError(field, v.yearStudyRange);
                return false;
            }
            break;
        case 'dob':
            const dobDate = new Date(value);
            const now = new Date();
            if (dobDate > now || dobDate.getFullYear() < 1950) {
                setError(field, v.dobRange);
                return false;
            }
            break;
        case 'perm_addr1':
        case 'perm_addr2':
            if (/^\d+$/.test(value)) {
                setError(field, v.invalidAddress);
                return false;
            }
            break;
        case 'ifsc':
        case 'ifsc_code':
            if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(value.toUpperCase())) {
                setError(field, v.invalidIFSC);
                return false;
            }
            break;
        case 'account_no':
        case 'bank_account_no':
        case 'confirm_account':
        case 'account_number':
            if (!/^\d{9,18}$/.test(value)) {
                setError(field, v.invalidAccountNo);
                return false;
            }
            break;
    }
    return true;
}

function validateStep(stepNumber) {
    const stepContent = document.querySelector(`.form-step-content[data-step="${stepNumber}"]`);
    if (!stepContent) return true;

    const fields = stepContent.querySelectorAll('input:not([type="button"]):not([type="submit"]), select, textarea');
    let isValid = true;
    let firstErrorElement = null;

    fields.forEach(field => {
        const fieldIsValid = validateField(field);
        if (!fieldIsValid) {
            isValid = false;
            if (!firstErrorElement) {
                firstErrorElement = field;
            }
        }
    });

    if (firstErrorElement) {
        firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstErrorElement.focus();
    }

    return isValid;
}

function selectOptionByText(selectEl, spokenText) {
    spokenText = spokenText.toLowerCase().trim();

    let matched = false;
    for (let option of selectEl.options) {
        if (option.text.toLowerCase() === spokenText) {
            selectEl.value = option.value;
            matched = true;
            break;
        }
    }

    if (matched) {
        selectEl.dispatchEvent(new Event("change", { bubbles: true }));
    }
}

// Initial Listener
function initValidationListeners() {
    document.querySelectorAll('input:not([type="button"]):not([type="submit"]), select, textarea').forEach(el => {
        el.addEventListener('blur', () => {
            if (typeof updatePmKisanLiveWarning === 'function' && document.getElementById('pmkisanForm')) {
                return;
            }
            if (typeof updateUdyamLiveWarning === 'function' && document.getElementById('udyamForm')) {
                return;
            }
            if (typeof updateGateLiveWarning === 'function' && document.getElementById('gateForm')) {
                return;
            }
            validateField(el);
        });

        if (el.tagName.toLowerCase() === 'select' || el.type === 'file') {
            el.addEventListener('change', () => {
                if (typeof updatePmKisanLiveWarning === 'function' && document.getElementById('pmkisanForm')) {
                    return;
                }
                if (typeof updateUdyamLiveWarning === 'function' && document.getElementById('udyamForm')) {
                    return;
                }
                if (typeof updateGateLiveWarning === 'function' && document.getElementById('gateForm')) {
                    return;
                }
                validateField(el);
            });
        }
    });
}

document.addEventListener('DOMContentLoaded', initValidationListeners);

// Refresh errors on language change
document.addEventListener('languageChanged', () => {
    setTimeout(() => {
        const errors = document.querySelectorAll('.error-message');
        errors.forEach(span => {
            if (span.textContent.trim() !== '') {
                const fieldId = span.id.replace('error_', '');
                const field = document.getElementById(fieldId) || document.querySelector(`[name="${fieldId}"]`);
                if (field) {
                    // Skip if specialized validation is active
                    if (typeof updatePmKisanLiveWarning === 'function' && document.getElementById('pmkisanForm')) return;
                    if (typeof updateUdyamLiveWarning === 'function' && document.getElementById('udyamForm')) return;
                    if (typeof updateGateLiveWarning === 'function' && document.getElementById('gateForm')) return;

                    validateField(field);
                }
            }
        });
    }, 150);
});
