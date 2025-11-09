// App module - Main application initialization
import { renderFleet } from './fleet.js';
import { renderPackages } from './packages.js';
import { renderAttractions, filterAttractions, clearAttractionSearch, handleSearchKeydown } from './attractions.js';
import { populateAttractionDropdown, setupFormAutoSave, loadFormData, setupInitialDateTime } from './forms.js';
import { showHeroSlide, resetHeroSlideInterval } from './hero.js';
import { initSectionAnimations, handleScrollToTop, setupMobileMenuClose } from './utils.js';

// Import functions that need to be exposed globally
import { openAttractionModal, closeAttractionModal, plusSlides, currentSlide, changeAttractionSlide } from './attractions.js';
import { changeFleetSlide, openFleetModal, closeFleetModal, plusFleetModalSlides, currentFleetModalSlide } from './fleet.js';
import { prefillBookingForm, switchBookingTab, handleBooking, updatePriceBasedOnDistance } from './forms.js';
import { changeSlide, currentHeroSlide } from './hero.js';
import { closeModal, playTTSGuide, generateItinerary, closeItineraryModal, generateVehicleRecommendation, openVehicleRecommendationModal, closeVehicleRecommendationModal, toggleMenu, closeMenu, scrollToTop, initGoogleMaps } from './utils.js';

// Store Firebase dependencies for handleBooking
let firebaseDeps = { db: null, isAuthReady: false, userId: 'loading', addDoc: null, collection: null };

export function setFirebaseDeps(deps) {
    firebaseDeps = deps;
}

// Wrapper for handleBooking with Firebase dependencies
function handleBookingWithFirebase(event) {
    return handleBooking(
        event,
        firebaseDeps.db,
        firebaseDeps.isAuthReady,
        firebaseDeps.userId,
        firebaseDeps.addDoc,
        firebaseDeps.collection
    );
}

// Expose functions to global scope for inline HTML event handlers
window.openAttractionModal = openAttractionModal;
window.closeAttractionModal = closeAttractionModal;
window.plusSlides = plusSlides;
window.currentSlide = currentSlide;
window.playTTSGuide = playTTSGuide;
window.closeModal = closeModal;
window.handleBooking = handleBookingWithFirebase;
window.prefillBookingForm = prefillBookingForm;
window.switchBookingTab = switchBookingTab;
window.generateItinerary = generateItinerary;
window.closeItineraryModal = closeItineraryModal;
window.generateVehicleRecommendation = generateVehicleRecommendation;
window.openVehicleRecommendationModal = openVehicleRecommendationModal;
window.closeVehicleRecommendationModal = closeVehicleRecommendationModal;
window.toggleMenu = toggleMenu;
window.closeMenu = closeMenu;
window.changeSlide = changeSlide;
window.currentHeroSlide = currentHeroSlide;
window.scrollToTop = scrollToTop;
window.changeFleetSlide = changeFleetSlide;
window.openFleetModal = openFleetModal;
window.closeFleetModal = closeFleetModal;
window.plusFleetModalSlides = plusFleetModalSlides;
window.currentFleetModalSlide = currentFleetModalSlide;
window.changeAttractionSlide = changeAttractionSlide;
window.filterAttractions = filterAttractions;
window.clearAttractionSearch = clearAttractionSearch;
window.handleSearchKeydown = handleSearchKeydown;
window.updatePriceBasedOnDistance = updatePriceBasedOnDistance;

// Initialize app on load
export function initApp() {
    setupInitialDateTime();
    renderFleet();
    renderPackages();
    renderAttractions();
    populateAttractionDropdown();
    
    // Initialize required attributes - only fleet tab is active by default
    const fleetFields = ['pickup', 'dropoff-fleet', 'vehicle-select', 'date-fleet', 'time-fleet', 'passengers-fleet'];
    const attractionFields = ['pickup-attraction', 'dropoff-attraction', 'vehicle-select-attraction', 'date-attraction', 'time-attraction', 'passengers-attraction'];
    
    // Remove required from attraction tab fields (inactive by default)
    attractionFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) field.removeAttribute('required');
    });
    
    // Ensure fleet tab fields have required (active by default)
    fleetFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) field.setAttribute('required', 'required');
    });
    
    // Setup form auto-save and validation
    setupFormAutoSave();
    
    // Load saved form data for initial tab
    loadFormData('fleet');
    
    // Setup mobile menu close on outside click
    setupMobileMenuClose();

    // Initialize hero slideshow
    showHeroSlide(0);
    resetHeroSlideInterval();

    // Initialize section animations
    initSectionAnimations();

    // Initialize scroll to top button
    window.addEventListener('scroll', handleScrollToTop);

    // Initialize Google Maps if already loaded, otherwise wait for callback
    if (typeof google !== 'undefined' && google.maps && google.maps.places) {
        initGoogleMaps();
    } else {
        // If Google Maps loads after DOM, initialize it
        window.addEventListener('google-maps-loaded', () => {
            initGoogleMaps();
        });
    }
}

