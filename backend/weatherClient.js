// Load environment variables before any other code runs
import 'dotenv/config';

/**
 * Weather client for interacting with Open-Meteo APIs
 * Handles geocoding and weather data fetching
 */

const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Convert a city or country name to coordinates using Open-Meteo Geocoding API
 * @param {string} query - City or country name
 * @returns {Promise<{name: string, country: string, latitude: number, longitude: number}>}
 */
export async function geocodeLocation(query) {
  try {
    const response = await fetch(
      `${GEOCODING_API_URL}?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
    );

    if (!response.ok) {
      throw new Error(`Geocoding API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      throw new Error(`No location found for: ${query}`);
    }

    const result = data.results[0];
    return {
      name: result.name,
      country: result.country || result.country_code || 'Unknown',
      countryCode: result.country_code || result.country || 'Unknown', // Prioritize country_code (2-letter code)
      latitude: result.latitude,
      longitude: result.longitude,
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    throw error;
  }
}

/**
 * Fetch current weather and 5-day forecast for a given location
 * @param {number} latitude - Latitude
 * @param {number} longitude - Longitude
 * @returns {Promise<{current: object, forecast: Array}>}
 */
export async function fetchWeatherData(latitude, longitude) {
  try {
    // Fetch current weather and daily forecast
    // Request 7 days to ensure we have 5 future days after filtering out today
    const response = await fetch(
      `${WEATHER_API_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=7`
    );

    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.current || !data.daily) {
      throw new Error('Invalid weather data received');
    }

    // Normalize current weather
    const current = {
      temperature: data.current.temperature_2m,
      windSpeed: data.current.wind_speed_10m,
      humidity: data.current.relative_humidity_2m,
      weatherCode: data.current.weather_code,
    };

    // Get today's date in YYYY-MM-DD format
    // Open-Meteo returns dates in YYYY-MM-DD format
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // Filter forecast to exclude today and only show future days
    // Then take exactly 5 days
    const allForecastDays = data.daily.time.map((date, index) => {
      // Extract date part (YYYY-MM-DD) from the date string
      const dateStr = date.split('T')[0];
      return {
        date: date,
        dateStr: dateStr, // Store for comparison
        minTemp: data.daily.temperature_2m_min[index],
        maxTemp: data.daily.temperature_2m_max[index],
        weatherCode: data.daily.weather_code[index],
      };
    });

    // Filter out today and past days, then take exactly 5 days
    const forecast = allForecastDays
      .filter((day) => {
        // Only include dates that are strictly after today (not equal, not before)
        return day.dateStr > todayStr;
      })
      .slice(0, 5) // Take exactly 5 days
      .map((day) => ({
        // Remove dateStr from final output
        date: day.date,
        minTemp: day.minTemp,
        maxTemp: day.maxTemp,
        weatherCode: day.weatherCode,
      }));
    
    // If we don't have 5 days, log a warning for debugging
    if (forecast.length < 5) {
      console.warn(`Only got ${forecast.length} forecast days, expected 5. Today: ${todayStr}, Total days from API: ${allForecastDays.length}, Filtered days: ${allForecastDays.filter(d => d.dateStr > todayStr).length}`);
    }

    return { current, forecast };
  } catch (error) {
    console.error('Weather fetch error:', error);
    throw error;
  }
}

/**
 * Get weather code description (simplified mapping)
 * @param {number} code - Weather code from Open-Meteo
 * @returns {string} Human-readable description
 */
export function getWeatherDescription(code) {
  // Simplified WMO weather interpretation codes
  const weatherCodes = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow fall',
    73: 'Moderate snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail',
  };

  return weatherCodes[code] || 'Unknown';
}

