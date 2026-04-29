import httpx
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Fallback values
DEFAULT_DELIVERY_TIME = 30 # minutes

async def get_weather_and_delivery_time(lat: float, lon: float) -> tuple[str, int]:
    """
    Fetches weather data from Open-Meteo API.
    Returns a tuple of (weather_condition_string, estimated_delivery_time).
    """
    url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current_weather=true"
    
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(url)
            response.raise_for_status()
            data = response.json()
            
            # Extract weather code
            # WMO Weather interpretation codes (simplified)
            # 0: Clear sky
            # 1, 2, 3: Mainly clear, partly cloudy, and overcast
            # 45, 48: Fog
            # 51-67: Drizzle / Rain
            # 71-77: Snow
            # 80-82: Rain showers
            # 95-99: Thunderstorm
            
            weather_code = data.get("current_weather", {}).get("weathercode", 0)
            
            weather_condition = "Clear"
            extra_time = 0
            
            if weather_code in [1, 2, 3]:
                weather_condition = "Cloudy"
            elif weather_code in [45, 48]:
                weather_condition = "Foggy"
                extra_time = 10
            elif weather_code in range(51, 68) or weather_code in range(80, 83):
                weather_condition = "Raining"
                extra_time = 15
            elif weather_code in range(71, 78):
                weather_condition = "Snowing"
                extra_time = 25
            elif weather_code in range(95, 100):
                weather_condition = "Thunderstorm"
                extra_time = 30
                
            estimated_time = DEFAULT_DELIVERY_TIME + extra_time
            
            return weather_condition, estimated_time
            
    except httpx.RequestError as exc:
        logger.error(f"An error occurred while requesting {exc.request.url!r}.")
        return "Unknown", DEFAULT_DELIVERY_TIME
    except httpx.HTTPStatusError as exc:
        logger.error(f"Error response {exc.response.status_code} while requesting {exc.request.url!r}.")
        return "Unknown", DEFAULT_DELIVERY_TIME
    except Exception as e:
        logger.error(f"Unexpected error getting weather: {e}")
        return "Unknown", DEFAULT_DELIVERY_TIME
