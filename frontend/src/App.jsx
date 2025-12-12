import { useState, useEffect } from 'react';
import WeatherIcon from './WeatherIcon';
import './App.css';

const API_BASE_URL = 'http://localhost:4000/api/weather';

// Common cities and countries for dropdowns
const COMMON_CITIES = ['Seattle', 'New York', 'London', 'Tokyo', 'Paris', 'Sydney', 'Mumbai', 'Berlin'];
const COMMON_COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'IN', name: 'India' },
  { code: 'JP', name: 'Japan' },
  { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' },
];

// Helper function to format current date
function getCurrentDate() {
  const today = new Date();
  return today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function App() {
  const [mode, setMode] = useState('city'); // 'city' or 'country'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cityWeather, setCityWeather] = useState(null);
  const [countryWeather, setCountryWeather] = useState(null);
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [searchInput, setSearchInput] = useState('');

  // Load saved preferences from localStorage on mount
  useEffect(() => {
    const savedMode = localStorage.getItem('wf:mode');
    const savedCity = localStorage.getItem('wf:lastCity');
    const savedCountry = localStorage.getItem('wf:lastCountry');

    if (savedMode) {
      setMode(savedMode);
    }

    // Try to get user's current location first
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const data = await fetchCityWeatherByCoords(latitude, longitude);
            setCityWeather(data);
            setLoading(false);
          } catch (err) {
            console.error('Error fetching current location weather:', err);
            // Fallback to saved preference or default
            await loadSavedPreference(savedMode, savedCity, savedCountry);
          }
        },
        async (err) => {
          console.log('Geolocation denied or failed:', err);
          // Fallback to saved preference or default
          await loadSavedPreference(savedMode, savedCity, savedCountry);
        }
      );
    } else {
      // Geolocation not supported, use saved preference or default
      loadSavedPreference(savedMode, savedCity, savedCountry);
    }
  }, []);

  const loadSavedPreference = async (savedMode, savedCity, savedCountry) => {
    if (savedMode === 'country' && savedCountry) {
      setSelectedCountry(savedCountry);
      await fetchCountryWeather(savedCountry);
    } else if (savedCity) {
      setSelectedCity(savedCity);
      await fetchCityWeather(savedCity);
    } else {
      // Default fallback
      await fetchCityWeather('Seattle');
    }
    setLoading(false);
  };

  const fetchCityWeatherByCoords = async (lat, lon) => {
    try {
      const response = await fetch(`${API_BASE_URL}/current-location?lat=${lat}&lon=${lon}`);
      if (!response.ok) {
        throw new Error('Failed to fetch weather');
      }
      return await response.json();
    } catch (err) {
      throw new Error('Could not load weather data. Please try again.');
    }
  };

  const fetchCityWeather = async (cityName) => {
    if (!cityName) return;

    setLoading(true);
    setError(null);
    setCityWeather(null);
    setCountryWeather(null);

    try {
      const response = await fetch(`${API_BASE_URL}/city/${encodeURIComponent(cityName)}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch weather');
      }

      const data = await response.json();
      setCityWeather(data);
      setSelectedCity(cityName);
      localStorage.setItem('wf:lastCity', cityName);
      localStorage.setItem('wf:mode', 'city');
    } catch (err) {
      setError(err.message || 'Could not load weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCountryWeather = async (countryCodeOrName) => {
    if (!countryCodeOrName) return;

    setLoading(true);
    setError(null);
    setCityWeather(null);
    setCountryWeather(null);

    try {
      const response = await fetch(`${API_BASE_URL}/country/${encodeURIComponent(countryCodeOrName)}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch weather');
      }

      const data = await response.json();
      setCountryWeather(data);
      setSelectedCountry(countryCodeOrName);
      localStorage.setItem('wf:lastCountry', countryCodeOrName);
      localStorage.setItem('wf:mode', 'country');
    } catch (err) {
      setError(err.message || 'Could not load weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setError(null);
    setSearchInput('');
    localStorage.setItem('wf:mode', newMode);
  };

  const handleCitySelect = (cityName) => {
    fetchCityWeather(cityName);
  };

  const handleCountrySelect = (countryCode) => {
    fetchCountryWeather(countryCode);
  };

  const handleSearch = async () => {
    if (!searchInput.trim()) return;

    const searchTerm = searchInput.trim();
    setSearchInput('');
    setLoading(true);
    setError(null);
    setCityWeather(null);
    setCountryWeather(null);

    // Smart search: Try city first, then country if city fails
    try {
      // First, try as a city
      const cityResponse = await fetch(`${API_BASE_URL}/city/${encodeURIComponent(searchTerm)}`);
      
      if (cityResponse.ok) {
        const cityData = await cityResponse.json();
        // Check if the result is actually a city (has forecast data) or if it's a country-level result
        if (cityData.forecast && cityData.forecast.length > 0) {
          // It's a valid city with forecast data
          setCityWeather(cityData);
          setSelectedCity(searchTerm);
          setMode('city');
          localStorage.setItem('wf:lastCity', searchTerm);
          localStorage.setItem('wf:mode', 'city');
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      // City fetch failed, continue to try country
      console.log('City search failed, trying as country:', err);
    }

    // If city search failed or didn't return valid data, try as country
    try {
      const countryResponse = await fetch(`${API_BASE_URL}/country/${encodeURIComponent(searchTerm)}`);
      
      if (countryResponse.ok) {
        const countryData = await countryResponse.json();
        setCountryWeather(countryData);
        setSelectedCountry(searchTerm);
        setMode('country');
        localStorage.setItem('wf:lastCountry', searchTerm);
        localStorage.setItem('wf:mode', 'country');
        setLoading(false);
        return;
      } else {
        // Country also failed
        const errorData = await countryResponse.json();
        throw new Error(errorData.error || 'Location not found. Please try a different city or country.');
      }
    } catch (err) {
      setError(err.message || 'Could not find weather data for this location. Please try a different city or country.');
      setLoading(false);
    }
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Weather Forecast</h1>
      </header>

      <main className="app-main">
        {/* Mode Selector */}
        <div className="mode-selector">
          <button
            className={`mode-btn ${mode === 'city' ? 'active' : ''}`}
            onClick={() => handleModeChange('city')}
          >
            City
          </button>
          <button
            className={`mode-btn ${mode === 'country' ? 'active' : ''}`}
            onClick={() => handleModeChange('country')}
          >
            Country
          </button>
        </div>

        {/* City Mode UI */}
        {mode === 'city' && (
          <div className="mode-section">
            <div className="controls">
              <div className="dropdown-group">
                <label htmlFor="city-select">Select a city:</label>
                <select
                  id="city-select"
                  value={selectedCity}
                  onChange={(e) => handleCitySelect(e.target.value)}
                  className="select-input"
                >
                  <option value="">Choose a city...</option>
                  {COMMON_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div className="search-group">
                <label htmlFor="city-search">Or search for a city or country:</label>
                <div className="search-input-group">
                  <input
                    id="city-search"
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyPress={handleSearchKeyPress}
                    placeholder="Enter city or country name (auto-detected)..."
                    className="text-input"
                  />
                  <button onClick={handleSearch} className="search-btn">
                    Search
                  </button>
                </div>
              </div>
            </div>

            {/* City Weather Display */}
            {loading && <div className="loading">Loading weather...</div>}
            {error && <div className="error">{error}</div>}
            {cityWeather && !loading && (
              <div className="weather-display">
                <div className="current-weather-card">
                  <h2>
                    {cityWeather.name}, {cityWeather.country}
                  </h2>
                  <p className="current-date">{getCurrentDate()}</p>
                  <div className="current-weather-details">
                    <div className="temperature-section">
                      <WeatherIcon code={cityWeather.current.weatherCode} size={80} className="current-weather-icon" />
                      <div className="temperature">
                        {Math.round(cityWeather.current.temperature)}°C
                      </div>
                    </div>
                    <div className="weather-info">
                      <div className="weather-description">
                        {cityWeather.current.description}
                      </div>
                      <div className="weather-metrics">
                        <div>Wind: {Math.round(cityWeather.current.windSpeed)} km/h</div>
                        {cityWeather.current.humidity && (
                          <div>Humidity: {cityWeather.current.humidity}%</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {cityWeather.forecast && cityWeather.forecast.length > 0 && (
                  <div className="forecast-section">
                    <h3>5-Day Forecast</h3>
                    <div className="forecast-list">
                      {cityWeather.forecast.map((day, index) => (
                        <div key={index} className="forecast-item">
                          <div className="forecast-date">
                            {new Date(day.date).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </div>
                          <WeatherIcon code={day.weatherCode} size={48} className="forecast-icon" />
                          <div className="forecast-temps">
                            <span className="temp-max">{Math.round(day.maxTemp)}°</span>
                            <span className="temp-min">{Math.round(day.minTemp)}°</span>
                          </div>
                          <div className="forecast-description">{day.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Country Mode UI */}
        {mode === 'country' && (
          <div className="mode-section">
            <div className="controls">
              <div className="dropdown-group">
                <label htmlFor="country-select">Select a country:</label>
                <select
                  id="country-select"
                  value={selectedCountry}
                  onChange={(e) => handleCountrySelect(e.target.value)}
                  className="select-input"
                >
                  <option value="">Choose a country...</option>
                  {COMMON_COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="search-group">
                <label htmlFor="country-search">Or search for a city or country:</label>
                <div className="search-input-group">
                  <input
                    id="country-search"
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyPress={handleSearchKeyPress}
                    placeholder="Enter city or country name (auto-detected)..."
                    className="text-input"
                  />
                  <button onClick={handleSearch} className="search-btn">
                    Search
                  </button>
                </div>
              </div>
            </div>

            {/* Country Weather Display */}
            {loading && <div className="loading">Loading weather...</div>}
            {error && <div className="error">{error}</div>}
            {countryWeather && !loading && (
              <div className="weather-display">
                <div className="country-header">
                  <h2>{countryWeather.country}</h2>
                  <p className="current-date">{getCurrentDate()}</p>
                  {countryWeather.capital && (
                    <p className="capital">Capital: {countryWeather.capital}</p>
                  )}
                </div>

                {countryWeather.cities && countryWeather.cities.length > 0 && (
                  <div className="cities-grid">
                    <h3>Top Cities Weather</h3>
                    <div className="cities-list">
                      {countryWeather.cities.map((city, index) => (
                        <div key={index} className="city-card">
                          <div className="city-name">{city.name}</div>
                          {city.temperature !== null ? (
                            <>
                              <WeatherIcon code={city.weatherCode} size={56} className="city-icon" />
                              <div className="city-temp">
                                {Math.round(city.temperature)}°C
                              </div>
                              <div className="city-description">{city.description}</div>
                            </>
                          ) : (
                            <div className="city-unavailable">Data unavailable</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

