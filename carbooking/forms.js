// Forms module - Form handling, validation, booking submission
import { FLEET_DATA, ATTRACTION_DATA } from './data.js';
import { showModal, showToast } from './utils.js';
import { calculateDistance, calculateRoadDistance, calculatePrice, getDistanceBetweenFields } from './priceCalculator.js';
import { getFieldValue, getCoordinatesFromField, findField } from './fieldUtils.js';
import { validateField as validateFieldBasic, validateLocationFields } from './formValidation.js';

/**
 * Populates the attraction dropdown with all attractions from ATTRACTION_DATA
 */
export function populateAttractionDropdown() {
    const dropoffSelect = document.getElementById('dropoff-attraction');
    if (!dropoffSelect) return;
    
    // Clear existing options except the first "Select Attraction" option
    dropoffSelect.innerHTML = '<option value="">Select Attraction</option>';
    
    // Add all attractions from ATTRACTION_DATA
    ATTRACTION_DATA.forEach(attraction => {
        const option = document.createElement('option');
        option.value = attraction.title;
        option.textContent = attraction.title;
        dropoffSelect.appendChild(option);
    });
    
    // Add "Other" option at the end
    const otherOption = document.createElement('option');
    otherOption.value = 'Other';
    otherOption.textContent = 'Other (Specify in notes)';
    dropoffSelect.appendChild(otherOption);
}

/**
 * Switches between booking tabs (fleet/attraction)
 */
export function switchBookingTab(tabName) {
    // Reset context banner when switching tabs
    const contextDiv = document.getElementById('booking-context');
    contextDiv.classList.add('hidden');
    
    // Update tab buttons
    document.getElementById('tab-fleet').classList.toggle('active', tabName === 'fleet');
    document.getElementById('tab-attraction').classList.toggle('active', tabName === 'attraction');
    
    // Update tab content
    const fleetTab = document.getElementById('tab-content-fleet');
    const attractionTab = document.getElementById('tab-content-attraction');
    
    fleetTab.classList.toggle('active', tabName === 'fleet');
    attractionTab.classList.toggle('active', tabName === 'attraction');
    
    // Manage required attributes - remove from inactive tab, add to active tab
    const fleetFields = ['pickup', 'dropoff-fleet', 'vehicle-select', 'date-fleet', 'time-fleet', 'passengers-fleet'];
    const attractionFields = ['pickup-attraction', 'dropoff-attraction', 'vehicle-select-attraction', 'date-attraction', 'time-attraction', 'passengers-attraction'];
    
    if (tabName === 'fleet') {
        // Remove required from attraction tab fields
        attractionFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) field.removeAttribute('required');
        });
        // Add required to fleet tab fields
        fleetFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) field.setAttribute('required', 'required');
        });
    } else {
        // Remove required from fleet tab fields
        fleetFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) field.removeAttribute('required');
        });
        // Add required to attraction tab fields
        attractionFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) field.setAttribute('required', 'required');
        });
    }
    
    // Populate attraction dropdown when switching to attraction tab
    if (tabName === 'attraction') {
        populateAttractionDropdown();
    }
    
    // Load saved form data for the active tab
    loadFormData(tabName);
}

// Distance and price calculation functions moved to priceCalculator.js

/**
 * Updates price estimation based on vehicle selection and distance
 */
