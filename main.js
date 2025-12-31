let converTofaranightBtn = document.getElementById("convertTemprature");
const API_KEY = "c7ba5457bcc3ddc63a916f8976a04f51";
const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const cities = [
  "New York",
  "Tokyo",
  "Paris",
  "Cairo",
  "Sydney",
  "Toronto",
  "Beijing",
  "Rio de Janeiro",
  "London",
  "Cape Town",
];
const weatherIcons = {
  clear: "☀️",
  clouds: "☁️",
  fog: "🌫️",
  rain: "🌧️",
  snow: "❄️",
  thunderstorm: "⛈️",
  drizzle: "🌦️",
  wind: "💨",
  ash: "🌋",
  default: "🌤️",
};

async function getCityName(latitude, longitude) {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
  );

  if (!response.ok) {
    showError("Failed to fetch city name");
    throw new Error("Failed to fetch city name");
  }
  const data = await response.json();
  const city =
    data.address.city ||
    data.address.town ||
    data.address.village ||
    data.address.county;

    console.log(city)

  if (!city) {
    showError("City not found in response");
    throw new Error("City not found in response");
  }

  return city;
}

navigator.geolocation.getCurrentPosition(
  async (position) => {
    const city = await getCityName(
      position.coords.latitude,
      position.coords.longitude
    );
    updateWeatherDisplay(await fetchData(city));
    fetchForecast(city);
    addLocationCards(city, false);
  },
  (error) => {
    showError(error);
    console.error("Geolocation error:", error);
  }
);

converTofaranightBtn.addEventListener("click", () => {
  converTofaranightBtn.classList.toggle("rot");
  let celciusSpan = document.getElementById("celciusScale");
  let faranightSpan = document.getElementById("faranightScale");

  faranightSpan.classList.toggle("inactive");
  celciusSpan.classList.toggle("inactive");
});

let searchBtn = document.getElementById("searchBtn");
let cityInput = document.getElementById("cityInput");

searchBtn.addEventListener("click", async () => {
  let cityName = cityInput.value.trim();
  updateWeatherDisplay(await fetchData(cityName));

  fetchForecast(cityName);
  addLocationCards(cityName, false);
});

async function addLocationCards() {
  let otherCitiesView = document.querySelectorAll(".location-card");
  const history = JSON.parse(localStorage.getItem("searchHistory")) || [];
  for (let i = 0; i < otherCitiesView.length; i++) {
    let city = history[i + 1];
    let data = await fetchData(city);
    otherCitiesView[i].children[0].textContent = city;
    otherCitiesView[i].children[1].textContent = data.temprature.temp + "°C";
  }
}
cityInput.addEventListener("keydown", async (e) => {
  if (e.key == "Enter") {
    try {
      button3.play();
      let cityName = cityInput.value.trim();
      let otherCitiesView = document.querySelectorAll(".location-card");
      // console.log(cityName);
      updateWeatherDisplay(await fetchData(cityName));

      fetchForecast(cityName);
      for (let i = 0; i < otherCitiesView.length; i++) {
        let randomCity = cities[Math.floor(Math.random() * cities.length)];

        let data = await fetchData(randomCity, false);
        otherCitiesView[i].children[0].textContent = randomCity;
        otherCitiesView[i].children[1].textContent = data.temprature.temp;
      }
    } catch (error) {
      showError(error);
      console.log(error);
    }
  }
});
async function fetchData(cityName, updateHistory = true) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    cityName
  )}&units=metric&appid=${API_KEY}`;

  return new Promise((resolve, reject) => {
    $.ajax({
      url: url,
      method: "GET",
      dataType: "json",
      success: function (data) {
        //   Handle successful response
        // console.log("Received data:", data, "dkfjasdkf", data.main.temp);

        let weatherData = {
          city: data.name,
          temprature: {
            temp: data.main.temp,
            temp_max: data.main.temp_max,
            temp_min: data.main.temp_min,
          },
          coords: {
            lat: formatCoordinate(data.coord.lat),
            lon: formatCoordinate(data.coord.lon),
          },
          humidity: data.main.humidity,
          pressure: data.main.pressure,
          weather: data.weather[0].description,
          main: {
            ground_level: data.main.grnd_level,
            sea_level: data.main.sea_level,
          },
          timezone: formatTimeZone(data.timezone),
          wind: {
            deg: data.wind.deg,
            speed: data.wind.speed,
          },
        };
        // updateWeatherDisplay(weatherData);
        if (updateHistory) saveSearcHistory(cityName);

        resolve(weatherData);
      },
      error: function (xhr, status, error) {
        // Handle errors
        reject(error);

        if (xhr.responseJSON && xhr.responseJSON.message) {
          showError(xhr.responseJSON.message);
          console.log(`API Error: ${xhr.responseJSON.message}`);
        } else {
          showError(error);
          console.log(`Request failed: ${error}`);
        }
      },
    });
  });
}
function formatTimeZone(seconds) {
  const hours = seconds / 3600;
  return `UTC${hours >= 0 ? "+" : ""}${Math.floor(hours)}`;
}
function formatCoordinate(value, type) {
  const direction =
    type === "lat" ? (value >= 0 ? "N" : "S") : value >= 0 ? "E" : "W";

  return `${Math.abs(value).toFixed(4)}° ${direction}`;
}
function updateWeatherDisplay(weatherData) {
  // Main elements
  document.getElementById("CityNameView").textContent = weatherData.city;
  document.getElementById(
    "WeatherView"
  ).textContent = `Weahter: ${weatherData.weather}`;

  // Temperature elements
  document.getElementById(
    "celciusScale"
  ).textContent = `${weatherData.temprature.temp.toFixed(1)}°C`;
  document.getElementById("faranightScale").textContent = `${(
    (weatherData.temprature.temp * 9) / 5 +
    32
  ).toFixed(1)}°F`;

  // Detail elements
  document.getElementById(
    "WindView"
  ).textContent = `Wind: ${weatherData.wind.speed}km/h`;
  document.getElementById(
    "HumidityView"
  ).textContent = `Humidity: ${weatherData.humidity}%`;
  document.getElementById(
    "PressureView"
  ).textContent = `Pressure: ${weatherData.pressure}`;

  //Additional Data
  document.getElementById(
    "tempMaxView"
  ).textContent = `${weatherData.temprature.temp_max}°C`;
  document.getElementById(
    "tempMinView"
  ).textContent = `${weatherData.temprature.temp_min}°C`;
  document.getElementById(
    "windDegView"
  ).textContent = `${weatherData.wind.deg}°`;
  document.getElementById(
    "timeZoneView"
  ).textContent = `${weatherData.timezone}`;
  document.getElementById(
    "groundLevelView"
  ).textContent = `${weatherData.main.ground_level} hPa`;
  document.getElementById(
    "seaLevelView"
  ).textContent = `${weatherData.main.sea_level} hPa`;
  document.getElementById(
    "longtudeView"
  ).textContent = `${weatherData.coords.lon}`;
  document.getElementById(
    "latitudeView"
  ).textContent = `${weatherData.coords.lat}`;
}

// Usage
function fetchForecast(cityName) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
    cityName
  )}&units=metric&appid=${API_KEY}`;

  $.ajax({
  url: url,
    method: "GET",
    dataType: "json",
    success: function (response) {
      if (response.cod !== "200") {
        showError(response.message);
        console.log("API Error:", response.message);
        return;
      }

      const forecastData = processForecastData(response.list, cityName);
      updateForastDisplay(forecastData);
      // console.log("4-Day Forecast:", forecastData);
    },
    error: function (xhr, status, error) {
      showError(error);
      console.log("Request failed:", error);
    },
  });
}

