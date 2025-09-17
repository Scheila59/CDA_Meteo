import AddToFavoritesButton from "@/components/favorites/AddToFavoritesButton";
import Container from "@/components/ui/Container";
import LoadingState from "@/components/ui/LoadingState";
import Section from "@/components/ui/Section";
import SearchSection from "@/components/weather/SearchSection";
import TemperatureDisplay from "@/components/weather/TemperatureDisplay";
import WeatherDescription from "@/components/weather/WeatherDescription";
import WeatherIcon from "@/components/weather/WeatherIcon";
import { useWeather } from "@/context/WeatherContext";
import { useFavorites } from "@/hooks/useFavorites";
import { LocationResult } from "@/hooks/useLocation";
import { useWeatherAPI } from "@/hooks/useWeatherAPI";
import React from "react";
import { Text } from "react-native";

const fond = require("../../assets/images/fond.png");

export default function HomeScreen() {
  const {
    weatherData,
    setWeatherData,
    cityName,
    setCityName,
    isLoading,
    setIsLoading,
    error,
    setError,
    setcurrentLocation,
  } = useWeather();
  const { fetchWeatherData } = useWeatherAPI();

  const handleLocationFound = async (
    location: LocationResult,
    name: string
  ) => {
    setIsLoading(true);
    setIsLoading(true);
    setError(null);
    setCityName(name);
    setcurrentLocation({
      latitude: location.latitude,
      longitude: location.longitude,
    });
    const data = await fetchWeatherData(location);
    if (data) {
      setWeatherData(data);
    } else {
      setError("Impossible de récupérer la météo");
    }
    setIsLoading(false);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
  };

  const { addCurrentLocation, isCurrentLocationInFavorites } = useFavorites();

  const handleAddToFavorites = async () => {
    await addCurrentLocation();
  };

  return (
    <Container backgroundImage={fond}>
      <Section style={{ flex: 2 }}>
        {isLoading ? (
          <LoadingState message="Chargement..." />
        ) : weatherData ? (
          <>
            <TemperatureDisplay
              temperature={weatherData.current_weather.temperature}
              city={cityName}
            />
            <WeatherIcon
              weatherCode={weatherData.current_weather.weathercode}
              size="medium"
            />
            <WeatherDescription
              weatherCode={weatherData.current_weather.weathercode}
            />
            {weatherData.daily?.sunrise && weatherData.daily?.sunset && (
              <Text
                style={{ color: "white", textAlign: "center", marginTop: 8 }}
              >
                Lever:{" "}
                {new Date(weatherData.daily.sunrise[0]).toLocaleTimeString(
                  "fr-FR",
                  { hour: "2-digit", minute: "2-digit" }
                )}
                {"  •  "}
                Coucher:{" "}
                {new Date(weatherData.daily.sunset[0]).toLocaleTimeString(
                  "fr-FR",
                  { hour: "2-digit", minute: "2-digit" }
                )}
              </Text>
            )}
          </>
        ) : (
          <LoadingState message="Recherchez une ville ou utilisez votre position" />
        )}
        {error && (
          <Text
            style={{ color: "#ff6b6b", textAlign: "center", marginTop: 16 }}
          >
            {error}
          </Text>
        )}
      </Section>
      <Section style={{ flex: 2 }}>
        <SearchSection
          onLocationFound={handleLocationFound}
          onError={handleError}
        />
      </Section>
      <Section style={{ flex: 1 }}>
        {weatherData && (
          <AddToFavoritesButton
            onPress={handleAddToFavorites}
            isInFavorites={isCurrentLocationInFavorites}
          />
        )}
      </Section>
    </Container>
  );
}
