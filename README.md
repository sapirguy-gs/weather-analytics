# Weather Forecast

A full-stack web application for viewing current weather and forecasts for cities and countries around the world.

## Features

- **Current Location Weather**: Automatically detects your location using browser geolocation
- **City Mode**: View current weather and 5-day forecast for any city
- **Country Mode**: View current weather for top 5 cities in a country
- **Search Functionality**: Search for custom cities and countries
- **Persistent Preferences**: Remembers your last selection using localStorage
- **Clean UI**: Modern, responsive design with loading and error states

## Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: React + Vite
- **Weather API**: Open-Meteo (free, no API key required)
- **Language**: JavaScript (ES Modules)

## Project Structure

```
weatherForecast/
├── backend/          # Express API server
│   ├── server.js     # Main server file
│   ├── weatherClient.js  # Weather API client
│   └── package.json
├── frontend/         # React application
│   ├── src/
│   │   ├── App.jsx   # Main React component
│   │   └── App.css   # Styles
│   └── package.json
└── README.md         # This file
```

## How to Run Locally

### Prerequisites

- Node.js (v16 or higher)
- npm (comes with Node.js)

### Step 1: Start the Backend

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Create a `.env` file:
```bash
cp .env.example .env
```
Note: Open-Meteo doesn't require an API key, but the `.env` file is set up for future use.

4. Start the server:
```bash
npm start
```

The backend will run on `http://localhost:4000`.

### Step 2: Start the Frontend

1. Open a new terminal window/tab

2. Navigate to the frontend directory:
```bash
cd frontend
```

3. Install dependencies:
```bash
npm install
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` (or the next available port).

### Step 3: Open the App

Open your browser and navigate to the URL shown in the terminal (typically `http://localhost:5173`).

The app will:
1. Try to detect your current location (you may be prompted for permission)
2. If geolocation is denied or unavailable, it will fall back to a default city or your last saved preference
3. Allow you to search for cities or countries and view weather data

## API Endpoints

The backend provides the following endpoints:

- `GET /api/weather/current-location?lat=<lat>&lon=<lon>` - Get weather for coordinates
- `GET /api/weather/city/:cityName` - Get weather for a city
- `GET /api/weather/country/:countryCodeOrName` - Get weather for top cities in a country
- `GET /health` - Health check endpoint

## Development

### Backend Development

- Use `npm run dev` (with nodemon) for auto-reload during development
- The server uses ES modules (`"type": "module"`)
- Environment variables are loaded using `dotenv`

### Frontend Development

- Vite provides hot module replacement (HMR) for fast development
- The app uses React hooks for state management
- LocalStorage is used for persistence

## Notes

- The app uses Open-Meteo API which is free and doesn't require an API key
- CORS is configured to allow requests from `http://localhost:5173`
- All weather data is fetched in real-time from the Open-Meteo API
- The app remembers your last selection in localStorage and restores it on page refresh

## Troubleshooting

- **Backend won't start**: Make sure port 4000 is not in use by another application
- **Frontend can't connect to backend**: Ensure the backend is running on `http://localhost:4000`
- **Geolocation not working**: Check browser permissions and ensure you're using HTTPS or localhost
- **Weather data not loading**: Check the browser console and backend logs for error messages

