const API_KEY = "ce2a7fd55a68df30b0134099b2649f5f";

// Track current unit state
let currentUnit = "C"; // Default to Celsius
let currentWeatherData = null; // Store current weather data

/* ---------------- Temperature Conversion ---------------- */
function cToF(c) {
  return (c * 9/5 + 32).toFixed(1);
}

function fToC(f) {
  return ((f - 32) * 5/9).toFixed(1);
}

/* ---------------- Load Last City ---------------- */
window.onload = function () {
  const lastCity = localStorage.getItem("lastCity");
  if (lastCity) {
    document.getElementById("cityInput").value = lastCity;
    getWeather();
  }
};

/* ---------------- Main Weather Function ---------------- */
async function getWeather() {
  const city = document.getElementById("cityInput").value.trim();
  const resultDiv = document.getElementById("result");
  const hourlyDiv = document.getElementById("hourly");

  if (!city) {
    resultDiv.innerHTML = "❗ Please enter a city name";
    return;
  }

  // Save the city to localStorage
  localStorage.setItem("lastCity", city);

  /* ----- CURRENT WEATHER API ----- */
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      resultDiv.innerHTML = "⚠ City not found. Try again.";
      hourlyDiv.innerHTML = "";
      return;
    }

    const data = await response.json();
    
    // Store weather data for unit conversion
    currentWeatherData = {
      temp: data.main.temp,
      feelsLike: data.main.feels_like,
      name: data.name,
      country: data.sys.country,
      humidity: data.main.humidity,
      description: data.weather[0].description,
      windSpeed: data.wind.speed,
      pressure: data.main.pressure,
      lat: data.coord.lat,
      lon: data.coord.lon
    };

    // Display weather in current unit
    displayCurrentWeather();

    // Get forecast data
    await getHourlyForecast(data.coord.lat, data.coord.lon);

  } catch (error) {
    resultDiv.innerHTML = "❌ Error fetching data.";
    console.log(error);
  }
}

/* ---------------- Display Current Weather ---------------- */
function displayCurrentWeather() {
  if (!currentWeatherData) return;

  const resultDiv = document.getElementById("result");
  const temp = currentWeatherData.temp;
  
  let tempClass = "cool";
  if (temp >= 30) tempClass = "hot";
  else if (temp >= 20) tempClass = "warm";
  else if (temp >= 10) tempClass = "cool";
  else tempClass = "cold";

  // Display temperature in current unit
  let displayTemp, displayFeelsLike, unit;
  if (currentUnit === "F") {
    displayTemp = cToF(currentWeatherData.temp);
    displayFeelsLike = cToF(currentWeatherData.feelsLike);
    unit = "°F";
  } else {
    displayTemp = currentWeatherData.temp.toFixed(1);
    displayFeelsLike = currentWeatherData.feelsLike.toFixed(1);
    unit = "°C";
  }

  resultDiv.innerHTML = `
    <div class="weather-card">
      <h2>${currentWeatherData.name}, ${currentWeatherData.country}</h2>
      <div class="temp ${tempClass}">
        <span id="currentTempValue">${displayTemp}</span><span id="currentTempUnit">${unit}</span>
      </div>
      <p>🤗 Feels Like: <span id="feelsTempValue">${displayFeelsLike}</span><span id="feelsLikeTempUnit">${unit}</span></p>
      <p>💧 Humidity: ${currentWeatherData.humidity}%</p>
      <p>⛅ Weather: ${currentWeatherData.description}</p>
      <p>🌬️ Wind Speed: ${currentWeatherData.windSpeed} m/s</p>
      <p>🔽 Pressure: ${currentWeatherData.pressure} hPa</p>
    </div>
  `;
}

/* ---------------- Get Hourly Forecast ---------------- */
async function getHourlyForecast(lat, lon) {
  const hourlyDiv = document.getElementById("hourly");
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
  
  try {
    const forecastResponse = await fetch(forecastURL);
    const forecastData = await forecastResponse.json();

    // Store forecast data
    currentWeatherData.forecast = forecastData.list.slice(0, 8);

    // Display forecast
    displayHourlyForecast();

  } catch (error) {
    hourlyDiv.innerHTML = "❌ Error fetching forecast.";
    console.log(error);
  }
}

/* ---------------- Display Hourly Forecast ---------------- */
function displayHourlyForecast() {
  if (!currentWeatherData || !currentWeatherData.forecast) return;

  const hourlyDiv = document.getElementById("hourly");
  let hourlyHTML = "";

  currentWeatherData.forecast.forEach(hourObj => {
    const date = new Date(hourObj.dt * 1000);
    const hour = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const icon = hourObj.weather[0].icon;
    const tempC = hourObj.main.temp;
    
    // Display in current unit
    let displayTemp, unit;
    if (currentUnit === "F") {
      displayTemp = cToF(tempC);
      unit = "°F";
    } else {
      displayTemp = tempC.toFixed(1);
      unit = "°C";
    }
    
    hourlyHTML += `
      <div class="hour-card">
        <p>${hour}:${minutes}</p>
        <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="weather icon">
        <p><strong><span class="hourTemp">${displayTemp}</span><span class="hourTempUnit">${unit}</span></strong></p>
      </div>
    `;
  });

  hourlyDiv.innerHTML = hourlyHTML;
}

/* ---------------- Enter Key Support ---------------- */
document.getElementById("cityInput").addEventListener("keypress", function(event) {
  if (event.key === "Enter") {
    getWeather();
  }
});

/* ---------------- Celsius / Fahrenheit Toggle ---------------- */
document.getElementById("unitSwitch").addEventListener("change", () => {
  const isF = document.getElementById("unitSwitch").checked;
  const unitText = document.getElementById("unitText");

  if (isF) {
    currentUnit = "F";
    unitText.innerText = "°F";
  } else {
    currentUnit = "C";
    unitText.innerText = "°C";
  }

  // Re-display weather data in new unit
  if (currentWeatherData) {
    displayCurrentWeather();
    if (currentWeatherData.forecast) {
      displayHourlyForecast();
    }
  }
});