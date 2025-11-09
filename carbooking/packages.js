// Packages module - Package rendering
import { PACKAGE_DATA } from './data.js';

export function renderPackages() {
    const container = document.getElementById('packages-container');
    container.innerHTML = PACKAGE_DATA.map(pkg => `
        <div class="bg-card-light rounded-xl shadow-lg transition-all duration-300 flex flex-col relative ${pkg.is_best_value ? 'ring-4 ring-accent-yellow scale-[1.02] hover:scale-[1.05]' : 'hover:shadow-xl'}" style="${pkg.is_best_value ? 'overflow: visible;' : 'overflow: hidden;'}">
            <div class="p-6 flex-grow" style="position: relative;">
                ${pkg.is_best_value ? `<div class="package-best-value-badge">BEST VALUE</div>` : ''}
                <h3 class="text-2xl font-bold mb-1 ${pkg.is_best_value ? 'text-primary-blue' : 'text-gray-900'}">${pkg.name}</h3>
                <p class="text-lg font-semibold text-primary-green mb-4">${pkg.duration}</p>
                
                <p class="text-3xl font-extrabold text-gray-900 mb-4">
                    ${pkg.price_per_person}<span class="text-sm font-normal text-gray-600"> per person*</span>
                </p>
                
                <p class="text-gray-700 mb-4">${pkg.description}</p>
                
                <ul class="space-y-2 text-sm text-gray-700">
                    ${pkg.key_inclusions.map(inc => `
                        <li class="flex items-start">
                            <svg class="w-5 h-5 text-primary-green flex-shrink-0 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                            ${inc}
                        </li>
                    `).join('')}
                </ul>
            </div>
            <div class="p-6 pt-0">
                <button onclick="prefillBookingForm({})" class="w-full btn-primary text-white py-3 rounded-lg font-semibold block text-center">
                    Inquire About This Package
                </button>
            </div>
        </div>
    `).join('');
}

