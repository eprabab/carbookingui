// Attractions module - Attraction rendering, modal, slideshow, and search
import { ATTRACTION_DATA } from './data.js';

// Attraction search/filter functionality
let allAttractions = [];

// Attraction slideshow management
const attractionSlideIndices = {};
const attractionAutoPlayIntervals = {};

// Modal slideshow management
let slideIndex = 1;

export function initAttractionSlideshow(attractionIndex) {
    attractionSlideIndices[attractionIndex] = 0;
    showAttractionSlide(attractionIndex, 0);
    
    // Add hover functionality for auto-play
    const slideshow = document.querySelector(`.attraction-slideshow[data-attraction-index="${attractionIndex}"]`);
    if (slideshow) {
        const attraction = ATTRACTION_DATA[attractionIndex];
        if (attraction && attraction.images.length > 1) {
            slideshow.addEventListener('mouseenter', () => {
                startAttractionAutoPlay(attractionIndex);
            });
            slideshow.addEventListener('mouseleave', () => {
                stopAttractionAutoPlay(attractionIndex);
            });
        }
    }
}

function startAttractionAutoPlay(attractionIndex) {
    // Clear any existing interval
    stopAttractionAutoPlay(attractionIndex);
    
    const attraction = ATTRACTION_DATA[attractionIndex];
    if (!attraction || attraction.images.length <= 1) return;
    
    // Start auto-playing slides every 1 second
    attractionAutoPlayIntervals[attractionIndex] = setInterval(() => {
        const currentIndex = attractionSlideIndices[attractionIndex] || 0;
        const nextIndex = (currentIndex + 1) % attraction.images.length;
        showAttractionSlide(attractionIndex, nextIndex);
    }, 1000);
}

function stopAttractionAutoPlay(attractionIndex) {
    if (attractionAutoPlayIntervals[attractionIndex]) {
        clearInterval(attractionAutoPlayIntervals[attractionIndex]);
        delete attractionAutoPlayIntervals[attractionIndex];
    }
}

