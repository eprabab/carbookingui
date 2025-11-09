// Field Utilities module - Helper functions for working with form fields

/**
 * Gets the value from an autocomplete element or regular input
 * Handles Google Maps PlaceAutocompleteElement shadow DOM
 */
export function getFieldValue(field) {
    if (!field) return '';
    
    const isAutocompleteElement = field.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT' ||
                                  field.tagName === 'GMP-PLACE-AUTOCOMPLETE' ||
                                  field.tagName === 'GMP-PLACEAUTOCOMPLETE' ||
                                  field.tagName.toLowerCase().includes('gmp-place') ||
                                  field.id === 'pickup' || field.id === 'pickup-attraction' ||
                                  field.id === 'dropoff-fleet' || field.id === 'dropoff-attraction';
    
    if (isAutocompleteElement || field.tagName.includes('GMP')) {
        try {
            // Method 1: Dataset stored value (most reliable)
            if (field.dataset.placeValue) {
                return field.dataset.placeValue;
            }
            
            // Method 2: Direct value property
            if (field.value) {
                return field.value;
            }
            
            // Method 3: Google Maps API's getValue method
            if (typeof field.getValue === 'function') {
                try {
                    const apiValue = field.getValue();
                    if (apiValue && apiValue.trim() && apiValue.length > 2) {
                        field.dataset.placeValue = apiValue;
                        return apiValue;
                    }
                } catch (e) {
                    // getValue might not be available
                }
            }
            
            // Method 4: Shadow DOM access
            try {
                const shadowRoot = field.shadowRoot;
                if (shadowRoot) {
                    const selectors = [
                        'input[type="text"]',
                        'input',
                        'input[part="input"]',
                        '[role="textbox"]',
                        '*[contenteditable="true"]'
                    ];
                    
                    for (const selector of selectors) {
                        const input = shadowRoot.querySelector(selector);
                        if (input && input.value && input.value.trim() && input.value.length > 2) {
                            field.dataset.placeValue = input.value;
                            return input.value;
                        }
                    }
                }
            } catch (e) {
                // Shadow DOM access might fail
            }
            
            return '';
        } catch (e) {
            return field.value || field.dataset.placeValue || '';
        }
    }
    
    // Regular input or select
    if (field.tagName === 'SELECT') {
        return field.value || '';
    }
    
    return field.value || '';
}

/**
 * Gets coordinates from a field
 */
export function getCoordinatesFromField(field) {
    if (!field) return null;
    
    // Check if it's an autocomplete element
    if (field.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT' || field.tagName.toLowerCase().includes('gmp-place')) {
        if (field.dataset.lat && field.dataset.lng) {
            const lat = parseFloat(field.dataset.lat);
            const lng = parseFloat(field.dataset.lng);
            if (!isNaN(lat) && !isNaN(lng)) {
                return { lat, lng };
            }
        }
    }
    
    // Check parent container for autocomplete element
    const container = field.closest('.relative') || field.parentElement;
    const autocompleteElement = container?.querySelector('gmp-place-autocomplete-element');
    if (autocompleteElement?.dataset.lat && autocompleteElement.dataset.lng) {
        const lat = parseFloat(autocompleteElement.dataset.lat);
        const lng = parseFloat(autocompleteElement.dataset.lng);
        if (!isNaN(lat) && !isNaN(lng)) {
            return { lat, lng };
        }
    }
    
    // Check field's own dataset
    if (field.dataset.lat && field.dataset.lng) {
        const lat = parseFloat(field.dataset.lat);
        const lng = parseFloat(field.dataset.lng);
        if (!isNaN(lat) && !isNaN(lng)) {
            return { lat, lng };
        }
    }
    
    return null;
}

/**
 * Finds a field by ID, checking both direct ID and autocomplete elements
 */
export function findField(fieldId, activeTabContent = null) {
    let field = document.getElementById(fieldId);
    
    if (field && field.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT') {
        return field;
    }
    
    if (field && field.tagName === 'INPUT') {
        const parent = field.parentElement;
        if (parent) {
            const autocomplete = parent.querySelector('gmp-place-autocomplete-element');
            if (autocomplete) {
                return autocomplete;
            }
        }
    }
    
    if (!field && activeTabContent) {
        const label = activeTabContent.querySelector(`label[for="${fieldId}"]`);
        if (label) {
            let container = label.nextElementSibling;
            while (container && !container.classList.contains('relative')) {
                container = container.nextElementSibling;
            }
            if (container) {
                field = container.querySelector('gmp-place-autocomplete-element') ||
                       container.querySelector(`input#${fieldId}`) ||
                       container.querySelector('input[type="text"]');
            }
        }
    }
    
    return field;
}

