const API_KEY = "ce2a7fd55a68df30b0134099b2649f5f";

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
    getWeather(lastCity);
  }
};
/* ---------------- Main Weather Function ---------------- */
async function getWeather(fromLocal = null) {
  const city = fromLocal || document.getElementById("cityInput").value;
  const resultDiv = document.getElementById("result");
  const hourlyDiv = document.getElementById("hourly");
  const body = document.body;

  if (!city) {
    resultDiv.innerHTML = "❗ Please enter a city name";
    return;
  }

  localStorage.setItem("lastCity", city);
/* ----- CURRENT WEATHER API ----- */
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      resultDiv.innerHTML = "⚠ City not found. Try again.";
      return;
    }

    const data = await response.json();

    // DISPLAY CURRENT WEATHER CARD
    const temp = data.main.temp;
    let tempClass = "cool";

    if (temp >= 30) tempClass = "hot";
    else if (temp >= 20) tempClass = "warm";
    else if (temp >= 10) tempClass = "cool";
    else tempClass = "cold";

    resultDiv.innerHTML = `
      <div class="weather-card">
        <h2>${data.name}</h2>

        <div class="temp ${tempClass}">
          ${temp}°C
        </div>

        <p>🤗 Feels Like: ${data.main.feels_like}°C</p>
        <p>💧 Humidity: ${data.main.humidity}%</p>
        <p>⛅ Weather: ${data.weather[0].description}</p>
      </div>
    `;

    // 🌎 GET HOURLY FORECAST
    const lat = data.coord.lat;
    const lon = data.coord.lon;

    const hourlyURL = 
      `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    const hourlyResponse = await fetch(hourlyURL);
    const hourlyData = await hourlyResponse.json();

    // Display next 12 hours
    let hourlyHTML = "";

    for (let i = 1; i <= 12; i++) {
      const hourObj = hourlyData.hourly[i];

      const date = new Date(hourObj.dt * 1000);
      const hour = date.getHours();

      const icon = hourObj.weather[0].icon;

      hourlyHTML += `
        <div class="hour-card">
          <p>${hour}:00</p>
          <img src="https://openweathermap.org/img/wn/${icon}@2x.png">
          <p><strong>${hourObj.temp}°C</strong></p>
        </div>
      `;
    }

    hourlyDiv.innerHTML = hourlyHTML;

  } catch (error) {
    resultDiv.innerHTML = "❌ Error fetching data.";
    console.log(error);
  }
}
/* ---------------- Celsius / Fahrenheit Toggle ---------------- */
document.getElementById("unitSwitch").addEventListener("change", () => {
  const isF = document.getElementById("unitSwitch").checked;
  const unitText = document.getElementById("unitText");

  const tempEl = document.getElementById("currentTempValue");
  const feelsEl = document.getElementById("feelsTempValue");

  let curr = parseFloat(tempEl.innerText);
  let feels = parseFloat(feelsEl.innerText);

  if (isF) {
    unitText.innerText = "°F";
    tempEl.innerText = `${cToF(curr)}°F`;
    feelsEl.innerText = `${cToF(feels)}°F`;

    convertHourlyToF();

  } else {
    unitText.innerText = "°C";
    tempEl.innerText = `${fToC(curr)}°C`;
    feelsEl.innerText = `${fToC(feels)}°C`;

    convertHourlyToC();
  }
});

/* ---------------- Hourly Conversion Functions ---------------- */
function convertHourlyToF() {
  document.querySelectorAll(".hourTemp").forEach(h => {
    const c = parseFloat(h.innerText);
    h.innerText = `${cToF(c)}`;
  });
}

function convertHourlyToC() {
  document.querySelectorAll(".hourTemp").forEach(h => {
    const f = parseFloat(h.innerText);
    h.innerText = `${fToC(f)}`;
  });
}