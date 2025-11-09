// Fleet module - Fleet rendering and slideshow management
import { FLEET_DATA } from './data.js';

// Fleet slideshow management
const fleetSlideIndices = {};
const fleetAutoPlayIntervals = {};

export function initFleetSlideshow(fleetIndex) {
    fleetSlideIndices[fleetIndex] = 0;
    showFleetSlide(fleetIndex, 0);
    
    // Add hover functionality for auto-play
    const slideshow = document.querySelector(`.fleet-slideshow[data-fleet-index="${fleetIndex}"]`);
    if (slideshow) {
        const fleet = FLEET_DATA[fleetIndex];
        if (fleet && fleet.images.length > 1) {
            slideshow.addEventListener('mouseenter', () => {
                startFleetAutoPlay(fleetIndex);
            });
            slideshow.addEventListener('mouseleave', () => {
                stopFleetAutoPlay(fleetIndex);
            });
        }
    }
}

function startFleetAutoPlay(fleetIndex) {
    // Clear any existing interval
    stopFleetAutoPlay(fleetIndex);
    
    const fleet = FLEET_DATA[fleetIndex];
    if (!fleet || fleet.images.length <= 1) return;
    
    // Start auto-playing slides every 1.5 seconds
    fleetAutoPlayIntervals[fleetIndex] = setInterval(() => {
        const currentIndex = fleetSlideIndices[fleetIndex] || 0;
        const nextIndex = (currentIndex + 1) % fleet.images.length;
        showFleetSlide(fleetIndex, nextIndex);
    }, 1500);
}

function stopFleetAutoPlay(fleetIndex) {
    if (fleetAutoPlayIntervals[fleetIndex]) {
        clearInterval(fleetAutoPlayIntervals[fleetIndex]);
        delete fleetAutoPlayIntervals[fleetIndex];
    }
}

function showFleetSlide(fleetIndex, slideIndex) {
    const slideshow = document.querySelector(`.fleet-slideshow[data-fleet-index="${fleetIndex}"]`);
    if (!slideshow) return;
    
    const slides = slideshow.querySelectorAll('img');
    const dots = slideshow.querySelectorAll('.fleet-slideshow-dot');
    
    if (slides.length === 0) return;
    
    if (slideIndex >= slides.length) slideIndex = 0;
    if (slideIndex < 0) slideIndex = slides.length - 1;
    
    fleetSlideIndices[fleetIndex] = slideIndex;
    
    slides.forEach((slide, index) => {
        slide.classList.remove('active');
        if (index === slideIndex) {
            slide.classList.add('active');
        }
    });
    
    dots.forEach((dot, index) => {
        dot.classList.remove('active');
        if (index === slideIndex) {
            dot.classList.add('active');
        }
    });
}

export function changeFleetSlide(fleetIndex, direction) {
    const fleet = FLEET_DATA[fleetIndex];
    if (!fleet) return;
    
    const currentIndex = fleetSlideIndices[fleetIndex] || 0;
    let newIndex;
    
    if (typeof direction === 'number') {
        if (direction === -1) {
            // Previous
            newIndex = currentIndex - 1;
        } else if (direction === 1) {
            // Next
            newIndex = currentIndex + 1;
        } else {
            // Direct index
            newIndex = direction;
        }
    } else {
        newIndex = currentIndex + direction;
    }
    
    showFleetSlide(fleetIndex, newIndex);
}

// Fleet modal slideshow management
let fleetModalSlideIndex = 1;

