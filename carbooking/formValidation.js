// Form Validation module - Validation logic for booking forms
import { getFieldValue, findField } from './fieldUtils.js';

/**
 * Validates a single field
 */
export function validateField(field) {
    if (!field) return false;
    
    // Check if field is visible
    const isVisible = field.offsetParent !== null || 
                     field.closest('.booking-tab-content.active') !== null ||
                     field.closest('.hidden') === null;
    
    if (!isVisible) return true; // Hidden fields are considered valid
    
    // For select fields, check if value is selected
    if (field.tagName === 'SELECT') {
        return field.value !== '';
    }
    
    // For autocomplete elements, check if value exists
    if (field.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT' || field.tagName.toLowerCase().includes('gmp-place')) {
        const value = getFieldValue(field);
        return value.trim().length > 0;
    }
    
    // For regular inputs, use standard validation
    return field.checkValidity();
}

/**
 * Validates location fields (pickup and dropoff)
 */
export function validateLocationFields(isFleetTab) {
    const pickupFieldId = isFleetTab ? 'pickup' : 'pickup-attraction';
    const dropoffFieldId = isFleetTab ? 'dropoff-fleet' : 'dropoff-attraction';
    
    const activeTabContent = isFleetTab 
        ? document.getElementById('tab-content-fleet')
        : document.getElementById('tab-content-attraction');
    
    // Find fields
    let pickupField = findField(pickupFieldId, activeTabContent);
    let dropoffField = findField(dropoffFieldId, activeTabContent);
    
    // For attraction tab, dropoff is a select
    if (!isFleetTab && !dropoffField) {
        dropoffField = activeTabContent?.querySelector(`select#${dropoffFieldId}`);
    }
    
    let isValid = true;
    let firstInvalidField = null;
    let errorMessage = '';
    
    // Validate pickup
    if (!pickupField) {
        isValid = false;
        errorMessage = 'Please enter a pickup location';
    } else {
        const pickupValue = getFieldValue(pickupField);
        if (!pickupValue || pickupValue.trim().length === 0) {
            isValid = false;
            if (!firstInvalidField) firstInvalidField = pickupField;
            errorMessage = 'Please enter a pickup location';
        }
    }
    
    // Validate dropoff
    if (!dropoffField) {
        if (isValid) {
            isValid = false;
            errorMessage = 'Please enter a dropoff location';
        }
    } else {
        let dropoffValue = '';
        if (dropoffField.tagName === 'SELECT') {
            dropoffValue = dropoffField.value || '';
        } else {
            dropoffValue = getFieldValue(dropoffField);
        }
        
        if (!dropoffValue || dropoffValue.trim().length === 0) {
            isValid = false;
            if (!firstInvalidField) firstInvalidField = dropoffField;
            if (!errorMessage) errorMessage = 'Please enter a dropoff location';
        }
    }
    
    return { isValid, firstInvalidField, errorMessage };
}

/**
 * Validates all fields in the active booking tab
 */
export function validateAllFields(isFleetTab) {
    // First validate location fields specifically
    const locationValidation = validateLocationFields(isFleetTab);
    if (!locationValidation.isValid && locationValidation.firstInvalidField) {
        return false;
    }
    
    let isValid = true;
    let firstInvalidField = null;
    
    const fieldIds = isFleetTab 
        ? ['pickup', 'dropoff-fleet', 'vehicle-select', 'date-fleet', 'time-fleet', 'passengers-fleet']
        : ['pickup-attraction', 'dropoff-attraction', 'vehicle-select-attraction', 'date-attraction', 'time-attraction', 'passengers-attraction'];
    
    const activeTabContent = isFleetTab 
        ? document.getElementById('tab-content-fleet')
        : document.getElementById('tab-content-attraction');
    
    fieldIds.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            const isVisible = field.offsetParent !== null || 
                            field.closest('.booking-tab-content.active') !== null ||
                            field.closest('.hidden') === null;
            
            if (isVisible) {
                // Skip location fields (already validated)
                if (fieldId.includes('pickup') || fieldId.includes('dropoff')) {
                    return;
                }
                
                const fieldValid = validateField(field);
                if (!fieldValid) {
                    isValid = false;
                    if (!firstInvalidField && field.offsetWidth > 0 && field.offsetHeight > 0) {
                        firstInvalidField = field;
                    }
                }
            }
        }
    });
    
    // Scroll to first invalid field if any
    if (!isValid && firstInvalidField) {
        setTimeout(() => {
            try {
                firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstInvalidField.focus();
            } catch (e) {
                // Field might not be focusable
            }
        }, 100);
    }
    
    return isValid;
}

