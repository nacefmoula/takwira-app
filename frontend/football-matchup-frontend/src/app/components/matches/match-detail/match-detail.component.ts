import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Match, MatchStatus } from '../../../models/match.model';
import { User } from '../../../models/user.model';
import { MatchService } from '../../../services/match.service';
import { UserService } from '../../../services/user.service';
import { AuthService } from '../../../services/auth.service';
import { ModalService } from '../../../services/modal.service';
import { NotificationService } from '../../../services/notification.service';
import { ContactPlayerModalComponent } from '../../messaging/contact-player-modal/contact-player-modal.component';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-match-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, ContactPlayerModalComponent],
  template: `
    <!-- Hero Header -->
    <div class="match-hero" *ngIf="match">
      <div class="hero-background">
        <div class="hero-pattern"></div>
      </div>
      <div class="container">
        <div class="hero-content">
          <div class="hero-info">
            <div class="breadcrumb">
              <a routerLink="/matches" class="breadcrumb-link">
                <i class="bi bi-arrow-left"></i>
                Back to Matches
              </a>
            </div>
            <h1 class="match-title">{{ match.title }}</h1>
            <div class="match-status-hero" [ngClass]="getStatusClass(match.status)">
              <i [class]="getStatusIcon(match.status)"></i>
              <span>{{ getStatusText(match.status) }}</span>
            </div>
          </div>
          <div class="hero-stats">
            <div class="stat-card">
              <div class="stat-icon">
                <i class="bi bi-people-fill"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ match.currentParticipants }}/{{ match.maxParticipants }}</div>
                <div class="stat-label">Players</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">
                <i class="bi bi-calendar-event"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ getTimeUntilMatch() }}</div>
                <div class="stat-label">{{ getTimeLabel() }}</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">
                <i class="bi bi-geo-alt-fill"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ getLocationShort() }}</div>
                <div class="stat-label">Location</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="main-content">
      <div class="container">
        <div class="content-grid" *ngIf="match; else loadingTemplate">
          <!-- Match Details Card -->
          <div class="detail-card">
            <div class="card-header">
              <h2 class="card-title">
                <i class="bi bi-info-circle-fill"></i>
                Match Details
              </h2>
            </div>
            <div class="card-content">
              <div class="detail-grid">
                <!-- Location -->
                <div class="detail-item">
                  <div class="detail-icon location">
                    <i class="bi bi-geo-alt-fill"></i>
                  </div>
                  <div class="detail-content">
                    <h6>Location</h6>
                    <p>{{ match.location }}</p>
                    <button class="btn-map" (click)="openMap()">
                      <i class="bi bi-map"></i>
                      View on Map
                    </button>
                  </div>
                </div>

                <!-- Date & Time -->
                <div class="detail-item">
                  <div class="detail-icon date">
                    <i class="bi bi-calendar-event"></i>
                  </div>
                  <div class="detail-content">
                    <h6>Date & Time</h6>
                    <p class="primary-text">{{ formatDetailDate(match.matchDate) }}</p>
                    <p class="secondary-text">{{ formatDetailTime(match.matchDate) }}</p>
                  </div>
                </div>

                <!-- Organizer -->
                <div class="detail-item">
                  <div class="detail-icon organizer">
                    <i class="bi bi-person-badge-fill"></i>
                  </div>
                  <div class="detail-content">
                    <h6>Organizer</h6>
                    <p class="primary-text">{{ match.organizerName }}</p>
                    <div class="organizer-badge" *ngIf="isMatchOrganizer()">
                      <i class="bi bi-star-fill"></i>
                      <span>You</span>
                    </div>
                  </div>
                </div>

                <!-- Match Type -->
                <div class="detail-item">
                  <div class="detail-icon type">
                    <i class="bi bi-trophy-fill"></i>
                  </div>
                  <div class="detail-content">
                    <h6>Match Type</h6>
                    <p>{{ getMatchType() }}</p>
                    <div class="difficulty-badge">
                      <span>{{ getDifficulty() }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Description -->
              <div class="description-section" *ngIf="match.description">
                <h6>
                  <i class="bi bi-chat-text-fill"></i>
                  Description
                </h6>
                <div class="description-content">
                  <p>{{ match.description }}</p>
                </div>
              </div>

              <!-- Participation Progress -->
              <div class="progress-section">
                <div class="progress-header">
                  <h6>
                    <i class="bi bi-graph-up"></i>
                    Participation Progress
                  </h6>
                  <span class="progress-percentage">{{ getParticipationPercentage() }}% Full</span>
                </div>
                <div class="progress-container">
                  <div class="progress-bar">
                    <div class="progress-fill"
                         [style.width.%]="getParticipationPercentage()"
                         [class]="getProgressClass()">
                      <div class="progress-shine"></div>
                    </div>
                  </div>
                  <div class="progress-markers">
                    <div class="marker"
                         *ngFor="let i of getProgressMarkers()"
                         [class.filled]="i <= match.currentParticipants">
                      <div class="marker-dot"></div>
                      <span class="marker-label">{{ i }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Actions Card -->
          <div class="actions-card">
            <div class="card-header">
              <h2 class="card-title">
                <i class="bi bi-lightning-fill"></i>
                Quick Actions
              </h2>
            </div>
            <div class="card-content">
              <div class="action-buttons">
                <!-- Join Match -->
                <button class="action-btn join"
                        *ngIf="canJoinMatch()"
                        (click)="joinMatch()"
                        [disabled]="isJoining"
                        style="pointer-events: auto; z-index: 20;">
                  <div class="btn-icon">
                    <div class="spinner" *ngIf="isJoining"></div>
                    <i class="bi bi-plus-circle-fill" *ngIf="!isJoining"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">{{ isJoining ? 'Joining...' : 'Join Match' }}</span>
                    <span class="btn-subtitle">Secure your spot now</span>
                  </div>
                  <div class="btn-arrow">
                    <i class="bi bi-arrow-right"></i>
                  </div>
                </button>

                <!-- Leave Match -->
                <button class="action-btn leave"
                        *ngIf="isCurrentUserParticipant() && match.status === 'OPEN'"
                        (click)="confirmLeaveMatch()"
                        [disabled]="isLeaving">
                  <div class="btn-icon">
                    <div class="spinner" *ngIf="isLeaving"></div>
                    <i class="bi bi-box-arrow-left" *ngIf="!isLeaving"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">{{ isLeaving ? 'Leaving...' : 'Leave Match' }}</span>
                    <span class="btn-subtitle">Cancel your participation</span>
                  </div>
                </button>

                <!-- Already Joined -->
                <div class="action-btn joined" *ngIf="isCurrentUserParticipant() && match.status !== 'OPEN'">
                  <div class="btn-icon">
                    <i class="bi bi-check-circle-fill"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">You're In!</span>
                    <span class="btn-subtitle">You've joined this match</span>
                  </div>
                  <div class="status-indicator"></div>
                </div>


                <!-- Edit Match -->
                <button class="action-btn edit"
                        *ngIf="isMatchOrganizer()"
                        [routerLink]="['/matches', match.id, 'edit']"
                        style="pointer-events: auto; z-index: 20;">
                  <div class="btn-icon">
                    <i class="bi bi-pencil-square"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">Edit Match</span>
                    <span class="btn-subtitle">Modify match details</span>
                  </div>
                  <div class="btn-arrow">
                    <i class="bi bi-arrow-right"></i>
                  </div>
                </button>

                <!-- Delete Match (Organizer Only) -->
                <button class="action-btn report" *ngIf="isMatchOrganizer()" (click)="confirmDeleteMatch()">
                  <div class="btn-icon">
                    <i class="bi bi-trash-fill"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">Delete Match</span>
                    <span class="btn-subtitle">Permanently remove this match</span>
                  </div>
                </button>

                <!-- Share Match -->
                <button class="action-btn share" (click)="shareMatch()">
                  <div class="btn-icon">
                    <i class="bi bi-share-fill"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">Share Match</span>
                    <span class="btn-subtitle">Invite your friends</span>
                  </div>
                  <div class="btn-arrow">
                    <i class="bi bi-arrow-right"></i>
                  </div>
                </button>

                <!-- Report Match -->
                <button class="action-btn report" (click)="reportMatch()">
                  <div class="btn-icon">
                    <i class="bi bi-flag-fill"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">Report</span>
                    <span class="btn-subtitle">Report inappropriate content</span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- Participants Card -->
          <div class="participants-card full-width">
            <div class="card-header">
              <h2 class="card-title">
                <i class="bi bi-people-fill"></i>
                Participants ({{ match.currentParticipants }}/{{ match.maxParticipants }})
              </h2>
              <button class="refresh-btn" (click)="loadParticipants()" [disabled]="loadingParticipants">
                <i class="bi bi-arrow-clockwise" [class.spinning]="loadingParticipants"></i>
                Refresh
              </button>
            </div>
            <div class="card-content">
              <!-- Empty State -->
              <div *ngIf="match.currentParticipants === 0" class="participants-empty">
                <div class="empty-icon">
                  <i class="bi bi-person-plus"></i>
                </div>
                <h4>No Participants Yet</h4>
                <p>Be the first to join this exciting match!</p>
              </div>

              <!-- Loading State -->
              <div *ngIf="loadingParticipants" class="participants-loading">
                <div class="loading-spinner">
                  <i class="bi bi-arrow-clockwise"></i>
                </div>
                <p>Loading participant details...</p>
              </div>

              <!-- Participants Grid -->
              <div *ngIf="match.currentParticipants > 0 && !loadingParticipants" class="participants-grid">
                <div class="participant-card"
                     *ngFor="let participant of participants; let i = index"
                     [style.animation-delay.ms]="i * 100">
                  <div class="participant-avatar">
                    <img *ngIf="participant.profileImage; else defaultAvatar"
                         [src]="participant.profileImage"
                         [alt]="participant.firstName + ' ' + participant.lastName">
                    <ng-template #defaultAvatar>
                      <div class="avatar-placeholder">
                        <i class="bi bi-person-fill"></i>
                      </div>
                    </ng-template>
                    <div class="online-indicator" *ngIf="participant && isParticipantOnline(participant)"></div>
                  </div>
                  <div class="participant-info">
                    <h6 class="participant-name">{{ participant?.firstName }} {{ participant?.lastName }}</h6>
                    <p class="participant-username">{{ '@' + (participant?.username || '') }}</p>
                    <div class="participant-badges">
                      <span class="badge organizer" *ngIf="participant?.id === match?.organizerId">
                        <i class="bi bi-crown-fill"></i>
                        Organizer
                      </span>
                      <span class="badge early-bird" *ngIf="isEarlyParticipant(i)">
                        <i class="bi bi-lightning-fill"></i>
                        Early Bird
                      </span>
                    </div>
                  </div>
                  <div class="participant-actions">
                    <button class="contact-btn" (click)="contactParticipant(participant)">
                      <i class="bi bi-chat-dots"></i>
                    </button>
                  </div>
                </div>

                <!-- Available Spots -->
                <div class="available-spot"
                     *ngFor="let i of getAvailableSpots()"
                     [style.animation-delay.ms]="(participants.length + i) * 100">
                  <div class="spot-icon">
                    <i class="bi bi-plus-circle"></i>
                  </div>
                  <p>Available Spot</p>
                </div>
              </div>

              <!-- Load More Button -->
              <div *ngIf="match.currentParticipants > 0 && participants.length === 0" class="load-participants">
                <button class="load-btn" (click)="loadParticipants()">
                  <i class="bi bi-eye"></i>
                  <span>View Participants</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Loading Template -->
        <ng-template #loadingTemplate>
          <div class="loading-container">
            <div class="loading-animation">
              <div class="football-bounce">
                <i class="bi bi-circle-fill"></i>
              </div>
              <h3>Loading Match Details...</h3>
              <p>Fetching all the information for this amazing match</p>
            </div>
          </div>
        </ng-template>

        <!-- Error State -->
        <div *ngIf="error" class="error-container">
          <div class="error-animation">
            <div class="error-icon">
              <i class="bi bi-exclamation-triangle"></i>
            </div>
          </div>
          <h3>Oops! Something went wrong</h3>
          <p>{{ error }}</p>
          <div class="error-actions">
            <button class="retry-btn" (click)="retryLoad()">
              <i class="bi bi-arrow-clockwise"></i>
              Try Again
            </button>
            <a routerLink="/matches" class="back-btn">
              <i class="bi bi-arrow-left"></i>
              Back to Matches
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Contact Player Modal -->
    <app-contact-player-modal
      [isVisible]="showContactModal"
      [player]="selectedPlayer"
      [relatedMatch]="match"
      [canInviteToMatch]="false"
      (closed)="onContactModalClosed()"
      (messageSent)="onMessageSent()">
    </app-contact-player-modal>
  `,
  styles: [`
    /* CSS Variables */
   :host {
  display: block;
  min-height: 100vh;
  background: radial-gradient(ellipse 90% 70% at 60% 10%, #10162a 75%, #0ff2 100%);
  font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
}

/* --- MATCH HERO --- */
.match-hero {
  position: relative;
  background: linear-gradient(120deg, #064527ff 0%, rgba(8, 22, 119, 1) 100%);
  color: #fff;
  padding: 4.5rem 0 3.2rem 0;
  overflow: hidden;
  box-shadow: 0 12px 56px #0ff5;
}
.hero-background {
  position: absolute; inset: 0; opacity: 0.14;
}
.hero-pattern {
  width: 100%;
  height: 100%;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300"><defs><pattern id="hero-pattern" patternUnits="userSpaceOnUse" width="64" height="64"><circle cx="32" cy="32" r="2.5" fill="rgba(255,255,255,0.13)"/></pattern></defs><rect width="1000" height="300" fill="url(%23hero-pattern)"/></svg>');
}
.hero-content {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 4rem;
}
.btn-map {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.8rem 2rem;
  font-size: 1.05rem;
  font-weight: 800;
  border: none;
  border-radius: 15px;
  background: linear-gradient(90deg, #13f287 0%, #0d6efd 100%);
  color: #fff;
  box-shadow: 0 3px 14px #13f28744, 0 0 0 2px #0d6efd33;
  cursor: pointer;
  outline: none;
  transition: background 0.18s, box-shadow 0.18s, transform 0.15s;
  margin-top: 0.2rem;
  letter-spacing: 0.01em;
  position: relative;
  overflow: hidden;
  z-index: 1;
}
.btn-map:hover:not(:disabled) {
  background: linear-gradient(90deg, #0d6efd 0%, #13f287 100%);
  color: #13f287;
  box-shadow: 0 7px 24px #0d6efd55;
  transform: translateY(-2px) scale(1.035);
  filter: brightness(1.08) drop-shadow(0 0 8px #0d6efdcc);
}
.btn-map:active {
  filter: brightness(0.96);
}
.btn-map:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  box-shadow: none;
  filter: grayscale(0.5);
}
.btn-map i {
  font-size: 1.13em;
  vertical-align: middle;
}
.hero-info { flex: 1; }
.breadcrumb {
  margin-bottom: 1.1rem;
}
.breadcrumb-link {
  color: #0ff;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  opacity: 0.93;
  transition: all 0.2s;
  text-shadow: 0 0 6px #0ff4;
}
.breadcrumb-link:hover {
  color: #13f287;
  transform: translateX(-7px) scale(1.06);
}
.match-title {
  font-size: 3.1rem;
  font-weight: 900;
  margin-bottom: 1.2rem;
  text-shadow: 0 0 28px #0ff7, 0 4px 24px #fff5;
  letter-spacing: -0.01em;
  background: linear-gradient(90deg, #fff 70%, #0ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.match-status-hero {
  display: inline-flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.9rem 2.2rem;
  border-radius: 80px;
  font-weight: 900;
  font-size: 1.14rem;
  letter-spacing: 0.09em;
  border: 2.5px solid #fff8;
  background: linear-gradient(90deg, #fff4 0%, #13f28788 100%);
  color: #fff;
  box-shadow: 0 0 14px #13f28755;
  text-shadow: 0 0 8px #0ff7;
}
.match-status-hero.status-open { background: linear-gradient(90deg, #0ff9, #13f28766); color: #181e3a; border-color: #13f287; }
.match-status-hero.status-full { background: linear-gradient(90deg, #ff2d66 0,#0ff5 100%); color: #fff; border-color: #ff2d66; }
.match-status-hero.status-cancelled { background: linear-gradient(90deg, #ff2d66 0,#fff4 100%); color: #fff; border-color: #ff2d66;}
.match-status-hero.status-completed { background: linear-gradient(90deg, #fff6b7 0,#fff4 100%); color: #a7841c; border-color: #f9da32;}
.hero-stats {
  display: flex;
  gap: 2.1rem;
}
.stat-card {
  background: linear-gradient(90deg, #fff8 0%, #0ff3 100%);
  backdrop-filter: blur(24px);
  border: 2.5px solid #fff7;
  border-radius: 22px;
  padding: 2.2rem 2rem;
  text-align: center;
  min-width: 140px;
  transition: all 0.2s;
  color: #fff;
  box-shadow: 0 0 14px #0ff3;
}
.stat-card:hover {
  transform: translateY(-8px) scale(1.04);
  background: linear-gradient(90deg, #fff9 0%, #13f287 100%);
  box-shadow: 0 0 30px #0ff7;
}
.stat-icon {
  font-size: 2.4rem;
  margin-bottom: 1.2rem;
  opacity: 0.95;
  text-shadow: 0 0 10px #0ff5;
}
.stat-number {
  font-size: 2.2rem;
  font-weight: 900;
  margin-bottom: 0.5rem;
  color: #fff;
  text-shadow: 0 0 16px #0ff7;
}
.stat-label {
  font-size: 1.01rem;
  opacity: 0.82;
  font-weight: 800;
  color: #fff;
  letter-spacing: 0.01em;
}

/* --- MAIN CONTENT --- */
.main-content {
  padding: 3.2rem 0 2rem 0;
  position: relative;
  z-index: 1;
}
.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2.5rem;
  margin-bottom: 2.4rem;
}
.full-width { grid-column: 1 / -1; }

/* --- CARDS --- */
.detail-card, .actions-card, .participants-card {
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 28px;
  box-shadow: 0 10px 44px #0ff2;
  overflow: hidden;
  border: 2.5px solid #0ff4;
  transition: all 0.3s;
}
.detail-card:hover, .actions-card:hover, .participants-card:hover {
  transform: translateY(-10px) scale(1.015);
  box-shadow: 0 20px 60px #13f28744, 0 0 0 5px #0ff7;
  filter: brightness(1.05) saturate(1.06);
}
.card-header {
  padding: 2.1rem 2.2rem 1.3rem 2.2rem;
  border-bottom: 2px solid #0ff2;
  background: linear-gradient(90deg, #0ff2 10%, #13f28722 100%);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.card-title {
  font-size: 1.55rem;
  font-weight: 900;
  color: #0ff;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin: 0;
  letter-spacing: 0.02em;
  text-shadow: 0 0 6px #13f28766;
}
.card-content {
  padding: 2.2rem 2.3rem;
  color: #fff;
}

/* Detail Grid */
.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(265px, 1fr));
  gap: 2.2rem;
  margin-bottom: 2.2rem;
}
.detail-item {
  display: flex;
  gap: 1.2rem;
  padding: 1.7rem;
  background: linear-gradient(90deg, #13f28722 0%, #0ff2 100%);
  border-radius: 18px;
  box-shadow: 0 0 12px #0ff22;
  transition: all 0.2s;
}
.detail-item:hover {
  background: linear-gradient(90deg, #0ff2 0%, #13f28733 100%);
  transform: translateY(-3px) scale(1.02);
}
.detail-icon {
  width: 58px; height: 58px;
  border-radius: 18px;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.39rem;
  flex-shrink: 0;
  box-shadow: 0 0 12px #0ff5;
}
.detail-icon.location { background: linear-gradient(135deg, #13f287, #0ff);}
.detail-icon.date { background: linear-gradient(135deg, #0ff, #13f287);}
.detail-icon.organizer { background: linear-gradient(135deg, #8b5cf6, #0ff);}
.detail-icon.type { background: linear-gradient(135deg, #ff2d66, #0ff);}
.detail-content { flex: 1; }
.detail-content h6 {
  font-size: 1rem;
  color: #0ff;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 0.39rem;
  text-shadow: 0 0 4px #13f28766;
}
.primary-text {
  font-size: 1.17rem;
  font-weight: 800;
  color: #ffffffff;
  margin-bottom: 0.23rem;
  text-shadow: 0 0 6px rgba(255, 217, 0, 0.53);
}
.secondary-text {
  font-size: 1.07rem;
  color: #13f287;
  margin-bottom: 0.75rem;
}
.organizer-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  background: linear-gradient(90deg, #fff6b7 0%, #f5e178 100%);
  color: #a7841c;
  padding: 0.37rem 1.1rem;
  border-radius: 22px;
  font-size: 0.92rem;
  font-weight: 800;
  border: 2px solid #f9da32;
  box-shadow: 0 2px 12px #f5e17899;
}
.difficulty-badge {
  display: inline-block;
  background: #0ff2;
  color: #fff;
  padding: 0.37rem 1.1rem;
  border-radius: 18px;
  font-size: 0.92rem;
  font-weight: 800;
  margin-left: 0.5rem;
  text-shadow: 0 0 6px #0ff8;
}

/* --- DESCRIPTION --- */
.description-section { margin-bottom: 2.5rem; }
.description-section h6 {
  font-size: 1.09rem;
  color: #0ff;
  font-weight: 900;
  margin-bottom: 1.1rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  letter-spacing: 0.02em;
}
.description-content {
  background: linear-gradient(90deg, #13f28722 0%, #0ff2 100%);
  border-radius: 14px;
  padding: 1.7rem;
  border-left: 5px solid #13f287;
  color: #fff;
  box-shadow: 0 0 8px #13f28744;
}
.description-content p {
  color: #fff;
  line-height: 1.65;
  margin: 0;
  opacity: 0.92;
}

/* --- PROGRESS BAR --- */
.progress-section {
  background: linear-gradient(90deg, #0ff2 0%, #fff1 100%);
  border-radius: 18px;
  padding: 2.3rem;
  box-shadow: 0 0 10px #0ff2;
}
.progress-header {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;
}
.progress-header h6 {
  font-size: 1.09rem;
  color: #0ff;
  font-weight: 900;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.progress-percentage {
  font-size: 1.27rem;
  font-weight: 900;
  color: #13f287;
  text-shadow: 0 0 6px #13f28777;
}
.progress-container { position: relative; }
.progress-bar {
  width: 100%; height: 15px;
  background: #181e3a;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 1.5rem;
  position: relative;
  box-shadow: 0 0 6px #0ff4;
}
.progress-fill {
  height: 100%;
  border-radius: 8px;
  position: relative;
  transition: width 1.1s cubic-bezier(.4,0,.2,1);
  background: linear-gradient(90deg, #13f287, #0ff 100%);
  box-shadow: 0 0 12px #13f287bb, 0 0 8px #0ff8;
}
.progress-fill.progress-warning { background: linear-gradient(90deg, #ff2d66, #0ff 100%);}
.progress-fill.progress-danger { background: linear-gradient(90deg, #ff2d66, #a7841c 100%);}
.progress-shine {
  position: absolute; top: 0; left: -100%; width: 100%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
  animation: shine 2s infinite;
}
@keyframes shine { to { left: 100%; } }
.progress-markers {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.marker {
  display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
}
.marker-dot {
  width: 15px; height: 15px; border-radius: 50%;
  background: #fff;
  border: 2.5px solid #13f287;
  transition: all 0.3s;
  box-shadow: 0 0 8px #13f28777;
}
.marker.filled .marker-dot {
  background: #13f287;
  transform: scale(1.18);
  box-shadow: 0 0 14px #13f287aa;
}
.marker-label {
  font-size: 0.82rem;
  color: #13f287;
  font-weight: 800;
  opacity: 0.8;
}
.marker.filled .marker-label { color: #0ff;}

/* --- ACTION BUTTONS --- */
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.action-btn {
  display: flex;
  align-items: center;
  gap: 1.1rem;
  padding: 1.8rem;
  border: 2.5px solid #0ff3;
  border-radius: 18px;
  background: linear-gradient(90deg,#0ff2 60%,#13f287 100%);
  text-decoration: none;
  color: #181e3a;
  font-weight: 900;
  font-size: 1.14rem;
  letter-spacing: 0.01em;
  cursor: pointer;
  transition: all 0.18s;
  position: relative;
  overflow: hidden;
  pointer-events: auto;
  z-index: 10;
  user-select: none;
  box-shadow: 0 0 14px #0ff2;
}
.action-btn:hover {
  transform: translateY(-5px) scale(1.04);
  box-shadow: 0 8px 25px #0ff7;
  background: linear-gradient(90deg,#13f287 40%,#0ff 100%);
  color: #0ff;
}
.action-btn.join { background: linear-gradient(90deg, #13f287 60%, #0ff 100%);}
.action-btn.leave { background: linear-gradient(90deg, #ff2d66 60%, #0ff 100%); color: #fff; border-color: #ff2d66;}
.action-btn.edit { background: linear-gradient(90deg, #8b5cf6 60%, #0ff 100%); color: #fff; border-color: #8b5cf6;}
.action-btn.share { background: linear-gradient(90deg, #fff 60%, #0ff 100%); color: #181e3a; border-color: #fff;}
.action-btn.report { background: linear-gradient(90deg, #ff2d66 60%, #8b5cf6 100%); color: #fff; border-color: #ff2d66;}
.btn-icon {
  width: 54px; height: 54px; border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.35rem; background: #0ff3; color: #fff;
  transition: all 0.2s; flex-shrink: 0; box-shadow: 0 0 8px #0ff6;
}
.action-btn:hover .btn-icon { background: #fff; color: #0ff;}
.btn-content { flex: 1;}
.btn-title { font-size: 1.14rem; font-weight: 800; display: block; margin-bottom: 0.16rem;}
.btn-subtitle { font-size: 0.99rem; opacity: 0.7;}
.btn-arrow { font-size: 1.32rem; transition: transform 0.18s;}
.action-btn:hover .btn-arrow { transform: translateX(7px);}
.status-indicator {
  width: 10px; height: 10px; border-radius: 50%;
  background: #13f287;
  animation: pulse 2s infinite;
  box-shadow: 0 0 8px #13f28777;
}
@keyframes pulse { 0%,100%{ opacity: 1;} 50%{ opacity: 0.5;} }
.spinner {
  width: 22px; height: 22px;
  border: 2.5px solid transparent;
  border-top: 2.5px solid #0ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg);} }

/* --- PARTICIPANTS --- */
.participants-card { margin-top: 2.5rem;}
.participants-empty {
  text-align: center;
  padding: 3.2rem 2.2rem;
  color: #fff;
}
.empty-icon {
  font-size: 4.2rem;
  color: #13f287;
  margin-bottom: 1.2rem;
  text-shadow: 0 0 8px #0ff8;
}
.participants-empty h4 {
  color: #fff;
  margin-bottom: 0.6rem;
  font-size: 1.28rem;
  font-weight: 900;
  text-shadow: 0 0 6px #0ff4;
}
.participants-empty p {
  color: #0ff;
  opacity: 0.81;
}
.participants-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.7rem;
}
.participant-card {
  background: linear-gradient(90deg, #13f28722 0%, #0ff2 100%);
  border-radius: 18px;
  padding: 1.6rem;
  display: flex;
  align-items: center;
  gap: 1.2rem;
  color: #fff;
  box-shadow: 0 0 10px #0ff2;
  transition: all 0.18s;
}
.participant-card:hover {
  background: linear-gradient(90deg, #0ff2 0%, #13f28733 100%);
  transform: translateY(-3px) scale(1.03);
}
.participant-avatar {
  width: 56px; height: 56px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  border: 2.5px solid #0ff7;
  background: linear-gradient(135deg, #13f287, #0ff);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.45rem; font-weight: 800;
  color: #fff; box-shadow: 0 0 10px #0ff3;
}
.avatar-placeholder {
  width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, #0ff, #13f287);
  color: #fff; font-size: 1.45rem;
}
.participant-info { flex: 1;}
.participant-name {
  font-weight: 800;
  color: #fff;
  margin-bottom: 0.22rem;
  font-size: 1.11rem;
  letter-spacing: 0.01em;
  text-shadow: 0 0 4px #13f28777;
}
.participant-username {
  color: #13f287;
  font-size: 0.93rem;
  margin-bottom: 0.5rem;
  opacity: 0.95;
}
.participant-badges {
  display: flex;
  gap: 0.7rem;
  flex-wrap: wrap;
}
.badge {
  padding: 0.35rem 1.1rem;
  border-radius: 20px;
  font-size: 0.92rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 0.26rem;
  background: linear-gradient(90deg, #fff6b7 0%, #f5e178 100%);
  color: #a7841c;
  border: 2px solid #f9da32;
  box-shadow: 0 2px 10px #f5e17899;
}
.badge.organizer { background: linear-gradient(90deg, #fff6b7 0%, #f5e178 100%);}
.badge.early-bird { background: linear-gradient(90deg, #8b5cf6 0%, #0ff 100%); color: #fff; border: 2px solid #8b5cf6;}

/* --- LOADING / ERROR --- */
.loading-container {
  display: flex; justify-content: center; align-items: center; min-height: 400px;
}
.loading-animation { text-align: center; }
.football-bounce {
  font-size: 4.2rem;
  color: #13f287;
  animation: bounce 1.5s ease-in-out infinite;
  margin-bottom: 2.2rem;
  text-shadow: 0 0 12px #0ff4;
}
.loading-animation h3 {
  color: #fff;
  margin-bottom: 0.5rem;
  font-size: 1.2rem;
  font-weight: 900;
  text-shadow: 0 0 6px #0ff9;
}
.loading-animation p { color: #0ff; opacity: 0.78; }
@keyframes bounce { 0%,20%,50%,80%,100%{ transform: translateY(0);} 40%{ transform: translateY(-30px);} 60%{ transform: translateY(-15px);} }
/* Error */
.error-container {
  text-align: center;
  padding: 4.5rem 2.2rem;
  background: linear-gradient(120deg, #181e3a 0%, #ff2d6617 100%);
  border-radius: 23px;
  box-shadow: 0 10px 36px #ff2d6614;
  margin: 2rem 0;
}
.error-animation { margin-bottom: 2.1rem; }
.error-icon {
  font-size: 4.3rem;
  color: #ff2d66;
  animation: shake 0.7s ease-in-out infinite alternate;
  text-shadow: 0 0 22px #ff2d66;
}
.error-container h3 {
  color: #fff;
  margin-bottom: 1rem;
  font-size: 1.3rem;
  font-weight: 900;
}
.error-container p {
  color: #fff;
  margin-bottom: 2rem;
  opacity: 0.8;
}
.error-actions {
  display: flex;
  gap: 1.1rem;
  justify-content: center;
  flex-wrap: wrap;
}
.retry-btn, .back-btn {
  padding: 1.1rem 2.1rem;
  border-radius: 14px;
  font-weight: 900;
  font-size: 1.04rem;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 0.9rem;
  transition: all 0.18s;
  cursor: pointer;
  background: linear-gradient(90deg,#0ff 60%,#13f287 100%);
  color: #181e3a;
  border: 2.5px solid #0ff4;
  box-shadow: 0 0 12px #0ff4;
}
.retry-btn:hover, .back-btn:hover {
  transform: translateY(-3px) scale(1.04);
  color: #0ff;
  background: #fff;
}
@keyframes shake { 0%{ transform: translateX(0);} 100%{ transform: translateX(-7px);} }

/* --- RESPONSIVE --- */
@media (max-width: 900px) {
  .match-title { font-size: 2rem;}
  .hero-content { flex-direction: column; text-align: center; gap: 2.3rem;}
  .hero-stats { flex-direction: column; width: 100%; gap: 1.2rem;}
  .stat-card { width: 100%;}
  .content-grid { grid-template-columns: 1fr; gap: 1.7rem;}
  .detail-grid { grid-template-columns: 1fr;}
  .participants-grid { grid-template-columns: 1fr;}
  .error-actions { flex-direction: column; align-items: center;}
  .retry-btn, .back-btn { width: 100%; max-width: 320px; justify-content: center;}
}
@media (max-width: 480px) {
  .match-hero { padding: 2.2rem 0;}
  .main-content { padding: 2.2rem 0;}
  .card-content { padding: 1.3rem;}
  .detail-item { padding: 1rem;}
  .action-btn { padding: 1.1rem;}
  .participant-card { padding: 1rem;}
}
  `]
})
export class MatchDetailComponent implements OnInit {
  isDeleting = false;
  confirmDeleteMatch() {
    this.modalService.showConfirm(
      'Delete Match',
      'Are you sure you want to permanently delete this match? This action cannot be undone.',
      'Delete',
      'Cancel'
    ).then(confirmed => {
      if (confirmed) {
        this.deleteMatch();
      }
    });
  }

