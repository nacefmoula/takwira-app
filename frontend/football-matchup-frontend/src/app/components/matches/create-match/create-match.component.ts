
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatchService } from '../../../services/match.service';
import { MatchGroupService } from '../../../services/match-group.service';
import { AuthService } from '../../../services/auth.service';
import { WeatherService, WeatherData, MatchWeatherData } from '../../../services/weather.service';
import { MatchRequest, MatchGroup } from '../../../models/match.model';
import { TeamService, Team } from '../../../services/team.service';

@Component({
  selector: 'app-create-match',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `

    <!-- Hero Section -->
    <div class="hero-section">
      <div class="container">
        <div class="hero-content">
          <div class="hero-text">
            <h1 class="hero-title">
              <i class="bi bi-plus-circle"></i>
              Create New Match
            </h1>
            <p class="hero-subtitle">Organize an amazing football match and bring players together</p>
          </div>
          <div class="hero-illustration">
            <div class="creation-field">
              <div class="field-elements">
                <div class="element element-1"></div>
                <div class="element element-2"></div>
                <div class="element element-3"></div>
                <div class="center-ball">
                  <i class="bi bi-circle-fill"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Form Section -->
    <div class="form-section">
      <div class="container">
        <div class="form-wrapper">
          <div class="form-header">
              <h2 class="form-title">
                <i class="bi bi-clipboard-check"></i>
                Match Details
              </h2>
            <p class="form-subtitle">Fill in the details to create your perfect football match</p>
          </div>
          <div class="form-container">
            <form (ngSubmit)="onSubmit()" #createMatchForm="ngForm" class="match-form">
              <!-- Location Field -->
              <div class="form-group">
                <label for="location" class="form-label">
                  <i class="bi bi-geo-alt"></i>
                  Place *
                </label>
                <div class="input-wrapper">
                  <input
                    type="text"
                    id="location"
                    name="location"
                    class="form-input"
                    [(ngModel)]="matchData.location"
                    required
                    maxlength="200"
                    placeholder="e.g., City Stadium, Park, etc."
                    (ngModelChange)="onLocationChange()"
                    #location="ngModel"
                  />
                </div>
              </div>

              <!-- Description Field -->
              <div class="form-group">
                <label for="description" class="form-label">
                  <i class="bi bi-card-text"></i>
                  Description *
                </label>
                <div class="input-wrapper">
                  <textarea
                    id="description"
                    name="description"
                    class="form-textarea"
                    [(ngModel)]="matchData.description"
                    required
                    maxlength="500"
                    placeholder="Describe your match, skill level, equipment, etc."
                    #description="ngModel"
                  ></textarea>
                </div>
              </div>
              <!-- Title Field -->
              <div class="form-group">
                <label for="title" class="form-label">
                  <i class="bi bi-type"></i>
                  Match Title *
                </label>
                <div class="input-wrapper">
                  <input
                    type="text"
                    id="title"
                    name="title"
                    class="form-input"
                    [(ngModel)]="matchData.title"
                    required
                    maxlength="100"
                    placeholder="e.g., Friday Evening Football"
                    #title="ngModel"
                  />
                </div>
              </div>

              <!-- Weather Display Section -->
              <div class="weather-section" *ngIf="showWeatherSection">
                <div class="weather-header">
                  <h3 class="weather-title">
                    <i class="bi bi-cloud-sun-fill"></i>
                    Weather Information
                  </h3>
                </div>
                <!-- Weather Error -->
                <div class="weather-error" *ngIf="weatherError">
                  <i class="bi bi-exclamation-triangle"></i>
                  {{ weatherError }}
                </div>
                <!-- Current Weather -->
                <div class="weather-content" *ngIf="weatherData && !weatherError">
                  <div class="weather-card">
                    <div class="weather-main">
                      <div class="weather-icon">
                        {{ getWeatherIcon(weatherData.main) }}
                      </div>
                      <div class="weather-info">
                        <div class="temperature">{{ formatTemperature(weatherData.temperature) }}</div>
                        <div class="description">{{ weatherData.description }}</div>
                        <div class="location-name">{{ weatherData.location }}</div>
                      </div>
                    </div>
                    <div class="weather-details">
                      <div class="detail-item">
                        <i class="bi bi-droplet"></i>
                        <span>{{ weatherData.humidity }}% Humidity</span>
                      </div>
                      <div class="detail-item">
                        <i class="bi bi-wind"></i>
                        <span>{{ formatWindSpeed(weatherData.windSpeed) }}</span>
                      </div>
                      <div class="detail-item" *ngIf="weatherData.rain && weatherData.rain > 0">
                        <i class="bi bi-cloud-rain"></i>
                        <span>{{ weatherData.rain }}mm Rain</span>
                      </div>
                      <div class="detail-item">
                        <i class="bi bi-eye"></i>
                        <span>{{ weatherData.visibility/1000 }}km Visibility</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Date & Players Row -->
              <div class="form-row">
                <div class="form-group">
                  <label for="matchDate" class="form-label">
                    <i class="bi bi-calendar-event"></i>
                    Date & Time *
                  </label>
                  <div class="input-wrapper">
                    <input
                      type="datetime-local"
                      id="matchDate"
                      name="matchDate"
                      class="form-input"
                      [(ngModel)]="matchDateString"
                      (change)="onDateTimeChange()"
                      required
                      [min]="minDateTime"
                      #matchDate="ngModel"
                    />
                    <div class="input-icon">
                      <i class="bi bi-clock"></i>
                    </div>
                  </div>
                  <div class="error-message" *ngIf="matchDate.invalid && matchDate.touched">
                    <i class="bi bi-exclamation-triangle"></i>
                    Please select a future date and time
                  </div>
                </div>
                <div class="form-group">
                  <label for="maxParticipants" class="form-label">
                    <i class="bi bi-people"></i>
                    Max Players *
                  </label>
                  <div class="select-wrapper">
                    <select
                      id="maxParticipants"
                      name="maxParticipants"
                      class="form-select"
                      [(ngModel)]="matchData.maxParticipants"
                      required
                      #maxParticipants="ngModel"
                    >
                      <option value="">Select max players</option>
                      <option value="6">6 players (3v3)</option>
                      <option value="8">8 players (4v4)</option>
                      <option value="10">10 players (5v5)</option>
                      <option value="14">14 players (7v7)</option>
                      <option value="16">16 players (8v8)</option>
                      <option value="18">18 players (9v9)</option>
                      <option value="22">22 players (11v11)</option>
                    </select>
                    <div class="select-icon">
                      <i class="bi bi-chevron-down"></i>
                    </div>
                  </div>
                  <div class="error-message" *ngIf="maxParticipants.invalid && maxParticipants.touched">
                    <i class="bi bi-exclamation-triangle"></i>
                    Please select maximum number of players
                  </div>
                </div>
              </div>

              <!-- Weather Check Button (after location and date/time) -->
              <div class="weather-check-section" *ngIf="matchData.location.trim() && matchDateString">
                <button
                  type="button"
                  class="btn-weather-check"
                  (click)="checkWeather()"
                  [disabled]="isLoadingWeather"
                >
                  <div class="spinner" *ngIf="isLoadingWeather"></div>
                  <i class="bi bi-cloud-sun" *ngIf="!isLoadingWeather"></i>
                  <span>{{ isLoadingWeather ? 'Checking Weather...' : 'Check Weather' }}</span>
                </button>
              </div>

              <!-- Group Association -->
              <div class="form-group" *ngIf="groups.length > 0">
                <label for="groupId" class="form-label">
                  <i class="bi bi-collection"></i>
                  Associate with Group (Optional)
                </label>
                <div class="select-wrapper">
                  <select
                    id="groupId"
                    name="groupId"
                    class="form-select"
                    [(ngModel)]="matchData.groupId"
                  >
                    <option value="">No group - Public match</option>
                    <option *ngFor="let group of groups" [value]="group.id">
                      {{ group.name }} - {{ group.location }}
                    </option>
                  </select>
                  <div class="select-icon">
                    <i class="bi bi-chevron-down"></i>
                  </div>
                </div>
                <div class="field-hint">
                  <i class="bi bi-info-circle"></i>
                  Associating with a group will make this match visible to group members
                </div>
              </div>

              <!-- Team Selection -->
              <div class="form-row" *ngIf="teams.length > 1">
                <div class="form-group">
                  <label for="team1Id" class="form-label">
                    <i class="bi bi-people"></i>
                    Team 1 (Optional)
                  </label>
                  <div class="select-wrapper">
                    <select
                      id="team1Id"
                      name="team1Id"
                      class="form-select"
                      [(ngModel)]="matchData.team1Id"
                    >
                      <option value="">Select Team 1</option>
                      <option *ngFor="let team of teams" [value]="team.id">
                        {{ team.name }}
                      </option>
                    </select>
                    <div class="select-icon">
                      <i class="bi bi-chevron-down"></i>
                    </div>
                  </div>
                </div>
                <div class="form-group">
                  <label for="team2Id" class="form-label">
                    <i class="bi bi-people"></i>
                    Team 2 (Optional)
                  </label>
                  <div class="select-wrapper">
                    <select
                      id="team2Id"
                      name="team2Id"
                      class="form-select"
                      [(ngModel)]="matchData.team2Id"
                    >
                      <option value="">Select Team 2</option>
                      <option *ngFor="let team of teams" [value]="team.id" [disabled]="team.id === matchData.team1Id">
                        {{ team.name }}
                      </option>
                    </select>
                    <div class="select-icon">
                      <i class="bi bi-chevron-down"></i>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Error/Success Messages -->
              <div class="message-container">
                <div class="alert alert-error" *ngIf="errorMessage">
                  <div class="alert-icon">
                    <i class="bi bi-exclamation-triangle-fill"></i>
                  </div>
                  <div class="alert-content">
                    <h4>Error</h4>
                    <p>{{ errorMessage }}</p>
                  </div>
                </div>
                <div class="alert alert-success" *ngIf="successMessage">
                  <div class="alert-icon">
                    <i class="bi bi-check-circle-fill"></i>
                  </div>
                  <div class="alert-content">
                    <h4>Success!</h4>
                    <p>{{ successMessage }}</p>
                  </div>
                </div>
              </div>

              <!-- Form Actions -->
              <div class="form-actions">
                <button
                  type="submit"
                  class="btn-action primary"
                  [disabled]="createMatchForm.invalid || isLoading"
                  [class.loading]="isLoading"
                >
                  <div class="btn-content">
                    <div class="spinner" *ngIf="isLoading"></div>
                    <i class="bi bi-plus-circle" *ngIf="!isLoading"></i>
                    <span>{{ isLoading ? 'Creating Match...' : 'Create Match' }}</span>
                  </div>
                  <div class="btn-glow"></div>
                </button>
                <a routerLink="/matches" class="btn-action secondary">
                  <i class="bi bi-arrow-left"></i>
                  <span>Back to Matches</span>
                </a>
              </div>
            </form>
            <!-- Tips Section -->
            <div class="tips-section">
              <h3 class="tips-title">
                <i class="bi bi-lightbulb"></i>
                Pro Tips for Creating Great Matches
              </h3>
              <div class="tips-list">
                <div class="tip-item">
                  <div class="tip-icon">
                    <i class="bi bi-clock-history"></i>
                  </div>
                  <div class="tip-content">
                    <h4>Perfect Timing</h4>
                    <p>Schedule matches 2-7 days in advance for better turnout</p>
                  </div>
                </div>
                <div class="tip-item">
                  <div class="tip-icon">
                    <i class="bi bi-geo-alt-fill"></i>
                  </div>
                  <div class="tip-content">
                    <h4>Clear Location</h4>
                    <p>Include landmarks and parking information in your description</p>
                  </div>
                </div>
                <div class="tip-item">
                  <div class="tip-icon">
                    <i class="bi bi-people-fill"></i>
                  </div>
                  <div class="tip-content">
                    <h4>Right Size</h4>
                    <p>Consider field size and skill level when setting player limits</p>
                  </div>
                </div>
                <div class="tip-item">
                  <div class="tip-icon">
                    <i class="bi bi-chat-text"></i>
                  </div>
                  <div class="tip-content">
                    <h4>Detailed Description</h4>
                    <p>Mention skill level, equipment needed, and what to expect</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* CSS Variables */
   :host {
  display: block;
  min-height: 100vh;
  background: radial-gradient(ellipse 90% 80% at 60% 15%, #10162a 70%, #0ff2 100%);
  font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
}

/* --- HERO SECTION --- */
.hero-section {
 background:
  url('/assets/vs.jpg') center center/cover no-repeat;
  color: #fff;
  padding: 4.5rem 0 3.2rem 0;
  position: relative;
  overflow: hidden;
  box-shadow: 0 12px 56px #0ff5;
}
.hero-section::before {
  content: '';
  position: absolute; inset: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300"><defs><pattern id="create-pattern" patternUnits="userSpaceOnUse" width="130" height="130"><circle cx="65" cy="65" r="2.5" fill="rgba(255,255,255,0.13)"/></pattern></defs><rect width="1000" height="300" fill="url(%23create-pattern)"/></svg>');
  opacity: 0.22;
}
.hero-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 2;
  gap: 4rem;
}
.hero-text {
  flex: 1;
}
.hero-title {
  font-size: 2.6rem;
  font-weight: 900;
  margin-bottom: 1.1rem;
  letter-spacing: -0.01em;
  display: flex;
  align-items: center;
  gap: 1.3rem;
  text-shadow: 0 0 18px #0ff7, 0 2px 12px #fff8;
  background: linear-gradient(90deg, #fff 70%, #0ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.hero-title i {
  font-size: 3.2rem;
  animation: pulse 2.5s infinite;
}
.hero-subtitle {
  font-size: 1.1rem;
  opacity: 0.95;
  margin-bottom: 2.2rem;
  line-height: 1.7;
  color: #f3f4fe;
  text-shadow: 0 0 6px #fff8;
  font-weight: 600;
}

.creation-field {
  width: 100%;
  height: 220px;
  background: linear-gradient(135deg, #0ff 30%, #13f287 100%);
  border-radius: 26px;
  position: relative;
  box-shadow: 0 20px 40px #0ff5;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.field-elements {
  position: relative;
  width: 170px;
  height: 170px;
}
.element {
  position: absolute;
  border: 2.5px solid #fff8;
  border-radius: 50%;
  animation: rotate 4s linear infinite;
  box-shadow: 0 0 18px #0ff4;
}
.element-1 {
  width: 70px; height: 70px; top: 50px; left: 50px; animation-delay: 0s;
}
.element-2 {
  width: 110px; height: 110px; top: 30px; left: 30px; animation-delay: 1s;
}
.element-3 {
  width: 145px; height: 145px; top: 12px; left: 12px; animation-delay: 2s;
}
.center-ball {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  font-size: 2.5rem;
  color: #fff;
  text-shadow: 0 0 14px #0ff7;
  animation: bounce 2s infinite;
}
@keyframes rotate { to { transform: rotate(360deg);} }
@keyframes bounce {
  0%,20%,50%,80%,100% { transform: translate(-50%, -50%) translateY(0);}
  40% { transform: translate(-50%, -50%) translateY(-16px);}
  60% { transform: translate(-50%, -50%) translateY(-7px);}
}
@keyframes pulse { 0%,100%{ opacity: 1; transform: scale(1);} 50%{ opacity: 0.85; transform: scale(1.08);} }

/* --- FORM SECTION --- */
.form-section {
  padding: 4.2rem 0 3.2rem 0;
}
.form-wrapper {
  max-width: 1280px;
  margin: 0 auto;
}
.form-header {
  text-align: center;
  margin-bottom: 2.7rem;
}
.form-title {
  font-size: 2.7rem;
  font-weight: 900;
  color: #0ff;
  margin-bottom: 1.1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  text-shadow: 0 0 14px #0ff7;
}
.form-subtitle {
  font-size: 1.19rem;
  color: #13f287;
  line-height: 1.7;
  opacity: 0.8;
  font-weight: 700;
}
.form-container {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 4rem;
  align-items: start;
}
.match-form {
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 28px;
  padding: 3rem 2.2rem;
  box-shadow: 0 20px 54px #0ff2;
  border: 2.5px solid #0ff3;
  animation: slideInLeft 0.8s ease forwards;
  color: #fff;
}
@keyframes slideInLeft { from { opacity: 0; transform: translateX(-60px);} to { opacity: 1; transform: translateX(0);} }
.form-group { margin-bottom: 2.1rem;}
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2.2rem;
}
.form-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 800;
  color: #0ff;
  margin-bottom: 0.75rem;
  font-size: 1.09rem;
}
.form-label i {
  color: #13f287;
  font-size: 1.18rem;
}
.input-wrapper, .select-wrapper { position: relative; }
.form-input, .form-textarea, .form-select {
  width: 100%;
  padding: 1.1rem 1.35rem;
  border: 2.5px solid #0ff3;
  border-radius: 17px;
  font-size: 1.09rem;
  color: #13f287;
  background: #181e3a;
  transition: all 0.18s;
  outline: none;
  box-shadow: 0 0 7px #0ff2;
  font-weight: 700;
}
.form-input:focus, .form-textarea:focus, .form-select:focus {
  border-color: #13f287;
  box-shadow: 0 0 0 5px #13f28744;
  background: #10162a;
  color: #fff;
}
.form-textarea { resize: vertical; min-height: 120px; font-family: inherit;}
.input-icon, .select-icon {
  position: absolute; right: 1rem; top: 50%; transform: translateY(-50%);
  color: #0ff;
  pointer-events: none;
  font-size: 1.16rem;
  transition: color 0.18s;
}
.form-input:focus + .input-icon { color: #13f287;}
.character-count {
  position: absolute; right: 1rem; bottom: 0.75rem;
  font-size: 0.92rem;
  color: #13f287;
  background: #10162a;
  padding: 0.25rem 0.5rem;
  border-radius: 8px;
  border: 1.5px solid #13f28733;
}

/* --- Errors & Hints --- */
.error-message {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #ff2d66;
  font-size: 1.07rem;
  margin-top: 0.6rem;
  font-weight: 700;
}
.field-hint {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #0ff;
  font-size: 0.99rem;
  margin-top: 0.6rem;
  padding: 0.8rem 1.1rem;
  background: #10162a;
  border-radius: 14px;
  border-left: 5px solid #13f287;
  opacity: 0.85;
}

/* --- Weather Panel (Futuristic) --- */
.weather-section {
  background: linear-gradient(120deg, rgba(12, 87, 2, 1) 0%, #090572ff 100%);
  border: 2.5px solid #fff6;
  border-radius: 24px;
  padding: 2.3rem;
  margin-top: 2.2rem;
  animation: slideInUp 0.6s ease;
  color: #181e3a;
  box-shadow: 0 8px 32px #0ff2;
}
.btn-weather-check {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.9rem 2.1rem;
  font-size: 1.07rem;
  font-weight: 800;
  border: none;
  border-radius: 15px;
  background: linear-gradient(90deg, #0d6efd 0%, #13f287 100%);
  color: #fff;
  box-shadow: 0 4px 18px #0d6efd44, 0 0 0 2px #13f28733;
  cursor: pointer;
  outline: none;
  transition: background 0.18s, box-shadow 0.18s, transform 0.15s;
  margin-top: 0.2rem;
  letter-spacing: 0.01em;
  position: relative;
  overflow: hidden;
  z-index: 1;
}
.btn-weather-check:hover:not(:disabled) {
  background: linear-gradient(90deg, #13f287 0%, #0d6efd 100%);
  color: #0d6efd;
  box-shadow: 0 8px 32px #13f28755;
  transform: translateY(-2px) scale(1.035);
  filter: brightness(1.08) drop-shadow(0 0 8px #13f287cc);
}
.btn-weather-check:active {
  filter: brightness(0.95);
}
.btn-weather-check:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  box-shadow: none;
  filter: grayscale(0.5);
}

.btn-weather-check i {
  font-size: 1.2em;
  vertical-align: middle;
}
@keyframes slideInUp { from { opacity: 0; transform: translateY(40px);} to { opacity: 1; transform: translateY(0);} }
.weather-header { margin-bottom: 1.7rem;}
.weather-title {
  font-size: 1.39rem;
  font-weight: 900;
  color: #0ff;
  display: flex;
  align-items: center;
  gap: 0.9rem;
  margin: 0;
  text-shadow: 0 0 10px #0ff7;
}
.weather-error {
  background: #ff2d6612;
  color: #ff2d66;
  padding: 1.2rem;
  border-radius: 14px;
  border-left: 5px solid #ff2d66;
  display: flex;
  align-items: center;
  gap: 0.9rem;
  font-weight: 900;
}
.weather-card, .match-weather, .weather-recommendations {
  background: #181e3a;
  border-radius: 18px;
  padding: 1.7rem;
  margin-bottom: 1.7rem;
  box-shadow: 0 8px 25px #0ff2;
  border: 1.5px solid #0ff3;
  color: #fff;
}
.weather-main {
  display: flex;
  align-items: center;
  gap: 1.7rem;
  margin-bottom: 1.7rem;
}
.weather-icon {
  font-size: 3.1rem;
  width: 84px;
  height: 84px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0ff, #13f287);
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: 0 0 14px #0ff5;
}
.weather-info { flex: 1;}
.temperature {
  font-size: 2.4rem;
  font-weight: 900;
  color: #0ff;
  margin-bottom: 0.25rem;
}
.description {
  font-size: 1.15rem;
  color: #fff;
  text-transform: capitalize;
  margin-bottom: 0.23rem;
}
.location-name {
  font-size: 1.01rem;
  color: #cee6daff;
  font-weight: 700;
}
.weather-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1.2rem;
}
.detail-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.9rem;
  background: #0ff2;
  border-radius: 13px;
  font-size: 1rem;
  color: #181e3a;
  font-weight: 900;
}
.detail-item i {
  color: #0ff;
  font-size: 1.13rem;
}
.suitability {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 1.1rem;
  border-radius: 13px;
  font-weight: 900;
  margin-bottom: 1.1rem;
  background: #13f28722;
  color: #13f287;
  border-left: 5px solid #13f287;
}
.suitability.unsuitable {
  background: #ff2d6612;
  color: #ff2d66;
  border-left: 5px solid #ff2d66;
}
.weather-advice {
  font-size: 1.02rem;
  color: #fff;
  line-height: 1.65;
  padding: 1.1rem;
  background: #10162a;
  border-radius: 13px;
  border-left: 5px solid #0ff;
  margin-bottom: 1.2rem;
}
.recommendations-title {
  font-size: 1.11rem;
  font-weight: 900;
  color: #0ff;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin: 0 0 1.1rem 0;
}
.recommendations-list {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}
.recommendation-item {
  padding: 0.8rem 1.1rem;
  background: #13f28722;
  border-radius: 12px;
  color: #fff;
  font-size: 1rem;
  line-height: 1.59;
  border-left: 5px solid #0ff;
}

/* --- ALERTS --- */
.message-container { margin: 2.3rem 0;}
.alert {
  display: flex;
  align-items: flex-start;
  gap: 1.2rem;
  padding: 1.35rem;
  border-radius: 17px;
  margin-bottom: 1.1rem;
  animation: slideInUp 0.5s ease;
  background: linear-gradient(135deg, #0ff3 50%, #13f28733 100%);
  border: 2.5px solid #0ff4;
  color: #fff;
  box-shadow: 0 0 12px #0ff4;
}
.alert-error {
  background: linear-gradient(135deg, #ff2d6617, #181e3a 100%);
  border-left: 5px solid #ff2d66;
  color: #ff2d66;
}
.alert-success {
  background: linear-gradient(135deg, #13f28733, #0ff3 100%);
  border-left: 5px solid #13f287;
  color: #13f287;
}
.alert-icon {
  font-size: 1.5rem;
  margin-top: 0.25rem;
}
.alert-content h4 {
  margin: 0 0 0.5rem 0;
  font-size: 1.09rem;
  font-weight: 900;
}
.alert-content p {
  margin: 0;
  font-size: 1.01rem;
  line-height: 1.6;
}

/* --- FORM ACTIONS --- */
.form-actions {
  display: flex;
  gap: 1.2rem;
  margin-top: 2.3rem;
}
.btn-action {
  flex: 1;
  padding: 1.25rem 2.3rem;
  border-radius: 18px;
  border: none;
  font-weight: 900;
  font-size: 1.08rem;
  cursor: pointer;
  text-decoration: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  transition: all 0.18s;
  position: relative;
  overflow: hidden;
  background: linear-gradient(90deg, #0ff 60%, #13f287 100%);
  color: #181e3a;
  box-shadow: 0 0 12px #0ff4;
}
.btn-action.primary {
  background: linear-gradient(135deg, #13f287, #0ff 100%);
  color: #181e3a;
  box-shadow: 0 8px 25px #0ff4;
}
.btn-action.primary:hover:not(:disabled) {
  transform: translateY(-3px) scale(1.07);
  box-shadow: 0 15px 35px #13f28766;
  background: linear-gradient(135deg, #0ff, #13f287 100%);
  color: #0ff;
}
.btn-action.primary:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  transform: none;
}
.btn-action.secondary {
  background: #181e3a;
  color: #0ff;
  border: 2.5px solid #0ff3;
}
.btn-action.secondary:hover {
  background: #0ff2;
  color: #181e3a;
  transform: translateY(-2px) scale(1.03);
}
.btn-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  position: relative;
  z-index: 2;
}
.spinner {
  width: 21px; height: 21px;
  border: 2.5px solid transparent;
  border-top: 2.5px solid #0ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg);} }
.btn-glow {
  position: absolute;
  top: 0; left: -100%;
  width: 100%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
  transition: left 0.5s;
}
.btn-action:hover .btn-glow { left: 100%; }

/* --- TIPS (FUTURISTIC) --- */
.tips-section {
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 28px;
  padding: 2.2rem;
  box-shadow: 0 20px 50px #0ff2;
  border: 2.5px solid #0ff3;
  animation: slideInRight 0.8s ease forwards;
  height: fit-content;
  position: sticky;
  top: 2rem;
  color: #fff;
}
@keyframes slideInRight { from { opacity: 0; transform: translateX(60px);} to { opacity: 1; transform: translateX(0); } }
.tips-title {
  font-size: 1.55rem;
  font-weight: 900;
  color: #fff;
  margin-bottom: 1.7rem;
  display: flex;
  align-items: center;
  gap: 0.9rem;
  text-shadow: 0 0 8px #0ff8;
}
.tips-title i {
  color: #13f287;
  font-size: 1.23rem;
}
.tips-list {
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
}
.tip-item {
  display: flex;
  gap: 1.1rem;
  padding: 1.1rem;
  background: #0ff2;
  border-radius: 16px;
  border-left: 5px solid #13f287;
  transition: all 0.18s;
  color: #181e3a;
  font-weight: 900;
}
.tip-item:hover {
  background: #13f28722;
  transform: translateX(6px) scale(1.03);
}
.tip-icon {
  width: 44px; height: 44px; border-radius: 14px;
  background: linear-gradient(135deg, #13f287, #0ff);
  color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.21rem; flex-shrink: 0; box-shadow: 0 0 8px #0ff6;
}
.tip-content h4 { margin: 0 0 0.5rem 0; font-size: 1.09rem; font-weight: 900; color: #0ff;}
.tip-content p { margin: 0; font-size: 0.99rem; color: #fff; opacity: 0.85; line-height: 1.6;}

/* --- RESPONSIVE --- */
@media (max-width: 1024px) {
  .form-container { grid-template-columns: 1fr; gap: 2.3rem;}
  .tips-section { position: static;}
}
@media (max-width: 768px) {
  .hero-content { flex-direction: column; text-align: center; gap: 2.3rem;}
  .hero-title { font-size: 2.2rem;}
  .form-title { font-size: 1.7rem;}
  .form-row { grid-template-columns: 1fr; gap: 1.1rem;}
  .match-form { padding: 1.4rem;}
  .tips-section { padding: 1.3rem;}
  .form-actions { flex-direction: column;}
  .btn-action { justify-content: center;}
  .weather-main { flex-direction: column; text-align: center; gap: 1.1rem;}
  .weather-details { grid-template-columns: 1fr;}
  .temperature { font-size: 1.7rem;}
  .weather-icon { font-size: 2.1rem; width: 60px; height: 60px;}
}
@media (max-width: 480px) {
  .hero-section { padding: 2.2rem 0;}
  .hero-title { font-size: 1.3rem; flex-direction: column; gap: 0.6rem;}
  .form-section { padding: 2.2rem 0;}
  .match-form { margin: 0 1.1rem; padding: 1.1rem;}
  .tips-section { margin: 0 1.1rem; padding: 1.1rem;}
  .tip-item { flex-direction: column; text-align: center;}
  .tip-icon { align-self: center;}
}
  `]
})

