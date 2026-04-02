const elements = {
    bgGradient: document.getElementById('bg-gradient'),
    loader: document.getElementById('loader'),
    content: document.getElementById('weather-content'),
    searchInput: document.getElementById('search-input'),
    suggestionsDropdown: document.getElementById('suggestions-dropdown'),
    locationBtn: document.getElementById('location-btn'),
    unitToggle: document.getElementById('unit-toggle'),
    cityName: document.getElementById('city-name'),
    dateTime: document.getElementById('date-time'),
    mainWeatherIcon: document.getElementById('main-weather-icon'),
    currentTemp: document.getElementById('current-temp'),
    weatherDesc: document.getElementById('weather-description'),
    feelsLike: document.getElementById('feels-like'),
    humidity: document.getElementById('humidity-val'),
    wind: document.getElementById('wind-val'),
    pressure: document.getElementById('pressure-val'),
    cloud: document.getElementById('cloud-val'),
    hourlyForecast: document.getElementById('hourly-forecast'),
    dailyForecast: document.getElementById('daily-forecast'),
    tabBtns: document.querySelectorAll('.tab-btn')
};

let currentUnit = 'celsius'; // or 'fahrenheit'
let currentLat = 51.5085; // Default London
let currentLon = -0.1257;
let currentCity = 'London';

// WMO Weather interpretation codes
const weatherMap = {
    0: { desc: 'Clear sky', icon: 'ph-sun', bg: 'var(--bg-sun)' },
    1: { desc: 'Mainly clear', icon: 'ph-cloud-sun', bg: 'var(--bg-sun)' },
    2: { desc: 'Partly cloudy', icon: 'ph-cloud', bg: 'var(--bg-clouds)' },
    3: { desc: 'Overcast', icon: 'ph-clouds', bg: 'var(--bg-clouds)' },
    45: { desc: 'Fog', icon: 'ph-cloud-fog', bg: 'var(--bg-clouds)' },
    48: { desc: 'Depositing rime fog', icon: 'ph-cloud-fog', bg: 'var(--bg-clouds)' },
    51: { desc: 'Light drizzle', icon: 'ph-cloud-drizzle', bg: 'var(--bg-rain)' },
    53: { desc: 'Moderate drizzle', icon: 'ph-cloud-drizzle', bg: 'var(--bg-rain)' },
    55: { desc: 'Dense drizzle', icon: 'ph-cloud-drizzle', bg: 'var(--bg-rain)' },
    56: { desc: 'Light freezing drizzle', icon: 'ph-cloud-snow', bg: 'var(--bg-rain)' },
    57: { desc: 'Dense freezing drizzle', icon: 'ph-cloud-snow', bg: 'var(--bg-rain)' },
    61: { desc: 'Slight rain', icon: 'ph-cloud-rain', bg: 'var(--bg-rain)' },
    63: { desc: 'Moderate rain', icon: 'ph-cloud-rain', bg: 'var(--bg-rain)' },
    65: { desc: 'Heavy rain', icon: 'ph-cloud-rain', bg: 'var(--bg-rain)' },
    66: { desc: 'Light freezing rain', icon: 'ph-cloud-snow', bg: 'var(--bg-rain)' },
    67: { desc: 'Heavy freezing rain', icon: 'ph-cloud-snow', bg: 'var(--bg-rain)' },
    71: { desc: 'Slight snow fall', icon: 'ph-cloud-snow', bg: 'var(--bg-clouds)' },
    73: { desc: 'Moderate snow fall', icon: 'ph-cloud-snow', bg: 'var(--bg-clouds)' },
    75: { desc: 'Heavy snow fall', icon: 'ph-cloud-snow', bg: 'var(--bg-clouds)' },
    77: { desc: 'Snow grains', icon: 'ph-cloud-snow', bg: 'var(--bg-clouds)' },
    80: { desc: 'Slight rain showers', icon: 'ph-cloud-showers', bg: 'var(--bg-rain)' },
    81: { desc: 'Moderate rain showers', icon: 'ph-cloud-showers', bg: 'var(--bg-rain)' },
    82: { desc: 'Violent rain showers', icon: 'ph-cloud-showers', bg: 'var(--bg-rain)' },
    85: { desc: 'Slight snow showers', icon: 'ph-cloud-snow', bg: 'var(--bg-clouds)' },
    86: { desc: 'Heavy snow showers', icon: 'ph-cloud-snow', bg: 'var(--bg-clouds)' },
    95: { desc: 'Thunderstorm', icon: 'ph-cloud-lightning', bg: 'var(--bg-night)' },
    96: { desc: 'Thunderstorm sparse hail', icon: 'ph-cloud-lightning', bg: 'var(--bg-night)' },
    99: { desc: 'Thunderstorm heavy hail', icon: 'ph-cloud-lightning', bg: 'var(--bg-night)' },
};

