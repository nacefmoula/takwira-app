import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { MatchService } from '../../services/match.service';
import { UserService, UserProfileRequest, ChangePasswordRequest } from '../../services/user.service';
import { User } from '../../models/user.model';
import { Match } from '../../models/match.model';

interface ExtendedMatch extends Match {
  isOrganizer?: boolean;
}

interface ExtendedMatch extends Match {
  isOrganizer?: boolean;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <!-- Profile Header Section -->
    <div class="profile-header">
      <div class="header-background"></div>
      <div class="container">
        <div class="profile-header-content">
          <div class="profile-avatar-section">
            <div class="profile-avatar-container">
              <div class="profile-avatar">
                <img *ngIf="currentUser?.profileImage; else defaultAvatar"
                     [src]="currentUser?.profileImage || ''"
                     [alt]="(currentUser?.firstName || '') + ' ' + (currentUser?.lastName || '')"
                     class="avatar-image">
                <ng-template #defaultAvatar>
                  <div class="avatar-placeholder">
                    <i class="bi bi-person-fill"></i>
                  </div>
                </ng-template>
                <div class="avatar-overlay">
                  <i class="bi bi-camera"></i>
                </div>
              </div>
              <div class="profile-status">
                <div class="status-indicator active"></div>
              </div>
            </div>
          </div>

          <div class="profile-info">
            <h1 class="profile-name">
              {{ (currentUser?.firstName || '') + ' ' + (currentUser?.lastName || '') || currentUser?.username || 'Football Player' }}
            </h1>
            <p class="profile-role">
              <i class="bi bi-shield-check"></i>
              Football Enthusiast
            </p>
            <div class="profile-location" *ngIf="currentUser?.location">
              <i class="bi bi-geo-alt"></i>
              {{ currentUser?.location }}
            </div>
            <div class="profile-actions">
              <button class="btn-profile-action primary" (click)="setActiveTab('settings')">
                <i class="bi bi-pencil"></i>
                Edit Profile
              </button>
              <button class="btn-profile-action secondary" routerLink="/create-match">
                <i class="bi bi-plus-circle"></i>
                Create Match
              </button>
            </div>
          </div>

