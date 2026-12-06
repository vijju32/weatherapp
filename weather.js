const searchBtn = document.getElementById("searchBtn");

searchBtn.addEventListener("click", getWeather);

async function getWeather() {

    const city = document.getElementById("cityInput").value.trim();
    const message = document.getElementById("message");

    if (!city) {
        message.innerText = "Please enter a city name!";
        return;
    }

    try {

        message.innerText = "Fetching weather data...";

        console.log("Searching city:", city);

        // STEP 1: GEOCODING API

        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        console.log("Geocoding status:", geoResponse.status);

        if (!geoResponse.ok) {
            throw new Error("City search API failed");
        }

        const geoData = await geoResponse.json();

        console.log("Geocoding data:", geoData);

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // STEP 2: WEATHER API

        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`;

        const weatherResponse = await fetch(weatherURL);

        console.log("Weather status:", weatherResponse.status);

        if (!weatherResponse.ok) {
            throw new Error("Weather API failed");
        }

        const weatherData = await weatherResponse.json();

        console.log("Weather data:", weatherData);

        if (!weatherData.current) {
            throw new Error("Weather information unavailable");
        }

        const current = weatherData.current;

        // STEP 3: DISPLAY DATA

        document.getElementById("cityName").innerText =
            location.name + ", " + (location.country || "");

        document.getElementById("temperature").innerText =
            current.temperature_2m + "°C";

        document.getElementById("humidity").innerText =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").innerText =
            current.wind_speed_10m + " km/h";

        document.getElementById("feels").innerText =
            current.apparent_temperature + "°C";

        // STEP 4: WEATHER CONDITION

        const code = current.weather_code;

        let condition = "Unknown";
        let icon = "🌤️";

        if (code === 0) {
            condition = "Clear Sky";
            icon = "☀️";
        }
        else if ([1, 2, 3].includes(code)) {
            condition = "Cloudy";
            icon = "⛅";
        }
        else if ([45, 48].includes(code)) {
            condition = "Foggy";
            icon = "🌫️";
        }
        else if ([51, 53, 55, 56, 57].includes(code)) {
            condition = "Drizzle";
            icon = "🌦️";
        }
        else if ([61, 63, 65, 80, 81, 82].includes(code)) {
            condition = "Rainy";
            icon = "🌧️";
        }
        else if ([71, 73, 75, 77, 85, 86].includes(code)) {
            condition = "Snowy";
            icon = "❄️";
        }
        else if ([95, 96, 99].includes(code)) {
            condition = "Thunderstorm";
            icon = "⛈️";
        }

        document.getElementById("condition").innerText = condition;

        document.getElementById("weatherIcon").innerText = icon;

        message.innerText = "";

    }

    catch (error) {

        console.error("Weather Error:", error);

        message.innerText = error.message;

    }

}