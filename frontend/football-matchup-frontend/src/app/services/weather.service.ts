import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface WeatherData {
  temperature: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  description: string;
  main: string;
  cloudiness: number;
  visibility: number;
  location: string;
  timestamp: number;
  rain?: number;
  snow?: number;
}

export interface ForecastData {
  list: WeatherData[];
  location: string;
  timezone: string;
}

export interface MatchWeatherData {
  current: WeatherData;
  forecast: WeatherData[];
  suitable: boolean;
  advice: string;
  recommendation: string;
}

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private baseUrl = `${environment.apiUrl}/weather`;

  constructor(private http: HttpClient) {}

  getCurrentWeather(location: string): Observable<WeatherData> {
    const params = new HttpParams().set('location', location);
    return this.http.get<WeatherData>(`${this.baseUrl}/current`, { params });
  }

  getForecast(location: string, days: number = 5): Observable<ForecastData> {
    const params = new HttpParams()
      .set('location', location)
      .set('days', days.toString());
    return this.http.get<ForecastData>(`${this.baseUrl}/forecast`, { params });
  }

  getWeatherForMatch(location: string, matchTimestamp: number): Observable<MatchWeatherData> {
    const params = new HttpParams()
      .set('location', location)
      .set('matchTimestamp', matchTimestamp.toString());
    return this.http.get<MatchWeatherData>(`${this.baseUrl}/match`, { params });
  }

  checkWeatherSuitability(weatherData: WeatherData): Observable<{suitable: boolean, advice: string, weatherData: WeatherData}> {
    return this.http.post<{suitable: boolean, advice: string, weatherData: WeatherData}>(`${this.baseUrl}/suitability`, weatherData);
  }

  getWeatherAdvice(location: string): Observable<{suitable: boolean, advice: string, weatherData: WeatherData}> {
    const params = new HttpParams().set('location', location);
    return this.http.get<{suitable: boolean, advice: string, weatherData: WeatherData}>(`${this.baseUrl}/advice`, { params });
  }

  isWeatherSuitableForFootball(weather: WeatherData): boolean {
    // Client-side weather suitability check
    const temperature = weather.temperature;
    const windSpeed = weather.windSpeed;
    const rain = weather.rain || 0;
    const snow = weather.snow || 0;
    const visibility = weather.visibility;

    // Temperature check (5°C to 35°C is ideal)
    if (temperature < -5 || temperature > 40) return false;

    // Wind speed check (less than 15 m/s)
    if (windSpeed > 15) return false;

    // Precipitation check
    if (rain > 5 || snow > 2) return false;

    // Visibility check (more than 5000m)
    if (visibility < 5000) return false;

    return true;
  }

  getWeatherIcon(main: string, description: string): string {
    const mainLower = main.toLowerCase();
    const descLower = description.toLowerCase();

    if (mainLower.includes('clear')) return '☀️';
    if (mainLower.includes('cloud')) return '☁️';
    if (mainLower.includes('rain')) return '🌧️';
    if (mainLower.includes('snow')) return '❄️';
    if (mainLower.includes('thunder')) return '⚡';
    if (mainLower.includes('mist') || mainLower.includes('fog')) return '🌫️';
    if (descLower.includes('partly')) return '⛅';

    return '🌤️'; // Default
  }

  formatTemperature(temp: number): string {
    return `${Math.round(temp)}°C`;
  }

  formatWindSpeed(speed: number): string {
    return `${Math.round(speed)} m/s`;
  }

  formatHumidity(humidity: number): string {
    return `${Math.round(humidity)}%`;
  }

  getWeatherRecommendation(weather: WeatherData): string {
    const temp = weather.temperature;
    const wind = weather.windSpeed;
    const rain = weather.rain || 0;
    const humidity = weather.humidity;

    let recommendations = [];

    if (temp < 10) {
      recommendations.push('Wear warm clothing and consider thermal underwear');
    } else if (temp > 30) {
      recommendations.push('Stay hydrated and wear light clothing');
    }

    if (wind > 10) {
      recommendations.push('Expect windy conditions that may affect ball trajectory');
    }

    if (rain > 0) {
      recommendations.push('Field may be slippery - wear appropriate boots');
    }

    if (humidity > 80) {
      recommendations.push('High humidity - take frequent water breaks');
    }

    if (weather.main.toLowerCase().includes('clear')) {
      recommendations.push('Perfect conditions for football!');
    }

    return recommendations.join('. ') || 'Good conditions for playing football.';
  }
}
