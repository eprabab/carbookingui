// Utils module - Utility functions (modals, toasts, location autocomplete, FAQ, etc.)
import { COMMON_LOCATIONS } from './data.js';

// Modal management
export function closeModal() {
    const modal = document.getElementById('message-modal');
    const content = document.getElementById('modal-content');
    modal.classList.add('hidden', 'opacity-0');
    content.classList.remove('scale-100', 'opacity-100');
    content.classList.add('scale-95', 'opacity-0');
}

export function showModal(title, body) {
    const modal = document.getElementById('message-modal');
    const content = document.getElementById('modal-content');
    document.getElementById('modal-title').textContent = title;
    const modalBody = document.getElementById('modal-body');
    
    // Check if body contains HTML tags
    if (body && body.includes('<')) {
        modalBody.innerHTML = body;
    } else {
        modalBody.textContent = body;
    }

    modal.classList.remove('hidden', 'opacity-0');
    content.classList.remove('scale-95', 'opacity-0');
    modal.classList.add('opacity-100');
    content.classList.add('scale-100', 'opacity-100');
}

// Toast notifications
export function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || icons.info}</span>
        <span>${message}</span>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Location autocomplete
export function showLocationSuggestions(input, suggestionsId) {
    const value = input.value.toLowerCase().trim();
    const suggestionsDiv = document.getElementById(suggestionsId);
    
    if (!value) {
        suggestionsDiv.classList.remove('show');
        return;
    }
    
    const filtered = COMMON_LOCATIONS.filter(loc => 
        loc.toLowerCase().includes(value)
    ).slice(0, 5);
    
    if (filtered.length === 0) {
        suggestionsDiv.classList.remove('show');
        return;
    }
    
    suggestionsDiv.innerHTML = filtered.map(loc => 
        `<div class="autocomplete-item" onclick="selectLocation('${loc}', '${input.id}', '${suggestionsId}')">${loc}</div>`
    ).join('');
    suggestionsDiv.classList.add('show');
}

export function hideLocationSuggestions(suggestionsId) {
    const suggestionsDiv = document.getElementById(suggestionsId);
    if (suggestionsDiv) {
        suggestionsDiv.classList.remove('show');
    }
}

export function selectLocation(location, inputId, suggestionsId) {
    document.getElementById(inputId).value = location;
    hideLocationSuggestions(suggestionsId);
    // Note: validateField needs to be imported from forms.js or defined here
    const field = document.getElementById(inputId);
    if (field && window.validateField) {
        window.validateField(field);
    }
}

// FAQ toggle
export function toggleFAQ(element) {
    const faqItem = element.closest('.faq-item');
    const isActive = faqItem.classList.contains('active');
    
    // Close all FAQ items
    document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Open clicked item if it wasn't active
    if (!isActive) {
        faqItem.classList.add('active');
    }
}

// Mobile menu
export function toggleMenu() {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
}

export function closeMenu() {
    const menu = document.getElementById('mobile-menu');
    if (!menu.classList.contains('hidden')) {
        menu.classList.add('hidden');
    }
}

export function setupMobileMenuClose() {
    document.addEventListener('click', (e) => {
        const menu = document.getElementById('mobile-menu');
        const menuButton = document.getElementById('menu-button');
        
        if (menu && !menu.classList.contains('hidden')) {
            if (!menu.contains(e.target) && !menuButton.contains(e.target)) {
                menu.classList.add('hidden');
            }
        }
    });
}

// Scroll to top
export function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

export function handleScrollToTop() {
    const scrollButton = document.querySelector('.scroll-to-top');
    if (window.scrollY > 300) {
        scrollButton.classList.add('visible');
    } else {
        scrollButton.classList.remove('visible');
    }
}

// Section animations
export function initSectionAnimations() {
    const sections = document.querySelectorAll('section');
    const heroSection = document.getElementById('hero');
    
    // Make hero section visible immediately
    if (heroSection) {
        heroSection.classList.add('visible');
    }

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        if (section !== heroSection) {
            observer.observe(section);
        }
    });
}

// Itinerary modal
export function openItineraryModal() {
    const modal = document.getElementById('itinerary-modal');
    if (modal) {
        modal.classList.remove('hidden');
        setTimeout(() => {
            const content = document.getElementById('itinerary-modal-content');
            if (content) {
                content.classList.remove('scale-95', 'opacity-0');
                content.classList.add('scale-100', 'opacity-100');
            }
        }, 10);
        
        // Add ESC key listener to close modal
        const handleEscKey = (event) => {
            if (event.key === 'Escape' || event.keyCode === 27) {
                closeItineraryModal();
            }
        };
        document.addEventListener('keydown', handleEscKey);
        // Store the handler on the modal for cleanup
        modal._escKeyHandler = handleEscKey;
    }
}

