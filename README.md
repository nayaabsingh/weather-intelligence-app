# Weather Intelligence App 🌦️

A modern, responsive Weather Intelligence web application created using **Google AI Studio App Build**, version-controlled on **GitHub**, and deployed globally on **Cloudflare Workers & Pages**.

---

## 🚀 Live Application & Repository
* **Live Deployment URL:** https://weather-intelligence-app.nayaab-singh.workers.dev/
* **GitHub Repository:** https://github.com/nayaabsingh/weather-intelligence-app

---

## ✨ Key Features

* **City Search & Disambiguation:** Resolves city names, state/region, and country badges using the Open-Meteo Geocoding API.
* **Population & Relevance Ranking:** Features intelligent search disambiguation that ranks major metropolitan regions (e.g., *Bengaluru, Karnataka* or *Delhi, NCT*) above smaller namesake towns.
* **High-Altitude Elevation & Coordinates Accuracy:** Displays precise latitude/longitude coordinates and includes explicit `elevation` grid handling for accurate mountain weather forecasts (e.g., *Manali, Himachal Pradesh*).
* **Target Local Clock:** Dynamically calculates real-time local date and time for any selected city using native time zone rendering (`Intl.DateTimeFormat`) based on returned API timezone metadata (`Asia/Kolkata`, `Europe/London`, etc.).
* **Current Weather & 7-Day Forecast Grid:** Displays current temperature (°C), "Feels Like" temperature, humidity, wind speed (km/h), UV index, dynamic WMO weather icons, and a 7-day daily forecast.
* **Smart Weather Planning Engine:** Generates dynamic, context-aware activity recommendations based on precipitation, severe winds, and temperature thresholds.
* **Responsive Glassmorphism UI:** Mobile-first, fully responsive design styled with Tailwind CSS.
* **Graceful Error Handling:** Provides user-friendly alerts for non-existent city queries or API network issues without breaking the application UI.

---

## 🛠️ API Architecture

The application is built as a pure client-side web application and requires no backend server or private API keys:
1. **Open-Meteo Geocoding API:** `https://geocoding-api.open-meteo.com/v1/search`
   * Converts user city inputs into geographic coordinates, region descriptions, and population-sorted metadata.
2. **Open-Meteo Forecast API:** `https://api.open-meteo.com/v1/forecast`
   * Fetches real-time conditions, local timezones, elevation corrections, and 7-day daily forecasts.

---

## 📖 Deployment & Workflow Instructions

### Step 1: Code Generation in Google AI Studio
1. Generated and iteratively refined the single-page web app in **Google AI Studio App Build**.
2. Configured prompt rules to handle location disambiguation, elevation scaling, target clock formatting, and responsive design.

### Step 2: Direct GitHub Integration
1. In Google AI Studio, clicked the **Settings Gear Icon (`⚙️`)** in the top-right header.
2. Selected **Export to GitHub** (or **Create GitHub Repository**).
3. Authorized GitHub access and created the public repository: `nayaabsingh/weather-intelligence-app`.

### Step 3: Deployment on Cloudflare Pages
1. Logged into the **Cloudflare Dashboard** and navigated to **Build → Compute → Workers & Pages**.
2. Clicked **Create Application** and connected the `weather-intelligence-app` GitHub repository.
3. Cloudflare automatically detected the **Vite** framework preset with the required build configuration:
   * **Framework Preset:** `Vite`
   * **Build Command:** `npm run build`
   * **Build Output Directory:** `dist`
4. Executed **Save and Deploy**.
5. Under **Settings → Domains**, enabled the **Production Domain** switch to generate the live public deployment URL (`.workers.dev`).

---

