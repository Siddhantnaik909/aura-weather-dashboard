/* ==========================================================================
   AURA WEATHER SYSTEM - CORE ENGINE (FULL-STACK PROXY CLIENT)
   ========================================================================== */

// --- Configuration & WMO Weather Code Directory ---
const WEATHER_CODES = {
  0: { desc: 'Clear Sky', theme: 'clear', icon: 'sun-moon' },
  1: { desc: 'Mainly Clear', theme: 'clear', icon: 'sun-moon-part' },
  2: { desc: 'Partly Cloudy', theme: 'cloudy', icon: 'cloud-part' },
  3: { desc: 'Overcast', theme: 'cloudy', icon: 'cloud' },
  45: { desc: 'Misty Fog', theme: 'foggy', icon: 'fog' },
  48: { desc: 'Rime Fog', theme: 'foggy', icon: 'fog' },
  51: { desc: 'Light Drizzle', theme: 'rainy', icon: 'drizzle' },
  53: { desc: 'Moderate Drizzle', theme: 'rainy', icon: 'drizzle' },
  55: { desc: 'Dense Drizzle', theme: 'rainy', icon: 'drizzle' },
  56: { desc: 'Light Freezing Drizzle', theme: 'snowy', icon: 'sleet' },
  57: { desc: 'Dense Freezing Drizzle', theme: 'snowy', icon: 'sleet' },
  61: { desc: 'Slight Rain', theme: 'rainy', icon: 'rain' },
  63: { desc: 'Moderate Rain', theme: 'rainy', icon: 'rain' },
  65: { desc: 'Heavy Rain', theme: 'rainy', icon: 'rain' },
  66: { desc: 'Light Freezing Rain', theme: 'snowy', icon: 'sleet' },
  67: { desc: 'Heavy Freezing Rain', theme: 'snowy', icon: 'sleet' },
  71: { desc: 'Slight Snowfall', theme: 'snowy', icon: 'snow' },
  73: { desc: 'Moderate Snowfall', theme: 'snowy', icon: 'snow' },
  75: { desc: 'Heavy Snowfall', theme: 'snowy', icon: 'snow' },
  77: { desc: 'Snow Grains', theme: 'snowy', icon: 'snow' },
  80: { desc: 'Slight Rain Showers', theme: 'rainy', icon: 'rain' },
  81: { desc: 'Moderate Rain Showers', theme: 'rainy', icon: 'rain' },
  82: { desc: 'Violent Rain Showers', theme: 'rainy', icon: 'storm' },
  85: { desc: 'Slight Snow Showers', theme: 'snowy', icon: 'snow' },
  86: { desc: 'Heavy Snow Showers', theme: 'snowy', icon: 'snow' },
  95: { desc: 'Thunderstorm', theme: 'rainy', icon: 'storm' },
  96: { desc: 'Thunderstorm with Hail', theme: 'rainy', icon: 'storm' },
  99: { desc: 'Severe Thunderstorm', theme: 'rainy', icon: 'storm' },
};

// Telemetry message lists for radar scanner feedback
const TELEMETRY_PHRASES = [
  'Initializing radar sweep...',
  'Broadcasting tropospheric pulse...',
  'Triangulating coordinates...',
  'Probing barometric pressure fields...',
  'Measuring regional UV coefficients...',
  'Analyzing dew-point matrices...',
  'Calculating cubic temperature splines...',
  'Establishing cloud proxy link...',
  'Extracting solar schedule arcs...',
  'Decoding dynamic humidity telemetry...',
  'Compiling atmospheric conditions...'
];

// --- App State Management ---
const state = {
  currentLocation: {
    name: 'New Delhi',
    country: 'India',
    lat: 28.6139,
    lon: 77.2090,
    timezone: 'Asia/Kolkata'
  },
  forecastData: null,
  tempUnit: 'C', // 'C' or 'F'
  clockTimer: null,
  localOffsetSeconds: 0
};

