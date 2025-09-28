const apiKey = "74e27a3e2c422e169b7a7e19df6099f6"; // your key
const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const unitToggle = document.getElementById("unitToggle");
const darkModeToggle = document.getElementById("darkModeToggle");
const cityInput = document.getElementById("cityInput");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");
const loader = document.getElementById("loader");

let unit = "metric"; // default Celsius
let lastCity = null;
let lastCoords = null;

// ===================== DARK MODE =====================
if (localStorage.getItem("darkMode") === "enabled") document.body.classList.add("dark");

darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", document.body.classList.contains("dark") ? "enabled" : "disabled");
});

// ===================== UNIT TOGGLE =====================
unitToggle.addEventListener("click", () => {
  unit = unit === "metric" ? "imperial" : "metric";
  if (lastCity) fetchWeather(lastCity);
  else if (lastCoords) fetchWeatherByCoords(lastCoords.lat, lastCoords.lon);
});

// ===================== LOADER =====================
function showLoader() { loader.style.display = "block"; currentWeather.classList.add("fade-out"); forecast.classList.add("fade-out"); }
function hideLoader() { loader.style.display = "none"; currentWeather.classList.remove("fade-out"); currentWeather.classList.add("fade-in"); forecast.classList.remove("fade-out"); forecast.classList.add("fade-in"); }

// ===================== FETCH WEATHER =====================
async function fetchWeather(city) {
  showLoader();
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${unit}`);
    if (!res.ok) throw new Error("City not found");
    const data = await res.json();
    lastCity = city;
    renderCurrentWeather(data);
    fetchForecast(data.coord.lat, data.coord.lon);
  } catch (err) {
    currentWeather.innerHTML = `<p style="color:red">${err.message}</p>`; forecast.innerHTML = "";
    hideLoader();
  }
}

async function fetchWeatherByCoords(lat, lon) {
  showLoader();
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`);
    const data = await res.json();
    lastCoords = { lat, lon };
    lastCity = data.name;
    renderCurrentWeather(data);
    fetchForecast(lat, lon);
  } catch (err) {
    currentWeather.innerHTML = `<p style="color:red">Error fetching location weather</p>`;
    hideLoader();
  }
}

// ===================== FETCH FORECAST =====================
async function fetchForecast(lat, lon) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`);
    const data = await res.json();
    renderForecast(data);
    hideLoader();
  } catch (err) {
    forecast.innerHTML = "";
    hideLoader();
  }
}

// ===================== RENDER CURRENT WEATHER =====================
function getWeatherIcon(condition, isNight) {
  condition = condition.toLowerCase();
  if (isNight) {
    if (condition.includes("clear")) return "wi wi-night-clear";
    if (condition.includes("cloud")) return "wi wi-night-alt-cloudy";
  } else {
    if (condition.includes("clear")) return "wi wi-day-sunny";
    if (condition.includes("cloud")) return "wi wi-day-cloudy";
    if (condition.includes("rain")) return "wi wi-rain";
    if (condition.includes("thunderstorm")) return "wi wi-thunderstorm";
    if (condition.includes("snow")) return "wi wi-snow";
    if (condition.includes("mist") || condition.includes("fog")) return "wi wi-fog";
  }
  return "wi wi-day-cloudy";
}

function renderCurrentWeather(data) {
  const unitSymbol = unit === "metric" ? "°C" : "°F";
  const isNight = data.weather[0].icon.includes("n");
  const iconClass = getWeatherIcon(data.weather[0].main, isNight);

  currentWeather.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <i class="${iconClass} weather-icon"></i>
    <p>${data.weather[0].description}</p>
    <p>🌡 ${data.main.temp}${unitSymbol}</p>
    <p>💧 Humidity: ${data.main.humidity}%</p>
    <p>💨 Wind: ${data.wind.speed} ${unit === "metric" ? "m/s" : "mph"}</p>
  `;

  setBackground(data.weather[0].main, isNight);
}

// ===================== RENDER FORECAST =====================
function renderForecast(data) {
  forecast.innerHTML = "<h3>5-Day Forecast</h3>";
  for (let i = 0; i < data.list.length; i += 8) {
    const day = data.list[i];
    const isNight = day.weather[0].icon.includes("n");
    const iconClass = getWeatherIcon(day.weather[0].main, isNight);
    const unitSymbol = unit === "metric" ? "°C" : "°F";

    forecast.innerHTML += `
      <div class="forecast-day">
        <p>${new Date(day.dt_txt).toDateString()}</p>
        <i class="${iconClass} weather-icon"></i>
        <p>${day.weather[0].description}</p>
        <p>🌡 ${day.main.temp}${unitSymbol}</p>
      </div>
    `;
  }
}

// ===================== DYNAMIC BACKGROUND =====================
function setBackground(condition, isNight) {
  document.body.classList.remove("sunny","cloudy","rainy","snowy","night");
  if (isNight) { document.body.classList.add("night"); return; }
  condition = condition.toLowerCase();
  if (condition.includes("cloud")) document.body.classList.add("cloudy");
  else if (condition.includes("rain") || condition.includes("thunderstorm") || condition.includes("drizzle")) document.body.classList.add("rainy");
  else if (condition.includes("snow")) document.body.classList.add("snowy");
  else if (condition.includes("clear")) document.body.classList.add("sunny");
  else document.body.classList.add("cloudy");
}

// ===================== EVENT LISTENERS =====================
searchBtn.addEventListener("click", () => { const city = cityInput.value; if (city) fetchWeather(city); });
geoBtn.addEventListener("click", () => {
  if (navigator.geolocation) navigator.geolocation.getCurrentPosition(pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude), () => alert("Unable to get location"));
  else alert("Geolocation not supported");
});

// ===================== AUTO LOAD GEO WEATHER =====================
window.onload = () => { if (navigator.geolocation) navigator.geolocation.getCurrentPosition(pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude)); };