function showAttractionSlide(attractionIndex, slideIndex) {
    const slideshow = document.querySelector(`.attraction-slideshow[data-attraction-index="${attractionIndex}"]`);
    if (!slideshow) return;
    
    const slides = slideshow.querySelectorAll('img');
    const dots = slideshow.querySelectorAll('.attraction-slideshow-dot');
    
    if (slides.length === 0) return;
    
    if (slideIndex >= slides.length) slideIndex = 0;
    if (slideIndex < 0) slideIndex = slides.length - 1;
    
    attractionSlideIndices[attractionIndex] = slideIndex;
    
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

export function changeAttractionSlide(attractionIndex, direction) {
    const attraction = ATTRACTION_DATA[attractionIndex];
    if (!attraction) return;
    
    const currentIndex = attractionSlideIndices[attractionIndex] || 0;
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
    
    showAttractionSlide(attractionIndex, newIndex);
}

// Modal slideshow functions
function showSlides(n) {
    let slides = document.querySelectorAll('#modal-details .mySlides');
    let dots = document.querySelectorAll('#modal-details .dot'); 

    if (slides.length === 0) return;

    if (n > slides.length) { slideIndex = 1 } 
    if (n < 1) { slideIndex = slides.length }

    slides.forEach(slide => slide.style.display = "none");
    
    dots.forEach(dot => {
        dot.classList.add("opacity-70");
        dot.classList.remove("active-thumbnail");
    });

    slides[slideIndex - 1].style.display = "block";
    
    if (dots[slideIndex - 1]) {
        dots[slideIndex - 1].classList.remove("opacity-70");
        dots[slideIndex - 1].classList.add("active-thumbnail");
        dots[slideIndex - 1].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
}

export function plusSlides(n) {
  slideIndex += n;
  showSlides(slideIndex);
}

export function currentSlide(n) {
  slideIndex = n;
  showSlides(slideIndex);
}

export function openAttractionModal(id) {
    const attraction = ATTRACTION_DATA.find(a => a.id === id);
    if (!attraction) return;

    const modal = document.getElementById('attraction-modal');
    const content = document.getElementById('attraction-modal-content');
    const detailsDiv = document.getElementById('modal-details');

    const slidesHtml = attraction.detailImages.map((url, index) => `
        <div class="mySlides fade">
            <img src="${url}" alt="${attraction.title} Photo ${index + 1}" class="w-full h-[40vh] md:h-[50vh] object-cover rounded-xl"
                onerror="this.onerror=null; this.src='https://placehold.co/800x600/6b7280/ffffff?text=Image+Missing'" loading="lazy">
        </div>
    `).join('');

    const thumbnailGalleryHtml = attraction.detailImages.map((url, index) => `
        <img src="${url}" alt="${attraction.title} thumbnail ${index + 1}" 
             class="dot w-full h-16 md:h-20 object-cover rounded-lg cursor-pointer p-0.5" 
             onclick="currentSlide(${index + 1})"
             onerror="this.onerror=null; this.src='https://placehold.co/100x100/6b7280/ffffff?text=...'">
    `).join('');

    detailsDiv.innerHTML = `
        <h2 class="text-3xl font-extrabold text-primary-blue mb-4">${attraction.title}</h2>
        <button id="tts-btn" onclick="playTTSGuide(ATTRACTION_DATA.find(a => a.id === '${attraction.id}').ttsScript, this)" 
                class="btn-tts mb-6">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H5a2 2 0 01-2-2V9a2 2 0 012-2h.586l4.634-4.634A1 1 0 0112 2v20a1 1 0 01-1.78-.634L5.586 15z"></path></svg>
            Listen to Guide ✨
        </button>
        <p class="text-gray-700 mb-6">${attraction.description}</p>

        <!-- Thumbnail Gallery (replaces dots) -->
        <div class="grid grid-cols-4 md:grid-cols-6 gap-2 mb-4 overflow-x-auto">
            ${thumbnailGalleryHtml}
        </div>

        <!-- Slideshow Container -->
        <div class="slideshow-container relative mx-auto rounded-xl shadow-xl mb-8 overflow-hidden">
            ${slidesHtml}

            <!-- Next and previous buttons -->
            <button class="prev absolute top-1/2 left-0 transform -translate-y-1/2 cursor-pointer p-4 text-white font-bold text-2xl transition-opacity duration-300 rounded-r-lg select-none" onclick="plusSlides(-1)">&#10094;</button>
            <button class="next absolute top-1/2 right-0 transform -translate-y-1/2 cursor-pointer p-4 text-white font-bold text-2xl transition-opacity duration-300 rounded-l-lg select-none" onclick="plusSlides(1)">&#10095;</button>
        </div>
        
        <!-- Highlights Section -->
        <h3 class="text-xl font-bold mb-3 text-gray-900">Key Highlights</h3>
        <ul class="space-y-2 text-gray-700 list-disc list-inside">
            ${attraction.highlights.map(h => `<li>${h}</li>`).join('')}
        </ul>
        
        <button onclick='closeAttractionModal(); prefillBookingForm({ attractionName: ${JSON.stringify(attraction.title)} });' class="w-full btn-primary text-white py-3 rounded-lg font-semibold block text-center mt-8">
            Book a Taxi to ${attraction.title}
        </button>
    `;

    slideIndex = 1;
    showSlides(slideIndex);

    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.add('opacity-100');
        content.classList.remove('scale-95', 'opacity-0');
        content.classList.add('scale-100', 'opacity-100');
    }, 10);
    
    // Add ESC key listener to close modal
    const handleEscKey = (event) => {
        if (event.key === 'Escape' || event.keyCode === 27) {
            closeAttractionModal();
        }
    };
    document.addEventListener('keydown', handleEscKey);
    // Store the handler on the modal for cleanup
    modal._escKeyHandler = handleEscKey;
}

export function closeAttractionModal() {
    const modal = document.getElementById('attraction-modal');
    const content = document.getElementById('attraction-modal-content');

    // Remove ESC key listener
    if (modal && modal._escKeyHandler) {
        document.removeEventListener('keydown', modal._escKeyHandler);
        delete modal._escKeyHandler;
    }

    content.classList.remove('scale-100', 'opacity-100');
    content.classList.add('scale-95', 'opacity-0');

    setTimeout(() => {
        modal.classList.add('hidden');
        modal.classList.remove('opacity-100');
        // Ensure audio stops if playing
        const audioElements = document.querySelectorAll('audio');
        audioElements.forEach(audio => audio.pause());
    }, 300);
}

export function renderAttractions() {
    const container = document.getElementById('attractions-container');
    container.innerHTML = ATTRACTION_DATA.map((attraction, index) => {
        const imagesHtml = attraction.images.map((img, imgIndex) => 
            `<img src="${img}" alt="${attraction.title} ${imgIndex + 1}" class="${imgIndex === 0 ? 'active' : ''}" onerror="this.onerror=null; this.src='https://placehold.co/400x350/1D4ED8/ffffff?text=Nilgiris';" loading="lazy">`
        ).join('');
        
        const dotsHtml = attraction.images.map((_, imgIndex) => 
            `<span class="attraction-slideshow-dot ${imgIndex === 0 ? 'active' : ''}" onclick="event.stopPropagation(); changeAttractionSlide(${index}, ${imgIndex})"></span>`
        ).join('');
        
        return `
        <div class="bg-card-light rounded-xl shadow-lg overflow-hidden transform transition duration-300 hover:scale-[1.03] hover:shadow-xl flex flex-col cursor-pointer" onclick="openAttractionModal('${attraction.id}')">
            <div class="attraction-slideshow" data-attraction-index="${index}">
                ${imagesHtml}
                <button class="attraction-slideshow-nav prev" onclick="event.stopPropagation(); changeAttractionSlide(${index}, -1)">‹</button>
                <button class="attraction-slideshow-nav next" onclick="event.stopPropagation(); changeAttractionSlide(${index}, 1)">›</button>
                <div class="attraction-slideshow-dots">
                    ${dotsHtml}
                </div>
            </div>
            <div class="p-4 flex flex-col justify-between flex-grow">
                <div>
                    <h4 class="text-lg font-bold text-gray-900 mb-1">${attraction.title}</h4>
                    <p class="text-sm text-gray-600 line-clamp-2">${attraction.summary}</p>
                </div>
                <button onclick="event.stopPropagation(); openAttractionModal('${attraction.id}')" class="btn-attraction mt-4 w-full">
                    View Details
                </button>
            </div>
        </div>
    `;
    }).join('');
    
    // Initialize attraction slideshows
    ATTRACTION_DATA.forEach((attraction, index) => {
        initAttractionSlideshow(index);
    });
}