// --- SVG Inline Weather Icon Engine ---
function getWeatherIconSVG(iconName, isDay = 1) {
  const day = isDay === 1;
  const strokeColor = 'currentColor';

  switch (iconName) {
    case 'sun-moon':
      if (day) {
        return `
          <svg class="artwork-svg rotate-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="50" cy="50" r="18" fill="rgba(253, 224, 71, 0.1)"></circle>
            <line x1="50" y1="14" x2="50" y2="24"></line>
            <line x1="50" y1="76" x2="50" y2="86"></line>
            <line x1="14" y1="50" x2="24" y2="50"></line>
            <line x1="76" y1="50" x2="86" y2="50"></line>
            <line x1="24.5" y1="24.5" x2="31.6" y2="31.6"></line>
            <line x1="68.4" y1="68.4" x2="75.5" y2="75.5"></line>
            <line x1="24.5" y1="75.5" x2="31.6" y2="68.4"></line>
            <line x1="68.4" y1="31.6" x2="75.5" y2="24.5"></line>
          </svg>
        `;
      } else {
        return `
          <svg class="artwork-svg pulse" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M46 72A24 24 0 0 1 70 42a25 25 0 0 0-24 30z" fill="rgba(167, 139, 250, 0.1)"></path>
            <circle cx="30" cy="25" r="1" fill="${strokeColor}"></circle>
            <circle cx="78" cy="22" r="1" fill="${strokeColor}"></circle>
            <circle cx="74" cy="65" r="1.5" fill="${strokeColor}"></circle>
          </svg>
        `;
      }

    case 'sun-moon-part':
      if (day) {
        return `
          <svg class="artwork-svg float-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="40" cy="40" r="14" fill="rgba(253, 224, 71, 0.08)"></circle>
            <line x1="40" y1="12" x2="40" y2="20"></line>
            <line x1="40" y1="60" x2="40" y2="68"></line>
            <line x1="12" y1="40" x2="20" y2="40"></line>
            <line x1="60" y1="40" x2="68" y2="40"></line>
            <path d="M45 52a16 16 0 0 1 31-5 16 16 0 1 1-31 5z" fill="var(--glass-bg)" backdrop-filter="blur(5px)"></path>
          </svg>
        `;
      } else {
        return `
          <svg class="artwork-svg float-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M38 48A18 18 0 0 1 56 25a19 19 0 0 0-18 23z" fill="rgba(167, 139, 250, 0.05)"></path>
            <path d="M45 52a16 16 0 0 1 31-5 16 16 0 1 1-31 5z" fill="var(--glass-bg)" backdrop-filter="blur(5px)"></path>
          </svg>
        `;
      }

    case 'cloud-part':
      return `
        <svg class="artwork-svg float-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="36" cy="38" r="12" fill="rgba(253, 224, 71, 0.08)" stroke-width="3"></circle>
          <path d="M36 62a15 15 0 0 1 29-4 15 15 0 1 1-29 4z" fill="var(--glass-bg)" backdrop-filter="blur(5px)"></path>
        </svg>
      `;

    case 'cloud':
      return `
        <svg class="artwork-svg float-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M30 64a16 16 0 0 1 31-4 15 15 0 0 1 24 10c0 5-4 9-9 9H35c-5 0-5-15-5-15z" fill="rgba(255,255,255,0.05)" opacity="0.65"></path>
          <path d="M22 68a14 14 0 0 1 27-3 13 13 0 0 1 20 8 10 10 0 0 1-10 10H27a10 10 0 0 1-5-15z" fill="var(--glass-bg)"></path>
        </svg>
      `;

    case 'drizzle':
      return `
        <svg class="artwork-svg float-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M32 58a15 15 0 0 1 29-4 15 15 0 1 1-29 4z" fill="var(--glass-bg)"></path>
          <line x1="38" y1="72" x2="35" y2="82" stroke-dasharray="3 3"></line>
          <line x1="52" y1="74" x2="49" y2="84" stroke-dasharray="3 3"></line>
          <line x1="64" y1="70" x2="61" y2="80" stroke-dasharray="3 3"></line>
        </svg>
      `;

    case 'rain':
      return `
        <svg class="artwork-svg float-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M30 54a16 16 0 0 1 31-4 15 15 0 0 1 24 10c0 5-4 9-9 9H35c-5 0-5-15-5-15z" fill="rgba(255,255,255,0.05)" opacity="0.5"></path>
          <path d="M22 58a14 14 0 0 1 27-3 13 13 0 0 1 20 8 10 10 0 0 1-10 10H27a10 10 0 0 1-5-15z" fill="var(--glass-bg)"></path>
          <line x1="32" y1="78" x2="26" y2="92" stroke="#38bdf8" stroke-width="3"></line>
          <line x1="48" y1="80" x2="42" y2="94" stroke="#38bdf8" stroke-width="3"></line>
          <line x1="62" y1="76" x2="56" y2="90" stroke="#38bdf8" stroke-width="3"></line>
        </svg>
      `;

    case 'storm':
      return `
        <svg class="artwork-svg float-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 58a14 14 0 0 1 27-3 13 13 0 0 1 20 8 10 10 0 0 1-10 10H27a10 10 0 0 1-5-15z" fill="var(--glass-bg)"></path>
          <path d="M46 68l-8 14h10l-4 10 12-16H48l6-8" fill="#fbbf24" stroke="#fbbf24" stroke-width="1.5"></path>
        </svg>
      `;

    case 'snow':
      return `
        <svg class="artwork-svg float-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 58a14 14 0 0 1 27-3 13 13 0 0 1 20 8 10 10 0 0 1-10 10H27a10 10 0 0 1-5-15z" fill="var(--glass-bg)"></path>
          <circle cx="32" cy="78" r="2.5" fill="#a5f3fc" stroke="none"></circle>
          <circle cx="50" cy="82" r="2.5" fill="#a5f3fc" stroke="none"></circle>
          <circle cx="64" cy="76" r="2.5" fill="#a5f3fc" stroke="none"></circle>
          <circle cx="40" cy="92" r="2" fill="#a5f3fc" stroke="none"></circle>
          <circle cx="58" cy="91" r="2" fill="#a5f3fc" stroke="none"></circle>
        </svg>
      `;

    case 'sleet':
      return `
        <svg class="artwork-svg float-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 58a14 14 0 0 1 27-3 13 13 0 0 1 20 8 10 10 0 0 1-10 10H27a10 10 0 0 1-5-15z" fill="var(--glass-bg)"></path>
          <line x1="32" y1="76" x2="28" y2="86" stroke="#38bdf8"></line>
          <circle cx="50" cy="80" r="2" fill="#a5f3fc" stroke="none"></circle>
          <line x1="62" y1="74" x2="58" y2="84" stroke="#38bdf8"></line>
        </svg>
      `;

    case 'fog':
      return `
        <svg class="artwork-svg float-slow" viewBox="0 0 100 100" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="25" y1="36" x2="75" y2="36"></line>
          <line x1="18" y1="48" x2="82" y2="48" stroke-dasharray="10 4"></line>
          <line x1="22" y1="60" x2="78" y2="60"></line>
          <line x1="30" y1="72" x2="70" y2="72" stroke-dasharray="6 3"></line>
        </svg>
      `;

    default:
      return getWeatherIconSVG('sun-moon', isDay);
  }
}

// --- Dynamic Visual Theme Swapper ---
function updateAtmosphericTheme(weatherCode, isDay = 1) {
  const codeData = WEATHER_CODES[weatherCode] || { theme: 'clear' };
  let themeName = `theme-${codeData.theme}`;

  if (codeData.theme === 'clear') {
    themeName = isDay === 1 ? 'theme-clear-day' : 'theme-clear-night';
  } else if (codeData.theme === 'cloudy' && isDay === 0) {
    themeName = 'theme-clear-night'; 
  }

  document.body.className = '';
  document.body.classList.add(themeName);
}

// --- Timezone Synchronized Digital Clock ---
function startSynchronizedClock(utcOffsetSeconds) {
  if (state.clockTimer) clearInterval(state.clockTimer);

  state.localOffsetSeconds = utcOffsetSeconds;
  
  const updateTime = () => {
    const systemDate = new Date();
    const utcTimeMs = systemDate.getTime() + (systemDate.getTimezoneOffset() * 60000);
    const targetLocalTime = new Date(utcTimeMs + (state.localOffsetSeconds * 1000));

    let hours = targetLocalTime.getHours();
    const minutes = String(targetLocalTime.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    
    document.getElementById('local-time').textContent = `${hours}:${minutes} ${ampm}`;

    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    document.getElementById('local-date').textContent = targetLocalTime.toLocaleDateString('en-US', options);
  };

  updateTime();
  state.clockTimer = setInterval(updateTime, 15000);
}

// --- Dynamic Radar Scan Animation Orchestrator ---
function executeRadarScan(asyncTask) {
  return new Promise(async (resolve, reject) => {
    const overlay = document.getElementById('scan-overlay');
    const log = document.getElementById('scan-telemetry');
    const progressFill = document.getElementById('scan-progress');
    const appWrapper = document.getElementById('app-wrapper');
    
    // Clear state
    progressFill.style.width = '5%';
    overlay.style.display = 'flex';
    
    // Trigger Reflow for fade-in transition
    void overlay.offsetWidth;
    overlay.classList.add('active');
    appWrapper.style.filter = 'blur(10px) scale(0.98)';

    let messageIndex = 0;
    log.textContent = TELEMETRY_PHRASES[0];
    
    // Cycle technical telemetry every 250ms
    const textInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % TELEMETRY_PHRASES.length;
      log.textContent = TELEMETRY_PHRASES[messageIndex];
    }, 250);

    // Slowly increment progress bar simulating scanner activities
    let progressVal = 10;
    const progressInterval = setInterval(() => {
      progressVal += (90 - progressVal) * 0.15; // asymptotical decay
      progressFill.style.width = `${progressVal}%`;
    }, 200);

    // Guarantee a minimum animation duration of 1.6 seconds for satisfying pacing
    const delayTimer = new Promise(r => setTimeout(r, 1600));

    try {
      // Execute the actual network call and the delay timer simultaneously
      const [result] = await Promise.all([asyncTask, delayTimer]);
      
      // Clean up cycles
      clearInterval(textInterval);
      clearInterval(progressInterval);
      
      // Success feedback
      progressFill.style.width = '100%';
      log.textContent = 'Atmospheric scan resolved. Compiling layout...';

      // Render all meteorological dashboards now that the scanning animation is complete!
      const [weatherData, aqiData] = result;
      if (weatherData) {
        renderWeatherDashboard(weatherData);
        renderAirQuality(aqiData);
        renderLunarAstronomy(weatherData.daily.time[0]);
        evaluateAtmosphericAlerts(weatherData, aqiData);

        if (window.auraAudio) {
          window.auraAudio.updateSounds(weatherData.current.weather_code, weatherData.current.is_day);
        }
      }

      // Brief delay for user satisfaction before removing overlay
      setTimeout(() => {
        overlay.classList.remove('active');
        appWrapper.style.filter = 'none';
        
        setTimeout(() => {
          overlay.style.display = 'none';
          resolve(result);
        }, 500); // Wait for CSS opacity transition to complete
      }, 350);

    } catch (err) {
      clearInterval(textInterval);
      clearInterval(progressInterval);
      overlay.classList.remove('active');
      appWrapper.style.filter = 'none';
      overlay.style.display = 'none';
      reject(err);
    }
  });
}