function processForecastData(list, city) {
  const dailyForecast = [];

  for (let i = 0; i < list.length; i += 8) {
    // 8 intervals = 24 hours
    const forecast = list[i];
    dailyForecast.push({
      city: city,
      temprature: {
        temp: forecast.main.temp,
        temp_max: forecast.main.temp_max,
        temp_min: forecast.main.temp_min,
      },
      humidity: forecast.main.humidity,
      pressure: forecast.main.pressure,
      weather: forecast.weather[0].description,
      wind: {
        deg: forecast.wind.deg,
        speed: forecast.wind.speed,
      },
    });

    // Stop after 4 days (we could get 5 days with i < 40)
    if (dailyForecast.length === 4) break;
  }

  return dailyForecast;
}

function updateForastDisplay(dailyForecast) {
  let forcastCards = document.querySelectorAll(".forecast-card");
  const today = new Date();
  for (let i = 0; i < forcastCards.length; i++) {
    const forecast = dailyForecast[i];
    const dayName = days[(today.getDay() + i + 1) % 7];
    const childerViews = forcastCards[i].children;
    childerViews[0].textContent = dayName;
    let ico = getWeatherIcon(forecast.weather);
    childerViews[1].classList.add(ico.class);
    childerViews[1].textContent = ico.icon;
    childerViews[2].textContent = forecast.temprature.temp + "°C";
    childerViews[3].textContent = forecast.weather;
  }
}

function getWeatherIcon(description) {
  description = description.toLowerCase();
  description = description.toLowerCase();

  if (description.includes("clear")) {
    return { icon: weatherIcons.clear, class: "icon-sun" };
  }
  if (description.includes("cloud")) {
    return { icon: weatherIcons.clouds, class: "icon-cloud" };
  }
  if (
    description.includes("fog") ||
    description.includes("mist") ||
    description.includes("haze") ||
    description.includes("smoke")
  ) {
    return { icon: weatherIcons.fog, class: "icon-fog" };
  }
  if (description.includes("snow") || description.includes("sleet")) {
    return { icon: weatherIcons.snow, class: "icon-snow" };
  }
  if (description.includes("rain") && !description.includes("thunder")) {
    return { icon: weatherIcons.rain, class: "icon-rain" };
  }
  if (description.includes("drizzle")) {
    return { icon: weatherIcons.drizzle, class: "icon-drizzle" };
  }
  if (description.includes("thunder")) {
    return { icon: weatherIcons.thunderstorm, class: "icon-thunder" };
  }
  if (
    description.includes("dust") ||
    description.includes("sand") ||
    description.includes("squall") ||
    description.includes("tornado") ||
    description.includes("wind")
  ) {
    return { icon: weatherIcons.wind, class: "icon-wind" };
  }
  if (description.includes("ash") || description.includes("volcano")) {
    return { icon: weatherIcons.ash, class: "icon-ash" };
  }

  return { icon: weatherIcons.default, class: "icon-default" };
}

