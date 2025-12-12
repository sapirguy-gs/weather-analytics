# Weather Forecast Frontend

React frontend application for the Weather Forecast app, built with Vite.

## Features

- Current location weather detection using browser geolocation
- City mode: View current weather and 5-day forecast for any city
- Country mode: View weather for top 5 cities in a country
- Search functionality for custom cities and countries
- LocalStorage persistence for last selected city/country
- Clean, responsive UI with loading and error states

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Development Server

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173` (or the next available port).

**Important**: Make sure the backend server is running on `http://localhost:4000` before using the app.

## Browser Geolocation

The app uses the browser's geolocation API to detect your current location when you first open it. If you deny permission or geolocation is unavailable, the app will fall back to a default city (Seattle) or your last saved preference.

## LocalStorage

The app saves your preferences in the browser's localStorage:
- `wf:mode` - Last selected mode ('city' or 'country')
- `wf:lastCity` - Last selected city name
- `wf:lastCountry` - Last selected country code/name

On page refresh, the app will automatically restore your last selection.

## Usage

### City Mode
1. Select "City" mode
2. Choose a city from the dropdown or type a city name in the search box
3. View current weather conditions and 5-day forecast

### Country Mode
1. Select "Country" mode
2. Choose a country from the dropdown or type a country name/code in the search box
3. View current weather for the top 5 cities in that country

## API Endpoints

The frontend communicates with the backend API at `http://localhost:4000`:
- `GET /api/weather/current-location?lat=...&lon=...`
- `GET /api/weather/city/:cityName`
- `GET /api/weather/country/:countryCodeOrName`

## Building for Production

To create a production build:
```bash
npm run build
```

The built files will be in the `dist` directory.