  deleteMatch() {
    if (!this.match) return;
    this.isDeleting = true;
    this.matchService.deleteMatch(this.match.id).subscribe({
      next: (res) => {
        this.notificationService.success('Match Deleted', 'The match has been deleted successfully.');
        this.router.navigate(['/matches']);
      },
      error: (err) => {
        this.modalService.showError('Delete Failed', err?.error?.message || 'Failed to delete match.');
      },
      complete: () => {
        this.isDeleting = false;
      }
    });
  }
  match: Match | null = null;
  participants: User[] = [];
  error: string | null = null;
  isJoining = false;
  isLeaving = false;
  loadingParticipants = false;

  // Contact modal properties
  showContactModal = false;
  selectedPlayer: User | null = null;

  // Cached participant online status to prevent ExpressionChangedAfterItHasBeenCheckedError
  private participantOnlineStatus = new Map<string, boolean>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private matchService: MatchService,
    private userService: UserService,
    public authService: AuthService,
    private modalService: ModalService,
    private notificationService: NotificationService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const matchId = this.route.snapshot.paramMap.get('id');
    if (matchId) {
      this.loadMatchDetails(matchId);
    } else {
      this.error = 'No match ID provided';
    }
  }

  loadMatchDetails(matchId: string) {
    this.matchService.getMatchById(matchId).subscribe({
      next: (match) => {
        this.match = match;
      },
      error: (error) => {
        console.error('Error loading match details:', error);
        console.error('Error status:', error.status);
        console.error('Error body:', error.error);

        let errorMessage = 'Failed to load match details';
        if (error.status === 401) {
          errorMessage = 'Authentication required. Please log in.';
        } else if (error.status === 404) {
          errorMessage = 'Match not found.';
        } else if (error.status === 0) {
          errorMessage = 'Cannot connect to server. Please check if the backend is running.';
        } else {
          errorMessage += ': ' + (error.error?.message || error.message || 'Unknown error');
        }

        this.error = errorMessage;
      }
    });
  }

  joinMatch() {
    if (!this.match || !this.authService.isLoggedIn()) {
      if (!this.authService.isLoggedIn()) {
        alert('Authentication Required: Please log in to join a match.');
        this.router.navigate(['/login']);
        return;
      }
      return;
    }

    this.isJoining = true;
    this.matchService.joinMatch(this.match.id).subscribe({
      next: (response) => {
        // Show success message
        this.notificationService.success('Match Joined!', 'You have successfully joined the match and will receive updates.');
        // Reload match details to update participant count
        this.loadMatchDetails(this.match!.id);
        // Clear participants list to force reload
        this.participants = [];
      },
      error: (error) => {
        console.error('Error joining match:', error);
        const errorMessage = error.error?.message || error.message || 'Unknown error occurred';
        alert(`Join Failed: Failed to join match: ${errorMessage}`);
      },
      complete: () => {
        this.isJoining = false;
      }
    });
  }

  leaveMatch() {
    if (!this.match || !this.authService.isLoggedIn()) {
      return;
    }

    this.isLeaving = true;
    this.matchService.leaveMatch(this.match.id).subscribe({
      next: (response) => {
        // Show success message
        this.modalService.showSuccess('Success!', 'You have successfully left the match.');
        // Reload match details to update participant count
        this.loadMatchDetails(this.match!.id);
        // Clear participants list to force reload
        this.participants = [];
      },
      error: (error) => {
        console.error('Error leaving match:', error);
        this.modalService.showError('Leave Failed', 'Failed to leave match: ' + (error.error?.message || 'Unknown error'));
      },
      complete: () => {
        this.isLeaving = false;
      }
    });
  }

  loadParticipants() {
    if (!this.match || this.match.participantIds.length === 0) {
      return;
    }

    this.loadingParticipants = true;
    // Try to load participant details, fallback to showing IDs if service not available
    this.userService.getUsersByIds(this.match.participantIds).subscribe({
      next: (users) => {
        this.participants = users;
        this.loadingParticipants = false;
      },
      error: (error) => {
        console.error('Error loading participants:', error);
        // Fallback: Create basic participant objects from IDs
        this.participants = this.match!.participantIds.map((id, index) => ({
          id: id,
          username: `player_${index + 1}`,
          firstName: 'Player',
          lastName: `${index + 1}`,
          email: '',
          roles: ['USER'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          profileImage: undefined
        }));
        this.loadingParticipants = false;
      }
    });
  }

  isCurrentUserParticipant(): boolean {
    if (!this.match || !this.authService.isLoggedIn()) {
      return false;
    }
    const currentUser = this.authService.getCurrentUser();
    return currentUser && this.match.participantIds.includes(currentUser.id);
  }

  confirmLeaveMatch() {
    this.modalService.showConfirm(
      'Leave Match',
      'Are you sure you want to leave this match? This action cannot be undone.',
      'Leave Match',
      'Cancel'
    ).then(confirmed => {
      if (confirmed) {
        this.leaveMatch();
      }
    });
  }

  isMatchOrganizer(): boolean {
    if (!this.match || !this.authService.isLoggedIn()) {
      return false;
    }
    const currentUser = this.authService.getCurrentUser();
    return currentUser && this.match.organizerId === currentUser.id;
  }

  getStatusBadgeClass(status: MatchStatus): string {
    switch (status) {
      case MatchStatus.OPEN:
        return 'bg-success';
      case MatchStatus.FULL:
        return 'bg-warning';
      case MatchStatus.CANCELLED:
        return 'bg-danger';
      case MatchStatus.COMPLETED:
        return 'bg-secondary';
      default:
        return 'bg-light';
    }
  }

  getStatusClass(status: MatchStatus): string {
    switch (status) {
      case MatchStatus.OPEN:
        return 'status-open';
      case MatchStatus.FULL:
        return 'status-full';
      case MatchStatus.CANCELLED:
        return 'status-cancelled';
      case MatchStatus.COMPLETED:
        return 'status-completed';
      default:
        return 'status-open';
    }
  }

  getStatusIcon(status: MatchStatus): string {
    switch (status) {
      case MatchStatus.OPEN:
        return 'bi bi-play-circle-fill';
      case MatchStatus.FULL:
        return 'bi bi-people-fill';
      case MatchStatus.CANCELLED:
        return 'bi bi-x-circle-fill';
      case MatchStatus.COMPLETED:
        return 'bi bi-check-circle-fill';
      default:
        return 'bi bi-circle-fill';
    }
  }

  getStatusText(status: MatchStatus): string {
    switch (status) {
      case MatchStatus.OPEN:
        return 'Open for Registration';
      case MatchStatus.FULL:
        return 'Match is Full';
      case MatchStatus.CANCELLED:
        return 'Match Cancelled';
      case MatchStatus.COMPLETED:
        return 'Match Completed';
      default:
        return 'Unknown Status';
    }
  }

  getTimeUntilMatch(): string {
    if (!this.match) return '';

    const now = new Date();
    const matchDate = new Date(this.match.matchDate);
    const diffMs = matchDate.getTime() - now.getTime();
    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffMs < 0) return 'Match Started';
    if (diffHours < 1) return 'Starting Soon';
    if (diffHours < 24) return `${diffHours}h`;
    return `${diffDays}d`;
  }

  getTimeLabel(): string {
    if (!this.match) return '';

    const now = new Date();
    const matchDate = new Date(this.match.matchDate);
    const diffMs = matchDate.getTime() - now.getTime();

    if (diffMs < 0) return 'ago';
    return 'remaining';
  }

  getLocationShort(): string {
    if (!this.match) return '';
    return this.match.location.length > 15 ?
           this.match.location.substring(0, 15) + '...' :
           this.match.location;
  }

  formatDetailDate(date: string | Date): string {
    const matchDate = typeof date === 'string' ? new Date(date) : date;
    return matchDate.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatDetailTime(date: string | Date): string {
    const matchDate = typeof date === 'string' ? new Date(date) : date;
    return matchDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  getMatchType(): string {
    // You can expand this based on your match model
    return 'Friendly Football Match';
  }

  getDifficulty(): string {
    // You can expand this based on your match model
    return 'All Levels Welcome';
  }

  getParticipationPercentage(): number {
    if (!this.match) return 0;
    return Math.round((this.match.currentParticipants / this.match.maxParticipants) * 100);
  }

  getProgressClass(): string {
    const percentage = this.getParticipationPercentage();
    if (percentage >= 90) return 'progress-danger';
    if (percentage >= 70) return 'progress-warning';
    return 'progress-success';
  }

  getProgressMarkers(): number[] {
    if (!this.match) return [];
    const step = Math.ceil(this.match.maxParticipants / 5);
    const markers = [];
    for (let i = step; i <= this.match.maxParticipants; i += step) {
      markers.push(i);
    }
    return markers;
  }

  canJoinMatch(): boolean {
    return this.match?.status === MatchStatus.OPEN &&
           this.match.currentParticipants < this.match.maxParticipants &&
           this.authService.isLoggedIn() &&
           !this.isCurrentUserParticipant();
  }

  openMap(): void {
    if (this.match?.location) {
      const encodedLocation = encodeURIComponent(this.match.location);
      window.open(`https://maps.google.com?q=${encodedLocation}`, '_blank');
    }
  }

  shareMatch(): void {
    if (navigator.share && this.match) {
      navigator.share({
        title: this.match.title,
        text: `Join me for a football match at ${this.match.location}`,
        url: window.location.href
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      this.modalService.showSuccess('Link Copied!', 'Match link copied to clipboard');
    }
  }

  reportMatch(): void {
    this.modalService.showConfirm(
      'Report Match',
      'Are you sure you want to report this match for inappropriate content?',
      'Report',
      'Cancel'
    ).then(confirmed => {
      if (confirmed) {
        // Implement report functionality
        this.modalService.showSuccess('Reported', 'Thank you for your report. We will review it shortly.');
      }
    });
  }

  isParticipantOnline(participant: User): boolean {
    // Handle null/undefined participants
    if (!participant || !participant.id) {
      return false;
    }

    // Use cached online status to avoid ExpressionChangedAfterItHasBeenCheckedError
    if (!this.participantOnlineStatus.has(participant.id)) {
      // Mock implementation - you can implement real online status
      this.participantOnlineStatus.set(participant.id, Math.random() > 0.5);
    }
    return this.participantOnlineStatus.get(participant.id) || false;
  }

  isEarlyParticipant(index: number): boolean {
    return index < 3; // First 3 participants are early birds
  }

  contactParticipant(participant: User): void {
    if (!this.authService.isLoggedIn()) {
      this.modalService.showInfo('Login Required', 'Please log in to contact other players.');
      return;
    }

    if (participant.id === this.authService.getCurrentUser()?.id) {
      this.modalService.showInfo('Cannot Contact Yourself', 'You cannot send a message to yourself.');
      return;
    }

    this.selectedPlayer = participant;

    // Use setTimeout to defer the state change to avoid ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      this.showContactModal = true;
      this.cdr.detectChanges();
    }, 0);
  }

  onContactModalClosed(): void {
    setTimeout(() => {
      this.showContactModal = false;
      this.selectedPlayer = null;
      this.cdr.detectChanges();
    }, 0);
  }

  onMessageSent(): void {
    this.modalService.showSuccess('Message Sent', 'Your message has been sent successfully!');
    setTimeout(() => {
      this.showContactModal = false;
      this.selectedPlayer = null;
      this.cdr.detectChanges();
    }, 0);
  }

  getAvailableSpots(): number[] {
    if (!this.match) return [];
    const availableCount = this.match.maxParticipants - this.match.currentParticipants;
    return Array.from({ length: Math.min(availableCount, 6) }, (_, i) => i);
  }

  retryLoad(): void {
    const matchId = this.route.snapshot.paramMap.get('id');
    if (matchId) {
      this.error = null;
      this.loadMatchDetails(matchId);
    }
  }
}