function saveSearcHistory(cityName) {
  let history = JSON.parse(localStorage.getItem("searchHistory")) || [];
  const MAX_HISTORY = 10;
  // Remove duplicates (case-insensitive)
  history = history.filter(
    (item) => item.toLowerCase() !== cityName.toLowerCase()
  );

  // / Add new city to beginning
  history.unshift(cityName);

  // console.log(history, cityName);
  // Keep only last MAX_HISTORY items
  if (history.length > MAX_HISTORY) {
    history = history.slice(0, MAX_HISTORY);
  }
  localStorage.setItem("searchHistory", JSON.stringify(history));
}

function logSearchHistory() {
  const history = JSON.parse(localStorage.getItem("searchHistory")) || [];
  console.log("Search History Items:");

  const historyMap = new Map();
  history.forEach((city, index) => {
    historyMap.set(index + 1, city);
  });

  historyMap.forEach((city, idx) => {
    console.log(`${idx}. ${city}`);
  });
}

// function logSearchHistory() {
//   const history = JSON.parse(localStorage.getItem("searchHistory")) || [];
//   console.log("Search History Items:");

//   history.forEach((city, index) => {
//     console.log(`${index + 1}. ${city}`);
//   });
// }

// let div=  document.createElement('div')
// div.textContent = cityName
// searchHistoryView.appendChild(div);

let historyBtn = document.getElementById("searchIcon");
let openState = false;
let uniqeCitiesSet = new Set();
historyBtn.addEventListener("click", () => {
  // console.log('kldfjksdjf')
  let searchHistoryView = document.getElementById("searchHistoryDis");
  if (!openState) {
    const history = JSON.parse(localStorage.getItem("searchHistory")) || [];
    // console.log("Search History Items: ", history);

    history.forEach((city) => uniqeCitiesSet.add(city));

    let hgt = 24 * history.length;
    searchHistoryView.style.height = `${hgt}px`;
    // searchHistoryView.style.height = 'auto';

    uniqeCitiesSet.forEach((city, index) => {
      let div = document.createElement("div");
      div.textContent = city;
      div.classList.add("A-btn3");
      initializeAudio();
      div.addEventListener("click", async () => {
        updateWeatherDisplay(await fetchData(city));

        fetchForecast(city);
        addLocationCards(city, false);
      });

      searchHistoryView.appendChild(div);
      openState = true;
    });
  } else {
    searchHistoryView.style.height = 0;
    setTimeout(() => (searchHistoryView.innerHTML = ""), 600);
    openState = false;
  }
});
historyBtn.addEventListener("focusout", (e) => {
  let searchHistoryView = document.getElementById("searchHistoryDis");
  if (!e.relatedTarget || !(e.target === searchHistoryView)) {
    setTimeout(() => {
      searchHistoryView.style.height = 0;
      setTimeout(() => (searchHistoryView.innerHTML = ""), 600);
      openState = false;
    }, 200);
  }
});
function checkConnection() {
  if (!navigator.onLine) {
    showOfflineError();
  } else {
    hideOfflineError();
  }
}

function showOfflineError() {
  error.play();
  showError("");
  const offlineError = document.getElementById("offlineError");
  offlineError.style.display = "flex";
  const interval = setInterval(() => {
    if (navigator.onLine) {
      clearInterval(interval);
      hideOfflineError();
      showOnlineMessage();
    }
  }, 5000);
}

function hideOfflineError() {
  document.getElementById("offlineError").style.display = "none";
}

function showOnlineMessage() {
  pop_up.play();
  const onlineDiv = document.createElement("div");
  onlineDiv.className = "online-again";
  onlineDiv.textContent = "Connection restored!";
  document.body.appendChild(onlineDiv);

  hideError();
  setTimeout(() => {
    onlineDiv.remove();
  }, 3000);
}
window.addEventListener("online", checkConnection);
window.addEventListener("offline", checkConnection);

checkConnection();

let bla = document.querySelector(".additional-details");
let con = document.querySelector(".main-card");
let moreBtn = document.querySelector(".more-btn");
// setTimeout(() => {

moreBtn.addEventListener("click", () => {
  bla.classList.toggle("expanded");
  con.classList.toggle("expanded");
});