export function closeItineraryModal() {
    const modal = document.getElementById('itinerary-modal');
    const content = document.getElementById('itinerary-modal-content');
    
    if (!modal) return;
    
    // Remove ESC key listener
    if (modal._escKeyHandler) {
        document.removeEventListener('keydown', modal._escKeyHandler);
        delete modal._escKeyHandler;
    }
    
    if (content) {
        content.classList.remove('scale-100', 'opacity-100');
        content.classList.add('scale-95', 'opacity-0');
    }
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// TTS Guide (placeholder - implement if needed)
export function playTTSGuide(script, button) {
    // Placeholder implementation
    console.log('TTS Guide:', script);
    if (button) {
        button.textContent = 'Playing...';
        setTimeout(() => {
            button.textContent = 'Listen to Guide ✨';
        }, 2000);
    }
}

// Generate Itinerary
export async function generateItinerary(event) {
    event.preventDefault();
    
    // Get form values
    const duration = parseInt(document.getElementById('trip-duration')?.value || '2');
    const groupSize = parseInt(document.getElementById('group-size')?.value || '4');
    const interest = document.getElementById('trip-interest')?.value || 'Nature & Views';
    
    // Show loading state
    const loadingDiv = document.getElementById('itinerary-loading');
    const generateBtn = document.getElementById('generate-btn');
    if (loadingDiv) loadingDiv.classList.remove('hidden');
    if (generateBtn) {
        generateBtn.disabled = true;
        generateBtn.textContent = 'Generating...';
    }
    
    // Import ATTRACTION_DATA dynamically
    const { ATTRACTION_DATA } = await import('./data.js');
    
    // Filter attractions based on interest
    let selectedAttractions = [];
    const interestMap = {
        'Nature & Views': ['doddabetta', 'pykara', 'avalanche', 'emerald-lake', 'kalhatti-falls', 'needle', 'dolphins-nose'],
        'History & Tea': ['tea', 'nilgiri-railway', 'botanical', 'rose-garden'],
        'Adventure & Photography': ['doddabetta', 'pykara', 'kalhatti-falls', 'dolphins-nose', 'needle', 'mudumalai'],
        'Relaxation & Gardens': ['botanical', 'rose-garden', 'lake', 'sims-park', 'emerald-lake', 'avalanche']
    };
    
    const attractionIds = interestMap[interest] || interestMap['Nature & Views'];
    selectedAttractions = ATTRACTION_DATA.filter(attr => attractionIds.includes(attr.id));
    
    // Select attractions based on duration
    const attractionsPerDay = duration === 1 ? 4 : duration === 2 ? 6 : 8;
    const totalAttractions = Math.min(attractionsPerDay * duration, selectedAttractions.length);
    selectedAttractions = selectedAttractions.slice(0, totalAttractions);
    
    // Determine vehicle type based on group size
    let vehicleType = 'Compact Sedan';
    if (groupSize >= 8) vehicleType = 'Tempo Traveller';
    else if (groupSize >= 5) vehicleType = 'Comfort SUV/MUV';
    else if (groupSize >= 4) vehicleType = 'Comfort SUV/MUV';
    else vehicleType = 'Compact Sedan';
    
    // Generate itinerary HTML
    let itineraryHTML = `
        <div class="mb-6 p-4 bg-blue-50 rounded-lg border-l-4 border-primary-blue">
            <h3 class="text-xl font-bold text-gray-900 mb-2">Trip Summary</h3>
            <div class="grid grid-cols-2 gap-4 text-sm">
                <div><strong>Duration:</strong> ${duration} Day${duration > 1 ? 's' : ''}</div>
                <div><strong>Group Size:</strong> ${groupSize} ${groupSize === 1 ? 'Person' : 'People'}</div>
                <div><strong>Interest:</strong> ${interest}</div>
                <div><strong>Vehicle:</strong> ${vehicleType}</div>
            </div>
        </div>
        
        <div class="space-y-6">
    `;
    
    // Group attractions by day
    const attractionsPerDayCount = Math.ceil(selectedAttractions.length / duration);
    for (let day = 1; day <= duration; day++) {
        const startIdx = (day - 1) * attractionsPerDayCount;
        const endIdx = Math.min(startIdx + attractionsPerDayCount, selectedAttractions.length);
        const dayAttractions = selectedAttractions.slice(startIdx, endIdx);
        
        if (dayAttractions.length === 0) continue;
        
        itineraryHTML += `
            <div class="border-l-4 border-primary-green pl-4 pb-4">
                <h3 class="text-2xl font-bold text-primary-blue mb-3">Day ${day}</h3>
                <div class="space-y-4">
        `;
        
        dayAttractions.forEach((attr, idx) => {
            itineraryHTML += `
                    <div class="bg-gray-50 p-4 rounded-lg">
                        <h4 class="text-lg font-semibold text-gray-900 mb-2">${idx + 1}. ${attr.title}</h4>
                        <p class="text-gray-700 text-sm mb-2">${attr.summary}</p>
                        <ul class="text-xs text-gray-600 space-y-1">
                            ${attr.highlights.slice(0, 2).map(h => `<li>• ${h}</li>`).join('')}
                        </ul>
                    </div>
            `;
        });
        
        itineraryHTML += `
                </div>
            </div>
        `;
    }
    
    itineraryHTML += `
        </div>
        
        <div class="mt-8 p-4 bg-green-50 rounded-lg border-l-4 border-primary-green">
            <h3 class="text-lg font-bold text-gray-900 mb-2">Recommended Vehicle</h3>
            <p class="text-gray-700">${vehicleType} - Perfect for ${groupSize} ${groupSize === 1 ? 'person' : 'people'}</p>
        </div>
        
        <button onclick='closeItineraryModal(); prefillBookingForm({ vehicleType: ${JSON.stringify(vehicleType)}, groupSize: ${groupSize} });' class="w-full btn-primary text-white py-3 rounded-lg font-semibold block text-center mt-6">
            Book This Itinerary
        </button>
    `;
    
    // Hide loading, show result
    setTimeout(() => {
        if (loadingDiv) loadingDiv.classList.add('hidden');
        if (generateBtn) {
            generateBtn.disabled = false;
            generateBtn.textContent = 'Generate Personalized Itinerary ✨';
        }
        
        // Update modal content
        const contentDiv = document.getElementById('itinerary-content');
        if (contentDiv) {
            contentDiv.innerHTML = itineraryHTML;
        }
        
        // Open modal
        openItineraryModal();
    }, 1000); // Simulate processing time
}

// Generate Vehicle Recommendation
export async function generateVehicleRecommendation(event) {
    event.preventDefault();
    
    // Get form values
    const groupSize = parseInt(document.getElementById('recommend-group-size')?.value || '4');
    const luggage = document.getElementById('recommend-luggage')?.value || 'light';
    const tripType = document.getElementById('recommend-trip-type')?.value || 'local';
    
    // Show loading state
    const loadingDiv = document.getElementById('recommendation-loading');
    const recommendBtn = document.getElementById('recommend-btn');
    if (loadingDiv) loadingDiv.classList.remove('hidden');
    if (recommendBtn) {
        recommendBtn.disabled = true;
        recommendBtn.textContent = 'Finding Match...';
    }
    
    // Import FLEET_DATA dynamically
    const { FLEET_DATA } = await import('./data.js');
    
    // Determine recommended vehicle based on criteria
    let recommendedVehicle = null;
    let reasons = [];
    
    // Logic for vehicle recommendation
    if (groupSize >= 8 || tripType === 'group') {
        recommendedVehicle = FLEET_DATA.find(f => f.name === 'Tempo Traveller');
        reasons.push(`Perfect for ${groupSize} people`);
        reasons.push('Ideal for group excursions');
        reasons.push('Spacious luggage capacity');
    } else if (tripType === 'luxury' && groupSize <= 7) {
        recommendedVehicle = FLEET_DATA.find(f => f.name === 'Premium SUV');
        reasons.push('Luxury experience');
        reasons.push(`Comfortable for ${groupSize} people`);
        reasons.push('Premium features and comfort');
    } else if (groupSize >= 5 || luggage === 'heavy') {
        recommendedVehicle = FLEET_DATA.find(f => f.name === 'Comfort SUV/MUV');
        reasons.push(`Spacious for ${groupSize} people`);
        reasons.push('Ample luggage space');
        reasons.push('Great for family tours');
    } else if (groupSize <= 4 && luggage === 'light' && tripType === 'local') {
        recommendedVehicle = FLEET_DATA.find(f => f.name === 'Compact Sedan');
        reasons.push(`Perfect for ${groupSize} people`);
        reasons.push('Economical for local sightseeing');
        reasons.push('Easy to navigate');
    } else {
        // Default to Comfort SUV/MUV
        recommendedVehicle = FLEET_DATA.find(f => f.name === 'Comfort SUV/MUV');
        reasons.push(`Comfortable for ${groupSize} people`);
        reasons.push('Balanced comfort and price');
        reasons.push('Versatile for various trip types');
    }
    
    // Fallback if vehicle not found
    if (!recommendedVehicle) {
        recommendedVehicle = FLEET_DATA[0];
    }
    
    // Generate recommendation HTML
    const recommendationHTML = `
        <div class="mb-6 p-6 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl border-l-4 border-primary-blue">
            <h3 class="text-2xl font-bold text-gray-900 mb-4">Recommended Vehicle</h3>
            <div class="bg-white p-6 rounded-lg shadow-md">
                <h4 class="text-3xl font-extrabold text-primary-blue mb-2">${recommendedVehicle.name}</h4>
                <p class="text-gray-600 mb-4">${recommendedVehicle.model_examples}</p>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div class="bg-gray-50 p-3 rounded-lg">
                        <div class="text-sm text-gray-600">Seating</div>
                        <div class="text-xl font-bold text-primary-blue">${recommendedVehicle.max_capacity} People</div>
                    </div>
                    <div class="bg-gray-50 p-3 rounded-lg">
                        <div class="text-sm text-gray-600">Luggage</div>
                        <div class="text-lg font-semibold text-gray-700">${recommendedVehicle.luggage_capacity}</div>
                    </div>
                    <div class="bg-gray-50 p-3 rounded-lg">
                        <div class="text-sm text-gray-600">Starting Price</div>
                        <div class="text-xl font-bold text-primary-green">${recommendedVehicle.starting_price_4hr}</div>
                        <div class="text-xs text-gray-500">for 4 hours</div>
                    </div>
                </div>
                
                <div class="mb-4">
                    <h5 class="font-semibold text-gray-900 mb-2">Why this vehicle?</h5>
                    <ul class="space-y-1">
                        ${reasons.map(reason => `<li class="text-gray-700 flex items-start">
                            <svg class="w-5 h-5 text-primary-green mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                            ${reason}
                        </li>`).join('')}
                    </ul>
                </div>
                
                <div class="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-400 mb-4">
                    <p class="text-sm text-gray-700"><strong>Best For:</strong> ${recommendedVehicle.best_for}</p>
                </div>
                
                <button onclick='closeVehicleRecommendationModal(); openFleetModal(${FLEET_DATA.findIndex(f => f.name === recommendedVehicle.name)});' class="w-full btn-primary text-white py-3 rounded-lg font-semibold mb-3">
                    View Details
                </button>
                
                <button onclick='closeVehicleRecommendationModal(); prefillBookingForm({ vehicleType: ${JSON.stringify(recommendedVehicle.name)} });' class="w-full btn-attraction text-white py-3 rounded-lg font-semibold">
                    Book This Vehicle
                </button>
            </div>
        </div>
        
        <div class="p-4 bg-gray-50 rounded-lg">
            <h5 class="font-semibold text-gray-900 mb-2">Other Options</h5>
            <div class="space-y-2 text-sm">
                ${FLEET_DATA.filter(f => f.name !== recommendedVehicle.name).map(f => `
                    <div class="flex justify-between items-center p-2 bg-white rounded">
                        <span class="font-medium">${f.name}</span>
                        <span class="text-primary-blue">${f.starting_price_4hr}/4hr</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    // Hide loading, show result
    setTimeout(() => {
        if (loadingDiv) loadingDiv.classList.add('hidden');
        if (recommendBtn) {
            recommendBtn.disabled = false;
            recommendBtn.textContent = 'Get Vehicle Recommendation ✨';
        }
        
        // Create or update modal
        let modal = document.getElementById('vehicle-recommendation-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'vehicle-recommendation-modal';
            modal.className = 'fixed inset-0 bg-gray-900 bg-opacity-75 z-50 hidden overflow-y-auto';
            modal.innerHTML = `
                <div class="flex items-center justify-center min-h-screen p-4">
                    <div class="modal-content-area bg-white rounded-xl shadow-2xl p-6 md:p-10 w-full max-w-3xl max-h-[95vh] transform transition-all duration-300 scale-95 opacity-0 overflow-y-auto" id="vehicle-recommendation-modal-content">
                        <button onclick="closeVehicleRecommendationModal()" class="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition z-10">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                        <div id="vehicle-recommendation-content" class="relative">
                            <!-- Content will be inserted here -->
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }
        
        // Update modal content
        const contentDiv = document.getElementById('vehicle-recommendation-content');
        if (contentDiv) {
            contentDiv.innerHTML = `
                <h2 class="text-3xl font-extrabold text-primary-blue mb-6">Your Vehicle Recommendation ✨</h2>
                ${recommendationHTML}
            `;
        }
        
        // Open modal
        openVehicleRecommendationModal();
    }, 800); // Simulate processing time
}

// Vehicle Recommendation Modal Functions
export function openVehicleRecommendationModal() {
    const modal = document.getElementById('vehicle-recommendation-modal');
    if (modal) {
        modal.classList.remove('hidden');
        setTimeout(() => {
            const content = document.getElementById('vehicle-recommendation-modal-content');
            if (content) {
                content.classList.remove('scale-95', 'opacity-0');
                content.classList.add('scale-100', 'opacity-100');
            }
        }, 10);
        
        // Add ESC key listener
        const handleEscKey = (event) => {
            if (event.key === 'Escape' || event.keyCode === 27) {
                closeVehicleRecommendationModal();
            }
        };
        document.addEventListener('keydown', handleEscKey);
        modal._escKeyHandler = handleEscKey;
    }
}

export function closeVehicleRecommendationModal() {
    const modal = document.getElementById('vehicle-recommendation-modal');
    const content = document.getElementById('vehicle-recommendation-modal-content');
    
    if (!modal) return;
    
    // Remove ESC key listener
    if (modal._escKeyHandler) {
        document.removeEventListener('keydown', modal._escKeyHandler);
        delete modal._escKeyHandler;
    }
    
    if (content) {
        content.classList.remove('scale-100', 'opacity-100');
        content.classList.add('scale-95', 'opacity-0');
    }
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Google Maps Places Autocomplete
let googleMapsAutocomplete = null;

export function initGoogleMaps() {
    // Check if Google Maps is loaded
    if (typeof google === 'undefined' || !google.maps || !google.maps.places) {
        console.warn('Google Maps API not loaded. Please check your API key.');
        return;
    }

    // Check for invalid API key placeholder
    const scriptTag = document.querySelector('script[src*="maps.googleapis.com"]');
    if (scriptTag && scriptTag.src.includes('YOUR_GOOGLE_MAPS_API_KEY')) {
        console.warn('Please replace YOUR_GOOGLE_MAPS_API_KEY with your actual Google Maps API key in index.html');
        return;
    }

    // Use new PlaceAutocompleteElement API only (legacy API not enabled for new projects)
    if (google.maps.places.PlaceAutocompleteElement === undefined) {
        console.error('PlaceAutocompleteElement is not available. Please enable Places API (New) in Google Cloud Console.');
        return;
    }

    // Initialize autocomplete for pickup fields using new PlaceAutocompleteElement API
    const pickupFields = ['pickup', 'pickup-attraction'];
    pickupFields.forEach(fieldId => {
        const input = document.getElementById(fieldId);
        if (input && input.tagName !== 'GMP-PLACEAUTOCOMPLETE-ELEMENT') {
            try {
                const autocompleteElement = new google.maps.places.PlaceAutocompleteElement({
                    componentRestrictions: { country: ['in'] }
                });
                
                // Copy input attributes and styles
                if (input.required) autocompleteElement.setAttribute('required', '');
                if (input.placeholder) autocompleteElement.setAttribute('placeholder', input.placeholder);
                if (input.value) autocompleteElement.value = input.value;
                // Preserve the original input's ID so it can be found later
                if (input.id) {
                    autocompleteElement.id = input.id;
                    autocompleteElement.setAttribute('data-original-id', input.id);
                }
                
                autocompleteElement.className = input.className;
                autocompleteElement.style.width = '100%';
                autocompleteElement.style.display = 'block';
                
                // Listen for place selection
                autocompleteElement.addEventListener('gmp-placeselect', async (event) => {
                    const place = event.place;
                    let placeValue = '';
                    
                    // The new API returns place data differently
                    if (place && place.formattedAddress) {
                        placeValue = place.formattedAddress;
                        autocompleteElement.value = placeValue;
                    } else if (place && place.displayName) {
                        placeValue = place.displayName;
                        autocompleteElement.value = placeValue;
                    }
                    
                    // Store the value in dataset for easy retrieval
                    if (placeValue) {
                        autocompleteElement.dataset.placeValue = placeValue;
                        console.log('gmp-placeselect - Stored value for', fieldId, ':', placeValue);
                    }
                    
                    // Also try to read from shadow DOM immediately after selection
                    setTimeout(() => {
                        try {
                            const shadowRoot = autocompleteElement.shadowRoot;
                            if (shadowRoot) {
                                const input = shadowRoot.querySelector('input[type="text"], input');
                                if (input && input.value && input.value.trim()) {
                                    const shadowValue = input.value;
                                    autocompleteElement.dataset.placeValue = shadowValue;
                                    console.log('gmp-placeselect - Also stored shadow DOM value for', fieldId, ':', shadowValue);
                                }
                            }
                        } catch (e) {
                            // Shadow DOM access might fail
                        }
                    }, 100);
                    
                    // Store place coordinates for distance calculation
                    // The new API provides location directly
                    if (place && place.location) {
                        let lat, lng;
                        
                        // Handle different location formats
                        try {
                            if (typeof place.location.lat === 'function') {
                                lat = place.location.lat();
                                lng = place.location.lng();
                            } else if (typeof place.location.lat === 'number') {
                                lat = place.location.lat;
                                lng = place.location.lng;
                            } else if (place.location.latitude !== undefined && place.location.longitude !== undefined) {
                                lat = place.location.latitude;
                                lng = place.location.longitude;
                            } else {
                                console.warn('Unknown location format for', fieldId, ':', place.location);
                                lat = null;
                                lng = null;
                            }
                        } catch (e) {
                            console.error('Error extracting coordinates:', e);
                            lat = null;
                            lng = null;
                        }
                        
                        if (lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng)) {
                            autocompleteElement.dataset.lat = lat.toString();
                            autocompleteElement.dataset.lng = lng.toString();
                            autocompleteElement.dataset.placeId = place.id || '';
                            console.log('✓ Stored coordinates for', fieldId, ':', lat, lng);
                        } else {
                            console.warn('⚠ Invalid coordinates for', fieldId, '- lat:', lat, 'lng:', lng);
                        }
                        
                        // Trigger price update if both locations are set
                        setTimeout(() => {
                            if (window.updatePriceBasedOnDistance) {
                                window.updatePriceBasedOnDistance();
                            }
                        }, 100);
                    } else if (place && place.id) {
                        // If location not directly available, fetch place details
                        try {
                            const { PlacesService } = await google.maps.importLibrary("places");
                            const service = new PlacesService(document.createElement('div'));
                            service.getDetails({ placeId: place.id, fields: ['geometry', 'formatted_address'] }, (placeDetails, status) => {
                                if (status === 'OK' && placeDetails && placeDetails.geometry && placeDetails.geometry.location) {
                                    let lat, lng;
                                    const location = placeDetails.geometry.location;
                                    
                                    // Handle different location formats
                                    try {
                                        if (typeof location.lat === 'function') {
                                            lat = location.lat();
                                            lng = location.lng();
                                        } else if (typeof location.lat === 'number') {
                                            lat = location.lat;
                                            lng = location.lng;
                                        } else if (location.latitude !== undefined && location.longitude !== undefined) {
                                            lat = location.latitude;
                                            lng = location.longitude;
                                        } else {
                                            console.warn('Unknown location format for', fieldId, 'via getDetails:', location);
                                            lat = null;
                                            lng = null;
                                        }
                                    } catch (e) {
                                        console.error('Error extracting coordinates via getDetails:', e);
                                        lat = null;
                                        lng = null;
                                    }
                                    
                                    if (lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng)) {
                                        autocompleteElement.dataset.lat = lat.toString();
                                        autocompleteElement.dataset.lng = lng.toString();
                                        console.log('✓ Stored coordinates for', fieldId, 'via getDetails:', lat, lng);
                                    } else {
                                        console.warn('⚠ Invalid coordinates for', fieldId, 'via getDetails - lat:', lat, 'lng:', lng);
                                    }
                                    
                                    setTimeout(() => {
                                        if (window.updatePriceBasedOnDistance) {
                                            window.updatePriceBasedOnDistance();
                                        }
                                    }, 100);
                                }
                            });
                        } catch (error) {
                            console.warn('Could not fetch place details:', error);
                        }
                    }
                });
                
                // Also listen for input changes (manual typing) - use multiple event types
                const updateStoredValue = () => {
                    try {
                        let value = '';
                        
                        // First try direct value property
                        if (autocompleteElement.value) {
                            value = autocompleteElement.value;
                        }
                        
                        // If no value, try to get from shadow DOM input - be very thorough
                        if (!value) {
                            try {
                                const shadowRoot = autocompleteElement.shadowRoot;
                                if (shadowRoot) {
                                    // Try multiple selectors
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
                                            value = input.value;
                                            break;
                                        }
                                    }
                                    
                                    // If still no value, try all inputs
                                    if (!value) {
                                        const allInputs = shadowRoot.querySelectorAll('input');
                                        for (const input of allInputs) {
                                            if (input.value && input.value.trim() && input.value.length > 2) {
                                                value = input.value;
                                                break;
                                            }
                                        }
                                    }
                                    
                                    // Try nested shadow DOMs
                                    if (!value) {
                                        const allElements = shadowRoot.querySelectorAll('*');
                                        for (const el of allElements) {
                                            if (el.shadowRoot) {
                                                const nestedInput = el.shadowRoot.querySelector('input[type="text"], input');
                                                if (nestedInput && nestedInput.value && nestedInput.value.trim() && nestedInput.value.length > 2) {
                                                    value = nestedInput.value;
                                                    break;
                                                }
                                            }
                                        }
                                    }
                                }
                            } catch (e) {
                                // Shadow DOM access might fail
                                console.warn('updateStoredValue - Shadow DOM access error:', e);
                            }
                        }
                        
                        // Store the value if we found one
                        if (value && value.trim()) {
                            autocompleteElement.dataset.placeValue = value;
                            console.log('updateStoredValue - Stored value for', fieldId, ':', value);
                        }
                    } catch (e) {
                        console.warn('Error updating stored value:', e);
                    }
                };
                
                // Listen to multiple events to catch all value changes
                // Use capture phase to catch events early
                autocompleteElement.addEventListener('input', updateStoredValue, true);
                autocompleteElement.addEventListener('change', updateStoredValue, true);
                autocompleteElement.addEventListener('keyup', updateStoredValue, true);
                autocompleteElement.addEventListener('keydown', updateStoredValue, true);
                autocompleteElement.addEventListener('paste', updateStoredValue, true);
                autocompleteElement.addEventListener('gmp-placeselect', () => {
                    // Also update on place select
                    setTimeout(updateStoredValue, 100);
                });
                
                // Also try to read initial value if it exists - try multiple times
                setTimeout(updateStoredValue, 100);
                setTimeout(updateStoredValue, 500);
                setTimeout(updateStoredValue, 1000);
                
                // Set up a MutationObserver to watch for value changes in the shadow DOM
                try {
                    const observer = new MutationObserver(() => {
                        updateStoredValue();
                    });
                    
                    // Try to observe the shadow DOM
                    const shadowRoot = autocompleteElement.shadowRoot;
                    if (shadowRoot) {
                        observer.observe(shadowRoot, {
                            childList: true,
                            subtree: true,
                            characterData: true,
                            attributes: true
                        });
                    }
                    
                    // Also observe the element itself
                    observer.observe(autocompleteElement, {
                        attributes: true,
                        attributeFilter: ['value', 'data-place-value']
                    });
                } catch (e) {
                    console.warn('Could not set up MutationObserver for', fieldId, ':', e);
                }
                
                // Clear error styling when user types
                autocompleteElement.addEventListener('input', () => {
                    autocompleteElement.style.borderColor = '';
                    autocompleteElement.style.borderWidth = '';
                });
                
                // Replace input with the new element
                input.parentNode.replaceChild(autocompleteElement, input);
            } catch (error) {
                console.error('Error initializing PlaceAutocompleteElement for', fieldId, ':', error);
            }
        }
    });

    // Initialize autocomplete for dropoff fields using new PlaceAutocompleteElement API
    const dropoffFields = ['dropoff-fleet'];
    dropoffFields.forEach(fieldId => {
        const input = document.getElementById(fieldId);
        if (input && input.tagName !== 'GMP-PLACEAUTOCOMPLETE-ELEMENT') {
            try {
                const autocompleteElement = new google.maps.places.PlaceAutocompleteElement({
                    componentRestrictions: { country: ['in'] }
                });
                
                if (input.required) autocompleteElement.setAttribute('required', '');
                if (input.placeholder) autocompleteElement.setAttribute('placeholder', input.placeholder);
                if (input.value) autocompleteElement.value = input.value;
                // Preserve the original input's ID so it can be found later
                if (input.id) {
                    autocompleteElement.id = input.id;
                    autocompleteElement.setAttribute('data-original-id', input.id);
                }
                
                autocompleteElement.className = input.className;
                autocompleteElement.style.width = '100%';
                autocompleteElement.style.display = 'block';
                
                autocompleteElement.addEventListener('gmp-placeselect', async (event) => {
                    const place = event.place;
                    let placeValue = '';
                    
                    if (place && place.formattedAddress) {
                        placeValue = place.formattedAddress;
                        autocompleteElement.value = placeValue;
                    } else if (place && place.displayName) {
                        placeValue = place.displayName;
                        autocompleteElement.value = placeValue;
                    }
                    
                    // Store the value in dataset for easy retrieval
                    if (placeValue) {
                        autocompleteElement.dataset.placeValue = placeValue;
                    }
                    
                    // Store place coordinates for distance calculation
                    if (place && place.location) {
                        let lat, lng;
                        
                        // Handle different location formats
                        try {
                            if (typeof place.location.lat === 'function') {
                                lat = place.location.lat();
                                lng = place.location.lng();
                            } else if (typeof place.location.lat === 'number') {
                                lat = place.location.lat;
                                lng = place.location.lng;
                            } else if (place.location.latitude !== undefined && place.location.longitude !== undefined) {
                                lat = place.location.latitude;
                                lng = place.location.longitude;
                            } else {
                                console.warn('Unknown location format for', fieldId, ':', place.location);
                                lat = null;
                                lng = null;
                            }
                        } catch (e) {
                            console.error('Error extracting coordinates:', e);
                            lat = null;
                            lng = null;
                        }
                        
                        if (lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng)) {
                            autocompleteElement.dataset.lat = lat.toString();
                            autocompleteElement.dataset.lng = lng.toString();
                            autocompleteElement.dataset.placeId = place.id || '';
                            console.log('✓ Stored coordinates for', fieldId, ':', lat, lng);
                        } else {
                            console.warn('⚠ Invalid coordinates for', fieldId, '- lat:', lat, 'lng:', lng);
                        }
                        
                        // Trigger price update if both locations are set
                        setTimeout(() => {
                            if (window.updatePriceBasedOnDistance) {
                                window.updatePriceBasedOnDistance();
                            }
                        }, 100);
                    } else if (place && place.id) {
                        // If location not directly available, fetch place details
                        try {
                            const { PlacesService } = await google.maps.importLibrary("places");
                            const service = new PlacesService(document.createElement('div'));
                            service.getDetails({ placeId: place.id, fields: ['geometry', 'formatted_address'] }, (placeDetails, status) => {
                                if (status === 'OK' && placeDetails && placeDetails.geometry && placeDetails.geometry.location) {
                                    let lat, lng;
                                    const location = placeDetails.geometry.location;
                                    
                                    // Handle different location formats
                                    try {
                                        if (typeof location.lat === 'function') {
                                            lat = location.lat();
                                            lng = location.lng();
                                        } else if (typeof location.lat === 'number') {
                                            lat = location.lat;
                                            lng = location.lng;
                                        } else if (location.latitude !== undefined && location.longitude !== undefined) {
                                            lat = location.latitude;
                                            lng = location.longitude;
                                        } else {
                                            console.warn('Unknown location format for', fieldId, 'via getDetails:', location);
                                            lat = null;
                                            lng = null;
                                        }
                                    } catch (e) {
                                        console.error('Error extracting coordinates via getDetails:', e);
                                        lat = null;
                                        lng = null;
                                    }
                                    
                                    if (lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng)) {
                                        autocompleteElement.dataset.lat = lat.toString();
                                        autocompleteElement.dataset.lng = lng.toString();
                                        console.log('✓ Stored coordinates for', fieldId, 'via getDetails:', lat, lng);
                                    } else {
                                        console.warn('⚠ Invalid coordinates for', fieldId, 'via getDetails - lat:', lat, 'lng:', lng);
                                    }
                                    
                                    setTimeout(() => {
                                        if (window.updatePriceBasedOnDistance) {
                                            window.updatePriceBasedOnDistance();
                                        }
                                    }, 100);
                                }
                            });
                        } catch (error) {
                            console.warn('Could not fetch place details:', error);
                        }
                    }
                });
                
                // Also listen for input changes (manual typing) - use multiple event types
                const updateStoredValue = () => {
                    try {
                        let value = '';
                        
                        // First try direct value property
                        if (autocompleteElement.value) {
                            value = autocompleteElement.value;
                        }
                        
                        // If no value, try to get from shadow DOM input
                        if (!value) {
                            try {
                                const shadowRoot = autocompleteElement.shadowRoot;
                                if (shadowRoot) {
                                    const input = shadowRoot.querySelector('input[type="text"], input');
                                    if (input && input.value) {
                                        value = input.value;
                                    }
                                }
                            } catch (e) {
                                // Shadow DOM access might fail
                            }
                        }
                        
                        // Store the value if we found one
                        if (value && value.trim()) {
                            autocompleteElement.dataset.placeValue = value;
                            console.log('updateStoredValue - Stored value for', fieldId, ':', value);
                        }
                    } catch (e) {
                        console.warn('Error updating stored value:', e);
                    }
                };
                
                // Listen to multiple events to catch all value changes
                // Use capture phase to catch events early
                autocompleteElement.addEventListener('input', updateStoredValue, true);
                autocompleteElement.addEventListener('change', updateStoredValue, true);
                autocompleteElement.addEventListener('keyup', updateStoredValue, true);
                autocompleteElement.addEventListener('keydown', updateStoredValue, true);
                autocompleteElement.addEventListener('paste', updateStoredValue, true);
                autocompleteElement.addEventListener('gmp-placeselect', () => {
                    // Also update on place select
                    setTimeout(updateStoredValue, 100);
                });
                
                // Also try to read initial value if it exists - try multiple times
                setTimeout(updateStoredValue, 100);
                setTimeout(updateStoredValue, 500);
                setTimeout(updateStoredValue, 1000);
                
                // Set up a MutationObserver to watch for value changes in the shadow DOM
                try {
                    const observer = new MutationObserver(() => {
                        updateStoredValue();
                    });
                    
                    // Try to observe the shadow DOM
                    const shadowRoot = autocompleteElement.shadowRoot;
                    if (shadowRoot) {
                        observer.observe(shadowRoot, {
                            childList: true,
                            subtree: true,
                            characterData: true,
                            attributes: true
                        });
                    }
                    
                    // Also observe the element itself
                    observer.observe(autocompleteElement, {
                        attributes: true,
                        attributeFilter: ['value', 'data-place-value']
                    });
                } catch (e) {
                    console.warn('Could not set up MutationObserver for', fieldId, ':', e);
                }
                
                // Clear error styling when user types
                autocompleteElement.addEventListener('input', () => {
                    autocompleteElement.style.borderColor = '';
                    autocompleteElement.style.borderWidth = '';
                });
                
                input.parentNode.replaceChild(autocompleteElement, input);
            } catch (error) {
                console.error('Error initializing PlaceAutocompleteElement for', fieldId, ':', error);
            }
        }
    });

    console.log('Google Maps Places Autocomplete initialized using PlaceAutocompleteElement (New API)');
}

// Make initGoogleMaps available globally for the callback
// Store the actual implementation
window._initGoogleMapsImpl = initGoogleMaps;

// Update the callback function to call the implementation
const initGoogleMapsGlobal = function() {
    if (window._initGoogleMapsImpl) {
        window._initGoogleMapsImpl();
    }
    // Also dispatch event for delayed initialization
    window.dispatchEvent(new Event('google-maps-loaded'));
    window.dispatchEvent(new Event('google-maps-ready'));
};
window.initGoogleMaps = initGoogleMapsGlobal;

// Feedback form handling
let selectedRating = 0;

export function setRating(rating) {
    selectedRating = rating;
    const stars = document.querySelectorAll('#rating-stars label');
    const ratingText = document.getElementById('rating-text');
    
    // Update star colors
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.remove('text-gray-300');
            star.classList.add('text-yellow-400');
        } else {
            star.classList.remove('text-yellow-400');
            star.classList.add('text-gray-300');
        }
    });
    
    // Set radio button
    const radio = document.getElementById(`star${rating}`);
    if (radio) radio.checked = true;
    
    // Update rating text
    const texts = {
        5: 'Excellent',
        4: 'Very Good',
        3: 'Good',
        2: 'Fair',
        1: 'Poor'
    };
    if (ratingText) {
        ratingText.textContent = texts[rating] || '';
    }
    
    // Validate
    const errorMsg = document.querySelector('#feedback-rating')?.parentElement?.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.style.display = 'none';
    }
}

export async function handleFeedback(event, db, isAuthReady, userId, addDoc, collection) {
    event.preventDefault();
    
    const submitBtn = document.getElementById('submit-feedback-btn');
    const form = document.getElementById('feedback-form');
    
    // Get form values
    const name = document.getElementById('feedback-name').value.trim();
    const contact = document.getElementById('feedback-email').value.trim();
    const message = document.getElementById('feedback-message').value.trim();
    const rating = selectedRating;
    
    // Validate
    let isValid = true;
    
    if (!name) {
        if (window.validateField) {
            window.validateField(document.getElementById('feedback-name'));
        }
        isValid = false;
    }
    if (!contact) {
        if (window.validateField) {
            window.validateField(document.getElementById('feedback-email'));
        }
        isValid = false;
    }
    if (!rating) {
        const errorMsg = document.querySelector('#feedback-rating')?.parentElement?.querySelector('.error-message');
        if (errorMsg) {
            errorMsg.style.display = 'block';
        }
        isValid = false;
    }
    if (!message) {
        if (window.validateField) {
            window.validateField(document.getElementById('feedback-message'));
        }
        isValid = false;
    }
    
    if (!isValid) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    // Disable submit button
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    
    try {
        // Save to Firestore if available
        if (db && isAuthReady && addDoc && collection) {
            try {
                await addDoc(collection(db, 'feedback'), {
                    name: name,
                    contact: contact,
                    rating: rating,
                    message: message,
                    timestamp: new Date(),
                    userId: userId
                });
            } catch (error) {
                console.error('Error saving feedback:', error);
            }
        }
        
        // Show success message
        showToast('Thank you for your feedback!', 'success');
        
        // Reset form
        form.reset();
        selectedRating = 0;
        document.querySelectorAll('#rating-stars label').forEach(star => {
            star.classList.remove('text-yellow-400');
            star.classList.add('text-gray-300');
        });
        const ratingText = document.getElementById('rating-text');
        if (ratingText) ratingText.textContent = '';
        document.querySelectorAll('input[name="rating"]').forEach(radio => {
            radio.checked = false;
        });
        
    } catch (error) {
        console.error('Error submitting feedback:', error);
        showToast('Error submitting feedback. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Feedback';
    }
}