function showFleetModalSlides(n) {
    let slides = document.querySelectorAll('#fleet-modal-details .fleet-modal-slide');
    let dots = document.querySelectorAll('#fleet-modal-details .fleet-modal-dot'); 

    if (slides.length === 0) return;

    if (n > slides.length) { fleetModalSlideIndex = 1 } 
    if (n < 1) { fleetModalSlideIndex = slides.length }

    slides.forEach(slide => slide.style.display = "none");
    
    dots.forEach(dot => {
        dot.classList.add("opacity-70");
        dot.classList.remove("active-thumbnail");
    });

    slides[fleetModalSlideIndex - 1].style.display = "block";
    
    if (dots[fleetModalSlideIndex - 1]) {
        dots[fleetModalSlideIndex - 1].classList.remove("opacity-70");
        dots[fleetModalSlideIndex - 1].classList.add("active-thumbnail");
        dots[fleetModalSlideIndex - 1].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
}

export function plusFleetModalSlides(n) {
    fleetModalSlideIndex += n;
    showFleetModalSlides(fleetModalSlideIndex);
}

export function currentFleetModalSlide(n) {
    fleetModalSlideIndex = n;
    showFleetModalSlides(fleetModalSlideIndex);
}

export function openFleetModal(fleetIndex) {
    const fleet = FLEET_DATA[fleetIndex];
    if (!fleet) return;

    const modal = document.getElementById('fleet-modal');
    const content = document.getElementById('fleet-modal-content');
    const detailsDiv = document.getElementById('fleet-modal-details');

    const slidesHtml = fleet.images.map((url, index) => `
        <div class="fleet-modal-slide fade" style="display: ${index === 0 ? 'block' : 'none'};">
            <img src="${url}" alt="${fleet.name} Photo ${index + 1}" class="w-full h-[40vh] md:h-[50vh] object-cover rounded-xl"
                onerror="this.onerror=null; this.src='https://placehold.co/800x600/065F46/ffffff?text=Car+Image'" loading="lazy">
        </div>
    `).join('');

    const thumbnailGalleryHtml = fleet.images.map((url, index) => `
        <img src="${url}" alt="${fleet.name} thumbnail ${index + 1}" 
             class="fleet-modal-dot w-full h-16 md:h-20 object-cover rounded-lg cursor-pointer p-0.5 ${index === 0 ? 'active-thumbnail' : 'opacity-70'}" 
             onclick="currentFleetModalSlide(${index + 1})"
             onerror="this.onerror=null; this.src='https://placehold.co/100x100/065F46/ffffff?text=...'">
    `).join('');

    detailsDiv.innerHTML = `
        <h2 class="text-3xl font-extrabold text-primary-blue mb-4">${fleet.name.toUpperCase()}</h2>
        <p class="text-gray-700 mb-6"><strong>Models:</strong> ${fleet.model_examples} or similar</p>

        <!-- Thumbnail Gallery -->
        <div class="grid grid-cols-4 md:grid-cols-6 gap-2 mb-4 overflow-x-auto">
            ${thumbnailGalleryHtml}
        </div>

        <!-- Slideshow Container -->
        <div class="slideshow-container relative mx-auto rounded-xl shadow-xl mb-8 overflow-hidden">
            ${slidesHtml}

            <!-- Next and previous buttons -->
            <button class="prev absolute top-1/2 left-0 transform -translate-y-1/2 cursor-pointer p-4 text-white font-bold text-2xl transition-opacity duration-300 rounded-r-lg select-none" onclick="plusFleetModalSlides(-1)">&#10094;</button>
            <button class="next absolute top-1/2 right-0 transform -translate-y-1/2 cursor-pointer p-4 text-white font-bold text-2xl transition-opacity duration-300 rounded-l-lg select-none" onclick="plusFleetModalSlides(1)">&#10095;</button>
        </div>
        
        <!-- Features Section -->
        <div class="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 class="font-semibold text-gray-900 mb-3 text-lg">Features</h3>
            <div class="space-y-2 text-sm">
                <div>
                    <span class="text-gray-600">Capacity</span>
                    <span class="text-gray-600 ml-2">:</span>
                    <span class="font-semibold text-gray-900 ml-2">${fleet.capacity_display || fleet.max_capacity + '+1'}</span>
                </div>
                <div>
                    <span class="text-gray-600">Boot Space</span>
                    <span class="text-gray-600 ml-2">:</span>
                    <span class="font-semibold text-gray-900 ml-2">${fleet.boot_space || fleet.luggage_capacity}</span>
                </div>
                <div>
                    <span class="text-gray-600">Fuel</span>
                    <span class="text-gray-600 ml-2">:</span>
                    <span class="font-semibold text-gray-900 ml-2">${fleet.fuel_type || 'Diesel'}</span>
                </div>
            </div>
        </div>
        
        <!-- Pricing Section -->
        <div class="space-y-4 mb-6">
            <!-- Local City Rate -->
            <div class="border border-gray-200 rounded-lg p-4">
                <h3 class="text-lg font-semibold text-gray-900 mb-3">Local City Rate</h3>
                <div class="space-y-2 text-sm">
                    <div>
                        <span class="text-gray-600">Minimum:</span>
                        <span class="font-bold text-primary-blue ml-1">${fleet.local_city?.minimum || fleet.starting_price_4hr}</span>
                        <span class="text-gray-500 ml-1">(Max. ${fleet.local_city?.max_hours || 8} hrs | Max. ${fleet.local_city?.max_kms || 80} Kms)</span>
                    </div>
                    <div>
                        <span class="text-gray-600">Additional:</span>
                        <span class="font-semibold text-gray-900 ml-1">Rs.${fleet.local_city?.additional_per_km || fleet.price_per_km} -per Km</span>
                    </div>
                </div>
            </div>
            
            <!-- Outstation Rate -->
            <div class="border border-gray-200 rounded-lg p-4">
                <h3 class="text-lg font-semibold text-gray-900 mb-3">Outstation Rate</h3>
                <div class="space-y-2 text-sm">
                    <div>
                        <span class="text-gray-600">Minimum:</span>
                        <span class="font-bold text-primary-blue ml-1">${fleet.outstation?.minimum || 'Rs. 2500/-'}</span>
                        <span class="text-gray-500 ml-1">(Max. ${fleet.outstation?.max_kms || 100} Kms)</span>
                    </div>
                    <div>
                        <span class="text-gray-600">Additional:</span>
                        <span class="font-semibold text-gray-900 ml-1">Rs.${fleet.outstation?.additional_per_km || fleet.price_per_km} -per Km</span>
                    </div>
                </div>
            </div>
        </div>
        
        <button onclick='closeFleetModal(); prefillBookingForm({ vehicleType: ${JSON.stringify(fleet.name)} });' class="w-full btn-primary text-white py-3 rounded-lg font-semibold block text-center mt-8">
            Book Now
        </button>
    `;

    fleetModalSlideIndex = 1;
    showFleetModalSlides(fleetModalSlideIndex);

    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.add('opacity-100');
        content.classList.remove('scale-95', 'opacity-0');
        content.classList.add('scale-100', 'opacity-100');
    }, 10);
    
    // Add ESC key listener to close modal
    const handleEscKey = (event) => {
        if (event.key === 'Escape' || event.keyCode === 27) {
            closeFleetModal();
        }
    };
    document.addEventListener('keydown', handleEscKey);
    // Store the handler on the modal for cleanup
    modal._escKeyHandler = handleEscKey;
}