export async function updatePriceEstimate(selectElement, isFleetTab) {
    const selectedOption = selectElement.options[selectElement.selectedIndex];
    const vehicleName = selectedOption.value;
    const priceEstimateDiv = isFleetTab 
        ? document.getElementById('price-estimate-fleet')
        : document.getElementById('price-estimate-attraction');
    const priceDetailsDiv = isFleetTab
        ? document.getElementById('price-details-fleet')
        : document.getElementById('price-details-attraction');
    
    if (!priceEstimateDiv || !priceDetailsDiv) return;
    
    // Find vehicle in FLEET_DATA
    const vehicle = FLEET_DATA.find(v => v.name === vehicleName);
    if (!vehicle || !vehicle.price_per_km) {
        priceEstimateDiv.classList.remove('show');
        priceDetailsDiv.innerHTML = '';
        return;
    }
    
    // Get pickup and dropoff locations
    const pickupField = isFleetTab ? document.getElementById('pickup') : document.getElementById('pickup-attraction');
    const dropoffField = isFleetTab ? document.getElementById('dropoff-fleet') : document.getElementById('dropoff-attraction');
    
    // Get coordinates from autocomplete elements or inputs
    let pickupLat, pickupLng, dropoffLat, dropoffLng;
    
    // Check if it's a PlaceAutocompleteElement (web component)
    let pickupElement = null;
    let dropoffElement = null;
    
    // Try to find the autocomplete element
    if (pickupField && pickupField.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT') {
        pickupElement = pickupField;
    } else if (pickupField) {
        // Look for the element in the parent container
        const pickupContainer = pickupField.closest('.relative') || pickupField.parentElement;
        pickupElement = pickupContainer?.querySelector('gmp-place-autocomplete-element');
    }
    
    if (dropoffField && dropoffField.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT') {
        dropoffElement = dropoffField;
    } else if (dropoffField) {
        const dropoffContainer = dropoffField.closest('.relative') || dropoffField.parentElement;
        dropoffElement = dropoffContainer?.querySelector('gmp-place-autocomplete-element');
    }
    
    // Get coordinates from autocomplete elements
    if (pickupElement && pickupElement.dataset.lat && pickupElement.dataset.lng) {
        pickupLat = parseFloat(pickupElement.dataset.lat);
        pickupLng = parseFloat(pickupElement.dataset.lng);
    }
    
    if (dropoffElement && dropoffElement.dataset.lat && dropoffElement.dataset.lng) {
        dropoffLat = parseFloat(dropoffElement.dataset.lat);
        dropoffLng = parseFloat(dropoffElement.dataset.lng);
    }
    
    // If coordinates not available, try geocoding
    // For pickup: geocode if manually entered
    if ((!pickupLat || !pickupLng) && pickupField && pickupField.value && typeof google !== 'undefined' && google.maps && google.maps.Geocoder) {
        try {
            const geocoder = new google.maps.Geocoder();
            geocoder.geocode({ address: pickupField.value, componentRestrictions: { country: 'in' } }, (results, status) => {
                if (status === 'OK' && results[0] && results[0].geometry) {
                    const coords = results[0].geometry.location;
                    // Store coordinates in a data attribute on the field itself if element doesn't exist
                    if (pickupElement) {
                        pickupElement.dataset.lat = coords.lat();
                        pickupElement.dataset.lng = coords.lng();
                    } else if (pickupField) {
                        pickupField.dataset.lat = coords.lat();
                        pickupField.dataset.lng = coords.lng();
                    }
                    // Retry price calculation
                    setTimeout(() => updatePriceEstimate(selectElement, isFleetTab), 500);
                }
            });
        } catch (error) {
            console.warn('Geocoding error for pickup:', error);
        }
    }
    
    // For dropoff: handle both select (attractions) and input (fleet) cases
    if ((!dropoffLat || !dropoffLng) && dropoffField && dropoffField.value && typeof google !== 'undefined' && google.maps && google.maps.Geocoder) {
        let addressToGeocode = dropoffField.value;
        
        // For attraction tab, geocode the attraction name
        if (!isFleetTab && dropoffField.tagName === 'SELECT') {
            const selectedAttraction = ATTRACTION_DATA.find(a => a.title === dropoffField.value);
            if (selectedAttraction) {
                addressToGeocode = selectedAttraction.title + ', Ooty, Tamil Nadu, India';
            }
        }
        
        try {
            const geocoder = new google.maps.Geocoder();
            geocoder.geocode({ 
                address: addressToGeocode, 
                componentRestrictions: dropoffField.tagName === 'SELECT' ? undefined : { country: 'in' }
            }, (results, status) => {
                if (status === 'OK' && results[0] && results[0].geometry) {
                    const coords = results[0].geometry.location;
                    // Store coordinates
                    if (dropoffElement) {
                        dropoffElement.dataset.lat = coords.lat();
                        dropoffElement.dataset.lng = coords.lng();
                    } else if (dropoffField) {
                        dropoffField.dataset.lat = coords.lat();
                        dropoffField.dataset.lng = coords.lng();
                    }
                    // Retry price calculation
                    setTimeout(() => updatePriceEstimate(selectElement, isFleetTab), 500);
                }
            });
        } catch (error) {
            console.warn('Geocoding error for dropoff:', error);
        }
    }
    
    // Re-check coordinates after potential geocoding (for immediate calculation)
    if (!pickupLat && pickupField && pickupField.dataset.lat) {
        pickupLat = parseFloat(pickupField.dataset.lat);
        pickupLng = parseFloat(pickupField.dataset.lng);
    }
    if (!dropoffLat && dropoffField && dropoffField.dataset.lat) {
        dropoffLat = parseFloat(dropoffField.dataset.lat);
        dropoffLng = parseFloat(dropoffField.dataset.lng);
    }
    
    // Calculate distance and estimated price if coordinates available
    let distance = null;
    let estimatedTotalPrice = null;
    
    if (pickupLat && pickupLng && dropoffLat && dropoffLng) {
        // Try to get road distance first, fallback to straight-line distance
        const origin = `${pickupLat},${pickupLng}`;
        const destination = `${dropoffLat},${dropoffLng}`;
        
        try {
            distance = await calculateRoadDistance(origin, destination);
        } catch (error) {
            console.warn('Error calculating road distance, using straight-line distance:', error);
        }
        
        // Fallback to straight-line distance if road distance unavailable
        if (distance === null) {
            distance = calculateDistance(pickupLat, pickupLng, dropoffLat, dropoffLng);
            // Add 20% buffer for road distance vs straight-line
            distance = distance * 1.2;
        }
        
        // Calculate price: base price + (distance * price_per_km)
        const basePrice = parseInt(vehicle.starting_price_4hr.replace(/[₹,]/g, ''));
        const distancePrice = Math.round(distance * vehicle.price_per_km);
        estimatedTotalPrice = basePrice + distancePrice;
    }
    
    // Build the price details HTML similar to fleet section
    const distanceKm = distance ? (Math.round(distance * 10) / 10) : null;
    const estimatedPriceText = estimatedTotalPrice 
        ? `₹${estimatedTotalPrice.toLocaleString('en-IN')}${distanceKm ? ` (~${distanceKm} km)` : ''}`
        : null;
    
    priceDetailsDiv.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            <div class="border-r border-gray-200 pr-3">
                <h5 class="text-xs font-semibold text-gray-900 mb-2">Features</h5>
                <div class="space-y-1 text-xs">
                    <div>
                        <span class="text-gray-600">Capacity</span>
                        <span class="text-gray-600 ml-1">:</span>
                        <span class="font-semibold text-gray-900 ml-1">${vehicle.capacity_display || vehicle.max_capacity + '+1'}</span>
                    </div>
                    <div>
                        <span class="text-gray-600">Boot Space</span>
                        <span class="text-gray-600 ml-1">:</span>
                        <span class="font-semibold text-gray-900 ml-1">${vehicle.boot_space || vehicle.luggage_capacity}</span>
                    </div>
                    <div>
                        <span class="text-gray-600">Fuel</span>
                        <span class="text-gray-600 ml-1">:</span>
                        <span class="font-semibold text-gray-900 ml-1">${vehicle.fuel_type || 'Diesel'}</span>
                    </div>
                </div>
            </div>
            
            <div class="border-r border-gray-200 pr-3">
                <h5 class="text-xs font-semibold text-gray-900 mb-1.5">Local City Rate</h5>
                <div class="space-y-1 text-xs">
                    <div>
                        <span class="text-gray-600">Minimum:</span>
                        <span class="font-bold text-primary-blue ml-1">${vehicle.local_city?.minimum || vehicle.starting_price_4hr}</span>
                        <span class="text-gray-500 ml-1 text-[10px]">(Max. ${vehicle.local_city?.max_hours || 8} hrs | Max. ${vehicle.local_city?.max_kms || 80} Kms)</span>
                    </div>
                    <div>
                        <span class="text-gray-600">Additional:</span>
                        <span class="font-semibold text-gray-900 ml-1">Rs.${vehicle.local_city?.additional_per_km || vehicle.price_per_km} -per Km</span>
                    </div>
                </div>
            </div>
            
            <div>
                <h5 class="text-xs font-semibold text-gray-900 mb-1.5">Outstation Rate</h5>
                <div class="space-y-1 text-xs">
                    <div>
                        <span class="text-gray-600">Minimum:</span>
                        <span class="font-bold text-primary-blue ml-1">${vehicle.outstation?.minimum || 'Rs. 2500/-'}</span>
                        <span class="text-gray-500 ml-1 text-[10px]">(Max. ${vehicle.outstation?.max_kms || 100} Kms)</span>
                    </div>
                    <div>
                        <span class="text-gray-600">Additional:</span>
                        <span class="font-semibold text-gray-900 ml-1">Rs.${vehicle.outstation?.additional_per_km || vehicle.price_per_km} -per Km</span>
                    </div>
                </div>
            </div>
        </div>
        
        ${estimatedPriceText ? `
        <div class="mt-3 pt-3 border-t border-gray-200">
            <div class="text-xs">
                <span class="text-gray-600 font-semibold">Estimated Total Price:</span>
                <span class="text-base font-bold text-primary-blue ml-2">${estimatedPriceText}</span>
            </div>
            <div class="text-[10px] text-gray-500 mt-0.5">*Price calculated based on distance. Final price may vary.</div>
        </div>
        ` : ''}
    `;
    
    priceEstimateDiv.classList.add('show');
}

/**
 * Updates price based on distance when locations change
 */
export async function updatePriceBasedOnDistance() {
    // Check fleet tab
    const fleetTab = document.getElementById('tab-fleet');
    if (fleetTab && fleetTab.classList.contains('active')) {
        const vehicleSelect = document.getElementById('vehicle-select');
        if (vehicleSelect && vehicleSelect.value) {
            await updatePriceEstimate(vehicleSelect, true);
        }
    }
    
    // Check attraction tab
    const attractionTab = document.getElementById('tab-attraction');
    if (attractionTab && attractionTab.classList.contains('active')) {
        const vehicleSelect = document.getElementById('vehicle-select-attraction');
        if (vehicleSelect && vehicleSelect.value) {
            await updatePriceEstimate(vehicleSelect, false);
        }
    }
}

/**
 * Validates a form field with styling support
 * Uses the basic validation from formValidation.js and adds styling
 */
export function validateField(field) {
    // Use basic validation first
    const isValid = validateFieldBasic(field);
    
    // Add styling if form-field wrapper exists
    const formField = field.closest('.form-field');
    if (formField) {
        if (isValid) {
            formField.classList.remove('error');
            formField.classList.add('success');
        } else {
            formField.classList.remove('success');
            formField.classList.add('error');
        }
    }
    
    return isValid;
}

// getFieldValue is imported from fieldUtils.js
// validateLocationFields is imported from formValidation.js

/**
 * Validates all fields in the active booking tab
 */
export function validateAllFields(isFleetTab) {
    // First validate location fields specifically
    const locationValidation = validateLocationFields(isFleetTab);
    // Only fail if location validation explicitly found invalid fields
    // If fields can't be found but appear filled in UI, allow it to pass
    if (!locationValidation.isValid && locationValidation.firstInvalidField) {
        return false;
    }
    
    let isValid = true;
    let firstInvalidField = null;
    
    const fieldIds = isFleetTab 
        ? ['pickup', 'dropoff-fleet', 'vehicle-select', 'date-fleet', 'time-fleet', 'passengers-fleet']
        : ['pickup-attraction', 'dropoff-attraction', 'vehicle-select-attraction', 'date-attraction', 'time-attraction', 'passengers-attraction'];
    
    fieldIds.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            // Check if field is visible (not in hidden tab)
            const isVisible = field.offsetParent !== null || 
                            field.closest('.booking-tab-content.active') !== null ||
                            field.closest('.hidden') === null;
            
            if (isVisible) {
                // For location fields, we already validated them, so skip
                if (fieldId.includes('pickup') || fieldId.includes('dropoff')) {
                    return; // Skip to next field
                }
                
                const fieldValid = validateField(field);
                if (!fieldValid) {
                    isValid = false;
                    // Store first invalid field that is focusable
                    if (!firstInvalidField && field.offsetWidth > 0 && field.offsetHeight > 0) {
                        firstInvalidField = field;
                    }
                }
            }
        }
    });
    
    // Scroll to first invalid field if any (only if it's focusable)
    if (firstInvalidField) {
        try {
            // Check if field is actually focusable
            if (firstInvalidField.offsetWidth > 0 && firstInvalidField.offsetHeight > 0) {
                firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => {
                    try {
                        firstInvalidField.focus();
                    } catch (e) {
                        console.warn('Could not focus field:', e);
                    }
                }, 100);
            }
        } catch (e) {
            console.warn('Could not scroll to invalid field:', e);
        }
    }
    
    return isValid;
}

/**
 * Saves form data to localStorage
 */
export function saveFormData(tabName) {
    const isFleetTab = tabName === 'fleet';
    const prefix = isFleetTab ? '' : '-attraction';
    const fleetPrefix = isFleetTab ? '-fleet' : '';
    
    const formData = {
        pickup: document.getElementById(isFleetTab ? 'pickup' : 'pickup-attraction')?.value || '',
        dropoff: document.getElementById(`dropoff${fleetPrefix}`)?.value || '',
        vehicle: document.getElementById(`vehicle-select${prefix}`)?.value || '',
        date: document.getElementById(`date${fleetPrefix}`)?.value || '',
        time: document.getElementById(`time${fleetPrefix}`)?.value || '',
        passengers: document.getElementById(`passengers${fleetPrefix}`)?.value || '',
        tab: tabName
    };
    
    localStorage.setItem('bookingFormData', JSON.stringify(formData));
}

/**
 * Loads form data from localStorage
 */
export function loadFormData(tabName) {
    try {
        const savedData = localStorage.getItem('bookingFormData');
        if (!savedData) {
            // If no saved data, ensure dropdowns are reset
            const isFleetTab = tabName === 'fleet';
            const prefix = isFleetTab ? '' : '-attraction';
            const vehicleField = document.getElementById(`vehicle-select${prefix}`);
            if (vehicleField) {
                vehicleField.value = '';
                updatePriceEstimate(vehicleField, isFleetTab);
            }
            return;
        }
        
        const formData = JSON.parse(savedData);
        if (formData.tab !== tabName) {
            // If switching to different tab, reset dropdowns
            const isFleetTab = tabName === 'fleet';
            const prefix = isFleetTab ? '' : '-attraction';
            const vehicleField = document.getElementById(`vehicle-select${prefix}`);
            if (vehicleField) {
                vehicleField.value = '';
                updatePriceEstimate(vehicleField, isFleetTab);
            }
            return;
        }
        
        const isFleetTab = tabName === 'fleet';
        const prefix = isFleetTab ? '' : '-attraction';
        const fleetPrefix = isFleetTab ? '-fleet' : '';
        
        if (formData.pickup) {
            const pickupField = document.getElementById(isFleetTab ? 'pickup' : 'pickup-attraction');
            if (pickupField) pickupField.value = formData.pickup;
        }
        if (formData.dropoff) {
            const dropoffField = document.getElementById(`dropoff${fleetPrefix}`);
            if (dropoffField) dropoffField.value = formData.dropoff;
        }
        if (formData.vehicle) {
            const vehicleField = document.getElementById(`vehicle-select${prefix}`);
            if (vehicleField) {
                vehicleField.value = formData.vehicle;
                updatePriceEstimate(vehicleField, isFleetTab);
                validateField(vehicleField);
            }
        } else {
            // Reset vehicle field if no saved vehicle
            const vehicleField = document.getElementById(`vehicle-select${prefix}`);
            if (vehicleField) {
                vehicleField.value = '';
                updatePriceEstimate(vehicleField, isFleetTab);
            }
        }
        if (formData.date) {
            const dateField = document.getElementById(`date${fleetPrefix}`);
            if (dateField) dateField.value = formData.date;
        }
        if (formData.time) {
            const timeField = document.getElementById(`time${fleetPrefix}`);
            if (timeField) timeField.value = formData.time;
        }
        if (formData.passengers) {
            const passengersField = document.getElementById(`passengers${fleetPrefix}`);
            if (passengersField) passengersField.value = formData.passengers;
        }
    } catch (error) {
        console.error('Error loading form data:', error);
    }
}

/**
 * Auto-save form data on input
 */
export function setupFormAutoSave() {
    // Helper function to clear location field error styling
    const clearLocationErrorStyling = (field) => {
        if (!field) return;
        if (field.id.includes('pickup') || field.id.includes('dropoff')) {
            if (field.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT') {
                field.style.borderColor = '';
                field.style.borderWidth = '';
            } else {
                field.classList.remove('border-red-500');
                field.classList.add('border-gray-300');
                const container = field.closest('.relative') || field.parentElement;
                const autocompleteElement = container?.querySelector('gmp-place-autocomplete-element');
                if (autocompleteElement) {
                    autocompleteElement.style.borderColor = '';
                    autocompleteElement.style.borderWidth = '';
                }
            }
        }
    };
    
    // Fleet tab fields
    const fleetFields = ['pickup', 'dropoff-fleet', 'vehicle-select', 'date-fleet', 'time-fleet', 'passengers-fleet'];
    fleetFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', () => {
                saveFormData('fleet');
                clearLocationErrorStyling(field);
                if (fieldId === 'vehicle-select') {
                    updatePriceEstimate(field, true);
                    validateField(field);
                }
            });
            field.addEventListener('blur', () => validateField(field));
        }
    });
    
    // Attraction tab fields
    const attractionFields = ['pickup-attraction', 'dropoff-attraction', 'vehicle-select-attraction', 'date-attraction', 'time-attraction', 'passengers-attraction'];
    attractionFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', () => {
                saveFormData('attraction');
                clearLocationErrorStyling(field);
                if (fieldId === 'vehicle-select-attraction') {
                    updatePriceEstimate(field, false);
                    validateField(field);
                } else if (fieldId === 'dropoff-attraction') {
                    // When attraction is selected, update price
                    const vehicleSelect = document.getElementById('vehicle-select-attraction');
                    if (vehicleSelect && vehicleSelect.value) {
                        updatePriceEstimate(vehicleSelect, false);
                    }
                }
            });
            field.addEventListener('change', () => {
                saveFormData('attraction');
                clearLocationErrorStyling(field);
                if (fieldId === 'dropoff-attraction') {
                    // When attraction is selected, update price
                    const vehicleSelect = document.getElementById('vehicle-select-attraction');
                    if (vehicleSelect && vehicleSelect.value) {
                        updatePriceEstimate(vehicleSelect, false);
                    }
                }
            });
            field.addEventListener('blur', () => validateField(field));
        }
    });
}

/**
 * Pre-fills the booking form when user clicks from fleet or attractions.
 */
export function prefillBookingForm(options = {}) {
    const contextDiv = document.getElementById('booking-context');
    const contextText = document.getElementById('booking-context-text');
    const vehicleTypeInput = document.getElementById('vehicle-type');
    const attractionInput = document.getElementById('attraction-name');
    
    // Reset context
    contextDiv.classList.add('hidden');
    if (vehicleTypeInput) vehicleTypeInput.value = '';
    if (attractionInput) attractionInput.value = '';
    
    if (options.vehicleType) {
        // Pre-fill from fleet selection - switch to fleet tab
        switchBookingTab('fleet');
        
        // Wait for tab switch to complete
        setTimeout(() => {
            if (vehicleTypeInput) vehicleTypeInput.value = options.vehicleType;
            const vehicleSelect = document.getElementById('vehicle-select');
            if (vehicleSelect) {
                vehicleSelect.value = options.vehicleType;
                updatePriceEstimate(vehicleSelect, true);
                validateField(vehicleSelect);
            }
            
            contextDiv.classList.remove('hidden');
            contextText.textContent = `✓ Selected: ${options.vehicleType}`;
            
            // Auto-set passengers based on vehicle capacity
            const fleetItem = FLEET_DATA.find(f => f.name === options.vehicleType);
            if (fleetItem) {
                const passengersField = document.getElementById('passengers-fleet');
                if (passengersField) {
                    passengersField.value = Math.min(fleetItem.max_capacity, 4);
                }
            }
            
            // Save the pre-filled data
            saveFormData('fleet');
            
            // Focus on first empty field
            setTimeout(() => {
                const pickupField = document.getElementById('pickup');
                if (pickupField && !pickupField.value) {
                    pickupField.focus();
                    }
            }, 100);
        }, 100);
    } else if (options.attractionName) {
        // Pre-fill from attraction selection - switch to attraction tab
        switchBookingTab('attraction');
        
        // Wait for tab switch to complete
        setTimeout(() => {
            // Ensure dropdown is populated
            populateAttractionDropdown();
            
            // Small delay to ensure DOM is updated
            setTimeout(() => {
                if (attractionInput) {
                    attractionInput.value = options.attractionName;
                }
                const dropoffSelect = document.getElementById('dropoff-attraction');
                if (dropoffSelect) {
                    dropoffSelect.value = options.attractionName;
                    // If value wasn't set, add the option
                    if (dropoffSelect.value !== options.attractionName) {
                        const option = document.createElement('option');
                        option.value = options.attractionName;
                        option.textContent = options.attractionName;
                        dropoffSelect.appendChild(option);
                        dropoffSelect.value = options.attractionName;
                    }
                }
                
                contextDiv.classList.remove('hidden');
                contextText.textContent = `🎯 Destination: ${options.attractionName}`;
                
                // Save the pre-filled data
                saveFormData('attraction');
                
                // Focus on first empty field
                setTimeout(() => {
                    const pickupField = document.getElementById('pickup-attraction');
                    if (pickupField && !pickupField.value) {
                        pickupField.focus();
                    }
                }, 100);
            }, 50);
        }, 150);
    }
    
    // Scroll to booking form
    const bookingSection = document.getElementById('booking');
    if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

/**
 * Handles the booking form submission.
 */
export async function handleBooking(event, db, isAuthReady, userId, addDoc, collection) {
    event.preventDefault();
    event.stopPropagation();
    
    const submitBtn = document.getElementById('submit-booking-btn');
    const originalText = submitBtn.textContent;
    
    // Determine which tab is active
    const isFleetTab = document.getElementById('tab-content-fleet').classList.contains('active');
    
    // Remove required attribute from fields in inactive tab to prevent browser validation errors
    const inactiveTabContent = isFleetTab 
        ? document.getElementById('tab-content-attraction')
        : document.getElementById('tab-content-fleet');
    
    if (inactiveTabContent) {
        const inactiveRequiredFields = inactiveTabContent.querySelectorAll('[required]');
        inactiveRequiredFields.forEach(field => {
            field.removeAttribute('required');
        });
    }
    
    // Validate all fields first
    const isValid = validateAllFields(isFleetTab);
    
    if (!isValid) {
        // Get location validation details for better error message
        const locationValidation = validateLocationFields(isFleetTab);
        
        // Restore required attributes
        if (inactiveTabContent) {
            const inactiveRequiredFields = inactiveTabContent.querySelectorAll('input[type="text"], input[type="date"], input[type="time"], input[type="number"], select');
            inactiveRequiredFields.forEach(field => {
                if (field.id.includes('pickup') || field.id.includes('dropoff') || 
                    field.id.includes('vehicle-select') || field.id.includes('date') || 
                    field.id.includes('time') || field.id.includes('passengers')) {
                    field.setAttribute('required', 'required');
                }
            });
        }
        
        // Show specific error message
        if (window.showToast) {
            const errorMsg = locationValidation.errorMessage || 'Please fill in all required fields correctly';
            window.showToast(errorMsg, 'error');
        }
        
        // Focus on first invalid field
        if (locationValidation.firstInvalidField) {
            setTimeout(() => {
                try {
                    locationValidation.firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    locationValidation.firstInvalidField.focus();
                } catch (e) {
                    console.warn('Could not focus on invalid field:', e);
                }
            }, 100);
        }
        
        return;
    }
    
    // Restore required attributes to inactive tab (for next time)
    if (inactiveTabContent) {
        const inactiveRequiredFields = inactiveTabContent.querySelectorAll('input[type="text"], input[type="date"], input[type="time"], input[type="number"], select');
        inactiveRequiredFields.forEach(field => {
            if (field.id.includes('pickup') || field.id.includes('dropoff') || 
                field.id.includes('vehicle-select') || field.id.includes('date') || 
                field.id.includes('time') || field.id.includes('passengers')) {
                field.setAttribute('required', 'required');
            }
        });
    }
    
    // Calculate price estimate for modal only
    const vehicleSelect = isFleetTab 
        ? document.getElementById('vehicle-select')
        : document.getElementById('vehicle-select-attraction');
    
    if (!vehicleSelect || !vehicleSelect.value) {
        // Show error if no vehicle selected
        if (window.showToast) {
            window.showToast('Please select a vehicle type', 'error');
        }
        return;
    }
    
    // Calculate price estimate for modal (declare at function scope)
    let estimatedPriceText = null;
    let estimatedDistance = null;
    let vehicle = null;
    let priceBreakdown = null;
    
    vehicle = FLEET_DATA.find(v => v.name === vehicleSelect.value);
    if (vehicle) {
        const pickupField = isFleetTab ? document.getElementById('pickup') : document.getElementById('pickup-attraction');
        const dropoffField = isFleetTab ? document.getElementById('dropoff-fleet') : document.getElementById('dropoff-attraction');
        
        // Get coordinates - try multiple methods
        let pickupLat, pickupLng, dropoffLat, dropoffLng;
        
        // Method 1: Check if field itself is the autocomplete element
        if (pickupField && pickupField.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT') {
            if (pickupField.dataset.lat) {
                pickupLat = parseFloat(pickupField.dataset.lat);
                pickupLng = parseFloat(pickupField.dataset.lng);
            }
        } else if (pickupField) {
            // Method 2: Check parent container for autocomplete element
            const pickupContainer = pickupField.closest('.relative') || pickupField.parentElement;
            const pickupElement = pickupContainer?.querySelector('gmp-place-autocomplete-element');
            if (pickupElement?.dataset.lat) {
                pickupLat = parseFloat(pickupElement.dataset.lat);
                pickupLng = parseFloat(pickupElement.dataset.lng);
            } else if (pickupField.dataset.lat) {
                pickupLat = parseFloat(pickupField.dataset.lat);
                pickupLng = parseFloat(pickupField.dataset.lng);
            }
        }
        
        // Method 1: Check if field itself is the autocomplete element
        if (dropoffField && dropoffField.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT') {
            if (dropoffField.dataset.lat) {
                dropoffLat = parseFloat(dropoffField.dataset.lat);
                dropoffLng = parseFloat(dropoffField.dataset.lng);
            }
        } else if (dropoffField) {
            // Method 2: Check parent container for autocomplete element
            const dropoffContainer = dropoffField.closest('.relative') || dropoffField.parentElement;
            const dropoffElement = dropoffContainer?.querySelector('gmp-place-autocomplete-element');
            if (dropoffElement?.dataset.lat) {
                dropoffLat = parseFloat(dropoffElement.dataset.lat);
                dropoffLng = parseFloat(dropoffElement.dataset.lng);
            } else if (dropoffField.dataset.lat) {
                dropoffLat = parseFloat(dropoffField.dataset.lat);
                dropoffLng = parseFloat(dropoffField.dataset.lng);
            }
        }
        
        // Calculate distance and price if coordinates available
        if (pickupLat && pickupLng && dropoffLat && dropoffLng) {
            const origin = `${pickupLat},${pickupLng}`;
            const destination = `${dropoffLat},${dropoffLng}`;
            
            let distance = null;
            try {
                distance = await calculateRoadDistance(origin, destination);
            } catch (error) {
                console.warn('Error calculating road distance:', error);
            }
            
            if (distance === null) {
                distance = calculateDistance(pickupLat, pickupLng, dropoffLat, dropoffLng);
                distance = distance * 1.2; // Add 20% buffer
            }
            
            if (distance) {
                estimatedDistance = Math.round(distance * 10) / 10;
                
                // Determine if it's local city or outstation based on distance
                const localCityMaxKms = vehicle.local_city?.max_kms || 80;
                const isLocalCity = estimatedDistance <= localCityMaxKms;
                
                // Get price per km based on rate type
                const pricePerKm = isLocalCity 
                    ? (vehicle.local_city?.additional_per_km || vehicle.price_per_km || 11)
                    : (vehicle.outstation?.additional_per_km || vehicle.price_per_km || 11);
                
                // Calculate total price: distance × price per km
                const totalPrice = Math.round(estimatedDistance * pricePerKm);
                
                // Create price breakdown
                const rateType = isLocalCity ? 'Local City' : 'Outstation';
                priceBreakdown = `${estimatedDistance.toFixed(1)} km × Rs. ${pricePerKm}/km = Rs. ${totalPrice.toLocaleString('en-IN')}/-`;
                
                estimatedPriceText = `₹${totalPrice.toLocaleString('en-IN')}${estimatedDistance ? ` (~${estimatedDistance} km)` : ''}`;
                
                // Store breakdown for display in modal
                vehicle._priceBreakdown = priceBreakdown;
                vehicle._pricePerKm = pricePerKm;
                vehicle._isLocalCity = isLocalCity;
                vehicle._totalPrice = totalPrice;
            }
        }
    }
    
    // Disable button and show loading
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    
    try {
        // Read values from the active tab
        // Use the same comprehensive field-finding logic as validation
        const pickupFieldId = isFleetTab ? 'pickup' : 'pickup-attraction';
        const dropoffFieldId = isFleetTab ? 'dropoff-fleet' : 'dropoff-attraction';
        
        const activeTabContent = isFleetTab 
            ? document.getElementById('tab-content-fleet')
            : document.getElementById('tab-content-attraction');
        
        // Find pickup field - check both original input and autocomplete element
        let pickupField = document.getElementById(pickupFieldId);
        
        // If found by ID, check if it's an autocomplete element or regular input
        if (pickupField) {
            // If it's already an autocomplete element, use it
            if (pickupField.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT') {
                // Good, we have the autocomplete element
            } else if (pickupField.tagName === 'INPUT') {
                // It's the original input - check if there's an autocomplete element that replaced it
                // The autocomplete might be in the same parent
                const parent = pickupField.parentElement;
                if (parent) {
                    const autocomplete = parent.querySelector('gmp-place-autocomplete-element');
                    if (autocomplete) {
                        pickupField = autocomplete;
                    }
                }
            }
        } else {
            // Not found by ID - search in active tab
            if (activeTabContent) {
                // Try to find in .relative container
                const pickupLabel = activeTabContent.querySelector(`label[for="${pickupFieldId}"]`);
                if (pickupLabel) {
                    let container = pickupLabel.nextElementSibling;
                    while (container && !container.classList.contains('relative')) {
                        container = container.nextElementSibling;
                    }
                    if (container) {
                        pickupField = container.querySelector('gmp-place-autocomplete-element') ||
                                     container.querySelector(`input#${pickupFieldId}`) ||
                                     container.querySelector('input[type="text"]');
                    }
                }
                
                // Fallback: find by position (first autocomplete or first text input)
                if (!pickupField) {
                    const allAutocomplete = Array.from(activeTabContent.querySelectorAll('gmp-place-autocomplete-element'));
                    if (allAutocomplete.length > 0) {
                        pickupField = allAutocomplete[0];
                    } else {
                        // Try to find original input that might still exist
                        const allInputs = Array.from(activeTabContent.querySelectorAll(`input#${pickupFieldId}, input[type="text"]`));
                        if (allInputs.length > 0) {
                            pickupField = allInputs.find(input => input.id === pickupFieldId) || allInputs[0];
                        }
                    }
                }
            }
        }
        
        // Find dropoff field
        let dropoffField = document.getElementById(dropoffFieldId);
        
        if (!isFleetTab) {
            // Attraction tab - dropoff is a select dropdown
            if (!dropoffField && activeTabContent) {
                dropoffField = activeTabContent.querySelector(`select#${dropoffFieldId}`);
            }
        } else {
            // Fleet tab - dropoff is an input or autocomplete
            if (dropoffField) {
                // Check if it's an autocomplete element or regular input (check multiple possible tag names)
                const isDropoffAutocomplete = dropoffField.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT' ||
                                              dropoffField.tagName === 'GMP-PLACE-AUTOCOMPLETE' ||
                                              dropoffField.tagName === 'GMP-PLACEAUTOCOMPLETE' ||
                                              dropoffField.tagName.toLowerCase().includes('gmp-place');
                
                if (isDropoffAutocomplete) {
                    // Good, we have the autocomplete element
                } else if (dropoffField.tagName === 'INPUT') {
                    // It's the original input - check if there's an autocomplete element
                    const parent = dropoffField.parentElement;
                    if (parent) {
                        const autocomplete = parent.querySelector('gmp-place-autocomplete-element');
                        if (autocomplete) {
                            dropoffField = autocomplete;
                        }
                    }
                }
            } else {
                // Not found by ID - search in active tab
                if (activeTabContent) {
                    const dropoffLabel = activeTabContent.querySelector(`label[for="${dropoffFieldId}"]`);
                    if (dropoffLabel) {
                        let nextElement = dropoffLabel.nextElementSibling;
                        while (nextElement && nextElement.tagName !== 'INPUT' && nextElement.tagName !== 'GMP-PLACEAUTOCOMPLETE-ELEMENT' && !nextElement.querySelector('gmp-place-autocomplete-element')) {
                            nextElement = nextElement.nextElementSibling;
                        }
                        if (nextElement) {
                            if (nextElement.tagName === 'INPUT' && nextElement.id === dropoffFieldId) {
                                dropoffField = nextElement;
                            } else if (nextElement.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT') {
                                dropoffField = nextElement;
                            } else if (nextElement.querySelector) {
                                dropoffField = nextElement.querySelector('gmp-place-autocomplete-element') ||
                                            nextElement.querySelector(`input#${dropoffFieldId}`);
                            }
                        }
                    }
                    
                    // Fallback: second autocomplete or second text input
                    if (!dropoffField) {
                        const allAutocomplete = Array.from(activeTabContent.querySelectorAll('gmp-place-autocomplete-element'));
                        if (allAutocomplete.length > 1) {
                            dropoffField = allAutocomplete[1];
                        } else {
                            // Try to find original input
                            const allInputs = Array.from(activeTabContent.querySelectorAll(`input#${dropoffFieldId}, input[type="text"]`));
                            if (allInputs.length > 1) {
                                dropoffField = allInputs.find(input => input.id === dropoffFieldId) || allInputs[1];
                            }
                        }
                    }
                }
            }
        }
        
        const dateField = isFleetTab 
            ? document.getElementById('date-fleet')
            : document.getElementById('date-attraction');
        const timeField = isFleetTab 
            ? document.getElementById('time-fleet')
            : document.getElementById('time-attraction');
        const passengersField = isFleetTab 
            ? document.getElementById('passengers-fleet')
            : document.getElementById('passengers-attraction');
        const vehicleSelectField = isFleetTab 
            ? document.getElementById('vehicle-select')
            : document.getElementById('vehicle-select-attraction');
        const vehicleTypeField = document.getElementById('vehicle-type');
        const attractionNameField = document.getElementById('attraction-name');
        
        // Get pickup value using the getFieldValue helper function
        let pickup = getFieldValue(pickupField);
        
        // If still empty, try to find by searching all inputs in active tab
        if (!pickup && activeTabContent) {
            // Search all inputs and autocomplete elements
            const allInputs = Array.from(activeTabContent.querySelectorAll('input[type="text"]'));
            const allAutocomplete = Array.from(activeTabContent.querySelectorAll('gmp-place-autocomplete-element'));
            
            // Try to find pickup by checking which input is near the pickup label
            const pickupLabel = activeTabContent.querySelector('label[for="pickup"], label[for="pickup-attraction"]');
            if (pickupLabel) {
                // Check inputs near this label
                for (const input of allInputs) {
                    if (input.id === pickupFieldId || input.id.includes('pickup')) {
                        pickup = input.value || '';
                        if (pickup) {
                            pickupField = input;
                            break;
                        }
                    }
                }
                
                // Check autocomplete elements
                if (!pickup && allAutocomplete.length > 0) {
                    // First autocomplete should be pickup
                    const firstAutocomplete = allAutocomplete[0];
                    pickup = getFieldValue(firstAutocomplete);
                    if (pickup) {
                        pickupField = firstAutocomplete;
                    }
                }
            }
        }
        
        // Get dropoff value using the getFieldValue helper function
        let dropoff = '';
        if (dropoffField) {
            if (dropoffField.tagName === 'SELECT') {
                dropoff = dropoffField.value || '';
            } else {
                dropoff = getFieldValue(dropoffField);
            }
        }
        
        // If still empty, try to find by searching all inputs in active tab
        if (!dropoff && activeTabContent) {
            if (!isFleetTab) {
                // For attraction tab, it's a select
                const selectField = activeTabContent.querySelector(`select#${dropoffFieldId}`);
                if (selectField) {
                    dropoff = selectField.value || '';
                    dropoffField = selectField;
                }
            } else {
                // For fleet tab, search inputs
                const allInputs = Array.from(activeTabContent.querySelectorAll('input[type="text"]'));
                const allAutocomplete = Array.from(activeTabContent.querySelectorAll('gmp-place-autocomplete-element'));
                
                const dropoffLabel = activeTabContent.querySelector('label[for="dropoff-fleet"]');
                if (dropoffLabel) {
                    // Check inputs near this label
                    for (const input of allInputs) {
                        if (input.id === dropoffFieldId) {
                            dropoff = input.value || '';
                            if (dropoff) {
                                dropoffField = input;
                                break;
                            }
                        }
                    }
                    
                    // Check autocomplete elements (second one should be dropoff)
                    if (!dropoff && allAutocomplete.length > 1) {
                        const secondAutocomplete = allAutocomplete[1];
                        dropoff = getFieldValue(secondAutocomplete);
                        if (dropoff) {
                            dropoffField = secondAutocomplete;
                        }
                    }
                }
            }
        }
        
        // Final fallback: if still empty, try reading from any input that appears to have a value
        // This handles cases where Google Maps autocomplete has set a value but we can't access it directly
        // IMPORTANT: Exclude date, time, and number inputs to avoid picking up wrong fields
        if (!pickup && activeTabContent) {
            // Look for any input near the pickup label that has visible text
            const pickupLabel = activeTabContent.querySelector('label[for="pickup"], label[for="pickup-attraction"]');
            if (pickupLabel) {
                // Check the next few siblings for inputs with values
                let current = pickupLabel.nextElementSibling;
                let attempts = 0;
                while (current && attempts < 5) {
                    // Check if this element or its children have an input with a value
                    // Only check text inputs, exclude date, time, number
                    const inputs = current.querySelectorAll ? current.querySelectorAll('input[type="text"]') : [];
                    for (const input of inputs) {
                        // Exclude date/time/number inputs and placeholders
                        if (input.type === 'text' && 
                            input.id !== 'date-fleet' && input.id !== 'date-attraction' &&
                            input.id !== 'time-fleet' && input.id !== 'time-attraction' &&
                            input.id !== 'passengers-fleet' && input.id !== 'passengers-attraction' &&
                            input.value && 
                            input.value.trim().length > 3 && 
                            !input.value.includes('e.g.,') &&
                            !input.value.match(/^\d{4}-\d{2}-\d{2}$/) && // Exclude date format
                            !input.value.match(/^\d{2}:\d{2}$/)) { // Exclude time format
                            pickup = input.value;
                            pickupField = input;
                            console.log('Booking - Found pickup value in fallback search:', pickup);
                            break;
                        }
                    }
                    if (pickup) break;
                    current = current.nextElementSibling;
                    attempts++;
                }
            }
        }
        
        if (!dropoff && activeTabContent) {
            const dropoffLabel = activeTabContent.querySelector('label[for="dropoff-fleet"], label[for="dropoff-attraction"]');
            if (dropoffLabel) {
                let current = dropoffLabel.nextElementSibling;
                let attempts = 0;
                while (current && attempts < 5) {
                    if (current.tagName === 'SELECT' && current.value) {
                        dropoff = current.value;
                        dropoffField = current;
                        console.log('Booking - Found dropoff value from select:', dropoff);
                        break;
                    }
                    // Only check text inputs, exclude date, time, number
                    const inputs = current.querySelectorAll ? current.querySelectorAll('input[type="text"]') : [];
                    for (const input of inputs) {
                        // Exclude date/time/number inputs and placeholders
                        if (input.type === 'text' && 
                            input.id !== 'date-fleet' && input.id !== 'date-attraction' &&
                            input.id !== 'time-fleet' && input.id !== 'time-attraction' &&
                            input.id !== 'passengers-fleet' && input.id !== 'passengers-attraction' &&
                            input.value && 
                            input.value.trim().length > 3 && 
                            !input.value.includes('e.g.,') &&
                            !input.value.match(/^\d{4}-\d{2}-\d{2}$/) && // Exclude date format
                            !input.value.match(/^\d{2}:\d{2}$/)) { // Exclude time format
                            dropoff = input.value;
                            dropoffField = input;
                            console.log('Booking - Found dropoff value in fallback search:', dropoff);
                            break;
                        }
                    }
                    if (dropoff) break;
                    current = current.nextElementSibling;
                    attempts++;
                }
            }
        }
        
        // Final attempt: Force read from shadow DOM right now (in case value changed)
        // Try multiple aggressive methods to extract the value
        const isPickupAutocomplete = pickupField && (
            pickupField.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT' ||
            pickupField.tagName === 'GMP-PLACE-AUTOCOMPLETE' ||
            pickupField.tagName === 'GMP-PLACEAUTOCOMPLETE' ||
            pickupField.tagName.toLowerCase().includes('gmp-place') ||
            pickupField.id === 'pickup' || pickupField.id === 'pickup-attraction'
        );
        
        if (!pickup && isPickupAutocomplete) {
            try {
                // Method 0: Try Google Maps API's getValue method first (most reliable)
                if (typeof pickupField.getValue === 'function') {
                    try {
                        const apiValue = pickupField.getValue();
                        if (apiValue && apiValue.trim() && apiValue.length > 2) {
                            pickup = apiValue;
                            pickupField.dataset.placeValue = pickup;
                            console.log('Booking - Final attempt (getValue API) found pickup value:', pickup);
                        }
                    } catch (e) {
                        console.warn('Booking - getValue() failed for pickup:', e);
                    }
                }
                
                // Method 1: Try shadow DOM with all possible selectors
                if (!pickup) {
                    const shadowRoot = pickupField.shadowRoot;
                    if (shadowRoot) {
                        // Try all possible ways to get the value
                        const allInputs = shadowRoot.querySelectorAll('input, [contenteditable], [role="textbox"], textarea');
                        for (const input of allInputs) {
                            if (input.value && input.value.trim() && input.value.length > 2) {
                                pickup = input.value;
                                pickupField.dataset.placeValue = pickup;
                                console.log('Booking - Final attempt (shadow DOM) found pickup value:', pickup);
                                break;
                            }
                        }
                        
                        // Method 2: Try to read from any element with text content
                        if (!pickup) {
                            const allElements = shadowRoot.querySelectorAll('*');
                            for (const el of allElements) {
                                // Check if element has visible text that looks like an address
                                const text = el.textContent || el.innerText || '';
                                if (text.trim().length > 5 && 
                                    (text.includes(',') || text.includes('India') || text.match(/\d{5}/))) {
                                    pickup = text.trim();
                                    pickupField.dataset.placeValue = pickup;
                                    console.log('Booking - Final attempt (text content) found pickup value:', pickup);
                                    break;
                                }
                            }
                        }
                        
                        // Method 3: Try nested shadow DOMs
                        if (!pickup) {
                            const allElements = shadowRoot.querySelectorAll('*');
                            for (const el of allElements) {
                                if (el.shadowRoot) {
                                    const nestedInputs = el.shadowRoot.querySelectorAll('input, [contenteditable]');
                                    for (const nestedInput of nestedInputs) {
                                        if (nestedInput.value && nestedInput.value.trim() && nestedInput.value.length > 2) {
                                            pickup = nestedInput.value;
                                            pickupField.dataset.placeValue = pickup;
                                            console.log('Booking - Final attempt (nested shadow) found pickup value:', pickup);
                                            break;
                                        }
                                    }
                                    if (pickup) break;
                                }
                            }
                        }
                    }
                }
                
                // Method 4: Try to trigger focus/blur to make value accessible
                if (!pickup) {
                    try {
                        pickupField.focus();
                        setTimeout(() => {
                            pickupField.blur();
                            const shadowRoot = pickupField.shadowRoot;
                            if (shadowRoot) {
                                const input = shadowRoot.querySelector('input');
                                if (input && input.value && input.value.trim() && input.value.length > 2) {
                                    pickup = input.value;
                                    pickupField.dataset.placeValue = pickup;
                                    console.log('Booking - Final attempt (focus/blur) found pickup value:', pickup);
                                }
                            }
                        }, 50);
                    } catch (e) {
                        // Focus/blur might not work
                    }
                }
            } catch (e) {
                console.warn('Booking - Final attempt for pickup failed:', e);
            }
        }
        
        const isDropoffAutocomplete = dropoffField && (
            dropoffField.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT' ||
            dropoffField.tagName === 'GMP-PLACE-AUTOCOMPLETE' ||
            dropoffField.tagName === 'GMP-PLACEAUTOCOMPLETE' ||
            dropoffField.tagName.toLowerCase().includes('gmp-place') ||
            dropoffField.id === 'dropoff-fleet' || dropoffField.id === 'dropoff-attraction'
        );
        
        if (!dropoff && isDropoffAutocomplete) {
            try {
                // Method 0: Try Google Maps API's getValue method first (most reliable)
                if (typeof dropoffField.getValue === 'function') {
                    try {
                        const apiValue = dropoffField.getValue();
                        if (apiValue && apiValue.trim() && apiValue.length > 2) {
                            dropoff = apiValue;
                            dropoffField.dataset.placeValue = dropoff;
                            console.log('Booking - Final attempt (getValue API) found dropoff value:', dropoff);
                        }
                    } catch (e) {
                        console.warn('Booking - getValue() failed for dropoff:', e);
                    }
                }
                
                // Method 1: Try shadow DOM with all possible selectors
                if (!dropoff) {
                    const shadowRoot = dropoffField.shadowRoot;
                    if (shadowRoot) {
                        // Try all possible ways to get the value
                        const allInputs = shadowRoot.querySelectorAll('input, [contenteditable], [role="textbox"], textarea');
                        for (const input of allInputs) {
                            if (input.value && input.value.trim() && input.value.length > 2) {
                                dropoff = input.value;
                                dropoffField.dataset.placeValue = dropoff;
                                console.log('Booking - Final attempt (shadow DOM) found dropoff value:', dropoff);
                                break;
                            }
                        }
                        
                        // Method 2: Try to read from any element with text content
                        if (!dropoff) {
                            const allElements = shadowRoot.querySelectorAll('*');
                            for (const el of allElements) {
                                // Check if element has visible text that looks like an address
                                const text = el.textContent || el.innerText || '';
                                if (text.trim().length > 5 && 
                                    (text.includes(',') || text.includes('India') || text.match(/\d{5}/))) {
                                    dropoff = text.trim();
                                    dropoffField.dataset.placeValue = dropoff;
                                    console.log('Booking - Final attempt (text content) found dropoff value:', dropoff);
                                    break;
                                }
                            }
                        }
                        
                        // Method 3: Try nested shadow DOMs
                        if (!dropoff) {
                            const allElements = shadowRoot.querySelectorAll('*');
                            for (const el of allElements) {
                                if (el.shadowRoot) {
                                    const nestedInputs = el.shadowRoot.querySelectorAll('input, [contenteditable]');
                                    for (const nestedInput of nestedInputs) {
                                        if (nestedInput.value && nestedInput.value.trim() && nestedInput.value.length > 2) {
                                            dropoff = nestedInput.value;
                                            dropoffField.dataset.placeValue = dropoff;
                                            console.log('Booking - Final attempt (nested shadow) found dropoff value:', dropoff);
                                            break;
                                        }
                                    }
                                    if (dropoff) break;
                                }
                            }
                        }
                    }
                }
                
                // Method 4: Try to trigger focus/blur to make value accessible
                if (!dropoff) {
                    try {
                        dropoffField.focus();
                        setTimeout(() => {
                            dropoffField.blur();
                            const shadowRoot = dropoffField.shadowRoot;
                            if (shadowRoot) {
                                const input = shadowRoot.querySelector('input');
                                if (input && input.value && input.value.trim() && input.value.length > 2) {
                                    dropoff = input.value;
                                    dropoffField.dataset.placeValue = dropoff;
                                    console.log('Booking - Final attempt (focus/blur) found dropoff value:', dropoff);
                                }
                            }
                        }, 50);
                    } catch (e) {
                        // Focus/blur might not work
                    }
                }
            } catch (e) {
                console.warn('Booking - Final attempt for dropoff failed:', e);
            }
        }
        
        console.log('Booking - Final pickup field:', pickupField);
        console.log('Booking - Final pickup value:', pickup);
        console.log('Booking - Final dropoff field:', dropoffField);
        console.log('Booking - Final dropoff value:', dropoff);
        
        const date = dateField?.value || '';
        const time = timeField?.value || '';
        const passengers = parseInt(passengersField?.value || '0') || 0;
        const vehicleType = vehicleTypeField?.value || vehicleSelectField?.value || 'Not specified';
        const attractionName = isFleetTab 
            ? (attractionNameField?.value || '')
            : (attractionNameField?.value || dropoff || '');

        const bookingDetails = {
            pickup,
            dropoff,
            date,
            time,
            passengers,
            vehicleType: vehicleType || 'Not specified',
            attractionName: attractionName || '',
            timestamp: new Date().toISOString(),
            status: 'pending'
        };
        
        console.log('Booking Request Submitted:', bookingDetails);
        
        // Save to Firebase if available
        if (db && isAuthReady && userId && userId !== 'loading' && addDoc && collection) {
            try {
                await addDoc(collection(db, 'bookings'), {
                    ...bookingDetails,
                    userId: userId,
                    createdAt: new Date()
                });
                console.log('Booking saved to Firebase');
            } catch (firebaseError) {
                console.error('Firebase save error:', firebaseError);
                // Continue even if Firebase fails
            }
        }
        
        // Format date for display
        const dateObj = new Date(date);
        const formattedDate = dateObj.toLocaleDateString('en-IN', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        
        // Create confirmation message with better organization - side by side layout
        let message = `<div style="line-height: 1.6;">`;
        message += `<p style="margin-bottom: 1.5rem; font-size: 1rem;">Thank you for your booking request!</p>`;
        
        // Two columns: Booking Details and Price Estimate side by side
        message += `<div style="display: grid; grid-template-columns: 1fr 1.5fr; gap: 1.5rem; margin-bottom: 1.5rem;">`;
        
        // Left Column: Booking Details Section
        message += `<div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">`;
        message += `<h3 style="margin: 0 0 0.75rem 0; font-size: 0.9rem; font-weight: 600; color: #333;">Booking Details</h3>`;
        message += `<div style="display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.875rem;">`;
        message += `<div><strong>📅 Date:</strong> ${formattedDate}</div>`;
        message += `<div><strong>⏰ Time:</strong> ${time}</div>`;
        message += `<div><strong>👥 Passengers:</strong> ${passengers}</div>`;
        message += `<div><strong>📍 From:</strong> ${pickup || 'Not specified'}</div>`;
        message += `<div><strong>🎯 To:</strong> ${dropoff || 'Not specified'}</div>`;
        if (vehicleType) {
            message += `<div><strong>🚗 Vehicle:</strong> ${vehicleType}</div>`;
        }
        if (attractionName) {
            message += `<div><strong>🏞️ Attraction:</strong> ${attractionName}</div>`;
        }
        message += `</div></div>`;
        
        // Right Column: Estimated Total Price Section
        if (vehicle && estimatedPriceText) {
            message += `<div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">`;
            message += `<h3 style="margin: 0 0 0.75rem 0; font-size: 0.9rem; font-weight: 600; color: #333;">💰 Estimated Total Price</h3>`;
            
            // Total Price Display
            message += `<div style="background: #e7f3ff; padding: 0.75rem; border-radius: 6px; margin-bottom: 0.75rem;">`;
            message += `<div style="font-size: 1.2rem; font-weight: 700; color: #0066cc; margin-bottom: 0.5rem;">${estimatedPriceText}</div>`;
            
            // Price Breakdown
            if (vehicle._priceBreakdown) {
                const rateType = vehicle._isLocalCity ? 'Local City' : 'Outstation';
                message += `<div style="font-size: 0.8rem; color: #495057; margin-bottom: 0.5rem;">`;
                message += `<div style="font-weight: 600; margin-bottom: 0.25rem;">Rate Type: ${rateType} (Rs. ${vehicle._pricePerKm}/km)</div>`;
                message += `<div style="line-height: 1.6; margin-top: 0.25rem;">${vehicle._priceBreakdown}</div>`;
                message += `</div>`;
            }
            
            message += `<div style="font-size: 0.75rem; color: #6c757d; font-style: italic; margin-top: 0.5rem;">*Price calculated based on ${estimatedDistance || 'estimated'} km distance. Final price may vary based on actual route.</div>`;
            message += `</div>`;
            message += `</div>`;
        } else if (vehicle) {
            message += `<div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">`;
            message += `<h3 style="margin: 0 0 0.75rem 0; font-size: 0.9rem; font-weight: 600; color: #333;">💰 Estimated Total Price</h3>`;
            message += `<div style="background: #fff3cd; padding: 0.75rem; border-radius: 6px;">`;
            message += `<div style="font-size: 0.8rem; color: #856404;">*Distance calculation unavailable. Final price will be calculated based on actual distance and route.</div>`;
            message += `</div>`;
            message += `</div>`;
        } else {
            message += `<div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">`;
            message += `<p style="font-size: 0.875rem; color: #6c757d;">Price information not available.</p>`;
            message += `</div>`;
        }
        
        message += `</div>`; // Close two-column grid
        
        // Footer message
        message += `<p style="margin-top: 1.5rem; margin-bottom: 0; font-size: 0.875rem; color: #495057; text-align: center;">📱 We will contact you shortly to confirm your booking and provide a quote.</p>`;
        message += `</div>`;
    
        showModal(
            "✅ Booking Request Received!",
            message
        );

        // Show toast notification
        showToast('Booking request submitted successfully!', 'success');

        // Reset form
        const bookingForm = document.getElementById('booking-form');
        if (bookingForm) bookingForm.reset();
        const contextDiv = document.getElementById('booking-context');
        if (contextDiv) contextDiv.classList.add('hidden');
        setupInitialDateTime();
        
        // Clear saved form data
        localStorage.removeItem('bookingFormData');
        
        // Reset to fleet tab after submission
        switchBookingTab('fleet');
        
        // Hide price estimates
        const priceEstimateFleet = document.getElementById('price-estimate-fleet');
        if (priceEstimateFleet) priceEstimateFleet.classList.remove('show');
        const priceEstimateAttraction = document.getElementById('price-estimate-attraction');
        if (priceEstimateAttraction) priceEstimateAttraction.classList.remove('show');
        
    } catch (error) {
        console.error('Booking error:', error);
        showModal(
            "⚠️ Error",
            "There was an error processing your booking. Please try again or contact us directly."
        );
    } finally {
        // Re-enable button
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

/**
 * Sets up initial date and time values for booking forms
 */
export function setupInitialDateTime() {
    const now = new Date();

    // Format date YYYY-MM-DD
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateValue = `${year}-${month}-${day}`;
    const dateMin = `${year}-${month}-${day}`; // Prevent past dates

    // Format time HH:MM (set to current hour + 1)
    const hour = String(now.getHours() + 1).padStart(2, '0');
    const minute = '00';
    const timeValue = `${hour}:${minute}`;

    // Set for fleet tab
    const dateFleet = document.getElementById('date-fleet');
    const timeFleet = document.getElementById('time-fleet');
    if (dateFleet) {
        dateFleet.value = dateValue;
        dateFleet.min = dateMin;
    }
    if (timeFleet) {
        timeFleet.value = timeValue;
    }

    // Set for attraction tab
    const dateAttraction = document.getElementById('date-attraction');
    const timeAttraction = document.getElementById('time-attraction');
    if (dateAttraction) {
        dateAttraction.value = dateValue;
        dateAttraction.min = dateMin;
    }
    if (timeAttraction) {
        timeAttraction.value = timeValue;
    }
}