          <div class="profile-stats">
            <div class="stat-card">
              <div class="stat-value">{{ userStats.matchesOrganized }}</div>
              <div class="stat-label">Organized</div>
              <div class="stat-icon">
                <i class="bi bi-calendar-plus"></i>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ userStats.matchesJoined }}</div>
              <div class="stat-label">Participated</div>
              <div class="stat-icon">
                <i class="bi bi-people"></i>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ userStats.activeMatches }}</div>
              <div class="stat-label">Active</div>
              <div class="stat-icon">
                <i class="bi bi-lightning"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="profile-content">
      <div class="container">
        <div class="row">
          <!-- Sidebar -->
          <div class="col-lg-3">
            <div class="profile-sidebar">
              <!-- Navigation Menu -->
              <div class="sidebar-section">
                <nav class="profile-nav">
                  <a class="nav-item"
                     [class.active]="activeTab === 'overview'"
                     (click)="setActiveTab('overview')">
                    <div class="nav-icon">
                      <i class="bi bi-grid"></i>
                    </div>
                    <span>Overview</span>
                    <div class="nav-arrow">
                      <i class="bi bi-chevron-right"></i>
                    </div>
                  </a>

                  <a class="nav-item"
                     [class.active]="activeTab === 'matches'"
                     (click)="setActiveTab('matches')">
                    <div class="nav-icon">
                      <i class="bi bi-calendar-event"></i>
                    </div>
                    <span>My Matches</span>
                    <div class="nav-badge">{{ userStats.totalMatches }}</div>
                    <div class="nav-arrow">
                      <i class="bi bi-chevron-right"></i>
                    </div>
                  </a>

                  <a class="nav-item"
                     [class.active]="activeTab === 'achievements'"
                     (click)="setActiveTab('achievements')">
                    <div class="nav-icon">
                      <i class="bi bi-trophy"></i>
                    </div>
                    <span>Achievements</span>
                    <div class="nav-arrow">
                      <i class="bi bi-chevron-right"></i>
                    </div>
                  </a>

                  <a class="nav-item"
                     [class.active]="activeTab === 'settings'"
                     (click)="setActiveTab('settings')">
                    <div class="nav-icon">
                      <i class="bi bi-gear"></i>
                    </div>
                    <span>Settings</span>
                    <div class="nav-arrow">
                      <i class="bi bi-chevron-right"></i>
                    </div>
                  </a>
                </nav>
              </div>

              <!-- Quick Actions -->
              <div class="sidebar-section">
                <h6 class="section-title">Quick Actions</h6>
                <div class="quick-actions">
                  <a routerLink="/create-match" class="quick-action">
                    <div class="action-icon create">
                      <i class="bi bi-plus-circle"></i>
                    </div>
                    <div class="action-content">
                      <span class="action-title">Create Match</span>
                      <span class="action-subtitle">Organize a new game</span>
                    </div>
                  </a>

                  <a routerLink="/matches" class="quick-action">
                    <div class="action-icon browse">
                      <i class="bi bi-search"></i>
                    </div>
                    <div class="action-content">
                      <span class="action-title">Browse Matches</span>
                      <span class="action-subtitle">Find games to join</span>
                    </div>
                  </a>

                  <a routerLink="/groups" class="quick-action">
                    <div class="action-icon groups">
                      <i class="bi bi-people"></i>
                    </div>
                    <div class="action-content">
                      <span class="action-title">Join Groups</span>
                      <span class="action-subtitle">Connect with players</span>
                    </div>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Main Content Area -->
          <div class="col-lg-9">
            <!-- Overview Tab -->
            <div *ngIf="activeTab === 'overview'" class="tab-content">
              <!-- Profile Summary -->
              <div class="content-card">
                <div class="card-header">
                  <h3 class="card-title">
                    <i class="bi bi-person-badge"></i>
                    Profile Summary
                  </h3>
                </div>
                <div class="card-content">
                  <div class="profile-summary">
                    <div class="summary-section">
                      <h6>About Me</h6>
                      <p class="bio-text">
                        {{ currentUser?.bio || 'Football enthusiast passionate about connecting with other players and organizing great matches. Join me on the field!' }}
                      </p>
                    </div>

                    <div class="info-grid">
                      <div class="info-item">
                        <div class="info-icon">
                          <i class="bi bi-envelope"></i>
                        </div>
                        <div class="info-content">
                          <span class="info-label">Email</span>
                          <span class="info-value">{{ currentUser?.email || 'Not provided' }}</span>
                        </div>
                      </div>

                      <div class="info-item" *ngIf="currentUser?.phone">
                        <div class="info-icon">
                          <i class="bi bi-telephone"></i>
                        </div>
                        <div class="info-content">
                          <span class="info-label">Phone</span>
                          <span class="info-value">{{ currentUser?.phone }}</span>
                        </div>
                      </div>

                      <div class="info-item">
                        <div class="info-icon">
                          <i class="bi bi-calendar-check"></i>
                        </div>
                        <div class="info-content">
                          <span class="info-label">Member Since</span>
                          <span class="info-value">{{ formatDate(currentUser?.createdAt) }}</span>
                        </div>
                      </div>

                      <div class="info-item">
                        <div class="info-icon">
                          <i class="bi bi-clock"></i>
                        </div>
                        <div class="info-content">
                          <span class="info-label">Last Active</span>
                          <span class="info-value">{{ formatDate(lastActivity) }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Recent Activity -->
              <div class="content-card">
                <div class="card-header">
                  <h3 class="card-title">
                    <i class="bi bi-activity"></i>
                    Recent Activity
                  </h3>
                  <a routerLink="/matches" class="view-all-link">View All</a>
                </div>
                <div class="card-content">
                  <div *ngIf="recentMatches.length > 0; else noActivity" class="activity-timeline">
                    <div class="timeline-item" *ngFor="let match of recentMatches.slice(0, 4)">
                      <div class="timeline-marker" [ngClass]="getActivityTypeClass(match)">
                        <i [class]="getActivityIcon(match)"></i>
                      </div>
                      <div class="timeline-content">
                        <div class="activity-header">
                          <h6 class="activity-title">{{ match.title }}</h6>
                          <span class="activity-time">{{ getRelativeTime(match.createdAt) }}</span>
                        </div>
                        <p class="activity-description">
                          {{ getActivityDescription(match) }}
                        </p>
                        <div class="activity-meta">
                          <span class="meta-item">
                            <i class="bi bi-geo-alt"></i>
                            {{ match.location }}
                          </span>
                          <span class="meta-item">
                            <i class="bi bi-calendar"></i>
                            {{ formatDate(match.matchDate) }}
                          </span>
                          <span class="status-badge" [ngClass]="getStatusBadgeClass(match.status)">
                            {{ match.status }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <ng-template #noActivity>
                    <div class="empty-state">
                      <div class="empty-icon">
                        <i class="bi bi-calendar-x"></i>
                      </div>
                      <h6>No Recent Activity</h6>
                      <p>Start organizing or joining matches to see your activity here!</p>
                      <a routerLink="/create-match" class="btn-primary">Create Your First Match</a>
                    </div>
                  </ng-template>
                </div>
              </div>
            </div>

            <!-- Matches Tab -->
            <div *ngIf="activeTab === 'matches'" class="tab-content">
              <div class="content-card">
                <div class="card-header">
                  <h3 class="card-title">
                    <i class="bi bi-calendar-event"></i>
                    My Matches
                  </h3>
                  <div class="filter-tabs">
                    <button class="filter-tab"
                            [class.active]="matchFilter === 'all'"
                            (click)="setMatchFilter('all')">
                      All <span class="count">{{ userStats.totalMatches }}</span>
                    </button>
                    <button class="filter-tab"
                            [class.active]="matchFilter === 'organized'"
                            (click)="setMatchFilter('organized')">
                      Organized <span class="count">{{ userStats.matchesOrganized }}</span>
                    </button>
                    <button class="filter-tab"
                            [class.active]="matchFilter === 'joined'"
                            (click)="setMatchFilter('joined')">
                      Joined <span class="count">{{ userStats.matchesJoined }}</span>
                    </button>
                  </div>
                </div>
                <div class="card-content">
                  <div *ngIf="isLoadingMatches" class="loading-state">
                    <div class="spinner"></div>
                    <p>Loading your matches...</p>
                  </div>

                  <div *ngIf="!isLoadingMatches && filteredMatches.length > 0" class="matches-grid">
                    <div class="match-card-modern" *ngFor="let match of filteredMatches">
                      <div class="match-header">
                        <div class="match-status" [ngClass]="getStatusClass(match.status)">
                          {{ match.status }}
                        </div>
                        <div class="match-role" *ngIf="isMatchOrganizer(match)">
                          <i class="bi bi-crown"></i>
                          Organizer
                        </div>
                      </div>

                      <div class="match-content">
                        <h5 class="match-title">{{ match.title }}</h5>
                        <p class="match-description">{{ match.description || 'No description provided' }}</p>

                        <div class="match-details">
                          <div class="detail-item">
                            <i class="bi bi-geo-alt"></i>
                            <span>{{ match.location }}</span>
                          </div>
                          <div class="detail-item">
                            <i class="bi bi-calendar"></i>
                            <span>{{ formatDate(match.matchDate) }}</span>
                          </div>
                          <div class="detail-item">
                            <i class="bi bi-people"></i>
                            <span>{{ match.currentParticipants }}/{{ match.maxParticipants }} players</span>
                          </div>
                        </div>

                        <div class="match-progress">
                          <div class="progress-bar">
                            <div class="progress-fill"
                                 [style.width.%]="(match.currentParticipants / match.maxParticipants) * 100">
                            </div>
                          </div>
                          <span class="progress-text">
                            {{ ((match.currentParticipants / match.maxParticipants) * 100).toFixed(0) }}% Full
                          </span>
                        </div>
                      </div>

                      <div class="match-actions">
                        <a [routerLink]="['/matches', match.id]" class="btn-action primary">
                          <i class="bi bi-eye"></i>
                          View Details
                        </a>
                        <a *ngIf="isMatchOrganizer(match)"
                           [routerLink]="['/matches', match.id, 'edit']"
                           class="btn-action secondary">
                          <i class="bi bi-pencil"></i>
                          Edit
                        </a>
                      </div>
                    </div>
                  </div>

                  <div *ngIf="!isLoadingMatches && filteredMatches.length === 0" class="empty-state">
                    <div class="empty-icon">
                      <i class="bi bi-calendar-x"></i>
                    </div>
                    <h6>No Matches Found</h6>
                    <p>You haven't {{ getEmptyStateText() }} any matches yet.</p>
                    <a routerLink="/create-match" class="btn-primary">Create Your First Match</a>
                  </div>
                </div>
              </div>
            </div>

            <!-- Achievements Tab -->
            <div *ngIf="activeTab === 'achievements'" class="tab-content">
              <div class="content-card">
                <div class="card-header">
                  <h3 class="card-title">
                    <i class="bi bi-trophy"></i>
                    Achievements & Badges
                  </h3>
                </div>
                <div class="card-content">
                  <div class="achievements-grid">
                    <!-- First Match Achievement -->
                    <div class="achievement-card" [class.earned]="userStats.totalMatches > 0">
                      <div class="achievement-icon">
                        <i class="bi bi-play-circle"></i>
                      </div>
                      <div class="achievement-content">
                        <h6>First Steps</h6>
                        <p>Join your first match</p>
                        <div class="achievement-progress" *ngIf="userStats.totalMatches === 0">
                          <span>0/1 matches</span>
                        </div>
                      </div>
                      <div class="achievement-status" *ngIf="userStats.totalMatches > 0">
                        <i class="bi bi-check-circle-fill"></i>
                      </div>
                    </div>

                    <!-- Organizer Achievement -->
                    <div class="achievement-card" [class.earned]="userStats.matchesOrganized > 0">
                      <div class="achievement-icon">
                        <i class="bi bi-person-gear"></i>
                      </div>
                      <div class="achievement-content">
                        <h6>Match Organizer</h6>
                        <p>Organize your first match</p>
                        <div class="achievement-progress" *ngIf="userStats.matchesOrganized === 0">
                          <span>0/1 organized</span>
                        </div>
                      </div>
                      <div class="achievement-status" *ngIf="userStats.matchesOrganized > 0">
                        <i class="bi bi-check-circle-fill"></i>
                      </div>
                    </div>

                    <!-- Team Player Achievement -->
                    <div class="achievement-card" [class.earned]="userStats.matchesJoined >= 5">
                      <div class="achievement-icon">
                        <i class="bi bi-people"></i>
                      </div>
                      <div class="achievement-content">
                        <h6>Team Player</h6>
                        <p>Join 5 matches</p>
                        <div class="achievement-progress" *ngIf="userStats.matchesJoined < 5">
                          <span>{{ userStats.matchesJoined }}/5 matches</span>
                        </div>
                      </div>
                      <div class="achievement-status" *ngIf="userStats.matchesJoined >= 5">
                        <i class="bi bi-check-circle-fill"></i>
                      </div>
                    </div>

                    <!-- Event Master Achievement -->
                    <div class="achievement-card" [class.earned]="userStats.matchesOrganized >= 10">
                      <div class="achievement-icon">
                        <i class="bi bi-calendar-plus"></i>
                      </div>
                      <div class="achievement-content">
                        <h6>Event Master</h6>
                        <p>Organize 10 matches</p>
                        <div class="achievement-progress" *ngIf="userStats.matchesOrganized < 10">
                          <span>{{ userStats.matchesOrganized }}/10 organized</span>
                        </div>
                      </div>
                      <div class="achievement-status" *ngIf="userStats.matchesOrganized >= 10">
                        <i class="bi bi-check-circle-fill"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Settings Tab -->
            <div *ngIf="activeTab === 'settings'" class="tab-content">
              <!-- Profile Settings -->
              <div class="content-card">
                <div class="card-header">
                  <h3 class="card-title">
                    <i class="bi bi-person-gear"></i>
                    Profile Settings
                  </h3>
                </div>
                <div class="card-content">
                  <form [formGroup]="profileForm" (ngSubmit)="updateProfile()" class="settings-form">
                    <div class="form-row">
                      <div class="form-group">
                        <label class="form-label">First Name</label>
                        <div class="input-wrapper">
                          <i class="bi bi-person"></i>
                          <input type="text"
                                 formControlName="firstName"
                                 class="form-input"
                                 [class.error]="profileForm.get('firstName')?.invalid && profileForm.get('firstName')?.touched"
                                 placeholder="Enter your first name">
                        </div>
                        <div class="error-message" *ngIf="profileForm.get('firstName')?.invalid && profileForm.get('firstName')?.touched">
                          First name is required
                        </div>
                      </div>

                      <div class="form-group">
                        <label class="form-label">Last Name</label>
                        <div class="input-wrapper">
                          <i class="bi bi-person"></i>
                          <input type="text"
                                 formControlName="lastName"
                                 class="form-input"
                                 [class.error]="profileForm.get('lastName')?.invalid && profileForm.get('lastName')?.touched"
                                 placeholder="Enter your last name">
                        </div>
                        <div class="error-message" *ngIf="profileForm.get('lastName')?.invalid && profileForm.get('lastName')?.touched">
                          Last name is required
                        </div>
                      </div>
                    </div>

                    <div class="form-row">
                      <div class="form-group">
                        <label class="form-label">Email Address</label>
                        <div class="input-wrapper">
                          <i class="bi bi-envelope"></i>
                          <input type="email"
                                 formControlName="email"
                                 class="form-input"
                                 [class.error]="profileForm.get('email')?.invalid && profileForm.get('email')?.touched"
                                 placeholder="Enter your email">
                        </div>
                        <div class="error-message" *ngIf="profileForm.get('email')?.invalid && profileForm.get('email')?.touched">
                          Please enter a valid email address
                        </div>
                      </div>

                      <div class="form-group">
                        <label class="form-label">Phone Number</label>
                        <div class="input-wrapper">
                          <i class="bi bi-telephone"></i>
                          <input type="tel"
                                 formControlName="phone"
                                 class="form-input"
                                 placeholder="Enter your phone number">
                        </div>
                      </div>
                    </div>

                    <div class="form-group">
                      <label class="form-label">Location</label>
                      <div class="input-wrapper">
                        <i class="bi bi-geo-alt"></i>
                        <input type="text"
                               formControlName="location"
                               class="form-input"
                               placeholder="Enter your location">
                      </div>
                    </div>

                    <div class="form-group">
                      <label class="form-label">Bio</label>
                      <div class="input-wrapper">
                        <i class="bi bi-chat-text"></i>
                        <textarea formControlName="bio"
                                  class="form-textarea"
                                  rows="4"
                                  placeholder="Tell us about yourself, your football experience, and what you're looking for..."></textarea>
                      </div>
                    </div>

                    <div class="alert success" *ngIf="successMessage">
                      <i class="bi bi-check-circle"></i>
                      {{ successMessage }}
                    </div>

                    <div class="alert error" *ngIf="errorMessage">
                      <i class="bi bi-exclamation-circle"></i>
                      {{ errorMessage }}
                    </div>

                    <div class="form-actions">
                      <button type="submit"
                              class="btn-primary"
                              [disabled]="profileForm.invalid || isUpdating">
                        <span *ngIf="isUpdating" class="spinner-sm"></span>
                        <i *ngIf="!isUpdating" class="bi bi-check"></i>
                        {{ isUpdating ? 'Updating...' : 'Update Profile' }}
                      </button>
                      <button type="button"
                              class="btn-secondary"
                              (click)="resetForm()">
                        <i class="bi bi-arrow-clockwise"></i>
                        Reset
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              <!-- Password Settings -->
              <div class="content-card">
                <div class="card-header">
                  <h3 class="card-title">
                    <i class="bi bi-shield-lock"></i>
                    Security Settings
                  </h3>
                </div>
                <div class="card-content">
                  <form [formGroup]="passwordForm" (ngSubmit)="changePassword()" class="settings-form">
                    <div class="form-group">
                      <label class="form-label">Current Password</label>
                      <div class="input-wrapper">
                        <i class="bi bi-lock"></i>
                        <input type="password"
                               formControlName="currentPassword"
                               class="form-input"
                               [class.error]="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched"
                               placeholder="Enter your current password">
                      </div>
                      <div class="error-message" *ngIf="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched">
                        Current password is required
                      </div>
                    </div>

                    <div class="form-row">
                      <div class="form-group">
                        <label class="form-label">New Password</label>
                        <div class="input-wrapper">
                          <i class="bi bi-lock-fill"></i>
                          <input type="password"
                                 formControlName="newPassword"
                                 class="form-input"
                                 [class.error]="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched"
                                 placeholder="Enter new password">
                        </div>
                        <div class="error-message" *ngIf="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched">
                          Password must be at least 6 characters
                        </div>
                      </div>

                      <div class="form-group">
                        <label class="form-label">Confirm Password</label>
                        <div class="input-wrapper">
                          <i class="bi bi-lock-fill"></i>
                          <input type="password"
                                 formControlName="confirmPassword"
                                 class="form-input"
                                 [class.error]="passwordForm.get('confirmPassword')?.invalid && passwordForm.get('confirmPassword')?.touched"
                                 placeholder="Confirm new password">
                        </div>
                        <div class="error-message" *ngIf="passwordForm.get('confirmPassword')?.invalid && passwordForm.get('confirmPassword')?.touched">
                          Please confirm your password
                        </div>
                      </div>
                    </div>

                    <div class="alert success" *ngIf="passwordSuccess">
                      <i class="bi bi-check-circle"></i>
                      {{ passwordSuccess }}
                    </div>

                    <div class="alert error" *ngIf="passwordError">
                      <i class="bi bi-exclamation-circle"></i>
                      {{ passwordError }}
                    </div>

                    <div class="form-actions">
                      <button type="submit"
                              class="btn-warning"
                              [disabled]="passwordForm.invalid || isChangingPassword">
                        <span *ngIf="isChangingPassword" class="spinner-sm"></span>
                        <i *ngIf="!isChangingPassword" class="bi bi-shield-check"></i>
                        {{ isChangingPassword ? 'Changing...' : 'Change Password' }}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* CSS Variables for better color management */
  :host {
  --neon-green: #13f287;
  --neon-blue: #0ff;
  --neon-dark: #181e3a;
  --neon-purple: #8b5cf6;
  --neon-pink: #ff2d66;
  --gray-800: #1f2937;
  --gray-700: #374151;
  --gray-600: #4b5563;
  --gray-200: #e5e7eb;
  --gray-100: #f3f4f6;
  --white: #fff;
}

/* --- PROFILE HEADER --- */
.profile-header {
  position: relative;
      background: radial-gradient(ellipse 70% 100% at 50% 12%, #13f28744 0, transparent 80%);
  color: #fff;
  padding: 0;
  margin-bottom: 2.7rem;
  overflow: hidden;
  box-shadow: 0 12px 48px #0ff4;
}
.header-background {
  position: absolute;
  inset: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300"><defs><pattern id="football" patternUnits="userSpaceOnUse" width="120" height="120"><circle cx="60" cy="60" r="2.5" fill="rgba(255,255,255,0.13)"/></pattern></defs><rect width="1000" height="300" fill="url(%23football)"/></svg>');
  opacity: 0.17;
}
.profile-header-content {
  position: relative;
  display: flex;
  align-items: center;
  gap: 3.5rem;
  padding: 4.2rem 0;
  flex-wrap: wrap;
  z-index: 1;
}
.profile-avatar-section {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.profile-avatar-container {
  position: relative;
  display: inline-block;
  filter: drop-shadow(0 0 16px #0ff5);
}
.profile-avatar {
  width: 130px;
  height: 130px;
  border-radius: 50%;
  border: 5px solid #13f28788;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 0 28px #0ff7, 0 0 4px #13f28744;
  background: #fff2;
}
.profile-avatar:hover {
  transform: scale(1.08) rotate(-2deg);
  border-color: #0ff;
  box-shadow: 0 0 38px #0ffb, 0 0 4px #13f28744;
}
.avatar-image {
  width: 100%; height: 100%; object-fit: cover;
}
.avatar-placeholder {
  width: 100%; height: 100%;
  background: linear-gradient(135deg, #13f287, #0ff);
  display: flex; align-items: center; justify-content: center;
  font-size: 3.3rem; color: #fff9;
  font-weight: 900;
  letter-spacing: 0.04em;
}
.avatar-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(120deg, #13f28733, #0ff66);
  display: flex; align-items: center; justify-content: center;
  opacity: 0; transition: opacity 0.3s;
  color: #fff; font-size: 1.6rem;
  z-index: 2;
  font-weight: 900;
}
.profile-avatar:hover .avatar-overlay { opacity: 1; }

.profile-status {
  position: absolute; bottom: 10px; right: 10px;
}
.status-indicator {
  width: 22px; height: 22px;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 0 8px #13f28777;
  background: #fff3;
}
.status-indicator.active {
  background: #13f287;
  box-shadow: 0 0 18px #13f28799, 0 0 8px #0ff2;
}

.profile-info {
  flex: 1;
  min-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}
.profile-name {
  font-size: 2.85rem;
  font-weight: 900;
  margin-bottom: 0.2rem;
  text-shadow: 0 2px 18px #0ff7, 0 4px 14px #fff5;
  background: linear-gradient(90deg, #fff 70%, #0ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.01em;
}
.profile-role {
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 1.22rem;
  color: #fff;
  margin-bottom: 0.5rem;
  font-weight: 700;
  opacity: 0.93;
}
.profile-location {
  display: flex; align-items: center; gap: 0.5rem;
  color: #0ff;
  margin-bottom: 1.7rem;
  font-size: 1.09rem;
  opacity: 0.85;
}
.profile-actions {
  display: flex; gap: 1.2rem; flex-wrap: wrap;
}
.btn-profile-action {
  padding: 14px 32px;
  border-radius: 40px;
  border: 2.5px solid #0ff4;
  font-weight: 900;
  font-size: 1.05rem;
  text-decoration: none;
  display: flex; align-items: center; gap: 0.6rem;
  cursor: pointer;
  transition: all 0.18s;
  background: linear-gradient(90deg, #13f287 60%, #0ff 100%);
  color: #181e3a;
  box-shadow: 0 0 12px #0ff3;
  letter-spacing: 0.01em;
}
.btn-profile-action.primary {
  background: linear-gradient(90deg, rgba(48, 159, 159, 1) 60%, #0f5332ff 100%);
  border-color: #13f287;
  color: #181e3a;
}
.btn-profile-action.primary:hover {
  background: #fff; color: #0ff;
  transform: translateY(-2px) scale(1.03);
  box-shadow: 0 0 24px #0ff5;
}
.btn-profile-action.secondary {
  background: #181e3a;
  color: #0ff;
  border-color: #0ff3;
}
.btn-profile-action.secondary:hover {
  background: #0ff2;
  color: #181e3a;
  transform: translateY(-2px) scale(1.03);
}

/* --- PROFILE STATS --- */
.profile-stats {
  display: flex; gap: 1.3rem; flex-wrap: wrap;
  margin-top: 2.1rem;
}
.stat-card {
  background: linear-gradient(90deg, #fff3 0%, #0ff2 100%);
  backdrop-filter: blur(20px);
  border-radius: 18px;
  padding: 1.7rem 2.2rem;
  text-align: center;
  min-width: 136px;
  color: #fff;
  box-shadow: 0 0 16px #0ff2;
  transition: all 0.2s;
  border: 2.5px solid #0ff4;
  position: relative;
}
.stat-card:hover {
  transform: translateY(-10px) scale(1.05);
  background: linear-gradient(90deg, #13f287 0%, #0ff 100%);
  box-shadow: 0 0 38px #0ff8;
}
.stat-value {
  font-size: 2.25rem;
  font-weight: 900;
  margin-bottom: 0.31rem;
  text-shadow: 0 0 12px #13f28766;
}
.stat-label {
  font-size: 1.02rem;
  color: #fff;
  margin-bottom: 0.25rem;
  opacity: 0.82;
  font-weight: 800;
  letter-spacing: 0.01em;
}
.stat-icon {
  position: absolute; top: 1rem; right: 1rem;
  opacity: 0.3;
  font-size: 1.3rem;
}

/* --- PROFILE SIDEBAR --- */
.profile-sidebar {
  position: sticky;
  top: 120px;
}
.sidebar-section {
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 19px;
  padding: 1.7rem;
  margin-bottom: 2.1rem;
  box-shadow: 0 4px 22px #0ff2;
  border: 2.5px solid #0ff3;
}
.section-title {
  font-size: 0.98rem;
  font-weight: 900;
  color: #0ff;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  margin-bottom: 1.1rem;
  text-shadow: 0 0 4px #0ff8;
}
.profile-nav {
  display: flex; flex-direction: column; gap: 0.6rem;
}
.nav-item {
  display: flex; align-items: center;
  padding: 1.1rem 1.1rem 1.1rem 0.8rem;
  border-radius: 14px;
  color: #fff;
  text-decoration: none;
  transition: all 0.18s;
  cursor: pointer;
  font-weight: 900;
  font-size: 1.03rem;
  background: transparent;
  letter-spacing: 0.01em;
}
.nav-item:hover {
  background: #0ff2;
  color: #181e3a;
  transform: translateX(7px) scale(1.03);
}
.nav-item.active {
  background: linear-gradient(90deg, #0ff 30%, #13f287 100%);
  color: #181e3a;
  font-weight: 900;
  box-shadow: 0 0 18px #0ff8;
}
.nav-item.active .nav-icon {
  background: #fff3;
  color: #0ff;
}
.nav-icon {
  width: 42px; height: 42px; border-radius: 11px;
  display: flex; align-items: center; justify-content: center;
  margin-right: 1.1rem; font-size: 1.21rem;
  background: #0ff2;
  color: #fff;
  transition: all 0.2s;
}
.nav-badge {
  background: #0ff;
  color: #181e3a;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.82rem;
  font-weight: 900;
  margin-left: auto;
  margin-right: 0.7rem;
  letter-spacing: 0.01em;
  box-shadow: 0 0 8px #0ff6;
}
.nav-item.active .nav-badge {
  background: #fff3;
  color: #0ff;
}
.nav-arrow {
  margin-left: auto;
  transition: transform 0.3s;
}
.nav-item.active .nav-arrow {
  transform: rotate(90deg);
}
.quick-actions {
  display: flex; flex-direction: column; gap: 1.2rem;
}
.quick-action {
  display: flex; align-items: center; padding: 1.1rem;
  border-radius: 14px;
  background: #181e3a;
  text-decoration: none;
  transition: all 0.18s;
  color: #0ff;
  font-weight: 900;
  letter-spacing: 0.01em;
  box-shadow: 0 0 12px #0ff2;
}
.quick-action:hover {
  background: #0ff2;
  transform: translateY(-2px) scale(1.03);
  color: #181e3a;
}
.action-icon {
  width: 52px; height: 52px; border-radius: 15px;
  display: flex; align-items: center; justify-content: center;
  margin-right: 1.1rem; font-size: 1.41rem; color: #fff;
  box-shadow: 0 0 8px #0ff6;
}
.action-icon.create { background: linear-gradient(135deg, #13f287, #0ff);}
.action-icon.browse { background: linear-gradient(135deg, #0ff, #13f287);}
.action-icon.groups { background: linear-gradient(135deg, #8b5cf6, #0ff);}
.action-content { display: flex; flex-direction: column;}
.action-title { font-weight: 900; color: #0ff; margin-bottom: 0.22rem;}
.action-subtitle { font-size: 0.92rem; color: #13f287; opacity: 0.83; }

/* --- CONTENT CARDS --- */
.content-card {
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 19px;
  box-shadow: 0 4px 22px #0ff2;
  margin-bottom: 2.3rem;
  overflow: hidden;
  border: 2.5px solid #0ff4;
}
.card-header {
  padding: 1.7rem 2.3rem;
  border-bottom: 2px solid #0ff2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(90deg, #0ff2 10%, #13f28722 100%);
}
.card-title {
  display: flex; align-items: center; gap: 0.95rem;
  font-size: 1.35rem;
  font-weight: 900;
  color: #0ff;
  margin: 0;
  letter-spacing: 0.01em;
  text-shadow: 0 0 6px #13f28799;
}
.view-all-link {
  color: #13f287;
  text-decoration: underline;
  font-weight: 900;
  font-size: 1.01rem;
  transition: color 0.18s;
}
.view-all-link:hover { color: #0ff; }
.card-content {
  padding: 2.3rem 2.3rem;
  color: #fff;
}

/* --- PROFILE SUMMARY --- */
.profile-summary { display: flex; flex-direction: column; gap: 2.3rem; }
.summary-section h6 { color: #0ff; font-weight: 900; margin-bottom: 1.1rem; }
.bio-text { color: #fff; line-height: 1.7; font-size: 1.13rem; opacity: .89; }
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(265px, 1fr));
  gap: 1.5rem;
}
.info-item {
  display: flex; align-items: center; padding: 1.3rem;
  background: #0ff2; border-radius: 14px;
  box-shadow: 0 0 8px #0ff3;
}
.info-icon {
  width: 44px; height: 44px; border-radius: 13px;
  background: linear-gradient(135deg, #13f287, #0ff);
  color: #fff; display: flex; align-items: center; justify-content: center;
  margin-right: 1.2rem; font-size: 1.25rem;
  box-shadow: 0 0 8px #0ff6;
}
.info-content { display: flex; flex-direction: column;}
.info-label { font-size: 1.01rem; color: #0ff; margin-bottom: 0.19rem; font-weight: 900;}
.info-value { font-weight: 900; color: #fff; font-size: 1.09rem; }

/* --- ACTIVITY TIMELINE --- */
.activity-timeline { position: relative; }
.timeline-item {
  display: flex; position: relative; padding-bottom: 2.2rem;
}
.timeline-item:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 22px; top: 50px; bottom: -10px; width: 2.5px;
  background: #0ff4;
  box-shadow: 0 0 6px #0ff3;
}
.timeline-marker {
  width: 44px; height: 44px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  margin-right: 1.7rem; color: #fff; font-size: 1.13rem;
  position: relative; z-index: 1; box-shadow: 0 0 8px #0ff4;
}
.timeline-marker.organized { background: linear-gradient(135deg, #13f287, #0ff);}
.timeline-marker.joined { background: linear-gradient(135deg, #0ff, #13f287);}
.timeline-content { flex: 1; }
.activity-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 0.5rem;
}
.activity-title { font-weight: 900; color: #0ff; margin: 0; }
.activity-time { font-size: 0.95rem; color: #13f287; font-weight: 900; }
.activity-description { color: #fff; margin-bottom: 1rem; line-height: 1.55; opacity: 0.89;}
.activity-meta {
  display: flex; align-items: center; gap: 1.2rem; flex-wrap: wrap;
}
.meta-item {
  display: flex; align-items: center; gap: 0.25rem;
  font-size: 1.01rem; color: #0ff;
  font-weight: 900;
}
.status-badge {
  padding: 5px 13px;
  border-radius: 20px;
  font-size: 0.83rem;
  font-weight: 900;
  text-transform: uppercase;
  background: #0ff2; color: #181e3a;
  letter-spacing: 0.04em;
  box-shadow: 0 0 6px #0ff2;
}
.status-badge.full { background: #ff2d661a; color: #ff2d66;}
.status-badge.cancelled { background: #ff2d6617; color: #ff2d66;}

/* --- FILTER TABS --- */
.filter-tabs { display: flex; gap: 0.8rem; margin-top: 1.3rem;}
.filter-tab {
  padding: 10px 22px;
  border: 2.5px solid #0ff3;
  background: #181e3a;
  color: #0ff;
  border-radius: 22px;
  font-weight: 900;
  cursor: pointer;
  transition: all 0.18s;
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 1.01rem;
  letter-spacing: 0.01em;
  box-shadow: 0 0 8px #0ff2;
}
.filter-tab:hover {
  background: #0ff2;
  color: #181e3a;
  border-color: #13f287;
}
.filter-tab.active {
  background: linear-gradient(90deg, #13f287 60%, #0ff 100%);
  border-color: #0ff;
  color: #181e3a;
  box-shadow: 0 0 16px #0ff5;
}
.count {
  background: #181e3a;
  color: #0ff;
  padding: 2px 9px;
  border-radius: 13px;
  font-size: 0.85rem;
  font-weight: 900;
  margin-left: 0.5rem;
  letter-spacing: 0.01em;
}

/* --- LOADING & EMPTY STATES --- */
.loading-state, .empty-state {
  text-align: center;
  padding: 3.3rem;
  color: #fff;
}
.spinner {
  width: 41px; height: 41px;
  border: 4px solid #0ff2;
  border-top: 4px solid #13f287;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 1.2rem;
  box-shadow: 0 0 8px #0ff3;
}
@keyframes spin { to { transform: rotate(360deg); } }
.empty-icon {
  font-size: 4.4rem; color: #0ff9;
  margin-bottom: 1.3rem; text-shadow: 0 0 8px #0ff4;
}
.empty-state h6 { color: #0ff; margin-bottom: 0.7rem; font-weight: 900; }
.empty-state p { margin-bottom: 1.7rem; color: #fff; opacity: 0.8; }

/* --- MATCH CARDS --- */
.matches-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(370px, 1fr));
  gap: 1.7rem;
}
.match-card-modern {
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border: 2px solid #0ff3;
  border-radius: 18px;
  overflow: hidden;
  transition: all 0.2s;
  box-shadow: 0 0 16px #0ff2;
}
.match-card-modern:hover {
  transform: translateY(-10px) scale(1.05);
  box-shadow: 0 12px 40px #0ff6;
}
.match-header {
  padding: 1.1rem 1.7rem;
  background: #0ff2;
  display: flex; align-items: center; justify-content: space-between;
}
.match-status {
  padding: 5px 15px;
  border-radius: 22px;
  font-size: 0.83rem;
  font-weight: 900;
  text-transform: uppercase;
  background: #13f28722;
  color: #13f287;
  letter-spacing: 0.04em;
  box-shadow: 0 0 6px #13f28744;
}
.match-status.full { background: #ff2d661a; color: #ff2d66;}
.match-role {
  display: flex; align-items: center; gap: 0.25rem;
  font-size: 0.83rem; color: #0ff; font-weight: 900;
}
.match-content { padding: 1.7rem; color: #fff; }
.match-title { font-weight: 900; color: #0ff; margin-bottom: 0.6rem; }
.match-description { color: #fff; font-size: 1.02rem; margin-bottom: 1.1rem; line-height: 1.6; opacity: 0.85;}
.match-details { display: flex; flex-direction: column; gap: 0.6rem; margin-bottom: 1.1rem;}
.detail-item { display: flex; align-items: center; gap: 0.5rem; font-size: 1.02rem; color: #fff;}
.match-progress { display: flex; align-items: center; gap: 1.2rem; margin-bottom: 1.1rem;}
.progress-bar {
  flex: 1; height: 9px; background: #181e3a;
  border-radius: 5px; overflow: hidden; box-shadow: 0 0 6px #0ff3;
}
.progress-fill {
  height: 100%; background: linear-gradient(90deg, #13f287 60%, #0ff 100%);
  transition: width 0.3s;
}
.progress-text { font-size: 0.85rem; color: #0ff; font-weight: 900;}
.match-actions {
  padding: 1.1rem 1.7rem;
  background: #0ff2;
  display: flex; gap: 1.1rem;
}
.btn-action {
  padding: 10px 24px;
  border-radius: 10px;
  font-size: 1.01rem;
  font-weight: 900;
  text-decoration: none;
  display: flex; align-items: center; gap: 0.6rem;
  transition: all 0.18s;
  border: none;
  cursor: pointer;
  background: linear-gradient(90deg, #0ff 60%, #13f287 100%);
  color: #181e3a;
  box-shadow: 0 0 8px #0ff4;
}
.btn-action.primary:hover { background: linear-gradient(90deg, #13f287 60%, #0ff 100%); color: #0ff;}
.btn-action.secondary {
  background: #181e3a;
  color: #0ff;
  border: 2px solid #0ff3;
}
.btn-action.secondary:hover {
  background: #13f28722;
  color: #181e3a;
}

/* --- ACHIEVEMENTS --- */
.achievements-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 1.7rem;
}
.achievement-card {
  padding: 1.7rem;
  border: 2.5px solid #0ff3;
  border-radius: 17px;
  display: flex; align-items: center; gap: 1.3rem;
  transition: all 0.18s;
  position: relative; overflow: hidden;
  background: #0ff2;
  color: #181e3a;
  box-shadow: 0 0 8px #0ff2;
}
.achievement-card.earned {
  border-color: #13f287;
  background: linear-gradient(90deg, #13f287 13%, #0ff 100%);
  color: #fff;
  box-shadow: 0 0 18px #13f28744;
}
.achievement-icon {
  width: 64px; height: 64px; border-radius: 50%;
  background: linear-gradient(135deg, #13f287, #0ff);
  display: flex; align-items: center; justify-content: center;
  font-size: 2.1rem; color: #fff;
  box-shadow: 0 0 14px #0ff5;
}
.achievement-content { flex: 1;}
.achievement-content h6 { font-weight: 900; color: #0ff; margin-bottom: 0.22rem;}
.achievement-content p { color: #fff; font-size: 1.01rem; margin-bottom: 0.39rem; }
.achievement-progress { font-size: 0.92rem; color: #0ff; }
.achievement-status { color: #13f287; font-size: 1.31rem; }

/* --- FORMS --- */
.settings-form { max-width: 640px; }
.form-row {
  display: grid; grid-template-columns: 1fr 1fr; gap: 1.7rem; margin-bottom: 1.7rem;
}
.form-group { margin-bottom: 1.5rem; }
.form-label { display: block; font-weight: 900; color: #0ff; margin-bottom: 0.5rem; font-size: 1.01rem; }
.input-wrapper { position: relative;}
.input-wrapper i {
  position: absolute; left: 1.1rem; top: 50%; transform: translateY(-50%);
  color: #0ff; z-index: 1;
}
.form-input, .form-textarea {
  width: 100%; padding: 13px 18px 13px 3.3rem;
  border: 2.5px solid #0ff3; border-radius: 12px; font-size: 1.01rem;
  background: #181e3a; color: #13f287; font-weight: 900;
  box-shadow: 0 0 5px #0ff2;
  transition: all 0.18s;
}
.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #13f287;
  box-shadow: 0 0 0 5px #13f28744;
  background: #10162a;
  color: #fff;
}
.form-input.error, .form-textarea.error { border-color: #ff2d66; }
.form-textarea { resize: vertical; min-height: 110px; }
.error-message { color: #ff2d66; font-size: 1.01rem; margin-top: 0.6rem; font-weight: 900;}
.alert {
  padding: 1.1rem; border-radius: 14px; margin-bottom: 1.4rem;
  display: flex; align-items: center; gap: 0.7rem; font-weight: 900;
}
.alert.success {
  background: #13f28722;
  color: #13f287;
  border: 2.5px solid #13f287;
  box-shadow: 0 0 10px #13f28788;
}
.alert.error {
  background: #ff2d6618;
  color: #ff2d66;
  border: 2.5px solid #ff2d66;
  box-shadow: 0 0 10px #ff2d6688;
}
.form-actions {
  display: flex; gap: 1.2rem; padding-top: 1.2rem;
}
.btn-primary, .btn-secondary, .btn-warning {
  padding: 13px 28px; border-radius: 10px; font-weight: 900;
  border: none; cursor: pointer; display: flex; align-items: center; gap: 0.6rem;
  transition: all 0.18s; text-decoration: none; font-size: 1.01rem;
}
.btn-primary { background: linear-gradient(135deg, #13f287, #0ff 100%); color: #181e3a;}
.btn-primary:hover:not(:disabled) { transform: translateY(-2px) scale(1.03); box-shadow: 0 8px 25px #13f28777; }
.btn-secondary { background: #181e3a; color: #0ff; border: 2px solid #13f287; }
.btn-secondary:hover { background: #13f28722; color: #181e3a;}
.btn-warning {
  background: linear-gradient(135deg, #ff2d66, #0ff 100%);
  color: #fff;
}
.btn-warning:hover:not(:disabled) {
  transform: translateY(-2px) scale(1.03);
  box-shadow: 0 8px 25px #ff2d6688;
}
.btn-primary:disabled, .btn-warning:disabled {
  opacity: 0.6; transform: none; cursor: not-allowed;
}
.spinner-sm {
  width: 17px; height: 17px;
  border: 2.5px solid transparent;
  border-top: 2.5px solid #13f287;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

/* --- RESPONSIVE --- */
@media (max-width: 900px) {
  .profile-header-content, .profile-stats, .profile-actions { flex-direction: column; text-align: center; gap: 1.4rem;}
  .profile-info { align-items: center; }
  .profile-name { font-size: 2.1rem; }
  .form-row, .info-grid, .matches-grid, .achievements-grid { grid-template-columns: 1fr; }
  .form-actions { flex-direction: column; }
  .profile-sidebar { position: static; }
}
@media (max-width: 550px) {
  .profile-header-content { padding: 2rem 0;}
  .profile-avatar { width: 90px; height: 90px;}
  .profile-name { font-size: 1.2rem;}
  .stat-card { min-width: 90px; padding: 0.9rem; }
  .sidebar-section { padding: 1rem;}
  .card-content { padding: 1.1rem; }
}
  `]
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;
  activeTab = 'overview';
  matchFilter = 'all';

  userStats = {
    matchesOrganized: 0,
    matchesJoined: 0,
    totalMatches: 0,
    activeMatches: 0
  };

  recentMatches: ExtendedMatch[] = [];
  filteredMatches: ExtendedMatch[] = [];
  allMatches: ExtendedMatch[] = [];

  isLoadingMatches = false;
  isUpdating = false;
  isChangingPassword = false;

  profileData = {
    username: '',
    email: ''
  };

  passwordData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  profileForm: FormGroup;
  passwordForm: FormGroup;

  errorMessage = '';
  successMessage = '';
  passwordError = '';
  passwordSuccess = '';
  lastActivity: Date = new Date();

  constructor(
    private authService: AuthService,
    private matchService: MatchService,
    private userService: UserService,
    private fb: FormBuilder
  ) {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      bio: [''],
      location: ['']
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    });
  }

  ngOnInit() {
    this.loadUserProfile();
    this.loadUserMatches();
  }

  loadUserProfile() {
    this.userService.getUserProfile().subscribe({
      next: (user) => {
        this.currentUser = user;
        this.profileForm.patchValue({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || '',
          phone: user.phone || '',
          bio: user.bio || '',
          location: user.location || ''
        });
        this.profileData = {
          username: user.username || '',
          email: user.email || ''
        };
      },
      error: (error) => {
        console.error('Error loading user profile:', error);
        // Fallback to auth service user
        this.currentUser = this.authService.getCurrentUser();
        if (this.currentUser) {
          this.profileData = {
            username: this.currentUser.username || '',
            email: this.currentUser.email || ''
          };
        }
      }
    });
  }

  loadUserMatches() {
    this.isLoadingMatches = true;

    // Load organized matches
    this.matchService.getOrganizedMatches().subscribe({
      next: (organizedMatches) => {
        const joinedMatchesObs = this.matchService.getMyMatches();

        joinedMatchesObs.subscribe({
          next: (joinedMatches) => {
            // Combine and deduplicate matches
            const allMatchIds = new Set();
            this.allMatches = [];

            organizedMatches.forEach(match => {
              if (!allMatchIds.has(match.id)) {
                allMatchIds.add(match.id);
                this.allMatches.push({ ...match, isOrganizer: true });
              }
            });

            joinedMatches.forEach(match => {
              if (!allMatchIds.has(match.id)) {
                allMatchIds.add(match.id);
                this.allMatches.push({ ...match, isOrganizer: false });
              }
            });

            // Calculate stats
            this.userStats = {
              matchesOrganized: organizedMatches.length,
              matchesJoined: joinedMatches.length,
              totalMatches: this.allMatches.length,
              activeMatches: this.allMatches.filter(m => m.status === 'OPEN').length
            };

            // Set recent matches (sorted by creation date)
            this.recentMatches = [...this.allMatches]
              .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

            this.filterMatches();
            this.isLoadingMatches = false;
          },
          error: (error) => {
            console.error('Error loading joined matches:', error);
            this.isLoadingMatches = false;
          }
        });
      },
      error: (error) => {
        console.error('Error loading organized matches:', error);
        this.isLoadingMatches = false;
      }
    });
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
    this.clearMessages();
  }

  setMatchFilter(filter: string) {
    this.matchFilter = filter;
    this.filterMatches();
  }

  filterMatches() {
    switch (this.matchFilter) {
      case 'organized':
        this.filteredMatches = this.allMatches.filter(m => this.isMatchOrganizer(m));
        break;
      case 'joined':
        this.filteredMatches = this.allMatches.filter(m => !this.isMatchOrganizer(m));
        break;
      default:
        this.filteredMatches = this.allMatches;
    }
  }

  getEmptyStateText(): string {
    switch (this.matchFilter) {
      case 'organized': return 'organized';
      case 'joined': return 'joined';
      default: return 'participated in';
    }
  }

  getActivityTypeClass(match: ExtendedMatch): string {
    return this.isMatchOrganizer(match) ? 'organized' : 'joined';
  }

  getActivityIcon(match: ExtendedMatch): string {
    return this.isMatchOrganizer(match) ? 'bi bi-calendar-plus' : 'bi bi-people';
  }

  getActivityDescription(match: ExtendedMatch): string {
    if (this.isMatchOrganizer(match)) {
      return `You organized this match for ${match.maxParticipants} players`;
    } else {
      return `You joined this match with ${match.currentParticipants - 1} other players`;
    }
  }

  getRelativeTime(date: string | Date | undefined): string {
    if (!date) return 'Unknown';

    const now = new Date();
    const past = new Date(date);
    const diffMs = now.getTime() - past.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffDays > 7) {
      return this.formatDate(date);
    } else if (diffDays > 0) {
      return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
    } else {
      return 'Just now';
    }
  }

  getStatusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'OPEN': return 'open';
      case 'FULL': return 'full';
      case 'CANCELLED': return 'cancelled';
      default: return 'open';
    }
  }

  isMatchOrganizer(match: ExtendedMatch): boolean {
    return !!(this.currentUser && match.organizerId === this.currentUser.id);
  }

  updateProfile() {
    if (this.profileForm.invalid) {
      this.errorMessage = 'Please fill in all required fields correctly.';
      return;
    }

    this.isUpdating = true;
    this.clearMessages();

    const profileData: UserProfileRequest = this.profileForm.value;

    this.userService.updateUserProfile(profileData).subscribe({
      next: (updatedUser) => {
        this.currentUser = updatedUser;
        this.successMessage = 'Profile updated successfully!';
        this.isUpdating = false;

        // Clear success message after 3 seconds
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Error updating profile. Please try again.';
        this.isUpdating = false;
      }
    });
  }

  changePassword() {
    if (this.passwordForm.invalid) {
      this.passwordError = 'Please fill in all required fields correctly.';
      return;
    }

    const formValues = this.passwordForm.value;
    if (formValues.newPassword !== formValues.confirmPassword) {
      this.passwordError = 'New password and confirm password do not match.';
      return;
    }

    this.isChangingPassword = true;
    this.passwordError = '';
    this.passwordSuccess = '';

    const passwordData: ChangePasswordRequest = {
      currentPassword: formValues.currentPassword,
      newPassword: formValues.newPassword,
      confirmPassword: formValues.confirmPassword
    };

    this.userService.changePassword(passwordData).subscribe({
      next: () => {
        this.passwordSuccess = 'Password changed successfully!';
        this.isChangingPassword = false;
        this.passwordForm.reset();

        // Clear success message after 3 seconds
        setTimeout(() => {
          this.passwordSuccess = '';
        }, 3000);
      },
      error: (error) => {
        this.passwordError = error.error?.message || 'Error changing password. Please try again.';
        this.isChangingPassword = false;
      }
    });
  }

  resetForm() {
    if (this.currentUser) {
      this.profileData = {
        username: this.currentUser.username || '',
        email: this.currentUser.email || ''
      };
    }
    this.clearMessages();
  }

  clearMessages() {
    this.errorMessage = '';
    this.successMessage = '';
    this.passwordError = '';
    this.passwordSuccess = '';
  }

  formatDate(date: string | Date | undefined): string {
    if (!date) return 'N/A';

    try {
      const dateObj = new Date(date);
      if (isNaN(dateObj.getTime())) return 'N/A';

      return dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'OPEN':
        return 'open';
      case 'FULL':
        return 'full';
      case 'CANCELLED':
        return 'cancelled';
      case 'COMPLETED':
        return 'completed';
      default:
        return 'open';
    }
  }
}

