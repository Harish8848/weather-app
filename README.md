# Weather App

A modern, responsive weather application built with Next.js that provides real-time weather data and 5-day forecasts for cities worldwide.

## Features

- **Real-time Weather Data**: Current conditions including temperature, humidity, wind speed, visibility, and pressure
- **5-Day Forecast**: Extended weather predictions with detailed information
- **UV Index**: Real-time UV index with safety recommendations
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Weather Icons**: Dynamic icons from WeatherAPI.com
- **Global Coverage**: Search for weather in any city worldwide

## Setup Instructions

### 1. Get a WeatherAPI.com API Key (Recommended)

1. Visit [WeatherAPI.com](https://www.weatherapi.com/)
2. Sign up for a free account
3. Navigate to your dashboard to get your API key
4. **Free tier includes 1 million calls per month!** (Much better than other services)

### 2. Configure Environment Variables

1. Add your API key to `.env.local`:
   \`\`\`
   NEXT_PUBLIC_WEATHERAPI_KEY=your_actual_api_key_here
   \`\`\`

### 3. Run the Application

\`\`\`bash
npm run dev
# or
yarn dev
# or
pnpm dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Why WeatherAPI.com?

- **1 million free API calls per month** (vs OpenWeatherMap's 1,000/day)
- **Single API endpoint** for current weather and forecasts
- **Better data quality** and more reliable service
- **Easier integration** with cleaner JSON responses
- **Built-in weather icons** that work perfectly

## API Integration

This app uses WeatherAPI.com's forecast endpoint which provides:
- Current weather conditions
- 5-day weather forecast
- UV index data
- High-quality weather icons

## Usage

1. Enter any city name in the search box
2. Click "Search" or press Enter
3. View current weather conditions and 5-day forecast
4. All temperatures are displayed in Fahrenheit
5. Wind speeds are in mph, visibility in miles

## Error Handling

The app includes comprehensive error handling for:
- Invalid city names
- Network connectivity issues
- API key problems
- Rate limiting

## Technologies Used

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **shadcn/ui**: Modern UI components
- **Lucide React**: Beautiful icons
- **WeatherAPI.com**: Superior weather data provider
