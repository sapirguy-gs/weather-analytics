# Weather Forecast Backend

Backend API server for the Weather Forecast application, built with Node.js and Express.

## Features

- RESTful API endpoints for weather data
- Integration with Open-Meteo API (free, no API key required)
- Geocoding support for cities and countries
- Current weather and 5-day forecast data
- Top cities weather for countries

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (optional for now, as Open-Meteo doesn't require an API key):
```bash
cp .env.example .env
```

The `.env` file is set up for future use if you want to switch to another weather provider that requires an API key.

## Environment Variables

Currently, the app uses Open-Meteo which doesn't require an API key. If you switch to another provider, add your API key to `.env`:

```
WEATHER_API_KEY=your_api_key_here
```

**Important**: The `dotenv` package is configured to load environment variables at the top of any module that reads `process.env`. This ensures variables are available before any code executes.

## Running the Server

Start the development server:
```bash
npm start
```

Or use nodemon for auto-reload during development:
```bash
npm run dev
```

The server will run on `http://localhost:4000`.

## API Endpoints

### GET /api/weather/current-location
Get weather for a specific latitude/longitude.

**Query Parameters:**
- `lat` (required): Latitude
- `lon` (required): Longitude

**Example:**
```
GET /api/weather/current-location?lat=47.6062&lon=-122.3321
```

### GET /api/weather/city/:cityName
Get current weather and 5-day forecast for a city.

**Example:**
```
GET /api/weather/city/Seattle
```

### GET /api/weather/country/:countryCodeOrName
Get current weather for top 5 cities in a country.

**Example:**
```
GET /api/weather/country/US
GET /api/weather/country/United%20States
```

### GET /health
Health check endpoint.

## Error Handling

All endpoints return JSON responses. On error, the response will include an `error` field with a descriptive message.

## Notes

- The server uses ES modules (`"type": "module"` in `package.json`)
- CORS is enabled for `http://localhost:5173` (frontend dev server)
- Environment variables are loaded using `import 'dotenv/config'` at the top of modules that need them

