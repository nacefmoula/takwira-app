import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { MatchGroupService } from '../../../services/match-group.service';
import { MatchService } from '../../../services/match.service';
import { AuthService } from '../../../services/auth.service';
import { MatchGroup } from '../../../models/match.model';
import { Match } from '../../../models/match.model';

@Component({
  selector: 'app-group-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Delete Confirmation Modal -->
    <div *ngIf="showDeleteConfirm" class="modal-backdrop">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title"><i class="bi bi-exclamation-triangle-fill text-danger"></i> Confirm Deletion</h5>
          </div>
          <div class="modal-body">
            <p>Are you sure you want to delete this group? This action cannot be undone.</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="cancelDeleteGroup()" [disabled]="isDeleting">Cancel</button>
            <button class="btn btn-danger" (click)="confirmDeleteGroup()" [disabled]="isDeleting">
              <span *ngIf="isDeleting" class="spinner-border spinner-border-sm me-2"></span>
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Hero Header -->
    <div class="group-hero" *ngIf="group">
      <div class="hero-background">
        <div class="hero-pattern"></div>
      </div>
      <div class="container">
        <div class="hero-content">
          <div class="hero-info">
            <div class="breadcrumb">
              <a routerLink="/groups" class="breadcrumb-link">
                <i class="bi bi-arrow-left"></i>
                Back to Groups
              </a>
            </div>
            <h1 class="group-title">{{ group.name }}</h1>
            <div class="group-status-hero">
              <i class="bi bi-people"></i>
              <span>{{ group.memberIds.length }} Members</span>
            </div>
          </div>
          <div class="hero-stats">
            <div class="stat-card">
              <div class="stat-icon">
                <i class="bi bi-people-fill"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ group.memberIds.length }}</div>
                <div class="stat-label">Members</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">
                <i class="bi bi-trophy"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ group.matchIds.length }}</div>
                <div class="stat-label">Matches</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">
                <i class="bi bi-geo-alt-fill"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ group.location }}</div>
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
        <div class="content-grid" *ngIf="group && !isLoading; else loadingTemplate">
          <!-- Group Details Card -->
          <div class="detail-card">
            <div class="card-header">
              <h2 class="card-title">
                <i class="bi bi-info-circle-fill"></i>
                Group Details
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
                    <p>{{ group.location }}</p>
                  </div>
                </div>
                <!-- Created By -->
                <div class="detail-item">
                  <div class="detail-icon organizer">
                    <i class="bi bi-person-badge-fill"></i>
                  </div>
                  <div class="detail-content">
                    <h6>Creator</h6>
                    <p class="primary-text">{{ group.creatorName }}</p>
                    <div class="organizer-badge" *ngIf="isUserCreator()">
                      <i class="bi bi-star-fill"></i>
                      <span>You</span>
                    </div>
                  </div>
                </div>
                <!-- Created Date -->
                <div class="detail-item">
                  <div class="detail-icon date">
                    <i class="bi bi-calendar-event"></i>
                  </div>
                  <div class="detail-content">
                    <h6>Created</h6>
                    <p class="primary-text">{{ formatDate(group.createdAt) }}</p>
                    <p class="secondary-text">Last updated: {{ formatDate(group.updatedAt) }}</p>
                  </div>
                </div>
              </div>
              <!-- Description -->
              <div class="description-section" *ngIf="group.description">
                <h6>
                  <i class="bi bi-chat-text-fill"></i>
                  Description
                </h6>
                <div class="description-content">
                  <p>{{ group.description }}</p>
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
                <!-- Join Group -->
                <button class="action-btn join"
                        *ngIf="authService.isLoggedIn() && !isUserMember() && !isUserCreator()"
                        (click)="joinGroup()"
                        [disabled]="isJoining">
                  <div class="btn-icon">
                    <div class="spinner" *ngIf="isJoining"></div>
                    <i class="bi bi-plus-circle-fill" *ngIf="!isJoining"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">{{ isJoining ? 'Joining...' : 'Join Group' }}</span>
                    <span class="btn-subtitle">Become a member</span>
                  </div>
                  <div class="btn-arrow">
                    <i class="bi bi-arrow-right"></i>
                  </div>
                </button>

                <!-- Leave Group -->
                <button class="action-btn leave"
                        *ngIf="authService.isLoggedIn() && isUserMember() && !isUserCreator()"
                        (click)="leaveGroup()"
                        [disabled]="isLeaving">
                  <div class="btn-icon">
                    <div class="spinner" *ngIf="isLeaving"></div>
                    <i class="bi bi-box-arrow-left" *ngIf="!isLeaving"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">{{ isLeaving ? 'Leaving...' : 'Leave Group' }}</span>
                    <span class="btn-subtitle">Cancel your membership</span>
                  </div>
                </button>

                <!-- Edit Group (Creator Only) -->
    <button class="action-btn edit"
      *ngIf="isUserCreator()"
      [routerLink]="['/create-group']"
      [queryParams]="{ groupId: group.id }">
                  <div class="btn-icon">
                    <i class="bi bi-pencil-square"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">Edit Group</span>
                    <span class="btn-subtitle">Modify group details</span>
                  </div>
                  <div class="btn-arrow">
                    <i class="bi bi-arrow-right"></i>
                  </div>
                </button>

                <!-- Delete Group (Creator Only) -->
                <button class="action-btn report" *ngIf="isUserCreator()" (click)="deleteGroup()">
                  <div class="btn-icon">
                    <i class="bi bi-trash-fill"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">Delete Group</span>
                    <span class="btn-subtitle">Permanently remove this group</span>
                  </div>
                </button>

                <!-- Create Match -->
                <button class="action-btn share"
                        *ngIf="isUserMember() || isUserCreator()"
                        routerLink="/create-match"
                        [queryParams]="{groupId: group.id}">
                  <div class="btn-icon">
                    <i class="bi bi-plus"></i>
                  </div>
                  <div class="btn-content">
                    <span class="btn-title">Create Match</span>
                    <span class="btn-subtitle">Organize a new match</span>
                  </div>
                  <div class="btn-arrow">
                    <i class="bi bi-arrow-right"></i>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- Members Card -->
          <div class="participants-card full-width">
            <div class="card-header">
              <h2 class="card-title">
                <i class="bi bi-people-fill"></i>
                Members ({{ group.memberIds.length }})
              </h2>
            </div>
            <div class="card-content">
              <div *ngIf="group.memberIds.length === 1" class="participants-empty">
                <div class="empty-icon">
                  <i class="bi bi-person-plus"></i>
                </div>
                <h4>Only the creator is in this group</h4>
                <p>Invite others to join your group!</p>
              </div>
              <div *ngIf="group.memberIds.length > 1" class="participants-grid">
                <div class="participant-card" *ngFor="let memberId of group.memberIds">
                  <div class="participant-avatar">
                    <div class="avatar-placeholder">
                      <i class="bi bi-person-fill"></i>
                    </div>
                  </div>
                  <div class="participant-info">
                    <h6 class="participant-name">{{ memberId === group.creatorId ? group.creatorName : 'Member ' + memberId.substring(0, 8) + '...' }}</h6>
                    <div class="participant-badges">
                      <span class="badge organizer" *ngIf="memberId === group.creatorId">
                        <i class="bi bi-crown-fill"></i>
                        Creator
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Group Matches Card -->
          <div class="detail-card full-width">
            <div class="card-header">
              <h2 class="card-title">
                <i class="bi bi-trophy"></i>
                Group Matches
              </h2>
            </div>
            <div class="card-content">
              <div *ngIf="isLoadingMatches" class="text-center py-3">
                <div class="spinner-border spinner-border-sm" role="status">
                  <span class="visually-hidden">Loading matches...</span>
                </div>
                <small class="ms-2">Loading matches...</small>
              </div>
              <div *ngIf="!isLoadingMatches && groupMatches.length > 0">
                <div class="row">
                  <div class="col-md-6 mb-3" *ngFor="let match of groupMatches">
                    <div class="card border">
                      <div class="card-body p-3">
                        <h6 class="card-title">{{ match.title }}</h6>
                        <p class="card-text text-muted small mb-2">
                          <i class="bi bi-geo-alt me-1"></i>{{ match.location }}
                        </p>
                        <p class="card-text text-muted small mb-2">
                          <i class="bi bi-calendar me-1"></i>{{ formatDateTime(match.matchDate) }}
                        </p>
                        <div class="d-flex justify-content-between align-items-center">
                          <span class="badge" [class]="getStatusBadgeClass(match.status)">
                            {{ match.status }}
                          </span>
                          <button class="btn btn-outline-primary btn-sm" [routerLink]="['/matches', match.id]">
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div *ngIf="!isLoadingMatches && groupMatches.length === 0" class="text-center py-4">
                <i class="bi bi-trophy display-4 text-muted"></i>
                <h6 class="mt-2">No matches yet</h6>
                <p class="text-muted">Be the first to create a match for this group!</p>
                <button
                  *ngIf="isUserMember() || isUserCreator()"
                  class="btn btn-primary"
                  routerLink="/create-match"
                  [queryParams]="{groupId: group.id}">
                  <i class="bi bi-plus me-1"></i>Create First Match
                </button>
              </div>
            </div>
          </div>
        </div>
        <ng-template #loadingTemplate>
          <div class="loading-container">
            <div class="loading-animation">
              <div class="football-bounce">
                <i class="bi bi-circle-fill"></i>
              </div>
              <h3>Loading Group Details...</h3>
              <p>Fetching all the information for this group</p>
            </div>
          </div>
        </ng-template>
        <div *ngIf="errorMessage" class="error-container">
          <div class="error-animation">
            <div class="error-icon">
              <i class="bi bi-exclamation-triangle"></i>
            </div>
          </div>
          <h3>Oops! Something went wrong</h3>
          <p>{{ errorMessage }}</p>
          <div class="error-actions">
            <button class="retry-btn" (click)="loadGroupDetails(group!.id)">
              <i class="bi bi-arrow-clockwise"></i>
              Try Again
            </button>
            <a routerLink="/groups" class="back-btn">
              <i class="bi bi-arrow-left"></i>
              Back to Groups
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
  display: block;
  min-height: 100vh;
  background: radial-gradient(ellipse 80% 70% at 60% 10%, #0e1120 80%, #0ff2 100%);
  font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
}