function getWeatherInfo(code) {
    return weatherMap[code] || { desc: 'Unknown', icon: 'ph-cloud', bg: 'var(--bg-default)' };
}

// Format Date & Time
function updateDateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    elements.dateTime.textContent = now.toLocaleDateString('en-US', options);
}

// Fetch Weather Data from Open-Meteo
async function fetchWeather(lat, lon, cityName) {
    try {
        elements.loader.classList.remove('hidden');
        elements.content.classList.add('hidden');

        currentLat = lat;
        currentLon = lon;
        currentCity = cityName;

        const tempUnitParam = currentUnit === 'fahrenheit' ? '&temperature_unit=fahrenheit' : '';
        const windUnitParam = currentUnit === 'fahrenheit' ? '&wind_speed_unit=mph' : '';

        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,cloud_cover,pressure_msl,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto${tempUnitParam}${windUnitParam}`;
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Weather data fetch failed');
        const data = await response.json();
        
        renderWeather(data, cityName);
    } catch (error) {
        console.error(error);
        alert("Failed to load weather data.");
    } finally {
        elements.loader.classList.add('hidden');
        elements.content.classList.remove('hidden');
    }
}

function renderWeather(data, cityName) {
    const current = data.current;
    const info = getWeatherInfo(current.weather_code);
    
    // Update theme
    elements.bgGradient.style.background = info.bg;
    elements.bgGradient.style.backgroundSize = "200% 200%";

    // Update Hero
    elements.cityName.textContent = cityName;
    updateDateTime();
    elements.currentTemp.textContent = `${Math.round(current.temperature_2m)}°`;
    elements.mainWeatherIcon.className = `ph ${info.icon} weather-main-icon`;
    elements.weatherDesc.textContent = info.desc;
    elements.feelsLike.textContent = `Feels like ${Math.round(current.apparent_temperature)}°`;

    // Update Details Grid
    elements.humidity.textContent = `${current.relative_humidity_2m}%`;
    const speedUnit = currentUnit === 'fahrenheit' ? 'mph' : 'km/h';
    elements.wind.textContent = `${current.wind_speed_10m} ${speedUnit}`;
    elements.pressure.textContent = `${current.pressure_msl} hPa`;
    elements.cloud.textContent = `${current.cloud_cover}%`;

    // Update Forecast
    renderHourly(data.hourly);
    renderDaily(data.daily);
}

function renderHourly(hourlyData) {
    elements.hourlyForecast.innerHTML = '';
    const nowIndex = new Date().getHours();
    
    // Show next 24 hours
    for (let i = nowIndex; i < nowIndex + 24 && i < hourlyData.time.length; i++) {
        const time = new Date(hourlyData.time[i]);
        const temp = Math.round(hourlyData.temperature_2m[i]);
        const info = getWeatherInfo(hourlyData.weather_code[i]);
        
        const timeStr = time.getHours() === nowIndex && i === nowIndex ? 'Now' : 
                        time.toLocaleTimeString([], { hour: '2-digit' });

        const div = document.createElement('div');
        div.className = 'hourly-item';
        div.innerHTML = `
            <span class="time">${timeStr}</span>
            <i class="ph ${info.icon}"></i>
            <span class="temp">${temp}°</span>
        `;
        elements.hourlyForecast.appendChild(div);
    }
}

function renderDaily(dailyData) {
    elements.dailyForecast.innerHTML = '';
    
    for (let i = 0; i < dailyData.time.length; i++) {
        const date = new Date(dailyData.time[i]);
        const isToday = i === 0;
        const dayStr = isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
        
        const minTemp = Math.round(dailyData.temperature_2m_min[i]);
        const maxTemp = Math.round(dailyData.temperature_2m_max[i]);
        const info = getWeatherInfo(dailyData.weather_code[i]);

        const div = document.createElement('div');
        div.className = 'daily-item';
        div.innerHTML = `
            <span class="day">${dayStr}</span>
            <span class="icons"><i class="ph ${info.icon}"></i></span>
            <span class="temps">${maxTemp}°<span class="min">${minTemp}°</span></span>
        `;
        elements.dailyForecast.appendChild(div);
    }
}

// Handle Search and Suggestions
let debounceTimeout;
elements.searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    clearTimeout(debounceTimeout);
    
    if (query.length < 2) {
        elements.suggestionsDropdown.classList.remove('active');
        return;
    }

    debounceTimeout = setTimeout(async () => {
        try {
            const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
            const data = await res.json();
            
            elements.suggestionsDropdown.innerHTML = '';
            if (data.results && data.results.length > 0) {
                elements.suggestionsDropdown.classList.add('active');
                data.results.forEach(city => {
                    const li = document.createElement('li');
                    const countryInfo = city.admin1 ? `${city.admin1}, ${city.country}` : city.country;
                    li.innerHTML = `${city.name} <span class="country">${countryInfo}</span>`;
                    li.addEventListener('click', () => {
                        elements.searchInput.value = '';
                        elements.suggestionsDropdown.classList.remove('active');
                        fetchWeather(city.latitude, city.longitude, city.name);
                    });
                    elements.suggestionsDropdown.appendChild(li);
                });
            } else {
                elements.suggestionsDropdown.classList.remove('active');
            }
        } catch(e) {
            console.error("Geocoding failed", e);
        }
    }, 400);
});

// Close suggestions when clicking outside
document.addEventListener('click', (e) => {
    if (!elements.searchBox?.contains(e.target)) {
        elements.suggestionsDropdown.classList.remove('active');
    }
});

// Geolocation
elements.locationBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                // Reverse geocode to get city name (Using open-meteo geocoding or fallback)
                let name = "Current Location";
                // Optionally reverse geocode using reverse geocoding API if available (Open-meteo doesn't have a direct reverse, fetching nearest city via another API or just showing generic name, actually we could just use a free reverse geocoding API or a small trick)
                // We'll just display "My Location"
                fetchWeather(lat, lon, "My Location");
            },
            (err) => {
                alert("Geolocation access denied or failed.");
            }
        );
    } else {
        alert("Geolocation is not supported by this browser.");
    }
});

// Unit Toggle
elements.unitToggle.addEventListener('click', () => {
    currentUnit = currentUnit === 'celsius' ? 'fahrenheit' : 'celsius';
    elements.unitToggle.textContent = currentUnit === 'celsius' ? '°C' : '°F';
    // Refetch weather
    fetchWeather(currentLat, currentLon, currentCity);
});

// Tab Toggle
elements.tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        elements.tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.getAttribute('data-target');
        
        if (target === 'hourly') {
            elements.hourlyForecast.classList.remove('hidden');
            elements.dailyForecast.classList.add('hidden');
        } else {
            elements.hourlyForecast.classList.add('hidden');
            elements.dailyForecast.classList.remove('hidden');
        }
    });
});

// Init
setInterval(updateDateTime, 60000);
// Attempt default location fetch
fetchWeather(currentLat, currentLon, currentCity);