export class CreateMatchComponent implements OnInit {
  matchData: MatchRequest = {
    title: '',
    description: '',
    location: '',
    matchDate: new Date(),
    maxParticipants: 0,
    groupId: undefined,
    team1Id: undefined,
    team2Id: undefined
  };

  groups: MatchGroup[] = [];
  teams: Team[] = [];
  matchDateString = '';
  minDateTime = '';
  errorMessage = '';
  successMessage = '';
  isLoading = false;

  // Weather-related properties
  weatherData: WeatherData | null = null;
  matchWeatherData: MatchWeatherData | null = null;
  isLoadingWeather = false;
  weatherError = '';
  showWeatherSection = false;
  weatherRecommendations: string[] = [];


  constructor(
    private matchService: MatchService,
    private matchGroupService: MatchGroupService,
    private authService: AuthService,
    private weatherService: WeatherService,
    private teamService: TeamService,
    private router: Router
  ) {}

  ngOnInit() {
    // Set minimum date to current date and time
    const now = new Date();
    this.minDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

    // Load user's groups
    this.loadUserGroups();
    // Load user's teams
    this.loadTeams();
  }

  loadTeams() {
    this.teamService.getUserTeams().subscribe({
      next: (teams) => {
        this.teams = teams;
      },
      error: (error) => {
        console.error('Error loading teams:', error);
      }
    });
  }