/* --- HERO SECTION (FUTURISTIC) --- */
.group-hero {
  position: relative;
  background: linear-gradient(120deg, #362f99ff 0%, rgba(18, 103, 103, 1) 100%);
  color: #fff;
  padding: 4.5rem 0 3.2rem 0;
  overflow: hidden;
  box-shadow: 0 12px 56px #0ff5;
}
.hero-background {
  position: absolute; inset: 0; opacity: 0.18;
}
.hero-pattern {
  width: 100%;
  height: 100%;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300"><defs><pattern id="hero-pattern" patternUnits="userSpaceOnUse" width="64" height="64"><circle cx="32" cy="32" r="2.5" fill="rgba(255,255,255,0.15)"/></pattern></defs><rect width="1000" height="300" fill="url(%23hero-pattern)"/></svg>');
}
.hero-content {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 4rem;
}
.hero-info {
  flex: 1;
}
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
.group-title {
  font-size: 3.2rem;
  font-weight: 900;
  margin-bottom: 1.2rem;
  text-shadow: 0 0 28px #0ff7, 0 4px 24px #fff5;
  letter-spacing: -0.01em;
  background: linear-gradient(90deg, #fff 70%, #0ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.group-status-hero {
  display: inline-flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.85rem 2rem;
  border-radius: 80px;
  font-weight: 800;
  font-size: 1.12rem;
  letter-spacing: 0.08em;
  border: 2.5px solid #fff8;
  background: linear-gradient(90deg, #fff4 0%, #13f28788 100%);
  color: #fff;
  box-shadow: 0 0 10px #13f28755;
  text-shadow: 0 0 8px #0ff7;
}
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
  margin-bottom: 0;
  color: #fff;
  box-shadow: 0 0 14px #0ff3;
}
.stat-card:hover {
  transform: translateY(-8px) scale(1.04);
  background: linear-gradient(90deg, #fff9 0%, #13f287 100%);
  box-shadow: 0 0 30px #0ff7;
}
.stat-icon {
  font-size: 2.3rem;
  margin-bottom: 1.1rem;
  opacity: 0.93;
  text-shadow: 0 0 10px #0ff5;
}
.stat-number {
  font-size: 2.1rem;
  font-weight: 900;
  margin-bottom: 0.5rem;
  color: #fff;
  text-shadow: 0 0 16px #0ff7;
}
.stat-label {
  font-size: 0.96rem;
  opacity: 0.81;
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
.full-width {
  grid-column: 1 / -1;
}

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
  width: 58px;
  height: 58px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.39rem;
  flex-shrink: 0;
  box-shadow: 0 0 12px #0ff5;
}
.detail-icon.location { background: linear-gradient(135deg, #13f287, #0ff);}
.detail-icon.date { background: linear-gradient(135deg, #0ff, #13f287);}
.detail-icon.organizer { background: linear-gradient(135deg, #8b5cf6, #0ff);}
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
  color: #fff;
  margin-bottom: 0.23rem;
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
  width: 54px;
  height: 54px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.35rem;
  background: #0ff3;
  color: #fff;
  transition: all 0.2s;
  flex-shrink: 0;
  box-shadow: 0 0 8px #0ff6;
}
.action-btn:hover .btn-icon {
  background: #fff;
  color: #0ff;
}
.btn-content { flex: 1;}
.btn-title {
  font-size: 1.14rem;
  font-weight: 800;
  display: block;
  margin-bottom: 0.16rem;
}
.btn-subtitle { font-size: 0.99rem; opacity: 0.7;}
.btn-arrow { font-size: 1.32rem; transition: transform 0.18s;}
.action-btn:hover .btn-arrow { transform: translateX(7px);}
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
  width: 100%;
  height: 100%;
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
.loading-container {
  display: flex; justify-content: center; align-items: center; min-height: 400px;
}
.loading-animation {
  text-align: center;
}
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
@keyframes bounce {
  0%,20%,50%,80%,100% { transform: translateY(0);}
  40% { transform: translateY(-30px);}
  60% { transform: translateY(-15px);}
}

/* --- ERROR --- */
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

/* --- MODAL --- */
.modal-backdrop {
  position: fixed; inset: 0;
  width: 100vw; height: 100vh;
  background: radial-gradient(ellipse 120% 90% at 60% 40%, #0ff7 40%, #181e3a 85%, #0b1020 100%);
  z-index: 2000;
  display: flex; align-items: center; justify-content: center;
  animation: fadeInBg 0.6s;
}
@keyframes fadeInBg { from { opacity: 0;} to { opacity: 1;} }
.modal-dialog {
  background: linear-gradient(135deg, #181e3a 70%, #13f287 100%);
  border-radius: 26px;
  box-shadow: 0 10px 54px #13f28744, 0 2px 30px #0ff6;
  max-width: 440px;
  width: 98vw;
  animation: fadeIn 0.3s;
  border: 2.5px solid #0ff3;
  overflow: hidden;
}
@keyframes fadeIn { from { opacity: 0; transform: scale(0.92);} to { opacity: 1; transform: scale(1);}}
.modal-content {
  padding: 2.2rem 2rem 1.7rem 2rem;
  border-radius: 26px;
  backdrop-filter: blur(12px) saturate(1.1);
  background: rgba(22,28,54,0.95);
  box-shadow: 0 0 22px #0ff2, 0 0 6px #13f28744;
}
.modal-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}
.modal-title {
  font-size: 1.35rem;
  font-weight: 900;
  color: #ff2d66;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  text-shadow: 0 0 12px #ff2d66;
}
.modal-body {
  font-size: 1.08rem;
  color: #fff;
  margin-bottom: 1.5rem;
}
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1.2rem;
}

/* --- RESPONSIVE --- */
@media (max-width: 900px) {
  .group-title { font-size: 2rem;}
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
  .group-hero { padding: 2.2rem 0;}
  .main-content { padding: 2.2rem 0;}
  .card-content { padding: 1.3rem;}
  .detail-item { padding: 1rem;}
  .action-btn { padding: 1.1rem;}
  .participant-card { padding: 1rem;}
}
  `]
})
export class GroupDetailComponent implements OnInit {
  group: MatchGroup | null = null;
  groupMatches: Match[] = [];
  isLoading = false;
  isLoadingMatches = false;
  isJoining = false;
  isLeaving = false;
  isDeleting = false;
  showDeleteConfirm = false;
  errorMessage = '';
  currentUserId: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private matchGroupService: MatchGroupService,
    private matchService: MatchService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.currentUserId = this.authService.getCurrentUser()?.id || null;
    this.route.params.subscribe(params => {
      const groupId = params['id'];
      if (groupId) {
        this.loadGroupDetails(groupId);
      }
    });
  }

  loadGroupDetails(groupId: string) {
    this.isLoading = true;
    this.errorMessage = '';

    this.matchGroupService.getGroupById(groupId).subscribe({
      next: (group) => {
        this.group = group;
        this.isLoading = false;
        this.loadGroupMatches();
      },
      error: (error) => {
        console.error('Error loading group:', error);
        this.errorMessage = 'Group not found or error loading group details.';
        this.isLoading = false;
      }
    });
  }

  loadGroupMatches() {
    if (!this.group) return;

    this.isLoadingMatches = true;
    this.matchService.getMatchesByGroup(this.group.id).subscribe({
      next: (matches: Match[]) => {
        this.groupMatches = matches;
        this.isLoadingMatches = false;
      },
      error: (error: any) => {
        console.error('Error loading group matches:', error);
        this.groupMatches = [];
        this.isLoadingMatches = false;
      }
    });
  }

  joinGroup() {
    if (!this.group) return;

    this.isJoining = true;
    this.matchGroupService.joinGroup(this.group.id).subscribe({
      next: () => {
        this.isJoining = false;
        this.loadGroupDetails(this.group!.id); // Refresh group data
      },
      error: (error) => {
        console.error('Error joining group:', error);
        this.errorMessage = 'Error joining group. Please try again.';
        this.isJoining = false;
      }
    });
  }

  leaveGroup() {
    if (!this.group || !confirm('Are you sure you want to leave this group?')) return;

    this.isLeaving = true;
    this.matchGroupService.leaveGroup(this.group.id).subscribe({
      next: () => {
        this.isLeaving = false;
        this.loadGroupDetails(this.group!.id); // Refresh group data
      },
      error: (error) => {
        console.error('Error leaving group:', error);
        this.errorMessage = 'Error leaving group. Please try again.';
        this.isLeaving = false;
      }
    });
  }

  deleteGroup() {
    this.showDeleteConfirm = true;
  }

  confirmDeleteGroup() {
    if (!this.group) return;
    this.isDeleting = true;
    this.matchGroupService.deleteGroup(this.group.id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.showDeleteConfirm = false;
        this.router.navigate(['/groups']);
      },
      error: (error) => {
        console.error('Error deleting group:', error);
        this.errorMessage = 'Error deleting group. Please try again.';
        this.isDeleting = false;
        this.showDeleteConfirm = false;
      }
    });
  }

  cancelDeleteGroup() {
    this.showDeleteConfirm = false;
  }

  isUserMember(): boolean {
    return this.currentUserId ? this.group?.memberIds.includes(this.currentUserId) || false : false;
  }

  isUserCreator(): boolean {
    return this.currentUserId === this.group?.creatorId;
  }

  getOtherMembers(): string[] {
    if (!this.group) return [];
    return this.group.memberIds.filter(id => id !== this.group!.creatorId);
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatDateTime(dateTime: Date | string): string {
    return new Date(dateTime).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'OPEN': return 'bg-success';
      case 'FULL': return 'bg-warning text-dark';
      case 'CANCELLED': return 'bg-danger';
      case 'COMPLETED': return 'bg-secondary';
      default: return 'bg-primary';
    }
  }
}