// --- Fetch Weather Forecast from Local Proxy Backend ---
async function fetchWeatherForecast(lat, lon) {
  const queryUnit = state.tempUnit;
  const endpoint = `/api/weather?lat=${lat}&lon=${lon}&unit=${queryUnit}`;
  
  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error('Weather server connection failure.');
  }
  return await response.json();
}

// --- Primary Dashboard Data-Binding (DOM Rendering) ---
function renderWeatherDashboard(data) {
  state.forecastData = data;
  
  const current = data.current;
  const daily = data.daily;
  const hourly = data.hourly;
  const weatherCode = current.weather_code;
  const isDay = current.is_day;

  // Reveal Grid with Transition
  const grid = document.getElementById('dashboard-grid');
  grid.classList.remove('reveal');
  void grid.offsetWidth; // Trigger reflow
  grid.classList.add('reveal');

  // 1. Dynamic Atmosphere Skins
  updateAtmosphericTheme(weatherCode, isDay);

  // 2. Hero metrics
  const codeDetails = WEATHER_CODES[weatherCode] || { desc: 'Atmospheric Scan', icon: 'sun-moon' };
  document.getElementById('weather-desc').textContent = codeDetails.desc;
  document.getElementById('current-temp').textContent = Math.round(current.temperature_2m);
  
  // Apparent thermal delta trend calculation
  const thermalDiff = current.apparent_temperature - current.temperature_2m;
  let thermalTrend = 'Aligned';
  if (thermalDiff >= 1) {
    thermalTrend = `+${Math.round(thermalDiff)}° Warmer`;
  } else if (thermalDiff <= -1) {
    thermalTrend = `${Math.round(thermalDiff)}° Cooler`;
  }

  document.getElementById('apparent-temp').textContent = thermalTrend;
  document.getElementById('temp-min').textContent = Math.round(daily.temperature_2m_min[0]);
  document.getElementById('temp-max').textContent = Math.round(daily.temperature_2m_max[0]);
  document.getElementById('hero-humidity').textContent = `${current.relative_humidity_2m}%`;
  document.getElementById('hero-wind').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  
  document.getElementById('weather-artwork').innerHTML = getWeatherIconSVG(codeDetails.icon, isDay);
  document.getElementById('location-name').textContent = `${state.currentLocation.name}, ${state.currentLocation.country}`;
  
  document.getElementById('temp-symbol').textContent = '°';

  // Digital clock
  startSynchronizedClock(data.utc_offset_seconds);

  // 3. Wind compass rotation
  const windAngle = current.wind_direction_10m;
  const needleWrapper = document.getElementById('compass-needle-wrapper');
  needleWrapper.style.transform = `rotate(${windAngle}deg)`;
  
  document.getElementById('wind-speed').textContent = Math.round(current.wind_speed_10m);
  
  let windDirStr = 'N';
  if (windAngle >= 22.5 && windAngle < 67.5) windDirStr = 'NE';
  else if (windAngle >= 67.5 && windAngle < 112.5) windDirStr = 'E';
  else if (windAngle >= 112.5 && windAngle < 157.5) windDirStr = 'SE';
  else if (windAngle >= 157.5 && windAngle < 202.5) windDirStr = 'S';
  else if (windAngle >= 202.5 && windAngle < 247.5) windDirStr = 'SW';
  else if (windAngle >= 247.5 && windAngle < 292.5) windDirStr = 'W';
  else if (windAngle >= 292.5 && windAngle < 337.5) windDirStr = 'NW';
  document.getElementById('wind-dir-desc').textContent = `${windAngle}° ${windDirStr}`;

  // 4. Solar arc positioning
  renderSolarCycle(daily.sunrise[0], daily.sunset[0], data.utc_offset_seconds);

  // 5. Tech readings & comfort index
  document.getElementById('pressure-val').textContent = `${Math.round(current.surface_pressure)} hPa`;
  document.getElementById('visibility-val').textContent = `${(current.visibility / 1000).toFixed(1)} km`;
  document.getElementById('humidity-val').textContent = `${current.relative_humidity_2m}%`;
  document.getElementById('humidity-fill').style.width = `${current.relative_humidity_2m}%`;
  document.getElementById('precip-val').textContent = `${current.precipitation.toFixed(1)} mm`;
  
  const precipPercent = Math.min((current.precipitation / 15) * 100, 100);
  document.getElementById('precip-fill').style.width = `${precipPercent}%`;

  const uvVal = current.uv_index;
  document.getElementById('uv-val').textContent = uvVal.toFixed(1);
  document.getElementById('uv-fill').style.width = `${Math.min((uvVal / 12) * 100, 100)}%`;
  
  let uvCategory = 'Low';
  let uvDescText = 'Minimal risk for standard exposure.';
  if (uvVal >= 3 && uvVal < 6) { uvCategory = 'Mod'; uvDescText = 'Cover up. Sunscreen is advised.'; }
  else if (uvVal >= 6 && uvVal < 8) { uvCategory = 'High'; uvDescText = 'Wear shades and protective gear.'; }
  else if (uvVal >= 8 && uvVal < 11) { uvCategory = 'V. High'; uvDescText = 'Avoid midday solar glare.'; }
  else if (uvVal >= 11) { uvCategory = 'Extreme'; uvDescText = 'Rapid exposure skin damage risk.'; }
  
  document.getElementById('uv-badge').textContent = uvCategory;
  document.getElementById('uv-desc').textContent = uvDescText;

  // 6. Forecast ranges
  renderWeeklyForecast(daily);

  // 7. Dynamic SVG sparkline
  renderHourlyWave(hourly, current.temperature_2m);
}

