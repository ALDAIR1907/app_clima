/**
 * Weather App - Aplicación del Clima
 * @version 1.0.0
 * @author Tu Nombre
 * @description App que consume la API de OpenWeatherMap
 */

const CONFIG = {
    API_KEY: 'e8f01936637857ffaa5887e50ec93dd2',
    BASE_URL: 'https://api.openweathermap.org/data/2.5/weather',
    UNITS: 'metric',
    LANGUAGE: 'es',
    CITIES: ['Lima', 'Madrid', 'Ciudad de México', 'Buenos Aires', 'Bogotá', 'Santiago', 'New York', 'London']
};


const DOM = {
    cityInput: document.getElementById('cityInput'),
    searchBtn: document.getElementById('searchBtn'),
    loadingIndicator: document.getElementById('loadingIndicator'),
    errorMessage: document.getElementById('errorMessage'),
    weatherContent: document.getElementById('weatherContent'),
    cityButtons: document.getElementById('cityButtons')
};


/**
 * Muestra u oculta el indicador de carga
 * @param {boolean} show - True para mostrar, false para ocultar
 */
function toggleLoading(show) {
    if (show) {
        DOM.loadingIndicator.classList.remove('hidden');
    } else {
        DOM.loadingIndicator.classList.add('hidden');
    }
}

/**
 * Muestra un mensaje de error
 * @param {string} message - Mensaje de error a mostrar
 */
function showError(message) {
    DOM.errorMessage.textContent = message;
    DOM.errorMessage.classList.remove('hidden');
    
    // Auto-ocultar después de 5 segundos
    setTimeout(() => {
        DOM.errorMessage.classList.add('hidden');
    }, 5000);
}

/**
 * Oculta el error
 */
function hideError() {
    DOM.errorMessage.classList.add('hidden');
}

/**
 * Formatea la fecha actual en español
 * @returns {string} Fecha formateada
 */
function getCurrentDate() {
    const date = new Date();
    return date.toLocaleDateString('es-ES', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

/**
 * Limpia el contenido del clima
 */
function clearWeatherContent() {
    DOM.weatherContent.innerHTML = '';
}


/**
 * Construye la URL de la API
 * @param {string} city - Nombre de la ciudad
 * @returns {string} URL completa de la API
 */
function buildApiUrl(city) {
    const params = new URLSearchParams({
        q: city,
        appid: CONFIG.API_KEY,
        units: CONFIG.UNITS,
        lang: CONFIG.LANGUAGE
    });
    
    return `${CONFIG.BASE_URL}?${params.toString()}`;
}

/**
 * Obtiene datos del clima desde la API
 * @param {string} city - Nombre de la ciudad
 * @returns {Promise<Object>} Datos del clima
 * @throws {Error} Si la API key es inválida o la ciudad no existe
 */
async function fetchWeatherData(city) {
    const url = buildApiUrl(city);
    const response = await fetch(url);
    const data = await response.json();
    
    if (!response.ok) {
        switch (response.status) {
            case 401:
                throw new Error('❌ API Key inválida. Verifica tu clave de OpenWeatherMap');
            case 404:
                throw new Error(`❌ Ciudad "${city}" no encontrada. Verifica el nombre`);
            default:
                throw new Error(`❌ Error ${response.status}: ${data.message || 'Error desconocido'}`);
        }
    }
    
    return data;
}


/**
 * Genera el HTML del ícono del clima
 * @param {string} iconCode - Código del ícono
 * @returns {string} HTML del ícono
 */
function renderWeatherIcon(iconCode) {
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    return `<img class="weather-icon" src="${iconUrl}" alt="Ícono del clima">`;
}

/**
 * Genera el HTML de los detalles del clima
 * @param {Object} data - Datos del clima
 * @returns {string} HTML de los detalles
 */
function renderWeatherDetails(data) {
    return `
        <div class="details">
            <div class="detail-item">
                <div class="detail-label">💧 Humedad</div>
                <div class="detail-value">${data.main.humidity}%</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">💨 Viento</div>
                <div class="detail-value">${Math.round(data.wind.speed * 3.6)} km/h</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">🌡️ Sensación</div>
                <div class="detail-value">${Math.round(data.main.feels_like)}°C</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">📊 Presión</div>
                <div class="detail-value">${data.main.pressure} hPa</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">👁️ Visibilidad</div>
                <div class="detail-value">${(data.visibility / 1000).toFixed(1)} km</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">☁️ Nubes</div>
                <div class="detail-value">${data.clouds.all}%</div>
            </div>
        </div>
    `;
}

/**
 * Renderiza la tarjeta del clima en el DOM
 * @param {Object} data - Datos del clima
 */
function renderWeatherCard(data) {
    const weatherHtml = `
        <div class="weather-card">
            <div class="city-name">${data.name}, ${data.sys.country}</div>
            <div class="date">${getCurrentDate()}</div>
            ${renderWeatherIcon(data.weather[0].icon)}
            <div class="temperature">
                <span class="temp-value">${Math.round(data.main.temp)}</span>
                <span class="temp-unit">°C</span>
            </div>
            <div class="description">${data.weather[0].description}</div>
            ${renderWeatherDetails(data)}
        </div>
    `;
    
    DOM.weatherContent.innerHTML = weatherHtml;
}


/**
 * Función principal para obtener y mostrar el clima
 * @param {string} city - Nombre de la ciudad
 */
async function getWeather(city) {
    if (!city || city.trim() === '') {
        showError('Por favor, escribe el nombre de una ciudad');
        return;
    }
    
    toggleLoading(true);
    hideError();
    clearWeatherContent();
    
    try {
        const weatherData = await fetchWeatherData(city.trim());
        renderWeatherCard(weatherData);
    } catch (error) {
        showError(error.message);
        console.error('Error al obtener el clima:', error);
    } finally {
        toggleLoading(false);
    }
}

/**
 * Busca clima desde el input
 */
function searchWeather() {
    const city = DOM.cityInput.value;
    getWeather(city);
}

/**
 * Busca clima desde los botones de ciudades sugeridas
 * @param {string} city - Nombre de la ciudad
 */
function searchCityFromButton(city) {
    DOM.cityInput.value = city;
    getWeather(city);
}


/**
 * Genera los botones de ciudades sugeridas
 */
function initializeCityButtons() {
    const buttonsHtml = CONFIG.CITIES.map(city => 
        `<button class="city-btn" data-city="${city}">${city}</button>`
    ).join('');
    
    DOM.cityButtons.innerHTML = buttonsHtml;
    
    // Agregar event listeners a los botones
    document.querySelectorAll('.city-btn').forEach(button => {
        button.addEventListener('click', () => {
            const city = button.getAttribute('data-city');
            searchCityFromButton(city);
        });
    });
}

/**
 * Inicializa la aplicación
 */
function init() {
    initializeCityButtons();
    
    // Event listeners
    DOM.searchBtn.addEventListener('click', searchWeather);
    DOM.cityInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            searchWeather();
        }
    });
    
    console.log('✅ Weather App iniciada correctamente');
    console.log(`📝 Usando API Key: ${CONFIG.API_KEY.substring(0, 8)}...`);
}

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', init);