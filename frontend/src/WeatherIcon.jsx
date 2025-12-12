/**
 * WeatherIcon component - Maps weather codes to appropriate icons
 * Uses WMO weather interpretation codes from Open-Meteo
 */

function WeatherIcon({ code, size = 64, className = '' }) {
  // Map weather codes to icon components
  const getIcon = (weatherCode) => {
    // Clear sky
    if (weatherCode === 0) {
      return <SunIcon size={size} />;
    }
    // Mainly clear
    if (weatherCode === 1) {
      return <SunCloudIcon size={size} />;
    }
    // Partly cloudy
    if (weatherCode === 2) {
      return <SunCloudIcon size={size} />;
    }
    // Overcast
    if (weatherCode === 3) {
      return <CloudIcon size={size} />;
    }
    // Foggy
    if (weatherCode === 45 || weatherCode === 48) {
      return <FogIcon size={size} />;
    }
    // Light drizzle
    if (weatherCode === 51 || weatherCode === 53 || weatherCode === 55) {
      return <LightRainIcon size={size} />;
    }
    // Freezing drizzle
    if (weatherCode === 56 || weatherCode === 57) {
      return <FreezingRainIcon size={size} />;
    }
    // Slight rain
    if (weatherCode === 61) {
      return <LightRainIcon size={size} />;
    }
    // Moderate rain
    if (weatherCode === 63) {
      return <ModerateRainIcon size={size} />;
    }
    // Heavy rain
    if (weatherCode === 65) {
      return <HeavyRainIcon size={size} />;
    }
    // Freezing rain
    if (weatherCode === 66 || weatherCode === 67) {
      return <FreezingRainIcon size={size} />;
    }
    // Slight snow
    if (weatherCode === 71 || weatherCode === 73 || weatherCode === 75) {
      return <SnowIcon size={size} />;
    }
    // Snow grains
    if (weatherCode === 77) {
      return <SnowIcon size={size} />;
    }
    // Rain showers
    if (weatherCode === 80 || weatherCode === 81 || weatherCode === 82) {
      return <RainShowerIcon size={size} />;
    }
    // Snow showers
    if (weatherCode === 85 || weatherCode === 86) {
      return <SnowShowerIcon size={size} />;
    }
    // Thunderstorm
    if (weatherCode === 95 || weatherCode === 96 || weatherCode === 99) {
      return <ThunderstormIcon size={size} />;
    }
    // Default to cloud
    return <CloudIcon size={size} />;
  };

  return (
    <div className={`weather-icon ${className}`} style={{ width: size, height: size }}>
      {getIcon(code)}
    </div>
  );
}

// Sun icon (clear sky)
function SunIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="16" fill="#FFD700" />
      <line x1="32" y1="8" x2="32" y2="4" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
      <line x1="32" y1="60" x2="32" y2="64" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
      <line x1="8" y1="32" x2="4" y2="32" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
      <line x1="60" y1="32" x2="64" y2="32" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
      <line x1="18.34" y1="18.34" x2="15.76" y2="15.76" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
      <line x1="48.24" y1="48.24" x2="45.66" y2="45.66" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
      <line x1="18.34" y1="45.66" x2="15.76" y2="48.24" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
      <line x1="48.24" y1="15.76" x2="45.66" y2="18.34" stroke="#FFD700" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// Sun with cloud (partly cloudy)
function SunCloudIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="12" fill="#FFD700" />
      <path d="M40 32 C40 28, 44 24, 48 24 C52 24, 56 28, 56 32 C58 32, 60 34, 60 36 C60 38, 58 40, 56 40 L42 40 C40 40, 40 38, 40 36 C40 34, 40 32, 40 32 Z" fill="#E0E0E0" />
    </svg>
  );
}

// Cloud icon
function CloudIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M48 40 C52 40, 56 36, 56 32 C56 28, 52 24, 48 24 C46 20, 42 18, 38 18 C32 18, 28 22, 28 28 C24 28, 20 32, 20 36 C20 40, 24 44, 28 44 L48 44 C50 44, 52 42, 52 40 C52 38, 50 36, 48 36 C48 34, 48 32, 48 32 C48 30, 48 28, 48 28 C48 26, 48 24, 48 24 Z" fill="#B0B0B0" />
    </svg>
  );
}

// Light rain (cloud with one drop)
function LightRainIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M48 40 C52 40, 56 36, 56 32 C56 28, 52 24, 48 24 C46 20, 42 18, 38 18 C32 18, 28 22, 28 28 C24 28, 20 32, 20 36 C20 40, 24 44, 28 44 L48 44 C50 44, 52 42, 52 40 C52 38, 50 36, 48 36 C48 34, 48 32, 48 32 C48 30, 48 28, 48 28 C48 26, 48 24, 48 24 Z" fill="#B0B0B0" />
      <path d="M32 48 L32 56" stroke="#4A90E2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// Moderate rain (cloud with 2-3 drops)
function ModerateRainIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M48 40 C52 40, 56 36, 56 32 C56 28, 52 24, 48 24 C46 20, 42 18, 38 18 C32 18, 28 22, 28 28 C24 28, 20 32, 20 36 C20 40, 24 44, 28 44 L48 44 C50 44, 52 42, 52 40 C52 38, 50 36, 48 36 C48 34, 48 32, 48 32 C48 30, 48 28, 48 28 C48 26, 48 24, 48 24 Z" fill="#B0B0B0" />
      <path d="M28 48 L28 56" stroke="#4A90E2" strokeWidth="2" strokeLinecap="round" />
      <path d="M36 48 L36 56" stroke="#4A90E2" strokeWidth="2" strokeLinecap="round" />
      <path d="M44 48 L44 56" stroke="#4A90E2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// Heavy rain (cloud with many drops)
function HeavyRainIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M48 40 C52 40, 56 36, 56 32 C56 28, 52 24, 48 24 C46 20, 42 18, 38 18 C32 18, 28 22, 28 28 C24 28, 20 32, 20 36 C20 40, 24 44, 28 44 L48 44 C50 44, 52 42, 52 40 C52 38, 50 36, 48 36 C48 34, 48 32, 48 32 C48 30, 48 28, 48 28 C48 26, 48 24, 48 24 Z" fill="#808080" />
      <path d="M26 48 L26 58" stroke="#2E5C8A" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M32 46 L32 56" stroke="#2E5C8A" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M38 48 L38 58" stroke="#2E5C8A" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M44 46 L44 56" stroke="#2E5C8A" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M50 48 L50 58" stroke="#2E5C8A" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

// Freezing rain
function FreezingRainIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M48 40 C52 40, 56 36, 56 32 C56 28, 52 24, 48 24 C46 20, 42 18, 38 18 C32 18, 28 22, 28 28 C24 28, 20 32, 20 36 C20 40, 24 44, 28 44 L48 44 C50 44, 52 42, 52 40 C52 38, 50 36, 48 36 C48 34, 48 32, 48 32 C48 30, 48 28, 48 28 C48 26, 48 24, 48 24 Z" fill="#B0B0B0" />
      <path d="M32 48 L32 56" stroke="#87CEEB" strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="58" r="2" fill="#87CEEB" />
    </svg>
  );
}

// Snow
function SnowIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M48 40 C52 40, 56 36, 56 32 C56 28, 52 24, 48 24 C46 20, 42 18, 38 18 C32 18, 28 22, 28 28 C24 28, 20 32, 20 36 C20 40, 24 44, 28 44 L48 44 C50 44, 52 42, 52 40 C52 38, 50 36, 48 36 C48 34, 48 32, 48 32 C48 30, 48 28, 48 28 C48 26, 48 24, 48 24 Z" fill="#E0E0E0" />
      <path d="M28 48 L28 52 M32 46 L32 54 M36 48 L36 52" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="30" cy="50" r="1.5" fill="#FFFFFF" />
      <circle cx="34" cy="50" r="1.5" fill="#FFFFFF" />
    </svg>
  );
}

// Rain shower
function RainShowerIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M48 40 C52 40, 56 36, 56 32 C56 28, 52 24, 48 24 C46 20, 42 18, 38 18 C32 18, 28 22, 28 28 C24 28, 20 32, 20 36 C20 40, 24 44, 28 44 L48 44 C50 44, 52 42, 52 40 C52 38, 50 36, 48 36 C48 34, 48 32, 48 32 C48 30, 48 28, 48 28 C48 26, 48 24, 48 24 Z" fill="#B0B0B0" />
      <path d="M30 48 L28 54 M36 48 L34 54 M42 48 L40 54" stroke="#4A90E2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// Snow shower
function SnowShowerIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M48 40 C52 40, 56 36, 56 32 C56 28, 52 24, 48 24 C46 20, 42 18, 38 18 C32 18, 28 22, 28 28 C24 28, 20 32, 20 36 C20 40, 24 44, 28 44 L48 44 C50 44, 52 42, 52 40 C52 38, 50 36, 48 36 C48 34, 48 32, 48 32 C48 30, 48 28, 48 28 C48 26, 48 24, 48 24 Z" fill="#E0E0E0" />
      <path d="M30 48 L28 52 M36 48 L34 52 M42 48 L40 52" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="29" cy="50" r="1" fill="#FFFFFF" />
      <circle cx="35" cy="50" r="1" fill="#FFFFFF" />
      <circle cx="41" cy="50" r="1" fill="#FFFFFF" />
    </svg>
  );
}

// Thunderstorm
function ThunderstormIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M48 40 C52 40, 56 36, 56 32 C56 28, 52 24, 48 24 C46 20, 42 18, 38 18 C32 18, 28 22, 28 28 C24 28, 20 32, 20 36 C20 40, 24 44, 28 44 L48 44 C50 44, 52 42, 52 40 C52 38, 50 36, 48 36 C48 34, 48 32, 48 32 C48 30, 48 28, 48 28 C48 26, 48 24, 48 24 Z" fill="#505050" />
      <path d="M32 44 L28 52 L34 52 L30 60 L38 48 L32 48 Z" fill="#FFD700" stroke="#FFA500" strokeWidth="1" />
    </svg>
  );
}

// Fog
function FogIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M48 40 C52 40, 56 36, 56 32 C56 28, 52 24, 48 24 C46 20, 42 18, 38 18 C32 18, 28 22, 28 28 C24 28, 20 32, 20 36 C20 40, 24 44, 28 44 L48 44 C50 44, 52 42, 52 40 C52 38, 50 36, 48 36 C48 34, 48 32, 48 32 C48 30, 48 28, 48 28 C48 26, 48 24, 48 24 Z" fill="#D0D0D0" opacity="0.6" />
      <line x1="16" y1="50" x2="52" y2="50" stroke="#C0C0C0" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      <line x1="20" y1="54" x2="48" y2="54" stroke="#C0C0C0" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

export default WeatherIcon;