export function closeFleetModal() {
    const modal = document.getElementById('fleet-modal');
    const content = document.getElementById('fleet-modal-content');
    
    if (!modal) return;
    
    // Remove ESC key listener
    if (modal._escKeyHandler) {
        document.removeEventListener('keydown', modal._escKeyHandler);
        delete modal._escKeyHandler;
    }
    
    modal.classList.remove('opacity-100');
    content.classList.remove('scale-100', 'opacity-100');
    content.classList.add('scale-95', 'opacity-0');
    
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

export function renderFleet() {
    const container = document.getElementById('fleet-container');
    
    container.innerHTML = FLEET_DATA.map((fleet, index) => {
        const imagesHtml = fleet.images.map((img, imgIndex) => 
            `<img src="${img}" alt="${fleet.name} ${imgIndex + 1}" class="${imgIndex === 0 ? 'active' : ''}" onerror="this.onerror=null; this.src='https://placehold.co/400x350/065F46/ffffff?text=Car+Image';" loading="lazy">`
        ).join('');
        
        const dotsHtml = fleet.images.map((_, imgIndex) => 
            `<span class="fleet-slideshow-dot ${imgIndex === 0 ? 'active' : ''}" onclick="event.stopPropagation(); changeFleetSlide(${index}, ${imgIndex})"></span>`
        ).join('');
        
        return `
        <div class="bg-white rounded-xl shadow-lg overflow-hidden transform transition duration-300 hover:shadow-xl flex flex-col">
            <div class="fleet-slideshow" data-fleet-index="${index}">
                ${imagesHtml}
                <button class="fleet-slideshow-nav prev" onclick="event.stopPropagation(); changeFleetSlide(${index}, -1)">‹</button>
                <button class="fleet-slideshow-nav next" onclick="event.stopPropagation(); changeFleetSlide(${index}, 1)">›</button>
                <div class="fleet-slideshow-dots">
                    ${dotsHtml}
                </div>
            </div>
            <div class="p-6 flex flex-col flex-grow">
                <h4 class="text-xl font-bold text-gray-900 mb-4">${fleet.name.toUpperCase()}</h4>
                <p class="text-sm text-gray-600 mb-4">${fleet.model_examples} or similar</p>
                
                <!-- Features -->
                <div class="mb-4 pb-4 border-b border-gray-200">
                    <h5 class="text-sm font-semibold text-gray-900 mb-3">Features</h5>
                    <div class="space-y-2 text-sm">
                        <div>
                            <span class="text-gray-600">Capacity</span>
                            <span class="text-gray-600 ml-2">:</span>
                            <span class="font-semibold text-gray-900 ml-2">${fleet.capacity_display || fleet.max_capacity + '+1'}</span>
                        </div>
                        <div>
                            <span class="text-gray-600">Boot Space</span>
                            <span class="text-gray-600 ml-2">:</span>
                            <span class="font-semibold text-gray-900 ml-2">${fleet.boot_space || fleet.luggage_capacity}</span>
                        </div>
                        <div>
                            <span class="text-gray-600">Fuel</span>
                            <span class="text-gray-600 ml-2">:</span>
                            <span class="font-semibold text-gray-900 ml-2">${fleet.fuel_type || 'Diesel'}</span>
                        </div>
                    </div>
                </div>
                
                <!-- Local City Rate -->
                <div class="mb-4 pb-4 border-b border-gray-200">
                    <h5 class="text-sm font-semibold text-gray-900 mb-2">Local City Rate</h5>
                    <div class="space-y-2 text-sm">
                        <div>
                            <span class="text-gray-600">Minimum:</span>
                            <span class="font-bold text-primary-blue ml-1">${fleet.local_city?.minimum || fleet.starting_price_4hr}</span>
                            <span class="text-gray-500 ml-1">(Max. ${fleet.local_city?.max_hours || 8} hrs | Max. ${fleet.local_city?.max_kms || 80} Kms)</span>
                        </div>
                        <div>
                            <span class="text-gray-600">Additional:</span>
                            <span class="font-semibold text-gray-900 ml-1">Rs.${fleet.local_city?.additional_per_km || fleet.price_per_km} -per Km</span>
                        </div>
                    </div>
                </div>
                
                <!-- Outstation Rate -->
                <div class="mb-4">
                    <h5 class="text-sm font-semibold text-gray-900 mb-2">Outstation Rate</h5>
                    <div class="space-y-2 text-sm">
                        <div>
                            <span class="text-gray-600">Minimum:</span>
                            <span class="font-bold text-primary-blue ml-1">${fleet.outstation?.minimum || 'Rs. 2,500/-'}</span>
                            <span class="text-gray-500 ml-1">(Max. ${fleet.outstation?.max_kms || 100} Kms)</span>
                        </div>
                        <div>
                            <span class="text-gray-600">Additional:</span>
                            <span class="font-semibold text-gray-900 ml-1">Rs.${fleet.outstation?.additional_per_km || fleet.price_per_km} -per Km</span>
                        </div>
                    </div>
                </div>
                
                <button onclick="event.stopPropagation(); prefillBookingForm({ vehicleType: ${JSON.stringify(fleet.name)} })" class="btn-primary text-white py-3 rounded-lg font-semibold w-full mt-auto">
                    Book Now
                </button>
            </div>
        </div>
    `;
    }).join('');
    
    // Initialize fleet slideshows
    FLEET_DATA.forEach((fleet, index) => {
        initFleetSlideshow(index);
    });
}