  getCharacterCount(text: string | undefined, maxLength: number): string {
    const currentLength = text?.length || 0;
    return `${currentLength}/${maxLength}`;
  }

  loadUserGroups() {
    if (this.authService.isLoggedIn()) {
      this.matchGroupService.getMyGroups().subscribe({
        next: (groups) => {
          this.groups = groups;
        },
        error: (error) => {
          console.error('Error loading groups:', error);
        }
      });
    }
  }

  onSubmit() {
    if (this.isValidForm()) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      // Convert date string to Date object
      this.matchData.matchDate = new Date(this.matchDateString);

      this.matchService.createMatch(this.matchData).subscribe({
        next: (match) => {
          this.successMessage = 'Match created successfully!';
          setTimeout(() => {
            this.router.navigate(['/matches', match.id]);
          }, 1500);
        },
        error: (error) => {
          console.error('Error creating match:', error);
          this.errorMessage = error.error?.message || 'Failed to create match. Please try again.';
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    }
  }

  // Weather-related methods
  checkWeather() {
    if (!this.matchData.location.trim()) {
      this.weatherError = 'Please enter a location first';
      return;
    }

    this.isLoadingWeather = true;
    this.weatherError = '';
    this.showWeatherSection = true;

    // Get current weather
    this.weatherService.getCurrentWeather(this.matchData.location).subscribe({
      next: (weather) => {
        this.weatherData = weather;

        // Check if match date is set to get specific match weather
        if (this.matchDateString) {
          const matchTimestamp = new Date(this.matchDateString).getTime();
          this.getMatchWeather(matchTimestamp);
        } else {
          this.generateWeatherRecommendations(weather);
          this.isLoadingWeather = false;
        }
      },
      error: (error) => {
        console.error('Weather error:', error);
        this.weatherError = 'Unable to fetch weather data. Please check the location and try again.';
        this.isLoadingWeather = false;
      }
    });
  }

  getMatchWeather(matchTimestamp: number) {
    if (!this.matchData.location.trim()) return;

    this.weatherService.getWeatherForMatch(this.matchData.location, matchTimestamp).subscribe({
      next: (matchWeather) => {
        this.matchWeatherData = matchWeather;
        this.generateWeatherRecommendations(matchWeather.current);
        this.isLoadingWeather = false;
      },
      error: (error) => {
        console.error('Match weather error:', error);
        // Fallback to current weather if match weather fails
        if (this.weatherData) {
          this.generateWeatherRecommendations(this.weatherData);
        }
        this.isLoadingWeather = false;
      }
    });
  }

  generateWeatherRecommendations(weather: WeatherData | undefined | null) {
    this.weatherRecommendations = [];
    if (!weather || weather.temperature === undefined || weather.windSpeed === undefined || weather.humidity === undefined || weather.main === undefined) {
      this.weatherRecommendations.push('⚠️ Weather data is unavailable or incomplete.');
      return;
    }
    const temp = weather.temperature;
    const wind = weather.windSpeed;
    const rain = weather.rain || 0;
    const humidity = weather.humidity;
    const main = (weather.main || '').toLowerCase();

    // Temperature recommendations
    if (temp < 5) {
      this.weatherRecommendations.push('❄️ Very cold conditions - consider postponing or ensure players dress warmly');
    } else if (temp < 15) {
      this.weatherRecommendations.push('🧥 Cool weather - recommend warm-up clothes and layers');
    } else if (temp > 35) {
      this.weatherRecommendations.push('🌡️ Very hot conditions - consider rescheduling to avoid heat exhaustion');
    } else if (temp > 30) {
      this.weatherRecommendations.push('☀️ Hot weather - ensure plenty of water and consider frequent breaks');
    }

    // Wind recommendations
    if (wind > 10) {
      this.weatherRecommendations.push('💨 Windy conditions - ball control may be affected');
    }
    if (wind > 15) {
      this.weatherRecommendations.push('🌪️ Very windy - consider postponing for safety');
    }

    // Rain recommendations
    if (rain > 0) {
      this.weatherRecommendations.push('🌧️ Rainy conditions - field may be slippery, wear appropriate boots');
    }
    if (rain > 5) {
      this.weatherRecommendations.push('⛈️ Heavy rain expected - consider postponing the match');
    }

    // Humidity recommendations
    if (humidity > 80) {
      this.weatherRecommendations.push('💧 High humidity - players should stay hydrated');
    }

    // Positive conditions
    if (main.includes('clear') && temp >= 15 && temp <= 25 && wind <= 10) {
      this.weatherRecommendations.push('✅ Perfect conditions for football!');
    }

    // Default recommendation if no specific conditions
    if (this.weatherRecommendations.length === 0) {
      this.weatherRecommendations.push('⚽ Good conditions for playing football');
    }
  }

  onLocationChange() {
    // Reset weather data when location changes
    this.weatherData = null;
    this.matchWeatherData = null;
    this.weatherError = '';
    this.weatherRecommendations = [];
    this.showWeatherSection = false;
  }

  onDateTimeChange() {
    // If weather data exists and date changes, get updated match weather
    if (this.weatherData && this.matchDateString) {
      const matchTimestamp = new Date(this.matchDateString).getTime();
      this.getMatchWeather(matchTimestamp);
    }
  }

  getWeatherIcon(main: string): string {
    return this.weatherService.getWeatherIcon(main, '');
  }

  formatTemperature(temp: number): string {
    return this.weatherService.formatTemperature(temp);
  }

  formatWindSpeed(speed: number): string {
    return this.weatherService.formatWindSpeed(speed);
  }

  private isValidForm(): boolean {
    const isValid = !!(
      this.matchData.title &&
      this.matchData.location &&
      this.matchDateString &&
      this.matchData.maxParticipants > 0
    );

    if (!isValid) {
      this.errorMessage = 'Please fill in all required fields.';
      return false;
    }

    // Check if date is in the future
    const selectedDate = new Date(this.matchDateString);
    const now = new Date();
    if (selectedDate <= now) {
      this.errorMessage = 'Match date must be in the future.';
      return false;
    }

    return true;
  }
}

