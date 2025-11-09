// Hero module - Hero slideshow management
let heroSlideIndex = 0;
let heroSlideInterval;

export function showHeroSlide(n) {
    const slides = document.querySelectorAll('.hero-slideshow img');
    const dots = document.querySelectorAll('.hero-slideshow-dot');
    
    if (slides.length === 0) return;
    
    heroSlideIndex = n;
    if (heroSlideIndex >= slides.length) { heroSlideIndex = 0; }
    if (heroSlideIndex < 0) { heroSlideIndex = slides.length - 1; }
    
    slides.forEach((slide, index) => {
        slide.classList.remove('active');
        if (index === heroSlideIndex) {
            slide.classList.add('active');
        }
    });
    
    dots.forEach((dot, index) => {
        dot.classList.remove('active');
        if (index === heroSlideIndex) {
            dot.classList.add('active');
        }
    });
}

export function changeSlide(n) {
    showHeroSlide(heroSlideIndex + n);
    resetHeroSlideInterval();
}

export function currentHeroSlide(n) {
    showHeroSlide(n);
    resetHeroSlideInterval();
}

export function resetHeroSlideInterval() {
    clearInterval(heroSlideInterval);
    heroSlideInterval = setInterval(() => {
        changeSlide(1);
    }, 5000);
}

