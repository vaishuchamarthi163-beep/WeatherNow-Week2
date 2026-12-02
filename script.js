
/* =================================
   1. SAMPLE WEATHER DATA
================================= */

const sampleWeather = {
    current: {
        city: "Nellore, India",
        temperature: 30,
        condition: "sunny",
        windSpeed: 12,
        humidity: 65
    },

    daily: [
        { temperature: 32, min: 24, condition: "sunny" },
        { temperature: 31, min: 23, condition: "cloudy" },
        { temperature: 28, min: 22, condition: "rain" },
        { temperature: 29, min: 23, condition: "cloudy" },
        { temperature: 33, min: 25, condition: "sunny" },
        { temperature: 27, min: 21, condition: "rain" },
        { temperature: 30, min: 22, condition: "sunny" }
    ]
};

/* =================================
   2. SELECT HTML ELEMENTS
================================= */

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

/* =================================
   3. WEATHER DISPLAY VARIABLES
================================= */

let currentUnit = "C";

let displayedWeather = {
    ...sampleWeather.current
};

/* =================================
   4. WEATHER ICON FUNCTION
================================= */

function getWeatherEmoji(condition) {

    const icons = {
        sunny: "☀️",
        cloudy: "⛅",
        rain: "🌧️"
    };

    return icons[condition] || "🌤️";
}

/* =================================
   5. TEMPERATURE CONVERSION
================================= */

function convertTemperature(celsius) {

    if (currentUnit === "C") {
        return Math.round(celsius);
    }

    return Math.round((celsius * 9 / 5) + 32);
}

function formatTemperature(celsius) {

    return convertTemperature(celsius) + "°" + currentUnit;
}

/* =================================
   6. DISPLAY CURRENT WEATHER
================================= */

function displayWeather() {

    cityName.textContent = displayedWeather.city;

    temperature.textContent =
        formatTemperature(displayedWeather.temperature);

    weatherIcon.textContent =
        getWeatherEmoji(displayedWeather.condition);

    conditionText.textContent =
        displayedWeather.condition.charAt(0).toUpperCase() +
        displayedWeather.condition.slice(1);

    windSpeed.textContent =
        displayedWeather.windSpeed + " km/h";

    humidity.textContent =
        displayedWeather.humidity + "%";
}

/* =================================
   7. DISPLAY SEVEN-DAY FORECAST
================================= */

function displayForecast() {

    forecastContainer.innerHTML = "";

    sampleWeather.daily.forEach(function(day, index) {

        const date = new Date();
        date.setDate(date.getDate() + index);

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

/* =================================
   8. SEARCH CITY FUNCTION
================================= */

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {

        searchMessage.textContent =
            "Please enter a city name.";

        return;
    }

    searchMessage.textContent = "";

    displayedWeather = {
        ...sampleWeather.current,
        city: city
    };

    displayWeather();

    cityInput.value = "";
});

/* =================================
   9. CELSIUS / FAHRENHEIT TOGGLE
================================= */

unitToggle.addEventListener("click", function() {

    currentUnit = currentUnit === "C" ? "F" : "C";

    unitToggle.textContent =
        currentUnit === "C" ? "Switch to °F" : "Switch to °C";

    displayWeather();
    displayForecast();
});

/* =================================
   10. INITIAL PAGE DISPLAY
================================= */

displayWeather();
displayForecast();
