# Car Booking Application - Modular Structure

This application has been refactored into a modular structure for better maintainability and organization.

## File Structure

- **index.html** - Main HTML file with minimal inline JavaScript
- **styles.css** - All CSS styles
- **data.js** - All data arrays (FLEET_DATA, PACKAGE_DATA, ATTRACTION_DATA, COMMON_LOCATIONS)
- **server.py** - Simple HTTP server for local development
- **utils.js** - Utility functions (modals, forms, validation, API calls, TTS) - *To be created*
- **components.js** - UI rendering functions (fleet, packages, attractions, slideshows) - *To be created*
- **app.js** - Main app logic and initialization - *To be created*

## Running the Application

### Option 1: Using Python HTTP Server (Recommended)

```bash
# Start the server
python3 server.py

# Then open http://localhost:8000 in your browser
```

### Option 2: Using Python's Built-in Server

```bash
# Python 3
python3 -m http.server 8000

# Then open http://localhost:8000 in your browser
```

### Option 3: Using Node.js (if installed)

```bash
# Install serve globally (one time)
npm install -g serve

# Run the server
serve .

# Then open the URL shown in the terminal
```

## Why a Server is Needed

ES6 modules (`import`/`export`) require HTTP/HTTPS protocol and cannot work with the `file://` protocol due to browser security restrictions (CORS policy). This is why you need to run a local server.

## Module Responsibilities

### data.js
- Exports all data arrays used throughout the application
- Single source of truth for fleet, packages, attractions, and locations

### utils.js (Future)
- Modal management (showModal, closeModal)
- Form handling (validation, auto-save, prefill)
- API calls (Gemini API, Firebase)
- TTS functions
- Utility helpers

### components.js (Future)
- Rendering functions for fleet, packages, and attractions
- Slideshow management
- UI component creation

### app.js (Future)
- Application initialization
- Event listeners setup
- Main app logic coordination

## Usage

All modules are ES6 modules and are imported in index.html using:
```javascript
import { ... } from "./module-name.js";
```

## Google Maps Integration

The application includes Google Maps Places Autocomplete for pickup and dropoff location fields.

### Setting Up Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. **Enable the following APIs** (Important: Use the NEW APIs, not legacy):
   - **Maps JavaScript API**
   - **Places API (New)** - This is required! The legacy Places API is not available for new projects.
4. Go to "Credentials" and create an API key
5. (Optional) Restrict the API key to your domain for security
6. Replace `YOUR_GOOGLE_MAPS_API_KEY` in `index.html` (line 11) with your actual API key:
   ```html
   <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_ACTUAL_API_KEY&loading=async&libraries=places&callback=initGoogleMaps" async defer></script>
   ```

**Important Notes:**
- The application uses **PlaceAutocompleteElement** (New API) only - legacy Autocomplete is not supported
- Make sure to enable **Places API (New)**, not the legacy Places API
- Without a valid API key, the location autocomplete will not work, but the rest of the application will function normally
- If you see "Legacy API not enabled" errors, ensure you've enabled "Places API (New)" in Google Cloud Console
