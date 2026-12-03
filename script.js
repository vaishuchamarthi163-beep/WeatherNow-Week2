
const sampleWeather = {
    current: {
        city: "Nellore, India",
        temperature: 30,
        condition: 0,
        windSpeed: 12,
        humidity: 65
    },

    daily: [
        { temperature: 32, min: 24, condition: 0 },
        { temperature: 31, min: 23, condition: 2 },
        { temperature: 28, min: 22, condition: 61 },
        { temperature: 29, min: 23, condition: 3 },
        { temperature: 33, min: 25, condition: 0 },
        { temperature: 27, min: 21, condition: 61 },
        { temperature: 30, min: 22, condition: 1 }
    ]
};


// ==========================================
// 2. HTML ELEMENTS
// ==========================================

const cityInput = document.getElementById("city");
const searchForm = document.querySelector(".search-form");
const searchMessage = document.getElementById("search-message");

const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const weatherIcon = document.getElementById("weather-icon");
const conditionText = document.getElementById("condition");
const windSpeed = document.getElementById("wind-speed");
const humidity = document.getElementById("humidity");

const forecastContainer =
    document.getElementById("forecast-container");

const unitToggle = document.getElementById("unit-toggle");

const saveCityButton =
    document.getElementById("save-city-button");

const favoritesContainer =
    document.getElementById("favorites-container");


// ==========================================
// 3. GLOBAL VARIABLES AND LOCAL STORAGE
// ==========================================

let currentUnit =
    localStorage.getItem("weatherUnit") || "C";

let favoriteCities =
    JSON.parse(localStorage.getItem("favoriteCities")) || [];

let displayedWeather = sampleWeather;

unitToggle.textContent =
    currentUnit === "C" ? "Switch to °F" : "Switch to °C";


// ==========================================
// 4. GET CITY COORDINATES
// ==========================================

async function getCoordinates(city) {

    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city information.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found");
    }

    return data.results[0];
}


// ==========================================
// 5. GET LIVE WEATHER
// ==========================================

async function getWeather(lat, lon) {

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data.");
    }

    return await response.json();
}


// ==========================================
// 6. FORMAT WEATHER DATA
// ==========================================

function formatWeatherData(cityData, weatherData) {

    return {

        current: {
            city: `${cityData.name}, ${cityData.country}`,
            temperature: weatherData.current.temperature_2m,
            condition: weatherData.current.weather_code,
            windSpeed: weatherData.current.wind_speed_10m,
            humidity: weatherData.current.relative_humidity_2m
        },

        daily: weatherData.daily.time.map(function(date, index) {

            return {
                date: date,
                temperature: weatherData.daily.temperature_2m_max[index],
                min: weatherData.daily.temperature_2m_min[index],
                condition: weatherData.daily.weather_code[index]
            };

        })

    };
}


// ==========================================
// 7. WEATHER EMOJI
// ==========================================

function getWeatherEmoji(code) {

    if (code === 0) return "☀️";
    if (code === 1) return "🌤️";
    if (code === 2) return "⛅";
    if (code === 3) return "☁️";

    if ([45, 48].includes(code)) return "🌫️";
    if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
    if ([61, 63, 65, 66, 67].includes(code)) return "🌧️";
    if ([71, 73, 75, 77].includes(code)) return "❄️";
    if ([80, 81, 82].includes(code)) return "🌧️";
    if ([85, 86].includes(code)) return "🌨️";
    if ([95, 96, 99].includes(code)) return "⛈️";

    return "🌤️";
}


// ==========================================
// 8. WEATHER DESCRIPTION
// ==========================================

function getWeatherDescription(code) {

    const descriptions = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing Rime Fog",
        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Dense Drizzle",
        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        71: "Slight Snow",
        73: "Moderate Snow",
        75: "Heavy Snow",
        80: "Rain Showers",
        81: "Moderate Rain Showers",
        82: "Heavy Rain Showers",
        95: "Thunderstorm",
        96: "Thunderstorm with Hail",
        99: "Heavy Thunderstorm"
    };

    return descriptions[code] || "Unknown Weather";
}


// ==========================================
// 9. TEMPERATURE CONVERSION
// ==========================================

function convertTemperature(celsius) {

    if (currentUnit === "C") {
        return Math.round(celsius);
    }

    return Math.round((celsius * 9 / 5) + 32);
}


function formatTemperature(celsius) {

    return convertTemperature(celsius) + "°" + currentUnit;
}