export function filterAttractions(searchTerm) {
    const container = document.getElementById('attractions-container');
    const resultsCount = document.getElementById('search-results-count');
    
    if (!searchTerm || searchTerm.trim() === '') {
        renderAttractions();
        resultsCount.classList.add('hidden');
        return;
    }
    
    const searchLower = searchTerm.toLowerCase().trim();
    const filtered = ATTRACTION_DATA.filter(attraction => 
        attraction.title.toLowerCase().includes(searchLower) ||
        attraction.summary.toLowerCase().includes(searchLower) ||
        attraction.highlights.some(h => h.toLowerCase().includes(searchLower))
    );
    
    allAttractions = filtered;
    container.innerHTML = filtered.map((attraction, index) => {
        const originalIndex = ATTRACTION_DATA.findIndex(a => a.id === attraction.id);
        const imagesHtml = attraction.images.map((img, imgIndex) => 
            `<img src="${img}" alt="${attraction.title} ${imgIndex + 1}" class="${imgIndex === 0 ? 'active' : ''}" onerror="this.onerror=null; this.src='https://placehold.co/400x350/1D4ED8/ffffff?text=Nilgiris';" loading="lazy">`
        ).join('');
        
        const dotsHtml = attraction.images.map((_, imgIndex) => 
            `<span class="attraction-slideshow-dot ${imgIndex === 0 ? 'active' : ''}" onclick="event.stopPropagation(); changeAttractionSlide(${originalIndex}, ${imgIndex})"></span>`
        ).join('');
        
        return `
        <div class="bg-card-light rounded-xl shadow-lg overflow-hidden transform transition duration-300 hover:scale-[1.03] hover:shadow-xl flex flex-col cursor-pointer" onclick="openAttractionModal('${attraction.id}')">
            <div class="attraction-slideshow" data-attraction-index="${originalIndex}">
                ${imagesHtml}
                <button class="attraction-slideshow-nav prev" onclick="event.stopPropagation(); changeAttractionSlide(${originalIndex}, -1)">‹</button>
                <button class="attraction-slideshow-nav next" onclick="event.stopPropagation(); changeAttractionSlide(${originalIndex}, 1)">›</button>
                <div class="attraction-slideshow-dots">
                    ${dotsHtml}
                </div>
            </div>
            <div class="p-4 flex flex-col justify-between flex-grow">
                <div>
                    <h4 class="text-lg font-bold text-gray-900 mb-1">${attraction.title}</h4>
                    <p class="text-sm text-gray-600 line-clamp-2">${attraction.summary}</p>
                </div>
                <button onclick="event.stopPropagation(); openAttractionModal('${attraction.id}')" class="btn-attraction mt-4 w-full">
                    View Details
                </button>
            </div>
        </div>
    `;
    }).join('');
    
    // Show results count
    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12">
                <svg class="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
                <p class="text-xl font-semibold text-gray-600 mb-2">No attractions found</p>
                <p class="text-gray-500">Try searching with different keywords</p>
            </div>
        `;
        resultsCount.textContent = 'No results found';
    } else {
        resultsCount.textContent = `Found ${filtered.length} attraction${filtered.length !== 1 ? 's' : ''}`;
    }
    
    resultsCount.classList.remove('hidden');
    
    // Initialize slideshows for filtered results
    filtered.forEach((attraction, index) => {
        const originalIndex = ATTRACTION_DATA.findIndex(a => a.id === attraction.id);
        if (originalIndex !== -1) {
            initAttractionSlideshow(originalIndex);
        }
    });
}

export function clearAttractionSearch() {
    document.getElementById('attraction-search').value = '';
    filterAttractions('');
}

export function handleSearchKeydown(event) {
    if (event.key === 'Escape') {
        clearAttractionSearch();
    }
}