// --- Dynamic Sunrise / Sunset Arc Calculations ---
function renderSolarCycle(sunriseStr, sunsetStr, offsetSeconds) {
  const sunriseTime = new Date(sunriseStr).getTime();
  const sunsetTime = new Date(sunsetStr).getTime();
  
  const systemDate = new Date();
  const utcMs = systemDate.getTime() + (systemDate.getTimezoneOffset() * 60000);
  const cityCurrentTime = utcMs + (offsetSeconds * 1000);

  const totalDaylightMs = sunsetTime - sunriseTime;
  const currentProgressMs = cityCurrentTime - sunriseTime;
  const progressRatio = currentProgressMs / totalDaylightMs;

  const sunNode = document.getElementById('sun-node');
  const filledPath = document.getElementById('sun-arc-filled');
  
  const sunriseTimeFormatted = new Date(sunriseTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
  const sunsetTimeFormatted = new Date(sunsetTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
  
  document.getElementById('sunrise-time').textContent = sunriseTimeFormatted;
  document.getElementById('sunset-time').textContent = sunsetTimeFormatted;

  if (progressRatio >= 0 && progressRatio <= 1) {
    sunNode.style.display = 'block';
    filledPath.style.display = 'block';
    
    // Scale y slightly to create oval arc matching SVG proportions
    const angle = Math.PI - (progressRatio * Math.PI);
    const xCoord = 100 + (90 * Math.cos(angle));
    const yCoord = 90 - (80 * Math.sin(angle));

    sunNode.setAttribute('cx', xCoord.toFixed(2));
    sunNode.setAttribute('cy', yCoord.toFixed(2));

    filledPath.setAttribute('d', `M 10 90 A 90 80 0 0 1 ${xCoord.toFixed(2)} ${yCoord.toFixed(2)} L ${xCoord.toFixed(2)} 90 Z`);
  } else {
    sunNode.style.display = 'none';
    filledPath.style.display = 'none';
  }

  // Sunrise/Sunset countdown calculations
  let countdownText = 'Solar system aligned';
  if (cityCurrentTime < sunriseTime) {
    const diffMs = sunriseTime - cityCurrentTime;
    const hours = Math.floor(diffMs / 3600000);
    const minutes = Math.floor((diffMs % 3600000) / 60000);
    countdownText = `Sunrise in ${hours}h ${minutes}m`;
  } else if (cityCurrentTime >= sunriseTime && cityCurrentTime <= sunsetTime) {
    const diffMs = sunsetTime - cityCurrentTime;
    const hours = Math.floor(diffMs / 3600000);
    const minutes = Math.floor((diffMs % 3600000) / 60000);
    countdownText = `Sunset in ${hours}h ${minutes}m`;
  } else {
    const nextSunriseTime = sunriseTime + 24 * 60 * 60 * 1000;
    const diffMs = nextSunriseTime - cityCurrentTime;
    const hours = Math.floor(diffMs / 3600000);
    const minutes = Math.floor((diffMs % 3600000) / 60000);
    countdownText = `Sunrise in ${hours}h ${minutes}m`;
  }
  document.getElementById('sun-countdown').textContent = countdownText;
}

// --- Render 7-Day Forecast (Sidebar) ---
function renderWeeklyForecast(daily) {
  const container = document.getElementById('daily-list');
  container.innerHTML = '';

  const overallMin = Math.min(...daily.temperature_2m_min);
  const overallMax = Math.max(...daily.temperature_2m_max);
  const totalRange = overallMax - overallMin;

  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(daily.time[i]);
    const dayLabel = i === 0 ? 'Today' : dayDate.toLocaleDateString('en-US', { weekday: 'short' });
    
    const weatherCode = daily.weather_code[i];
    const codeDetails = WEATHER_CODES[weatherCode] || { desc: 'Atmospheric Scan', icon: 'sun-moon' };
    
    const minTemp = daily.temperature_2m_min[i];
    const maxTemp = daily.temperature_2m_max[i];

    const lowPercent = totalRange ? ((minTemp - overallMin) / totalRange) * 100 : 0;
    const highPercent = totalRange ? ((maxTemp - overallMin) / totalRange) * 100 : 100;
    const fillWidth = highPercent - lowPercent;

    const row = document.createElement('div');
    row.className = 'daily-row';
    row.innerHTML = `
      <span class="day-name">${dayLabel}</span>
      <div class="day-icon-wrap" title="${codeDetails.desc}">
        ${getWeatherIconSVG(codeDetails.icon, 1)}
      </div>
      <div class="day-range-wrapper">
        <span class="day-temp-low">${Math.round(minTemp)}°</span>
        <div class="temp-progress-bar">
          <div class="temp-progress-fill" style="left: ${lowPercent.toFixed(1)}%; width: ${fillWidth.toFixed(1)}%;"></div>
        </div>
        <span class="day-temp-high">${Math.round(maxTemp)}°</span>
      </div>
    `;
    container.appendChild(row);
  }
}

// --- Render SVG Hourly Sparkline Graph ---
function renderHourlyWave(hourly, currentTemp) {
  const container = document.getElementById('hourly-list');
  const pathLine = document.getElementById('chart-line');
  const pathArea = document.getElementById('chart-area');
  
  container.innerHTML = '';

  const now = new Date();
  const currentHourString = now.toISOString().substring(0, 13) + ':00';
  
  let startIndex = hourly.time.findIndex(t => t.startsWith(currentHourString));
  if (startIndex === -1) startIndex = 0;
  
  const endSlice = startIndex + 24;
  const times = hourly.time.slice(startIndex, endSlice);
  const temps = hourly.temperature_2m.slice(startIndex, endSlice);
  const codes = hourly.weather_code.slice(startIndex, endSlice);

  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const tempRange = maxTemp - minTemp || 1;

  const chartWidth = 1200;
  const paddingX = 40;
  const stepX = (chartWidth - paddingX * 2) / 23;
  const heightY = 100;
  const minYOffset = 20;

  const points = [];
  
  for (let i = 0; i < 24; i++) {
    const rawTime = new Date(times[i]);
    let timeLabel = rawTime.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
    
    if (i === 0) timeLabel = 'Now';

    const temp = temps[i];
    const code = codes[i];
    const codeDetails = WEATHER_CODES[code] || { desc: 'Clear', icon: 'sun-moon' };

    const xCoord = paddingX + i * stepX;
    const yCoord = minYOffset + (heightY - ((temp - minTemp) / tempRange) * heightY);
    points.push({ x: xCoord, y: yCoord });

    const hourItem = document.createElement('div');
    hourItem.className = 'hourly-item';
    hourItem.innerHTML = `
      <span class="hourly-time">${timeLabel}</span>
      <div class="hourly-icon-wrap" title="${codeDetails.desc}">
        ${getWeatherIconSVG(codeDetails.icon, 1)}
      </div>
      <span class="hourly-temp">${Math.round(temp)}°</span>
    `;
    container.appendChild(hourItem);
  }

  // Draw smooth Bezier splines
  let pathD = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const cpX1 = points[i].x + stepX / 2;
    const cpY1 = points[i].y;
    const cpX2 = points[i + 1].x - stepX / 2;
    const cpY2 = points[i + 1].y;
    
    pathD += ` C ${cpX1.toFixed(1)} ${cpY1.toFixed(1)}, ${cpX2.toFixed(1)} ${cpY2.toFixed(1)}, ${points[i+1].x.toFixed(1)} ${points[i+1].y.toFixed(1)}`;
  }

  pathLine.setAttribute('d', pathD);

  const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} 160 L ${points[0].x.toFixed(1)} 160 Z`;
  pathArea.setAttribute('d', areaD);

  // Map glowing chart hotpoint tracking circle node coordinates to "Now" point coordinates
  const hotpointNode = document.getElementById('chart-hotpoint');
  if (hotpointNode && points[0]) {
    hotpointNode.setAttribute('cx', points[0].x.toFixed(1));
    hotpointNode.setAttribute('cy', points[0].y.toFixed(1));
  }

  container.scrollLeft = 0;
}

// --- Debounce Utility ---
function debounce(func, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => func.apply(this, args), delay);
  };
}

// --- Initialize Geocoding Search & Autocomplete ---
function setupLocationEngine() {
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const searchForm = document.getElementById('search-form');
  const clearBtn = document.getElementById('clear-btn');
  const searchLoader = document.getElementById('search-loader');
  
  let currentSelectionIndex = -1;
  let items = [];

  const resetAutocomplete = () => {
    searchResults.innerHTML = '';
    searchResults.classList.remove('active');
    currentSelectionIndex = -1;
    items = [];
  };

  const handleAutocomplete = debounce(async (query) => {
    const cleanQuery = query.trim();
    if (cleanQuery.length < 2) {
      resetAutocomplete();
      return;
    }

    searchLoader.style.display = 'block';

    try {
      // Call local backend endpoint instead of external geocoding api directly
      const geoEndpoint = `/api/geocode?q=${encodeURIComponent(cleanQuery)}`;
      const response = await fetch(geoEndpoint);
      
      if (!response.ok) throw new Error('Geocoding search query failed.');
      
      const data = await response.json();
      resetAutocomplete();

      if (data.results && data.results.length > 0) {
        searchResults.classList.add('active');
        
        data.results.forEach((city, index) => {
          const region = [city.admin1, city.country].filter(Boolean).join(', ');
          
          const resultNode = document.createElement('div');
          resultNode.className = 'result-item';
          resultNode.dataset.index = index;
          resultNode.innerHTML = `
            <span class="result-city">${city.name}</span>
            <span class="result-region">${region}</span>
          `;
          
          resultNode.addEventListener('click', () => {
            selectCity(city);
          });
          
          searchResults.appendChild(resultNode);
          items.push({ node: resultNode, data: city });
        });
      }
    } catch (e) {
      console.error('Geocoding autocomplete failed:', e);
    } finally {
      searchLoader.style.display = 'none';
    }
  }, 300);

  async function selectCity(city) {
    resetAutocomplete();
    searchInput.value = '';
    clearBtn.style.display = 'none';
    searchInput.blur();

    state.currentLocation = {
      name: city.name,
      country: city.country || '',
      lat: city.latitude,
      lon: city.longitude,
      timezone: city.timezone || 'auto'
    };

    highlightActiveCuratedChip(city.name);

    // Call dynamic weather update wrapped in high-tech radar scanning animation!
    await executeRadarScan(triggerForecastRefresh(city.latitude, city.longitude)).catch(err => console.warn('Radar scan task halted:', err));
  }

  searchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    clearBtn.style.display = val.length > 0 ? 'flex' : 'none';
    handleAutocomplete(val);
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearBtn.style.display = 'none';
    resetAutocomplete();
    searchInput.focus();
  });

  searchInput.addEventListener('keydown', (e) => {
    if (!searchResults.classList.contains('active')) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      currentSelectionIndex = (currentSelectionIndex + 1) % items.length;
      updateHighlight();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      currentSelectionIndex = (currentSelectionIndex - 1 + items.length) % items.length;
      updateHighlight();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (currentSelectionIndex >= 0 && currentSelectionIndex < items.length) {
        selectCity(items[currentSelectionIndex].data);
      } else if (items.length > 0) {
        selectCity(items[0].data);
      }
    } else if (e.key === 'Escape') {
      resetAutocomplete();
    }
  });

  function updateHighlight() {
    items.forEach((item, index) => {
      if (index === currentSelectionIndex) {
        item.node.classList.add('highlighted');
        item.node.scrollIntoView({ block: 'nearest' });
      } else {
        item.node.classList.remove('highlighted');
      }
    });
  }

  document.addEventListener('click', (e) => {
    if (!searchForm.contains(e.target)) {
      resetAutocomplete();
    }
  });

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
  });
}

// --- Forecast Trigger Transition Wrapper ---
async function triggerForecastRefresh(lat, lon) {
  showGenericError(false);
  try {
    // Fetch both weather and air quality in parallel for maximum performance
    const weatherPromise = fetchWeatherForecast(lat, lon);
    const aqiEndpoint = `/api/airquality?lat=${lat}&lon=${lon}`;
    const aqiPromise = fetch(aqiEndpoint).then(r => r.ok ? r.json() : null).catch(() => null);
    
    return await Promise.all([weatherPromise, aqiPromise]);
  } catch (err) {
    console.error('Dashboard reload failure:', err);
    showGenericError(true, 'Weather service currently unavailable. Please try again.');
    throw err; // propagates to scan controller to collapse overlay properly
  }
}

// --- Locate & Geolocation Handlers ---
function setupGeolocationDetector() {
  const locateBtn = document.getElementById('locate-btn');

  locateBtn.addEventListener('click', () => {
    if (locateBtn.classList.contains('loading')) return;

    locateBtn.classList.add('loading');
    showGenericError(false);

    if (!navigator.geolocation) {
      showGenericError(true, 'Geolocation is not supported by your browser.');
      locateBtn.classList.remove('loading');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        // Wrap the coordinate geocoding lookup and weather fetch in radar sweep animation!
        const geoTask = (async () => {
          let locationName = 'Current Location';
          let countryName = '';

          try {
            // Call local CORS-compliant cached reverse geocoding endpoint
            const revEndpoint = `/api/reverse?lat=${lat}&lon=${lon}`;
            const res = await fetch(revEndpoint);
            if (res.ok) {
              const geoData = await res.json();
              if (geoData.address) {
                locationName = geoData.address.city || geoData.address.town || geoData.address.village || geoData.address.suburb || geoData.address.county || 'Local Region';
                countryName = geoData.address.country || '';
              }
            }
          } catch (e) {
            locationName = `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`;
          }

          state.currentLocation = {
            name: locationName,
            country: countryName,
            lat: lat,
            lon: lon,
            timezone: 'auto'
          };

          highlightActiveCuratedChip(null); // Unselect chips
          return await triggerForecastRefresh(lat, lon);
        })();

        try {
          await executeRadarScan(geoTask);
        } catch (e) {
          showGenericError(true, 'Unable to localize forecast at this coordinates.');
        } finally {
          locateBtn.classList.remove('loading');
        }
      },
      (err) => {
        let msg = 'Coordinates access blocked.';
        if (err.code === err.PERMISSION_DENIED) msg = 'Location access denied by user.';
        else if (err.code === err.POSITION_UNAVAILABLE) msg = 'Satellite coordinates timed out.';
        
        showGenericError(true, msg);
        locateBtn.classList.remove('loading');
      },
      { timeout: 8000 }
    );
  });
}

// --- Curated Shortcuts Navigation ---
function setupCuratedChips() {
  const chips = document.querySelectorAll('.city-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', async () => {
      const lat = parseFloat(chip.dataset.lat);
      const lon = parseFloat(chip.dataset.lon);
      const name = chip.dataset.name;
      const country = chip.dataset.country;

      state.currentLocation = {
        name: name,
        country: country,
        lat: lat,
        lon: lon,
        timezone: 'auto'
      };

      highlightActiveCuratedChip(name);
      
      // Wrap in dynamic radar scan animation
      await executeRadarScan(triggerForecastRefresh(lat, lon)).catch(err => console.warn('Radar scan task halted:', err));
    });
  });
}

function highlightActiveCuratedChip(cityName) {
  const chips = document.querySelectorAll('.city-chip');
  chips.forEach(chip => {
    if (cityName && chip.dataset.name.toLowerCase() === cityName.toLowerCase()) {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });
}

// --- Temperature Unit Configuration ---
function setupUnitToggle() {
  const container = document.getElementById('unit-toggle');
  const buttons = container.querySelectorAll('.unit-btn');

  buttons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const targetUnit = btn.dataset.unit;
      if (state.tempUnit === targetUnit) return;

      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      state.tempUnit = targetUnit;

      // Wrap in dynamic radar scan animation
      await executeRadarScan(triggerForecastRefresh(state.currentLocation.lat, state.currentLocation.lon)).catch(err => console.warn('Radar scan task halted:', err));
    });
  });
}

// --- Interactive Ambient Mouse Glow ---
function setupAmbientGlow() {
  const glow = document.getElementById('bg-glow');
  
  document.addEventListener('mousemove', (e) => {
    const xCoord = e.clientX;
    const yCoord = e.clientY;
    
    // Animate glow coordinates smoothly
    glow.style.transform = `translate(${xCoord - window.innerWidth*0.3}px, ${yCoord - window.innerHeight*0.3}px)`;
  });
}

// --- Error Banner controller ---
function showGenericError(show, message = '') {
  const banner = document.getElementById('error-banner');
  const text = document.getElementById('error-message');
  
  if (show) {
    text.textContent = message;
    banner.style.display = 'flex';
  } else {
    banner.style.display = 'none';
  }
}

// --- Startup Initialization ---
window.addEventListener('DOMContentLoaded', async () => {
  setupAmbientGlow();
  setupLocationEngine();
  setupGeolocationDetector();
  setupCuratedChips();
  setupUnitToggle();

  // Instantiate Synthesized Audio Soundscape Engine
  window.auraAudio = new AuraAudioEngine();
  setupSoundscapeWidget();

  document.getElementById('error-close').addEventListener('click', () => {
    showGenericError(false);
  });

  // Default load: New Delhi (matches default state)
  highlightActiveCuratedChip('New Delhi');
  
  // Wrap initial load in scan animation for seamless introduction
  await executeRadarScan(triggerForecastRefresh(state.currentLocation.lat, state.currentLocation.lon)).catch(err => console.warn('Radar scan task halted:', err));
});

// ==========================================================================
// ADVANCED FRONT-END MODULES IMPLEMENTATION
// ==========================================================================

// --------------------------------------------------------------------------
// 1. Web Audio Weather Synthesis Soundscape Engine
// --------------------------------------------------------------------------
class AuraAudioEngine {
  constructor() {
    this.audioCtx = null;
    this.isPlaying = false;
    this.masterGain = null;
    
    // Synth nodes
    this.windGain = null;
    this.rainGain = null;
    this.chirpGain = null;
    this.chirpInterval = null;
    
    // Volume factors
    this.masterVol = 0.4;
    this.rainVol = 0;
    this.windVol = 0;
    this.chirpVol = 0;
    
    this.currentMode = 'clear';
    this.currentIsDay = 1;
  }

  init() {
    if (this.audioCtx) return;

    // Create browser Context
    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Master Gain
    this.masterGain = this.audioCtx.createGain();
    this.masterGain.gain.setValueAtTime(this.masterVol, this.audioCtx.currentTime);
    this.masterGain.connect(this.audioCtx.destination);

    // Setup Noise sources
    const noiseBuffer = this.createNoiseBuffer();

    // Setup Wind
    this.windGain = this.audioCtx.createGain();
    this.windGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
    this.setupWindSynth(noiseBuffer);
    this.windGain.connect(this.masterGain);

    // Setup Rain
    this.rainGain = this.audioCtx.createGain();
    this.rainGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
    this.setupRainSynth(noiseBuffer);
    this.rainGain.connect(this.masterGain);

    // Setup Astronomy Chirps
    this.chirpGain = this.audioCtx.createGain();
    this.chirpGain.gain.setValueAtTime(1, this.audioCtx.currentTime);
    this.chirpGain.connect(this.masterGain);
    
    this.startChirpLoop();
  }

  createNoiseBuffer() {
    const size = 2 * this.audioCtx.sampleRate;
    const buffer = this.audioCtx.createBuffer(1, size, this.audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  setupWindSynth(noiseBuffer) {
    const source = this.audioCtx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    // Resonant Biquad Filter simulating gusts
    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(7.0, this.audioCtx.currentTime);
    filter.frequency.setValueAtTime(320, this.audioCtx.currentTime);

    // LFO to sway wind frequency
    const lfo = this.audioCtx.createOscillator();
    lfo.frequency.setValueAtTime(0.06, this.audioCtx.currentTime); // Slow sweep
    
    const lfoGain = this.audioCtx.createGain();
    lfoGain.gain.setValueAtTime(180, this.audioCtx.currentTime); // sweep width

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    
    source.connect(filter);
    filter.connect(this.windGain);

    lfo.start();
    source.start();
  }

  setupRainSynth(noiseBuffer) {
    const source = this.audioCtx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    // Highpass filter for crackling rain drops
    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1300, this.audioCtx.currentTime);

    // Rapid gain envelope LFO to simulate discrete raindrops drops
    const rainLfo = this.audioCtx.createOscillator();
    rainLfo.frequency.setValueAtTime(9.5, this.audioCtx.currentTime); // crackle rate
    
    const rainLfoGain = this.audioCtx.createGain();
    rainLfoGain.gain.setValueAtTime(0.35, this.audioCtx.currentTime);

    rainLfo.connect(rainLfoGain);
    
    const modulationGain = this.audioCtx.createGain();
    modulationGain.gain.setValueAtTime(0.5, this.audioCtx.currentTime);
    
    rainLfoGain.connect(modulationGain.gain);
    
    source.connect(filter);
    filter.connect(modulationGain);
    modulationGain.connect(this.rainGain);

    rainLfo.start();
    source.start();
  }

  startChirpLoop() {
    const runChirp = () => {
      if (!this.isPlaying || !this.audioCtx) return;
      
      const now = this.audioCtx.currentTime;
      const isDay = this.currentIsDay === 1;

      if (this.currentMode === 'clear') {
        if (isDay) {
          // Bird sweep! (Sine sweep)
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(2000, now);
          osc.frequency.exponentialRampToValueAtTime(3400, now + 0.22);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.08 * this.chirpVol, now + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

          osc.connect(gain);
          gain.connect(this.chirpGain);
          osc.start(now);
          osc.stop(now + 0.3);
        } else {
          // Crickets chirp sweep! (Fast beeps cluster)
          for (let i = 0; i < 3; i++) {
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            const startTime = now + i * 0.14;

            osc.type = 'sine';
            osc.frequency.setValueAtTime(4100, startTime);

            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(0.05 * this.chirpVol, startTime + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.09);

            osc.connect(gain);
            gain.connect(this.chirpGain);
            osc.start(startTime);
            osc.stop(startTime + 0.12);
          }
        }
      }

      // Re-trigger chirp loop at randomized intervals (5s - 9s)
      const nextDelay = 5000 + Math.random() * 4000;
      this.chirpInterval = setTimeout(runChirp, nextDelay);
    };

    runChirp();
  }

  updateSounds(weatherCode, isDay = 1) {
    this.currentIsDay = isDay;
    const codeData = WEATHER_CODES[weatherCode] || { theme: 'clear' };
    this.currentMode = codeData.theme;

    // Determine mix targets based on atmospheric profiles
    let targetRain = 0;
    let targetWind = 0;
    let targetChirp = 0;

    if (codeData.theme === 'rainy') {
      targetRain = 0.65;
      targetWind = 0.45;
      targetChirp = 0;
    } else if (codeData.theme === 'cloudy') {
      targetRain = 0;
      targetWind = 0.25;
      targetChirp = 0.15;
    } else if (codeData.theme === 'snowy') {
      targetRain = 0;
      targetWind = 0.35;
      targetChirp = 0;
    } else if (codeData.theme === 'foggy') {
      targetRain = 0;
      targetWind = 0.05;
      targetChirp = 0.1;
    } else {
      // Clear sky
      targetRain = 0;
      targetWind = 0.08;
      targetChirp = 0.6;
    }

    this.rainVol = targetRain;
    this.windVol = targetWind;
    this.chirpVol = targetChirp;

    // Apply smooth linear crossfades if Context is alive
    if (this.audioCtx && this.isPlaying) {
      const now = this.audioCtx.currentTime;
      this.rainGain.gain.linearRampToValueAtTime(this.rainVol, now + 2.5);
      this.windGain.gain.linearRampToValueAtTime(this.windVol, now + 2.5);
    }
  }

  setVolume(percent) {
    this.masterVol = percent / 100;
    if (this.audioCtx && this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.masterVol, this.audioCtx.currentTime);
    }
  }

  start() {
    this.init();
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    
    this.isPlaying = true;
    const now = this.audioCtx.currentTime;
    
    // Fade sounds in
    this.rainGain.gain.linearRampToValueAtTime(this.rainVol, now + 1.5);
    this.windGain.gain.linearRampToValueAtTime(this.windVol, now + 1.5);
  }

  stop() {
    this.isPlaying = false;
    if (this.audioCtx) {
      const now = this.audioCtx.currentTime;
      // Fade sounds out
      this.rainGain.gain.linearRampToValueAtTime(0, now + 0.8);
      this.windGain.gain.linearRampToValueAtTime(0, now + 0.8);
    }
    clearTimeout(this.chirpInterval);
  }
}

// Soundscape Widget Event Listeners
function setupSoundscapeWidget() {
  const container = document.getElementById('soundscape-control');
  const btn = document.getElementById('sound-toggle-btn');
  const muteIcon = btn.querySelector('.sound-icon.mute');
  const playIcon = btn.querySelector('.sound-icon.play');
  const slider = document.getElementById('sound-slider');

  btn.addEventListener('click', () => {
    if (!window.auraAudio.isPlaying) {
      // Start audio
      window.auraAudio.start();
      container.classList.add('playing');
      muteIcon.style.display = 'none';
      playIcon.style.display = 'block';
    } else {
      // Stop audio
      window.auraAudio.stop();
      container.classList.remove('playing');
      muteIcon.style.display = 'block';
      playIcon.style.display = 'none';
    }
  });

  slider.addEventListener('input', (e) => {
    window.auraAudio.setVolume(e.target.value);
  });
}

// --------------------------------------------------------------------------
// 2. Real-Time Air Quality (AQI) Data Binding
// --------------------------------------------------------------------------
function renderAirQuality(aqiData) {
  if (!aqiData || !aqiData.current) {
    document.getElementById('aqi-value').textContent = '--';
    document.getElementById('aqi-rating').textContent = 'Scan';
    return;
  }

  const current = aqiData.current;
  const aqi = Math.round(current.us_aqi);
  
  // Bind simple indicators
  document.getElementById('aqi-value').textContent = aqi;
  document.getElementById('pm25-val').textContent = `${current.pm2_5.toFixed(1)} µg/m³`;
  document.getElementById('pm10-val').textContent = `${current.pm10.toFixed(1)} µg/m³`;
  document.getElementById('o3-val').textContent = `${current.ozone.toFixed(1)} µg/m³`;

  // Circular gauge wheel trigonometry
  const perimeter = 251.2;
  const fillOffset = perimeter - (Math.min(aqi, 300) / 300) * perimeter;
  
  const ringFill = document.getElementById('aqi-ring-fill');
  ringFill.style.strokeDashoffset = fillOffset.toFixed(1);

  // Map dynamic colors and health ratings
  let ratingStr = 'Good';
  let ratingColor = '#10b981'; // green

  if (aqi > 50 && aqi <= 100) {
    ratingStr = 'Mod';
    ratingColor = '#f59e0b'; // amber
  } else if (aqi > 100 && aqi <= 150) {
    ratingStr = 'S. Sens';
    ratingColor = '#f97316'; // orange
  } else if (aqi > 150) {
    ratingStr = 'Unhealth';
    ratingColor = '#ef4444'; // red
  }

  document.getElementById('aqi-rating').textContent = ratingStr;
  document.getElementById('aqi-rating').style.color = ratingColor;
  ringFill.style.stroke = ratingColor;
  ringFill.style.setProperty('--accent-glow-color', ratingColor);

  // Map dynamic actionable medical recommendations based on AQI brackets
  let aqiAdvice = 'Air quality is excellent. Ideal day for outdoor activities.';
  if (aqi > 50 && aqi <= 100) {
    aqiAdvice = 'Acceptable air quality. Extremely sensitive individuals should monitor symptoms.';
  } else if (aqi > 100 && aqi <= 150) {
    aqiAdvice = 'Sensitive groups may experience health effects. Consider reducing heavy outdoor exertion.';
  } else if (aqi > 150) {
    aqiAdvice = 'Active outdoor tasks are discouraged. Wear face masks and close windows.';
  }
  document.getElementById('aqi-recommendation').textContent = aqiAdvice;
}

// --------------------------------------------------------------------------
// 3. Dynamic Lunar Phase Astronomical Calculations
// --------------------------------------------------------------------------
function renderLunarAstronomy(dateString) {
  // Parse target date and solve Julian coordinates
  const date = new Date(dateString);
  let year = date.getFullYear();
  let month = date.getMonth() + 1;
  let day = date.getDate();

  if (month <= 2) {
    year -= 1;
    month += 12;
  }

  const termA = Math.floor(year / 100);
  const termB = Math.floor(termA / 4);
  const termC = 2 - termA + termB;
  const termE = Math.floor(365.25 * (year + 4716));
  const termF = Math.floor(30.6001 * (month + 1));
  const julianDate = termC + day + termE + termF - 1524.5;

  // Compute lunar age since base new moon parameters (Cycle: 29.53058 days)
  const newMoonsCount = (julianDate - 2451550.1) / 29.530588853;
  const cycleAge = (newMoonsCount - Math.floor(newMoonsCount)) * 29.530588853;

  document.getElementById('lunar-cycle-age').textContent = `${cycleAge.toFixed(1)} days`;

  // Draw shadow mask path representing phase
  drawLunarPhaseVector(cycleAge);

  // daylight length comparison details
  if (state.forecastData && state.forecastData.daily) {
    const daily = state.forecastData.daily;
    const sunriseToday = new Date(daily.sunrise[0]).getTime();
    const sunsetToday = new Date(daily.sunset[0]).getTime();
    
    // Daylight duration today (in minutes)
    const daylightTodayMin = (sunsetToday - sunriseToday) / 60000;
    
    // Daylight length comparative delta relative to equinox standards (720 min = 12h)
    const deltaMin = daylightTodayMin - 720;
    const prefix = deltaMin >= 0 ? '+' : '';
    document.getElementById('daylight-delta-val').textContent = `${prefix}${Math.round(deltaMin)} min`;
  }
}

function drawLunarPhaseVector(age) {
  const mask = document.getElementById('moon-shadow-mask');
  const phaseText = document.getElementById('lunar-phase-desc');
  const fraction = age / 29.53;

  let desc = 'New Moon';
  
  if (fraction < 0.03 || fraction > 0.97) {
    // New Moon: full shadow shroud
    mask.setAttribute('d', 'M 50 14 A 36 36 0 1 0 50 86 A 36 36 0 1 0 50 14 Z');
    desc = 'New Moon';
  } else if (fraction >= 0.47 && fraction <= 0.53) {
    // Full Moon: no shadow shroud
    mask.setAttribute('d', '');
    desc = 'Full Moon';
  } else {
    const isLeftShadow = fraction < 0.5;
    const pct = isLeftShadow ? (fraction / 0.5) : ((fraction - 0.5) / 0.5);
    
    // Compute elliptical radius coordinates based on current phase depth
    const rx = 36 * Math.abs(1 - 2 * pct);
    const sweepLeft = isLeftShadow ? 1 : 0;
    const sweepRight = isLeftShadow ? 0 : 1;

    if (pct < 0.5) {
      // Crescent phases (covers > half of moon)
      mask.setAttribute('d', `M 50 14 A 36 36 0 0 ${sweepLeft} 50 86 A ${rx.toFixed(1)} 36 0 0 ${sweepRight} 50 14 Z`);
      desc = isLeftShadow ? 'Waxing Crescent' : 'Waning Crescent';
    } else {
      // Gibbous phases (covers < half of moon)
      mask.setAttribute('d', `M 50 14 A 36 36 0 0 ${sweepLeft} 50 86 A ${rx.toFixed(1)} 36 0 0 ${sweepLeft} 50 14 Z`);
      desc = isLeftShadow ? 'Waxing Gibbous' : 'Waning Gibbous';
    }

    // Special exact half moons overrides
    if (fraction > 0.23 && fraction < 0.27) desc = 'First Quarter';
    else if (fraction > 0.73 && fraction < 0.77) desc = 'Third Quarter';
  }

  phaseText.textContent = desc;
}

// --------------------------------------------------------------------------
// 4. Extreme Meteorological Warning Evaluator
// --------------------------------------------------------------------------
function evaluateAtmosphericAlerts(weatherData, aqiData) {
  const consoleEl = document.getElementById('alerts-console');
  const messagesList = document.getElementById('alert-messages');
  
  messagesList.innerHTML = '';
  const alerts = [];

  const current = weatherData.current;
  
  // 1. Check Wind velocities
  if (current.wind_speed_10m >= 30) {
    alerts.push(`SEVERE WIND STORM WARNING: Local wind velocities exceed standard bounds at ${Math.round(current.wind_speed_10m)} km/h. Secure immediate structures.`);
  }

  // 2. Check severe UV radiation exposure
  if (current.uv_index >= 7.5) {
    alerts.push(`EXTREME UV RADIATION EXPOSURE WARNING: Live solar UV index is measured at a critical ${current.uv_index.toFixed(1)} rating. Heavy shade and sunglasses advised.`);
  }

  // 3. Freezing apparent thermal ratings
  if (current.apparent_temperature <= 0) {
    alerts.push(`FREEZE & FROST ACCUMULATION RISK: Apparent temperature index has fallen below freezing boundaries at ${Math.round(current.apparent_temperature)}°. Wear thermal layers.`);
  }

  // 4. Critical Precipitation flash flood markers
  if (current.precipitation >= 8.0) {
    alerts.push(`HEAVY PRECIPITATION ADVISORY: Flash flooding markers exceeded with live precipitation density of ${current.precipitation.toFixed(1)} mm. Avoid travel.`);
  }

  // 5. Air Quality pollutants warnings
  if (aqiData && aqiData.current) {
    const pm25 = aqiData.current.pm2_5;
    if (pm25 >= 55) {
      alerts.push(`HAZARDOUS ATMOSPHERIC PARTICULATE RISK: PM2.5 counts have crossed danger thresholds at ${pm25.toFixed(1)} µg/m³. Active outdoor exertion is highly discouraged.`);
    }
  }

  // Bind active alerts or close console safely
  if (alerts.length > 0) {
    alerts.forEach(msg => {
      const el = document.createElement('div');
      el.className = 'alert-item';
      el.textContent = msg;
      messagesList.appendChild(el);
    });
    consoleEl.style.display = 'flex';
  } else {
    consoleEl.style.display = 'none';
  }
}