// ==========================================
// 10. DISPLAY CURRENT WEATHER
// ==========================================

function displayWeather() {

    const current = displayedWeather.current;

    cityName.textContent = current.city;

    temperature.textContent =
        formatTemperature(current.temperature);

    weatherIcon.textContent =
        getWeatherEmoji(current.condition);

    conditionText.textContent =
        getWeatherDescription(current.condition);

    windSpeed.textContent =
        current.windSpeed + " km/h";

    humidity.textContent =
        current.humidity + "%";
}


// ==========================================
// 11. DISPLAY 7-DAY FORECAST
// ==========================================

function displayForecast() {

    forecastContainer.innerHTML = "";

    displayedWeather.daily.forEach(function(day, index) {

        let date;

        if (day.date) {
            date = new Date(day.date + "T00:00:00");
        } else {
            date = new Date();
            date.setDate(date.getDate() + index);
        }

        const dayName = date.toLocaleDateString("en-IN", {
            weekday: "short"
        });

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${dayName}</h3>
            <span>${getWeatherEmoji(day.condition)}</span>
            <p>
                ${formatTemperature(day.temperature)} /
                ${formatTemperature(day.min)}
            </p>
        `;

        forecastContainer.appendChild(card);

    });
}


// ==========================================
// 12. SEARCH LIVE WEATHER
// ==========================================

async function searchCity(city) {

    searchMessage.textContent = "Loading weather data...";

    try {

        const cityData = await getCoordinates(city);

        const weatherData = await getWeather(
            cityData.latitude,
            cityData.longitude
        );

        displayedWeather =
            formatWeatherData(cityData, weatherData);

        // Save last searched city
        localStorage.setItem("lastCity", cityData.name);

        displayWeather();
        displayForecast();

        searchMessage.textContent = "";

        renderFavoriteCities();

        return true;

    } catch (error) {

        if (error.message === "City not found") {

            searchMessage.textContent =
                "City not found. Please check the spelling.";

        } else {

            searchMessage.textContent =
                "Unable to load weather. Check your internet connection.";

        }

        console.error(error);

        return false;
    }
}


// Search form event

searchForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        searchMessage.textContent = "Please enter a city name.";
        return;
    }

    const button = searchForm.querySelector("button");

    button.disabled = true;

    await searchCity(city);

    button.disabled = false;

});


// ==========================================
// 13. SAVE FAVOURITES TO LOCAL STORAGE
// ==========================================

function saveFavoritesToStorage() {

    localStorage.setItem(
        "favoriteCities",
        JSON.stringify(favoriteCities)
    );

}


// ==========================================
// 14. DISPLAY FAVOURITE CITIES
// ==========================================

function renderFavoriteCities() {

    favoritesContainer.innerHTML = "";

    favoriteCities.forEach(function(city) {

        const cityButton = document.createElement("button");

        cityButton.textContent = "⭐ " + city;

        cityButton.className = "favorite-city-button";

        cityButton.addEventListener("click", async function() {

            cityInput.value = city;

            const button = searchForm.querySelector("button");

            button.disabled = true;

            await searchCity(city);

            button.disabled = false;

        });

        favoritesContainer.appendChild(cityButton);

    });

}


// ==========================================
// 15. SAVE CURRENT CITY
// ==========================================

saveCityButton.addEventListener("click", function() {

    const currentCity = displayedWeather.current.city;

    if (!currentCity) {
        return;
    }

    if (favoriteCities.includes(currentCity)) {

        searchMessage.textContent =
            "This city is already in your favourites.";

        return;
    }

    favoriteCities.push(currentCity);

    saveFavoritesToStorage();

    renderFavoriteCities();

    searchMessage.textContent =
        currentCity + " added to favourites!";

});


// ==========================================
// 16. CELSIUS / FAHRENHEIT TOGGLE
// ==========================================

unitToggle.addEventListener("click", function() {

    currentUnit = currentUnit === "C" ? "F" : "C";

    localStorage.setItem("weatherUnit", currentUnit);

    unitToggle.textContent =
        currentUnit === "C" ? "Switch to °F" : "Switch to °C";

    displayWeather();
    displayForecast();

});


// ==========================================
// 17. INITIAL DASHBOARD DISPLAY
// ==========================================

displayWeather();
displayForecast();
renderFavoriteCities();

// Restore last searched city after refresh

const lastCity = localStorage.getItem("lastCity");

if (lastCity) {

    cityInput.value = lastCity;

    searchCity(lastCity);

}