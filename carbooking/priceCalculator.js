// Price Calculator module - Distance and price calculations
import { FLEET_DATA, ATTRACTION_DATA } from './data.js';

/**
 * Calculates distance between two coordinates using Haversine formula (straight-line distance)
 * Returns distance in kilometers
 */
export function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Calculates distance using Google Maps Distance Matrix API (road distance)
 */
export async function calculateRoadDistance(origin, destination) {
    if (typeof google === 'undefined' || !google.maps || !google.maps.DistanceMatrixService) {
        return null;
    }

    return new Promise((resolve) => {
        const service = new google.maps.DistanceMatrixService();
        service.getDistanceMatrix({
            origins: [origin],
            destinations: [destination],
            travelMode: google.maps.TravelMode.DRIVING,
            unitSystem: google.maps.UnitSystem.METRIC
        }, (response, status) => {
            if (status === 'OK' && response.rows[0] && response.rows[0].elements[0]) {
                const element = response.rows[0].elements[0];
                if (element.status === 'OK') {
                    const distanceInKm = element.distance.value / 1000;
                    resolve(distanceInKm);
                } else {
                    resolve(null);
                }
            } else {
                resolve(null);
            }
        });
    });
}

/**
 * Gets coordinates from a field (autocomplete element or regular input)
 */
function getCoordinatesFromField(field) {
    if (!field) return null;
    
    // Check if it's an autocomplete element
    if (field.tagName === 'GMP-PLACEAUTOCOMPLETE-ELEMENT' || field.tagName.toLowerCase().includes('gmp-place')) {
        if (field.dataset.lat && field.dataset.lng) {
            return {
                lat: parseFloat(field.dataset.lat),
                lng: parseFloat(field.dataset.lng)
            };
        }
    }
    
    // Check parent container for autocomplete element
    const container = field.closest('.relative') || field.parentElement;
    const autocompleteElement = container?.querySelector('gmp-place-autocomplete-element');
    if (autocompleteElement?.dataset.lat && autocompleteElement.dataset.lng) {
        return {
            lat: parseFloat(autocompleteElement.dataset.lat),
            lng: parseFloat(autocompleteElement.dataset.lng)
        };
    }
    
    // Check field's own dataset
    if (field.dataset.lat && field.dataset.lng) {
        return {
            lat: parseFloat(field.dataset.lat),
            lng: parseFloat(field.dataset.lng)
        };
    }
    
    return null;
}

/**
 * Calculates price based on distance and vehicle
 */
export function calculatePrice(distance, vehicle) {
    if (!distance || !vehicle) return null;
    
    const estimatedDistance = Math.round(distance * 10) / 10;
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
    const priceBreakdown = `${estimatedDistance.toFixed(1)} km × Rs. ${pricePerKm}/km = Rs. ${totalPrice.toLocaleString('en-IN')}/-`;
    const estimatedPriceText = `₹${totalPrice.toLocaleString('en-IN')} (~${estimatedDistance} km)`;
    
    return {
        totalPrice,
        estimatedDistance,
        pricePerKm,
        isLocalCity,
        rateType,
        priceBreakdown,
        estimatedPriceText
    };
}

/**
 * Gets distance between two fields (pickup and dropoff)
 */
export async function getDistanceBetweenFields(pickupField, dropoffField, isFleetTab = true) {
    const pickupCoords = getCoordinatesFromField(pickupField);
    const dropoffCoords = getCoordinatesFromField(dropoffField);
    
    if (!pickupCoords || !dropoffCoords) {
        return null;
    }
    
    const origin = `${pickupCoords.lat},${pickupCoords.lng}`;
    const destination = `${dropoffCoords.lat},${dropoffCoords.lng}`;
    
    // Try road distance first
    let distance = await calculateRoadDistance(origin, destination);
    
    // Fallback to straight-line distance with 20% buffer
    if (distance === null) {
        distance = calculateDistance(pickupCoords.lat, pickupCoords.lng, dropoffCoords.lat, dropoffCoords.lng);
        distance = distance * 1.2;
    }
    
    return distance;
}

