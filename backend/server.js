// Load environment variables at the very top
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { geocodeLocation, fetchWeatherData, getWeatherDescription } from './weatherClient.js';

const app = express();
const PORT = process.env.PORT || 4000;

// CORS configuration for frontend
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());

/**
 * Predefined top cities by country
 * Used when fetching country weather
 */
const TOP_CITIES_BY_COUNTRY = {
  US: ['Seattle', 'New York City', 'Washington', 'Los Angeles', 'Miami'],
  GB: ['London', 'Manchester', 'Birmingham', 'Liverpool', 'Edinburgh'],
  FR: ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Nice'],
  DE: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne'],
  IN: ['Mumbai', 'Delhi', 'Bangalore', 'Kolkata', 'Chennai'],
  JP: ['Tokyo', 'Osaka', 'Kyoto', 'Yokohama', 'Sapporo'],
  CA: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa'],
  AU: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'],
  BR: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador', 'Fortaleza'],
  CN: ['Beijing', 'Shanghai', 'Guangzhou', 'Shenzhen', 'Chengdu'],
};

/**
 * GET /api/weather/current-location
 * Fetches weather for a given latitude/longitude
 * Query params: lat, lon
 */
app.get('/api/weather/current-location', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lon = parseFloat(req.query.lon);

    if (isNaN(lat) || isNaN(lon)) {
      return res.status(400).json({ error: 'Invalid latitude or longitude' });
    }

    // Fetch weather data
    const { current, forecast } = await fetchWeatherData(lat, lon);

    // Try to get location name from reverse geocoding using OpenStreetMap Nominatim (free, no API key)
    let locationName = 'Current Location';
    let country = 'Unknown';
    try {
      // Use Nominatim reverse geocoding API (OpenStreetMap, free and no API key required)
      // Add timeout using AbortController
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
      
      const reverseGeoResponse = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'WeatherForecastApp/1.0' // Required by Nominatim
          },
          signal: controller.signal
        }
      );
      
      clearTimeout(timeoutId);
      
      if (reverseGeoResponse.ok) {
        const reverseData = await reverseGeoResponse.json();
        if (reverseData.address) {
          const addr = reverseData.address;
          // Try to get city name (could be city, town, village, or municipality)
          locationName = addr.city || addr.town || addr.village || addr.municipality || 
                        addr.county || addr.state || reverseData.display_name?.split(',')[0] || 'Current Location';
          country = addr.country || addr.country_code || 'Unknown';
          
          // If we got a very generic name, try to include more context
          if (locationName === 'Current Location' && reverseData.display_name) {
            const parts = reverseData.display_name.split(',');
            if (parts.length > 0) {
              locationName = parts[0].trim();
              // Try to extract country from the end of display_name
              if (parts.length > 1) {
                country = parts[parts.length - 1].trim();
              }
            }
          }
        } else if (reverseData.display_name) {
          // Fallback to display_name if address is not available
          const parts = reverseData.display_name.split(',');
          locationName = parts[0]?.trim() || 'Current Location';
          country = parts[parts.length - 1]?.trim() || 'Unknown';
        }
      }
    } catch (err) {
      // If reverse geocoding fails (timeout, network error, etc.), use formatted coordinates
      if (err.name !== 'AbortError') {
        console.log('Reverse geocoding failed:', err.message);
      } else {
        console.log('Reverse geocoding timed out');
      }
      // Use a more user-friendly format for coordinates
      locationName = `Location (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
      country = 'Unknown';
    }

    // Normalize response
    const response = {
      name: locationName,
      country: country,
      latitude: lat,
      longitude: lon,
      current: {
        temperature: current.temperature,
        windSpeed: current.windSpeed,
        humidity: current.humidity,
        weatherCode: current.weatherCode,
        description: getWeatherDescription(current.weatherCode),
      },
      forecast: forecast.map((day) => ({
        date: day.date,
        minTemp: day.minTemp,
        maxTemp: day.maxTemp,
        weatherCode: day.weatherCode,
        description: getWeatherDescription(day.weatherCode),
      })),
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching current location weather:', error);
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});

/**
 * GET /api/weather/city/:cityName
 * Fetches weather for a specific city
 */
app.get('/api/weather/city/:cityName', async (req, res) => {
  try {
    const cityName = req.params.cityName;

    if (!cityName) {
      return res.status(400).json({ error: 'City name is required' });
    }

    // Geocode the city
    const location = await geocodeLocation(cityName);

    // Fetch weather data
    const { current, forecast } = await fetchWeatherData(location.latitude, location.longitude);

    // Normalize response
    const response = {
      name: location.name,
      country: location.country,
      latitude: location.latitude,
      longitude: location.longitude,
      current: {
        temperature: current.temperature,
        windSpeed: current.windSpeed,
        humidity: current.humidity,
        weatherCode: current.weatherCode,
        description: getWeatherDescription(current.weatherCode),
      },
      forecast: forecast.map((day) => ({
        date: day.date,
        minTemp: day.minTemp,
        maxTemp: day.maxTemp,
        weatherCode: day.weatherCode,
        description: getWeatherDescription(day.weatherCode),
      })),
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching city weather:', error);
    res.status(500).json({ error: 'Failed to fetch weather data for this city' });
  }
});

/**
 * GET /api/weather/country/:countryCodeOrName
 * Fetches weather for top cities in a country
 */
app.get('/api/weather/country/:countryCodeOrName', async (req, res) => {
  try {
    const countryCodeOrName = req.params.countryCodeOrName.trim();
    const countryCodeOrNameUpper = countryCodeOrName.toUpperCase();

    // Country name to code mapping (check this first)
    const countryNameMap = {
      'UNITED STATES': 'US',
      'USA': 'US',
      'US': 'US',
      'UNITED KINGDOM': 'GB',
      'UK': 'GB',
      'GB': 'GB',
      'FRANCE': 'FR',
      'FR': 'FR',
      'GERMANY': 'DE',
      'DE': 'DE',
      'INDIA': 'IN',
      'IN': 'IN',
      'JAPAN': 'JP',
      'JP': 'JP',
      'CANADA': 'CA',
      'CA': 'CA',
      'AUSTRALIA': 'AU',
      'AU': 'AU',
      'BRAZIL': 'BR',
      'BR': 'BR',
      'CHINA': 'CN',
      'CN': 'CN',
    };

    // Get top cities for this country - try direct lookup first
    let countryCode = countryCodeOrNameUpper;
    let topCities = TOP_CITIES_BY_COUNTRY[countryCodeOrNameUpper];

    // If not found by direct lookup, try name mapping
    if (!topCities && countryNameMap[countryCodeOrNameUpper]) {
      countryCode = countryNameMap[countryCodeOrNameUpper];
      topCities = TOP_CITIES_BY_COUNTRY[countryCode];
    }

    // If still not found, try geocoding to get country code
    if (!topCities) {
      try {
        const geoResult = await geocodeLocation(countryCodeOrName);
        // The geocoding API returns country_code (2-letter code) in the result
        const geoCountryCode = geoResult.countryCode || geoResult.country;
        if (geoCountryCode && geoCountryCode.length === 2) {
          countryCode = geoCountryCode.toUpperCase();
          topCities = TOP_CITIES_BY_COUNTRY[countryCode];
        }
        // If still not found, try the name mapping again with the geocoded country
        if (!topCities && geoCountryCode && countryNameMap[geoCountryCode.toUpperCase()]) {
          countryCode = countryNameMap[geoCountryCode.toUpperCase()];
          topCities = TOP_CITIES_BY_COUNTRY[countryCode];
        }
      } catch (err) {
        console.log('Geocoding failed for country lookup:', err);
      }
    }

    if (!topCities || topCities.length === 0) {
      return res.status(404).json({ error: `No top cities configured for country: ${countryCodeOrName}` });
    }

    // Helper function to try multiple city name variations
    const tryGeocodeCity = async (cityName, countryCode) => {
      // Create list of variations to try
      const variations = [];
      
      // Add original name
      variations.push(cityName);
      
      // Handle special cases
      if (cityName === 'Washington' && countryCode === 'US') {
        // For Washington in US, prioritize Washington D.C. over Washington state
        variations.push('Washington, D.C.');
        variations.push('Washington D.C.');
        variations.push('Washington DC');
        variations.push('Washington District of Columbia');
      } else if (cityName === 'Washington DC') {
        variations.push('Washington, D.C.');
        variations.push('Washington D.C.');
        variations.push('Washington');
      } else if (cityName.includes(' ')) {
        // Try without spaces for compound names
        variations.push(cityName.replace(/\s+/g, ''));
      }
      
      // Try each variation
      for (const variation of variations) {
        try {
          let location = await geocodeLocation(variation);
          
          // Verify the location is in the correct country (if country code is available)
          const locationCountryCode = location.countryCode || location.country;
          if (countryCode && countryCode.length === 2) {
            if (locationCountryCode && locationCountryCode.toUpperCase() === countryCode) {
              return location; // Found correct city in correct country
            } else {
              // Try with country code suffix
              try {
                location = await geocodeLocation(`${variation}, ${countryCode}`);
                const verifiedCountryCode = location.countryCode || location.country;
                if (verifiedCountryCode && verifiedCountryCode.toUpperCase() === countryCode) {
                  return location;
                }
              } catch (e) {
                // Continue to next variation
              }
            }
          } else {
            // No country code to verify, return first successful result
            return location;
          }
        } catch (err) {
          // Try next variation
          continue;
        }
      }
      
      // If all variations failed, try with country code as last resort
      if (countryCode) {
        for (const variation of variations) {
          try {
            const location = await geocodeLocation(`${variation}, ${countryCode}`);
            return location;
          } catch (err) {
            continue;
          }
        }
      }
      
      throw new Error(`Could not geocode any variation of: ${cityName}`);
    };

    // Fetch weather for each city
    const citiesWeather = await Promise.all(
      topCities.map(async (cityName) => {
        try {
          const location = await tryGeocodeCity(cityName, countryCode);
          
          const { current } = await fetchWeatherData(location.latitude, location.longitude);
          return {
            name: location.name,
            latitude: location.latitude,
            longitude: location.longitude,
            temperature: current.temperature,
            weatherCode: current.weatherCode,
            description: getWeatherDescription(current.weatherCode),
          };
        } catch (error) {
          console.error(`Error fetching weather for ${cityName}:`, error);
          // Return a placeholder if fetch fails
          return {
            name: cityName,
            latitude: null,
            longitude: null,
            temperature: null,
            weatherCode: null,
            description: 'Data unavailable',
          };
        }
      })
    );

    // Try to get the capital city name
    let capital = null;
    try {
      const capitalGeo = await geocodeLocation(`${countryCode} capital`);
      capital = capitalGeo.name;
    } catch (err) {
      // Capital lookup is optional
    }

    const response = {
      country: countryCode || countryCodeOrName,
      capital: capital,
      cities: citiesWeather,
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching country weather:', error);
    res.status(500).json({ error: 'Failed to fetch weather data for this country' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Weather Forecast API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Weather Forecast API server running on http://localhost:${PORT}`);
});

