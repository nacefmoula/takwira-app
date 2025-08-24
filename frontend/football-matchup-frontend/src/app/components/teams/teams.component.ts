import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TeamService, Team, TeamType, TeamVisibility, CreateTeamRequest, MemberRole } from '../../services/team.service';

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, DatePipe],
  template: `
    <div class="teams-container">
      <!-- Header -->
      <div class="teams-header">
        <div class="header-content">
          <h1>Team Management</h1>
          <p>Manage your teams, discover new ones, and build your football community</p>
        </div>
        <div class="header-actions">
          <button (click)="openModal()" class="btn btn-primary">
            <i class="bi bi-plus-circle"></i>
            Create Team
          </button>
        </div>
      </div>

      <!-- Enhanced Create Team Modal -->
      <div *ngIf="showCreateTeam"
           style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 2000; backdrop-filter: blur(4px);"
           (click)="closeModal()">
        <div style="background: white; padding: 35px; border-radius: 20px; max-width: 650px; width: 95%; box-shadow: 0 25px 50px rgba(0,0,0,0.25); max-height: 90vh; overflow-y: auto;"
             (click)="$event.stopPropagation()">
          <!-- Header -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; padding-bottom: 15px; border-bottom: 2px solid #f1f5f9;">
            <div>
              <h2 style="margin: 0; color: #1e293b; font-size: 24px; font-weight: 700;">Create New Team</h2>
              <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px;">Build your football community</p>
            </div>
            <button (click)="closeModal()"
                    style="background: #f1f5f9; border: none; width: 40px; height: 40px; border-radius: 50%; color: #64748b; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 20px; transition: all 0.2s;">
              ×
            </button>
          </div>

          <form (ngSubmit)="createTeam()" style="display: flex; flex-direction: column; gap: 20px;">
            <!-- Team Logo Section -->
            <div style="display: flex; flex-direction: column; align-items: center; gap: 15px; padding: 20px; background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border-radius: 15px; border: 2px dashed #cbd5e1;">
              <div style="width: 80px; height: 80px; border-radius: 50%; background: {{ newTeam.primaryColor || '#00B04F' }}; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 28px; box-shadow: 0 8px 25px rgba(0,0,0,0.15);">
                {{ newTeam.name ? newTeam.name.charAt(0).toUpperCase() : 'T' }}
              </div>
              <div style="text-align: center;">
                <h4 style="margin: 0; color: #1e293b; font-size: 16px;">Team Logo & Colors</h4>
                <p style="margin: 5px 0 0 0; color: #64748b; font-size: 13px;">Choose your team's visual identity</p>
              </div>
            </div>

            <!-- Basic Information Grid -->
            <div style="display: grid; grid-template-columns: 1fr; gap: 20px;">
              <div>
                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Team Name *</label>
                <input
                  type="text"
                  [(ngModel)]="newTeam.name"
                  name="teamName"
                  required
                  class="enhanced-input"
                  placeholder="Enter your team name">
              </div>

              <div>
                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Description</label>
                <textarea
                  [(ngModel)]="newTeam.description"
                  name="description"
                  class="enhanced-textarea"
                  placeholder="Tell us about your team..."></textarea>
              </div>
            </div>

            <!-- Team Colors -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
              <div>
                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Primary Color</label>
                <div style="display: flex; gap: 10px; align-items: center;">
                  <input
                    type="color"
                    [(ngModel)]="newTeam.primaryColor"
                    name="primaryColor"
                    style="width: 50px; height: 45px; border: 2px solid #e5e7eb; border-radius: 8px; cursor: pointer;">
                  <div style="flex: 1; padding: 12px; background: #f8fafc; border-radius: 8px; font-family: monospace; font-size: 13px; color: #64748b;">
                    {{ newTeam.primaryColor || '#00B04F' }}
                  </div>
                </div>
              </div>

              <div>
                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Secondary Color</label>
                <div style="display: flex; gap: 10px; align-items: center;">
                  <input
                    type="color"
                    [(ngModel)]="newTeam.secondaryColor"
                    name="secondaryColor"
                    style="width: 50px; height: 45px; border: 2px solid #e5e7eb; border-radius: 8px; cursor: pointer;">
                  <div style="flex: 1; padding: 12px; background: #f8fafc; border-radius: 8px; font-family: monospace; font-size: 13px; color: #64748b;">
                    {{ newTeam.secondaryColor || '#ffffff' }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Team Type and Visibility -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
              <div>
                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Team Type *</label>
                <select
                  [(ngModel)]="newTeam.type"
                  name="type"
                  required
                  class="enhanced-select">
                  <option value="">Select team type</option>
                  <option *ngFor="let type of teamTypes" [value]="type">
                    {{ getTypeDisplayName(type) }}
                  </option>
                </select>
              </div>

              <div>
                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Visibility *</label>
                <select
                  [(ngModel)]="newTeam.visibility"
                  name="visibility"
                  required
                  class="enhanced-select">
                  <option value="">Select visibility</option>
                  <option *ngFor="let visibility of teamVisibilities" [value]="visibility">
                    {{ getVisibilityDisplayName(visibility) }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Location and Formation -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
              <div>
                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Location</label>
                <input
                  type="text"
                  [(ngModel)]="newTeam.location"
                  name="location"
                  class="enhanced-input"
                  placeholder="Team location">
              </div>

              <div>
                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Preferred Formation</label>
                <select
                  [(ngModel)]="newTeam.preferredFormation"
                  name="preferredFormation"
                  class="enhanced-select">
                  <option value="">Select formation</option>
                  <option value="4-4-2">4-4-2 Classic</option>
                  <option value="4-3-3">4-3-3 Attacking</option>
                  <option value="3-5-2">3-5-2 Wing-back</option>
                  <option value="4-2-3-1">4-2-3-1 Modern</option>
                  <option value="3-4-3">3-4-3 High Press</option>
                  <option value="5-3-2">5-3-2 Defensive</option>
                  <option value="4-1-4-1">4-1-4-1 Diamond</option>
                  <option value="4-5-1">4-5-1 Counter</option>
                </select>
              </div>
            </div>

            <!-- Action Buttons -->
            <div style="display: flex; gap: 15px; margin-top: 25px; padding-top: 20px; border-top: 1px solid #f1f5f9;">
              <button type="button"
                      (click)="closeModal()"
                      class="btn-enhanced-hover"
                      style="flex: 1; padding: 16px; border: 2px solid #e5e7eb; border-radius: 12px; background: white; color: #6b7280; cursor: pointer; font-size: 15px; font-weight: 600; transition: all 0.2s;">
                Cancel
              </button>
              <button type="submit"
                      [disabled]="creating || !newTeam.name || !newTeam.type || !newTeam.visibility"
                      style="flex: 2; padding: 16px; border: none; border-radius: 12px; background: linear-gradient(135deg, #00B04F 0%, #008C3D 100%); color: white; cursor: pointer; font-size: 15px; font-weight: 600; transition: all 0.2s; box-shadow: 0 4px 15px rgba(0, 176, 79, 0.4);"
                      class="btn-enhanced-primary-hover"
                      [style.opacity]="creating || !newTeam.name || !newTeam.type || !newTeam.visibility ? '0.6' : '1'"
                      [style.cursor]="creating || !newTeam.name || !newTeam.type || !newTeam.visibility ? 'not-allowed' : 'pointer'">
                {{ creating ? 'Creating Team...' : 'Create Team' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Enhanced Add Member Modal -->
      <div *ngIf="showAddMember"
           style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 2000; backdrop-filter: blur(4px);"
           (click)="closeAddMemberModal()">
        <div style="background: white; padding: 35px; border-radius: 20px; max-width: 550px; width: 95%; box-shadow: 0 25px 50px rgba(0,0,0,0.25); max-height: 90vh; overflow-y: auto;"
             (click)="$event.stopPropagation()">
          <!-- Header -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; padding-bottom: 15px; border-bottom: 2px solid #f1f5f9;">
            <div>
              <h2 style="margin: 0; color: #1e293b; font-size: 24px; font-weight: 700;">Add Team Member</h2>
              <p style="margin: 5px 0 0 0; color: #64748b; font-size: 14px;">Invite a player to join your team</p>
            </div>
            <button (click)="closeAddMemberModal()"
                    style="background: #f1f5f9; border: none; width: 40px; height: 40px; border-radius: 50%; color: #64748b; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 20px; transition: all 0.2s;">
              ×
            </button>
          </div>

          <form (ngSubmit)="submitAddMember()" style="display: flex; flex-direction: column; gap: 20px;">
            <!-- Player Search Section -->
            <div style="padding: 20px; background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border-radius: 15px; border: 2px solid #e2e8f0;">
              <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px;">
                <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #00B04F 0%, #008C3D 100%); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; font-size: 20px;">
                  <i class="bi bi-person-plus-fill"></i>
                </div>
                <div>
                  <h4 style="margin: 0; color: #1e293b; font-size: 16px;">Player Information</h4>
                  <p style="margin: 0; color: #64748b; font-size: 13px;">Enter the player's username and position details</p>
                </div>
              </div>
            </div>

            <div>
              <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Player Username *</label>
              <input
                type="text"
                [(ngModel)]="memberUsername"
                name="memberUsername"
                required
                class="enhanced-input"
                placeholder="Enter player's username">
            </div>

            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px;">
              <div>
                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Playing Position</label>
                <select
                  [(ngModel)]="memberPosition"
                  name="memberPosition"
                  class="enhanced-select">
                  <option value="">Select position</option>
                  <option value="Goalkeeper">🥅 Goalkeeper</option>
                  <option value="Center Back">🛡️ Center Back</option>
                  <option value="Full Back">⚡ Full Back</option>
                  <option value="Wing Back">🏃 Wing Back</option>
                  <option value="Defensive Midfielder">🔒 Defensive Midfielder</option>
                  <option value="Central Midfielder">⚽ Central Midfielder</option>
                  <option value="Attacking Midfielder">🎯 Attacking Midfielder</option>
                  <option value="Winger">💨 Winger</option>
                  <option value="Striker">⚡ Striker</option>
                  <option value="Forward">🏆 Forward</option>
                </select>
              </div>

              <div>
                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151; font-size: 14px;">Jersey #</label>
                <input
                  type="number"
                  [(ngModel)]="memberJerseyNumber"
                  name="memberJerseyNumber"
                  min="1"
                  max="99"
                  class="enhanced-input"
                  placeholder="#">
              </div>
            </div>

            <!-- Action Buttons -->
            <div style="display: flex; gap: 15px; margin-top: 25px; padding-top: 20px; border-top: 1px solid #f1f5f9;">
              <button type="button"
                      (click)="closeAddMemberModal()"
                      class="btn-enhanced-hover"
                      style="flex: 1; padding: 16px; border: 2px solid #e5e7eb; border-radius: 12px; background: white; color: #6b7280; cursor: pointer; font-size: 15px; font-weight: 600; transition: all 0.2s;">
                Cancel
              </button>
              <button type="submit"
                      [disabled]="addingMember || !memberUsername"
                      class="btn-enhanced-primary-hover"
                      style="flex: 2; padding: 16px; border: none; border-radius: 12px; background: linear-gradient(135deg, #00B04F 0%, #008C3D 100%); color: white; cursor: pointer; font-size: 15px; font-weight: 600; transition: all 0.2s; box-shadow: 0 4px 15px rgba(0, 176, 79, 0.4);"
                      [style.opacity]="addingMember || !memberUsername ? '0.6' : '1'"
                      [style.cursor]="addingMember || !memberUsername ? 'not-allowed' : 'pointer'">
                {{ addingMember ? 'Adding Player...' : 'Add to Team' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Team Details Modal -->
      <div *ngIf="showTeamDetails && selectedTeamForDetails"
           style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 2000;"
           (click)="closeTeamDetails()">
        <div style="background: white; padding: 30px; border-radius: 12px; max-width: 500px; width: 90%; box-shadow: 0 10px 25px rgba(0,0,0,0.2); max-height: 80vh; overflow-y: auto;"
             (click)="$event.stopPropagation()">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2 style="margin: 0; color: #333;">Team Details</h2>
            <button (click)="closeTeamDetails()"
                    style="background: none; border: none; font-size: 24px; color: #666; cursor: pointer; padding: 5px;">
              ×
            </button>
          </div>

          <div style="display: flex; flex-direction: column; gap: 15px;">
            <div style="padding: 15px; background: #f8fafc; border-radius: 8px;">
              <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px;">
                <div style="width: 50px; height: 50px; border-radius: 50%; background: {{ selectedTeamForDetails.primaryColor || '#00B04F' }}; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 18px;">
                  {{ selectedTeamForDetails.name.charAt(0).toUpperCase() }}
                </div>
                <div>
                  <h3 style="margin: 0; color: #1e293b;">{{ selectedTeamForDetails.name }}</h3>
                  <p style="margin: 0; color: #64748b; font-size: 14px;" *ngIf="selectedTeamForDetails.description">{{ selectedTeamForDetails.description }}</p>
                </div>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-size: 14px;">
              <div style="padding: 12px; background: #f1f5f9; border-radius: 6px;">
                <strong style="color: #475569;">Type:</strong><br>
                <span style="color: #1e293b;">{{ getTypeDisplayName(selectedTeamForDetails.type) }}</span>
              </div>
              <div style="padding: 12px; background: #f1f5f9; border-radius: 6px;">
                <strong style="color: #475569;">Visibility:</strong><br>
                <span style="color: #1e293b;">{{ getVisibilityDisplayName(selectedTeamForDetails.visibility) }}</span>
              </div>
              <div style="padding: 12px; background: #f1f5f9; border-radius: 6px;">
                <strong style="color: #475569;">Members:</strong><br>
                <span style="color: #1e293b;">{{ selectedTeamForDetails.memberCount }}</span>
              </div>
              <div style="padding: 12px; background: #f1f5f9; border-radius: 6px;">
                <strong style="color: #475569;">Your Role:</strong><br>
                <span style="color: #1e293b;">{{ getRoleDisplayName(selectedTeamForDetails.userRole || '') }}</span>
              </div>
            </div>

            <div style="padding: 12px; background: #f1f5f9; border-radius: 6px;" *ngIf="selectedTeamForDetails.location">
              <strong style="color: #475569;">Location:</strong><br>
              <span style="color: #1e293b;">{{ selectedTeamForDetails.location }}</span>
            </div>

            <div style="padding: 12px; background: #f1f5f9; border-radius: 6px;" *ngIf="selectedTeamForDetails.preferredFormation">
              <strong style="color: #475569;">Preferred Formation:</strong><br>
              <span style="color: #1e293b; font-family: monospace; font-size: 16px; font-weight: 600;">{{ selectedTeamForDetails.preferredFormation }}</span>
            </div>

            <div style="padding: 15px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px;">
              <h4 style="margin: 0 0 10px 0; color: #15803d;">Team Status</h4>
              <div style="font-size: 14px; color: #166534;">
                <p style="margin: 5px 0;">Created: {{ selectedTeamForDetails.createdAt | date:'medium' }}</p>
                <p style="margin: 5px 0;">Status: {{ selectedTeamForDetails.active ? 'Active' : 'Inactive' }}</p>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; margin-top: 20px;">
            <button (click)="closeTeamDetails()"
                    style="padding: 12px 24px; border: 1px solid #ddd; border-radius: 6px; background: white; color: #666; cursor: pointer; font-size: 14px;">
              Close
            </button>
          </div>
        </div>
      </div>

      <!-- Team Members Modal -->
      <div *ngIf="showMembersModal && selectedTeamForMembers"
           style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 2000;"
           (click)="closeTeamMembersModal()">
        <div style="background: white; padding: 30px; border-radius: 12px; max-width: 600px; width: 90%; box-shadow: 0 10px 25px rgba(0,0,0,0.2); max-height: 80vh; overflow-y: auto;"
             (click)="$event.stopPropagation()">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2 style="margin: 0; color: #333;">Team Members - {{ selectedTeamForMembers.name }}</h2>
            <button (click)="closeTeamMembersModal()"
                    style="background: none; border: none; font-size: 24px; color: #666; cursor: pointer; padding: 5px;">
              ×
            </button>
          </div>

          <div style="display: flex; flex-direction: column; gap: 15px;">
            <div style="padding: 15px; background: #f8fafc; border-radius: 8px; text-align: center;">
              <h3 style="margin: 0; color: #1e293b;">{{ selectedTeamForMembers.memberCount }} Team Members</h3>
            </div>

            <div *ngIf="selectedTeamForMembers.members && selectedTeamForMembers.members.length > 0; else noMembers">
              <div *ngFor="let member of selectedTeamForMembers.members; let i = index"
                   style="padding: 15px; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: between; align-items: center;">
                  <div style="flex: 1;">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                      <div style="width: 40px; height: 40px; border-radius: 50%; background: #00B04F; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">
                        {{ member.username.charAt(0).toUpperCase() }}
                      </div>
                      <div>
                        <h4 style="margin: 0; color: #1e293b;">{{ member.username }}</h4>
                        <span style="background: {{ member.role === 'CAPTAIN' ? '#fef3c7' : '#f1f5f9' }};
                                     color: {{ member.role === 'CAPTAIN' ? '#92400e' : '#475569' }};
                                     padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 500;">
                          {{ getRoleDisplayName(member.role) }}
                        </span>
                      </div>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px; color: #64748b;">
                      <div *ngIf="member.position"><strong>Position:</strong> {{ member.position }}</div>
                      <div *ngIf="member.jerseyNumber"><strong>Jersey:</strong> #{{ member.jerseyNumber }}</div>
                      <div><strong>Status:</strong> {{ member.status }}</div>
                      <div><strong>Joined:</strong> {{ member.joinedAt | date:'shortDate' }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <ng-template #noMembers>
              <div style="padding: 40px; text-align: center; color: #64748b;">
                <p style="margin: 0;">No member details available.</p>
              </div>
            </ng-template>
          </div>

          <div style="display: flex; justify-content: flex-end; margin-top: 20px;">
            <button (click)="closeTeamMembersModal()"
                    style="padding: 12px 24px; border: 1px solid #ddd; border-radius: 6px; background: white; color: #666; cursor: pointer; font-size: 14px;">
              Close
            </button>
          </div>
        </div>
      </div>

      <!-- Messages -->
      <div *ngIf="errorMessage"
           style="background: #fef2f2; color: #dc2626; padding: 12px; border-radius: 6px; margin: 20px 0; border: 1px solid #fecaca;">
        {{ errorMessage }}
        <button (click)="errorMessage = ''"
                style="float: right; background: none; border: none; color: inherit; cursor: pointer;">×</button>
      </div>

      <div *ngIf="successMessage"
           style="background: #f0fdf4; color: #16a34a; padding: 12px; border-radius: 6px; margin: 20px 0; border: 1px solid #bbf7d0;">
        {{ successMessage }}
        <button (click)="successMessage = ''"
                style="float: right; background: none; border: none; color: inherit; cursor: pointer;">×</button>
      </div>

      <!-- Enhanced Loading State -->
      <div *ngIf="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <h3>Loading your teams...</h3>
        <p>Please wait while we fetch your team information</p>
      </div>

      <!-- Enhanced Empty State -->
      <div *ngIf="!loading && userTeams.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="bi bi-people"></i>
        </div>
        <h3>No teams found</h3>
        <p>You haven't created or joined any teams yet.</p>
        <p>Start building your football community by creating your first team!</p>
        <button (click)="openModal()" class="btn-enhanced btn-primary-enhanced">
          <i class="bi bi-plus-circle"></i>
          <span>Create Your First Team</span>
        </button>
      </div>

      <!-- Enhanced Teams Grid -->
      <div *ngIf="!loading && userTeams.length > 0 && !isManagementMode" class="teams-grid">
        <div *ngFor="let team of userTeams" class="team-card">
          <!-- Enhanced Team Header with gradient and logo -->
          <div class="team-header" [style.background]="'linear-gradient(135deg, ' + (team.primaryColor || '#00B04F') + ' 0%, ' + (team.secondaryColor || '#008C3D') + ' 100%)'">
            <div class="team-logo-section">
              <div class="team-logo" [style.background-color]="team.secondaryColor || '#ffffff'" [style.color]="team.primaryColor || '#00B04F'">
                {{ team.name.charAt(0).toUpperCase() }}
              </div>
              <div class="team-header-info">
                <h3 class="team-name-wide">{{ team.name }}</h3>
                <div class="team-type-badge">
                  <i class="bi bi-trophy-fill"></i>
                  {{ getTypeDisplayName(team.type) }}
                </div>
              </div>
            </div>
            <div class="team-stats-preview emphasized">
              <div class="stat-item">
                <span class="stat-number emphasized-member">{{ team.memberCount }}</span>
                <span class="stat-label">Members</span>
              </div>
            </div>
          </div>

          <!-- Enhanced Team Content -->
          <div class="team-content">
            <p *ngIf="team.description" class="team-description">{{ team.description }}</p>

            <!-- Team Information Grid -->
            <div class="team-info-grid">
              <div class="info-item" *ngIf="team.location">
                <div class="info-icon">
                  <i class="bi bi-geo-alt-fill"></i>
                </div>
                <div class="info-content">
                  <span class="info-label">Location</span>
                  <span class="info-value">{{ team.location }}</span>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">
                  <i class="bi bi-eye-fill"></i>
                </div>
                <div class="info-content">
                  <span class="info-label">Visibility</span>
                  <span class="info-value">{{ getVisibilityDisplayName(team.visibility) }}</span>
                </div>
              </div>

              <div class="info-item" *ngIf="team.preferredFormation">
                <div class="info-icon">
                  <i class="bi bi-diagram-3-fill"></i>
                </div>
                <div class="info-content">
                  <span class="info-label">Formation</span>
                  <span class="info-value">{{ team.preferredFormation }}</span>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">
                  <i class="bi bi-calendar-fill"></i>
                </div>
                <div class="info-content">
                  <span class="info-label">Created</span>
                  <span class="info-value">{{ team.createdAt | date:'shortDate' }}</span>
                </div>
              </div>
            </div>

            <!-- Role Badge (show only if userRole exists) -->
            <div class="team-role-section" *ngIf="team.userRole">
              <div class="role-badge-enhanced"
                   [class.captain]="team.userRole === 'CAPTAIN'"
                   [class.vice-captain]="team.userRole === 'VICE_CAPTAIN'"
                   [class.player]="team.userRole === 'PLAYER'">
                <i class="bi" [ngClass]="{
                  'bi-star-fill': team.userRole === 'CAPTAIN',
                  'bi-award-fill': team.userRole === 'VICE_CAPTAIN',
                  'bi-person-fill': team.userRole === 'PLAYER'
                }"></i>
                <span>{{ getRoleDisplayName(team.userRole) }}</span>
              </div>
            </div>
          </div>

          <!-- Enhanced Team Actions -->
          <div class="team-actions-enhanced">
            <button class="btn-enhanced btn-outline-enhanced" (click)="viewTeam(team.id)">
              <i class="bi bi-eye"></i>
              <span>View Details</span>
            </button>
            <button *ngIf="team.userRole === 'CAPTAIN'" class="btn-enhanced btn-primary-enhanced" (click)="manageTeam(team.id)">
              <i class="bi bi-gear"></i>
              <span>Manage</span>
            </button>
            <button *ngIf="team.userRole === 'CAPTAIN'" class="btn-enhanced btn-secondary-enhanced" (click)="addMember(team.id)">
              <i class="bi bi-person-plus"></i>
              <span>Add Member</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Inline Team Management Section -->
      <div *ngIf="isManagementMode && getSelectedTeam()" id="team-management-section" class="team-management-section">
        <!-- Back Button -->
        <div class="management-header">
          <button (click)="exitManagementMode()" class="btn-back">
            <i class="bi bi-arrow-left"></i>
            Back to Teams
          </button>
          <div class="management-title">
            <h2>Managing {{ getSelectedTeam()?.name }}</h2>
            <p>Comprehensive team management dashboard</p>
          </div>
        </div>

        <!-- Team Management Dashboard -->
        <div class="management-dashboard">
          <!-- Team Overview Card -->
          <div class="management-card team-overview-card">
            <div class="card-header" [style.background]="'linear-gradient(135deg, ' + (getSelectedTeam()?.primaryColor || '#00B04F') + ' 0%, ' + (getSelectedTeam()?.secondaryColor || '#008C3D') + ' 100%)'">
              <div class="team-logo-large" [style.background-color]="getSelectedTeam()?.secondaryColor || '#ffffff'" [style.color]="getSelectedTeam()?.primaryColor || '#00B04F'">
                {{ (getSelectedTeam()?.name || 'T').charAt(0).toUpperCase() }}
              </div>
              <div class="team-info-large">
                <h3>{{ getSelectedTeam()?.name }}</h3>
                <div class="team-badges">
                  <span class="badge">{{ getTypeDisplayName(getSelectedTeam()?.type || TeamType.CASUAL) }}</span>
                  <span class="badge">{{ getVisibilityDisplayName(getSelectedTeam()?.visibility || TeamVisibility.PUBLIC) }}</span>
                  <span class="badge">{{ getSelectedTeam()?.memberCount }} Members</span>
                </div>
              </div>
            </div>
            <div class="card-content">
              <p *ngIf="getSelectedTeam()?.description" class="team-description-large">
                {{ getSelectedTeam()?.description }}
              </p>
              <div class="team-stats-grid">
                <div class="stat-item">
                  <i class="bi bi-calendar-check"></i>
                  <div>
                    <span class="stat-label">Created</span>
                    <span class="stat-value">{{ getSelectedTeam()?.createdAt | date:'mediumDate' }}</span>
                  </div>
                </div>
                <div class="stat-item">
                  <i class="bi bi-geo-alt"></i>
                  <div>
                    <span class="stat-label">Location</span>
                    <span class="stat-value">{{ getSelectedTeam()?.location || 'Not specified' }}</span>
                  </div>
                </div>
                <div class="stat-item">
                  <i class="bi bi-diagram-3"></i>
                  <div>
                    <span class="stat-label">Formation</span>
                    <span class="stat-value">{{ getSelectedTeam()?.preferredFormation || 'Not set' }}</span>
                  </div>
                </div>
                <div class="stat-item">
                  <i class="bi bi-activity"></i>
                  <div>
                    <span class="stat-label">Status</span>
                    <span class="stat-value">{{ getSelectedTeam()?.active ? 'Active' : 'Inactive' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Edit Team Name Modal -->
          <div *ngIf="showEditTeamNameModal" class="modal-backdrop">
            <div class="modal-dialog">
              <div class="modal-content">
                <div class="modal-header">
                  <h5 class="modal-title"><i class="bi bi-pencil-fill text-primary"></i> Edit Team Name</h5>
                </div>
                <div class="modal-body">
                  <label for="editTeamNameInput">Enter new team name:</label>
                  <input id="editTeamNameInput" [(ngModel)]="editTeamName" class="form-control" [disabled]="isEditingTeamName" />
                </div>
                <div class="modal-footer">
                  <button class="btn btn-secondary" (click)="cancelEditTeamName()" [disabled]="isEditingTeamName">Cancel</button>
                  <button class="btn btn-primary" (click)="confirmEditTeamName()" [disabled]="isEditingTeamName || !editTeamName.trim()">
                    <span *ngIf="isEditingTeamName" class="spinner-border spinner-border-sm me-2"></span>
                    OK
                  </button>
                </div>
              </div>
            </div>
          </div>
          <!-- Quick Actions Grid -->
          <div class="management-card actions-card">
            <div class="card-header-simple">
              <h3><i class="bi bi-lightning-charge"></i> Quick Actions</h3>
            </div>
            <div class="actions-grid">
              <button class="action-button members" (click)="viewMembers()">
                <div class="action-icon">
                  <i class="bi bi-people-fill"></i>
                </div>
                <div class="action-content">
                  <span class="action-title">View Members</span>
                  <span class="action-subtitle">See team roster and roles</span>
                </div>
              </button>

              <button class="action-button add-member" (click)="addMember(selectedTeamId)">
                <div class="action-icon">
                  <i class="bi bi-person-plus-fill"></i>
                </div>
                <div class="action-content">
                  <span class="action-title">Add Member</span>
                  <span class="action-subtitle">Invite new players</span>
                </div>
              </button>

              <button class="action-button edit" (click)="editTeamInfo()">
                <div class="action-icon">
                  <i class="bi bi-pencil-fill"></i>
                </div>
                <div class="action-content">
                  <span class="action-title">Edit Team</span>
                  <span class="action-subtitle">Update team information</span>
                </div>
              </button>

              <button class="action-button settings">
                <div class="action-icon">
                  <i class="bi bi-gear-fill"></i>
                </div>
                <div class="action-content">
                  <span class="action-title">Team Settings</span>
                  <span class="action-subtitle">Advanced configuration</span>
                </div>
              </button>
            </div>
          </div>

          <!-- Team Statistics Card -->
          <div class="management-card stats-card">
            <div class="card-header-simple">
              <h3><i class="bi bi-graph-up"></i> Team Statistics</h3>
            </div>
            <div class="stats-content">
              <div class="stat-row">
                <span class="stat-label">Team Created</span>
                <span class="stat-value">{{ getSelectedTeam()?.createdAt | date:'fullDate' }}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Last Updated</span>
                <span class="stat-value">{{ getSelectedTeam()?.updatedAt | date:'medium' }}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Total Members</span>
                <span class="stat-value">{{ getSelectedTeam()?.memberCount }} Players</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Your Role</span>
                <span class="stat-value role-badge">{{ getRoleDisplayName(getSelectedTeam()?.userRole || MemberRole.PLAYER) }}</span>
              </div>
            </div>
          </div>

          <!-- Danger Zone Card -->
          <div class="management-card danger-card">
            <div class="card-header-danger">
              <h3><i class="bi bi-exclamation-triangle"></i> Danger Zone</h3>
            </div>
            <div class="danger-content">
              <p>Deleting a team is permanent and cannot be undone. All team data, member associations, and history will be lost.</p>
              <button class="btn-danger-action" (click)="deleteTeam()">
                <i class="bi bi-trash"></i>
                Delete Team Permanently
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
  /* === Futuristic & Eye-Catching Team Management Styles === */

/* Modal Backdrop & Dialog */
.modal-backdrop {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  background: radial-gradient(ellipse 120% 90% at 60% 40%, #0ff7 40%, #181e3a 85%, #0b1020 100%);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeInBg 0.7s;
}
@keyframes fadeInBg {
  from { opacity: 0; }
  to { opacity: 1; }
}
.modal-dialog {
  background: linear-gradient(135deg, #161d2e 70%, #0ff2 100%);
  border-radius: 28px;
  box-shadow: 0 8px 64px #0ff6, 0 2px 32px #13f28744;
  max-width: 480px;
  width: 94vw;
  animation: modalPopIn 0.36s;
  border: 2.5px solid #0ff3;
  overflow: hidden;
}
@keyframes modalPopIn {
  from { opacity: 0; transform: scale(0.92);}
  to { opacity: 1; transform: scale(1);}
}
.modal-content {
  padding: 2.15rem 2rem 1.7rem 2rem;
  border-radius: 28px;
  backdrop-filter: blur(14px) saturate(1.1);
  background: rgba(22,28,54,0.92);
  box-shadow: 0 0 22px #0ff2, 0 0 5px #13f28744;
}
.modal-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.2rem;
}
.modal-title {
  font-size: 1.5rem;
  font-weight: 900;
  color: #0ff;
  letter-spacing: 0.01em;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-shadow: 0 0 14px #0ff7, 0 2px 10px #13f28733;
}
.modal-body {
  font-size: 1.11rem;
  color: #13f287;
  margin-bottom: 1.7rem;
  text-shadow: 0 0 8px #0ff2;
}
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1.2rem;
}
@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }

/* Teams Container */
.teams-container {
  max-width: 1600px;
  margin: 0 auto;
  padding: 3.5rem 2rem 2rem 2rem;
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  min-height: 100vh;
}

/* Teams Header */
.teams-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3rem;
  padding: 2.2rem 2rem;
  background: linear-gradient(100deg, #161d2e 70%, #0ff2 100%);
  border-radius: 28px;
  box-shadow: 0 8px 32px #0ff4, 0 0 0 3px #13f28722;
  border: 2.5px solid #0ff3;
}
.header-content h1 {
  margin: 0 0 0.5rem 0;
  font-size: 2.7rem;
  font-weight: 900;
  letter-spacing: -0.01em;
  background: linear-gradient(90deg, #0ff 40%, #13f287 80%, #fff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 18px #0ff7,0 2px 14px #13f28733;
}
.header-content p {
  margin: 0;
  color: #0ff;
  font-size: 1.17rem;
  font-weight: 600;
  opacity: 0.78;
  text-shadow: 0 0 8px #13f28766;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #13f287;
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 24px;
  box-shadow: 0 8px 32px #0ff2;
}
.loading-spinner {
  width: 54px;
  height: 54px;
  border: 5px solid #1c223b;
  border-top: 5px solid #0ff;
  border-radius: 50%;
  animation: spin 1.1s linear infinite;
  margin: 0 auto 1rem auto;
  box-shadow: 0 0 12px #0ff7;
}
@keyframes spin { 0% { transform: rotate(0deg);} 100% { transform: rotate(360deg);} }
.loading-state h3 {
  margin: 1rem 0 0.5rem 0;
  color: #13f287;
  font-size: 1.5rem;
  font-weight: 700;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 24px;
  box-shadow: 0 8px 32px #0ff2;
  border: 2.5px dashed #0ff6;
}
.empty-icon {
  width: 90px;
  height: 90px;
  margin: 0 auto 1.5rem auto;
  background: linear-gradient(135deg, #0ff2 0%, #13f287 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.6rem;
  color: #181e3a;
  box-shadow: 0 0 16px #0ff5;
}
.empty-state h3 {
  margin: 0 0 1rem 0;
  color: #13f287;
  font-size: 1.55rem;
  font-weight: 800;
  letter-spacing: 0.01em;
  text-shadow: 0 0 6px #0ff3;
}
.empty-state p {
  margin: 0.5rem 0;
  color: #0ff;
  font-size: 1.08rem;
  line-height: 1.7;
  opacity: 0.75;
}

/* Teams Grid */
.teams-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
  gap: 2.4rem;
  margin-top: 2.2rem;
}

/* Team Card */
.team-card {
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 28px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 2px solid #13f28744;
  box-shadow: 0 8px 32px #0ff4, 0 0 0 3px #13f28722;
  max-width: 520px;
  min-width: 400px;
  position: relative;
}
.team-card:hover {
  transform: translateY(-12px) scale(1.025);
  box-shadow: 0 24px 64px #0ff2, 0 0 0 4px #13f28755;
  border-color: #0ff;
}

/* Team Header */
.team-header {
  padding: 2.2rem 2rem 2rem 2rem;
  color: #0ff;
  position: relative;
  overflow: hidden;
  background: linear-gradient(110deg, #0ff 0%, #13f287 100%);
  box-shadow: 0 0 24px #0ff2;
}
.team-header::before {
  content: '';
  position: absolute;
  top: -32px;
  right: -32px;
  width: 120px;
  height: 120px;
  background: radial-gradient(circle at 80% 20%, #fff5, #13f28700 80%);
  border-radius: 50%;
  z-index: 0;
  filter: blur(3px);
}

.team-logo-section {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-bottom: 1.1rem;
  position: relative;
  z-index: 1;
}
.team-logo {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  font-weight: 900;
  box-shadow: 0 4px 22px #0ff8;
  border: 3px solid #fff9;
  background: #fff;
  color: #13f287;
}
.team-header-info h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.8rem;
  font-weight: 900;
  text-shadow: 0 2px 8px #0ff5;
  color: #0ff;
}
.team-type-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: linear-gradient(90deg, #fff3 0%, #0ff3 100%);
  padding: 0.5rem 1.15rem;
  border-radius: 22px;
  font-size: 0.98rem;
  font-weight: 700;
  border: 2px solid #fff9;
  color: #181e3a;
  text-shadow: 0 0 6px #fff9;
  letter-spacing: 0.05em;
}
.team-stats-preview {
  position: absolute;
  top: 1.8rem;
  right: 1.8rem;
  z-index: 2;
  display: flex;
  gap: 0.6rem;
}
.stat-item {
  text-align: center;
  background: linear-gradient(90deg, #fff2 0%, #0ff2 100%);
  padding: 1rem;
  border-radius: 16px;
  color: #0ff;
  font-size: 1.2rem;
  font-weight: 800;
  box-shadow: 0 4px 22px #0ff3;
  border: 2px solid #fff9;
  min-width: 80px;
}
.stat-number {
  display: block;
  font-size: 1.45rem;
  font-weight: 900;
}
.stat-label {
  display: block;
  font-size: 0.81rem;
  opacity: 0.84;
  margin-top: 0.18rem;
  color: #181e3a;
  font-weight: 700;
}

.team-content {
  padding: 2.2rem 2rem;
  background: rgba(22,28,54,0.94);
}
.team-description {
  color: #0ff;
  margin: 0 0 1.6rem 0;
  line-height: 1.65;
  font-size: 1.13rem;
  opacity: 0.87;
}
.team-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.1rem;
  margin-bottom: 1.7rem;
}
.info-item {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1.1rem;
  background: linear-gradient(90deg, #0ff2 0%, #13f28711 100%);
  border-radius: 14px;
  border: 2px solid #0ff2;
  transition: all 0.18s;
  box-shadow: 0 0 10px #0ff2;
}
.info-item:hover {
  background: linear-gradient(90deg, #13f28722 0%, #0ff2 100%);
  border-color: #13f287;
  filter: brightness(1.06);
}
.info-icon {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, #0ff 0%, #13f287 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #181e3a;
  font-size: 1.4rem;
  flex-shrink: 0;
  box-shadow: 0 0 10px #0ff8;
}
.info-content { display: flex; flex-direction: column; min-width: 0;}
.info-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #0ff;
  letter-spacing: 0.06em;
  opacity: 0.8;
  margin-bottom: 0.18rem;
  text-shadow: 0 0 4px #0ff3;
}
.info-value {
  font-size: 1.02rem;
  font-weight: 700;
  color: #fff;
  word-break: break-word;
  text-shadow: 0 0 6px #13f28777;
}

/* Role Badges */
.role-badge-enhanced {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 1.5rem;
  border-radius: 22px;
  font-size: 1.01rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  box-shadow: 0 0 8px #0ff2;
  transition: all 0.18s;
}
.role-badge-enhanced.captain {
  background: linear-gradient(135deg, #fff6b7 0%, #f5e178 100%);
  color: #a7841c;
  border: 2.5px solid #f9da32;
  box-shadow: 0 2px 13px #f5e17899;
}
.role-badge-enhanced.vice-captain {
  background: linear-gradient(135deg, #e0e7ff 0%, #a5b4fc 100%);
  color: #3730a3;
  border: 2.5px solid #6366f1;
  box-shadow: 0 2px 13px #6366f199;
}
.role-badge-enhanced.player {
  background: linear-gradient(135deg, #0ff9 0%, #13f28722 100%);
  color: #0ff;
  border: 2.5px solid #13f287;
  box-shadow: 0 2px 13px #13f28799;
}

/* Team Actions */
.team-actions-enhanced {
  padding: 0 2rem 1.8rem;
  display: flex;
  gap: 1.1rem;
  flex-wrap: wrap;
}
.btn-enhanced {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  padding: 1rem 2.2rem;
  border: none;
  border-radius: 15px;
  font-size: 1.08rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.22s;
  text-decoration: none;
  flex: 1;
  min-width: 150px;
  position: relative;
  overflow: hidden;
  background: linear-gradient(90deg, #0ff 40%, #13f287 100%);
  color: #181e3a;
  box-shadow: 0 0 16px #0ff6, 0 0 24px #13f28733;
}
.btn-enhanced::before {
  content: '';
  position: absolute;
  top: 0; left: -110%;
  width: 100%; height: 100%;
  background: linear-gradient(90deg, transparent, #fff3, transparent);
  transition: left 0.55s;
}
.btn-enhanced:hover::before { left: 110%; }
.btn-enhanced:hover {
  transform: translateY(-3px) scale(1.04);
  box-shadow: 0 6px 28px #13f28799, 0 0 32px #0ff8;
  filter: brightness(1.07) saturate(1.15);
}
.btn-enhanced:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.btn-secondary-enhanced {
  background: linear-gradient(90deg, #181e3a 60%, #0ff2 100%);
  color: #0ff;
  box-shadow: 0 0 10px #0ff3;
}

.btn-outline-enhanced {
  background: transparent;
  color: #0ff;
  border: 2.5px solid #0ff3;
  box-shadow: 0 0 10px #0ff2;
}
.btn-outline-enhanced:hover {
  background: #0ff2;
  color: #181e3a;
  border-color: #0ff;
}

/* Enhanced Inputs */
.enhanced-input, .enhanced-textarea, .enhanced-select {
  width: 100%;
  padding: 16px 18px;
  border: 2.5px solid #0ff3;
  border-radius: 13px;
  font-size: 1.1rem;
  background: linear-gradient(90deg, #181e3a 80%, #0ff2 100%);
  color: #13f287;
  transition: all 0.18s;
  font-family: inherit;
  box-shadow: 0 0 8px #0ff2;
}
.enhanced-input:focus, .enhanced-textarea:focus, .enhanced-select:focus {
  outline: none;
  border-color: #0ff;
  background: #10131e;
  color: #0ff;
  box-shadow: 0 0 12px #0ff7;
}
.enhanced-input:hover, .enhanced-textarea:hover, .enhanced-select:hover {
  border-color: #13f287;
}
/* Textarea */
.enhanced-textarea {
  min-height: 110px;
  resize: vertical;
}
.enhanced-select { cursor: pointer; }

/* Modal Animation */
@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-50px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
/* Team Management Section Styles */
.team-management-section {
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 28px;
  box-shadow: 0 12px 48px #0ff2;
  border: 2.5px solid #0ff3;
  overflow: hidden;
  animation: slideInUp 0.6s ease-out;
}
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.management-header {
  background: linear-gradient(135deg, #0ff 0%, #13f287 100%);
  padding: 2.5rem 3.5rem;
  color: #181e3a;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 2.5px solid #fff9;
}
.btn-back {
  background: rgba(255,255,255,0.11);
  border: 2.5px solid #0ff6;
  color: #0ff;
  padding: 0.95rem 2rem;
  border-radius: 13px;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.22s;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  font-size: 1.13rem;
  backdrop-filter: blur(11px);
  box-shadow: 0 0 12px #0ff2;
}
.btn-back:hover {
  background: #0ff2;
  border-color: #fff;
  color: #181e3a;
  box-shadow: 0 0 18px #0ff7;
  transform: translateY(-2px);
}

.management-title h2 {
  margin: 0;
  font-size: 2.05rem;
  font-weight: 900;
  letter-spacing: -0.01em;
  color: #181e3a;
  text-shadow: 0 2px 14px #fff7;
}
.management-title p {
  margin: 0.5rem 0 0 0;
  opacity: 0.81;
  font-size: 1.12rem;
  color: #181e3a;
}

.management-dashboard {
  padding: 3.1rem 3rem;
  display: grid;
  gap: 2.1rem;
}
.management-card {
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 22px;
  box-shadow: 0 8px 32px #0ff3;
  border: 2px solid #0ff3;
  overflow: hidden;
  transition: all 0.18s;
}
.management-card:hover {
  transform: translateY(-6px) scale(1.018);
  box-shadow: 0 16px 44px #0ff3;
  border-color: #13f287;
}
.team-overview-card { grid-column: 1 / -1; }
.card-header {
  padding: 2.3rem 2rem;
  color: #0ff;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  position: relative;
  overflow: hidden;
  background: linear-gradient(110deg, #0ff 0%, #13f287 100%);
  box-shadow: 0 0 22px #0ff3;
}
.card-header::before {
  content: '';
  position: absolute;
  top: 0; right: 0;
  width: 220px; height: 220px;
  background: radial-gradient(circle at 80% 20%, #fff5, #13f28700 80%);
  border-radius: 50%;
  filter: blur(5px);
}
.team-logo-large {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.7rem;
  font-weight: 900;
  box-shadow: 0 8px 25px #0ff9;
  border: 3px solid #fff9;
  z-index: 1;
  background: #fff;
  color: #13f287;
  position: relative;
}
.team-info-large h3 {
  margin: 0 0 1rem 0;
  font-size: 2.05rem;
  font-weight: 900;
  text-shadow: 0 2px 10px #0ff3;
  color: #0ff;
}
.team-badges {
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
}
.badge {
  background: linear-gradient(90deg, #fff3 0%, #0ff3 100%);
  padding: 0.5rem 1.2rem;
  border-radius: 20px;
  font-size: 0.98rem;
  font-weight: 800;
  border: 2px solid #fff9;
  color: #181e3a;
  text-shadow: 0 0 6px #fff9;
  letter-spacing: 0.04em;
}
.card-content {
  padding: 2.2rem 2rem;
}
.team-description-large {
  color: #0ff;
  font-size: 1.21rem;
  line-height: 1.75;
  margin-bottom: 2.1rem;
  opacity: 0.9;
}
.team-stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 1.7rem;
}
.stat-item {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  padding: 1.5rem;
  background: linear-gradient(90deg, #0ff2 0%, #13f28711 100%);
  border-radius: 16px;
  border: 2px solid #0ff3;
  transition: all 0.18s;
  box-shadow: 0 0 10px #0ff2;
}
.stat-item:hover {
  background: linear-gradient(90deg, #13f28722 0%, #0ff2 100%);
  border-color: #13f287;
  filter: brightness(1.06);
}
.stat-item i {
  width: 52px;
  height: 52px;
  background: linear-gradient(135deg, #0ff 0%, #13f287 100%);
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #181e3a;
  font-size: 1.4rem;
  box-shadow: 0 0 10px #0ff8;
}
.stat-label {
  display: block;
  font-size: 0.89rem;
  font-weight: 700;
  color: #0ff;
  letter-spacing: 0.06em;
  opacity: 0.82;
  margin-bottom: 0.25rem;
  text-shadow: 0 0 4px #0ff3;
}
.stat-value {
  display: block;
  font-size: 1.13rem;
  font-weight: 900;
  color: #fff;
  text-shadow: 0 0 6px #13f28777;
}
.card-header-simple {
  padding: 1.7rem 2.3rem;
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-bottom: 2px solid #0ff2;
}
.card-header-simple h3 {
  margin: 0;
  color: #0ff;
  font-size: 1.39rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  letter-spacing: 0.01em;
}
.actions-grid {
  padding: 2rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.7rem;
}
.action-button {
  padding: 1.7rem;
  border: none;
  border-radius: 18px;
  background: linear-gradient(90deg, #181e3a 80%, #0ff2 100%);
  cursor: pointer;
  transition: all 0.18s;
  display: flex;
  align-items: center;
  gap: 1.1rem;
  text-align: left;
  box-shadow: 0 2px 14px #0ff2;
  border: 2px solid #0ff3;
}
.action-button:hover {
  transform: translateY(-4px) scale(1.03);
  box-shadow: 0 8px 30px #0ff6, 0 0 16px #13f28733;
  filter: brightness(1.07);
}
.action-button.members .action-icon { background: linear-gradient(135deg, #0ff 0%, #13f287 100%);}
.action-button.add-member .action-icon { background: linear-gradient(135deg, #13f287 0%, #0ff 100%);}
.action-button.edit .action-icon { background: linear-gradient(135deg, #fff6b7 0%, #fde68a 100%);}
.action-button.settings .action-icon { background: linear-gradient(135deg, #e0e7ff 0%, #a5b4fc 100%);}
.action-icon {
  width: 62px;
  height: 62px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.7rem;
  color: #181e3a;
  flex-shrink: 0;
  box-shadow: 0 0 12px #0ff4;
}
.action-content { display: flex; flex-direction: column; gap: 0.33rem;}
.action-title {
  font-size: 1.07rem;
  font-weight: 800;
  color: #0ff;
  letter-spacing: 0.01em;
}
.action-subtitle {
  font-size: 0.88rem;
  color: #fff;
  opacity: 0.85;
}

/* Danger Card */
.danger-card {
  border-color: #ff2d66;
  background: linear-gradient(120deg, #181e3a 0%, #ff2d6617 100%);
}
.card-header-danger {
  padding: 1.7rem 2.3rem;
  background: linear-gradient(135deg, #ff2d66 0%, #181e3a 100%);
  border-bottom: 2px solid #ff2d66aa;
}
.card-header-danger h3 {
  margin: 0;
  color: #ff2d66;
  font-size: 1.39rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  letter-spacing: 0.01em;
}
.danger-content {
  padding: 2rem;
  color: #ff2d66;
}
.danger-content p {
  color: #ff2d66;
  margin-bottom: 1.5rem;
  line-height: 1.7;
  opacity: 0.82;
}
.btn-danger-action {
  background: linear-gradient(135deg, #ff2d66 0%, #0ff 100%);
  color: #fff;
  border: none;
  padding: 1.1rem 2.2rem;
  border-radius: 14px;
  font-weight: 900;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  box-shadow: 0 4px 22px #ff2d6644;
}
.btn-danger-action:hover {
  transform: translateY(-2px) scale(1.03);
  box-shadow: 0 8px 30px #ff2d6688, 0 0 8px #0ff7;
  filter: brightness(1.08);
}

/* Responsive */
@media (max-width: 1100px) {
  .teams-grid { grid-template-columns: 1fr 1fr; }
  .management-dashboard { padding: 2rem 1rem; }
}
@media (max-width: 900px) {
  .teams-grid { grid-template-columns: 1fr; }
  .team-card { min-width: 0; max-width: 100vw;}
  .teams-header, .team-header, .team-content { padding-left: 1rem; padding-right: 1rem;}
  .header-content h1 { font-size: 2rem;}
  .team-header-info h3 { font-size: 1.2rem;}
}
@media (max-width: 700px) {
  .teams-container { padding: 1rem;}
  .teams-header { flex-direction: column; gap: 1.3rem; text-align: center; padding: 1.3rem;}
  .teams-grid { gap: 1.2rem;}
  .team-actions-enhanced { flex-direction: column; padding: 0 1rem 1rem;}
  .team-info-grid { grid-template-columns: 1fr;}
  .team-header { padding: 1.2rem;}
  .team-content { padding: 1rem;}
}
@media (max-width: 480px) {
  .team-logo-section { flex-direction: column; text-align: center; gap: 1rem;}
  .team-stats-preview { position: static; margin-top: 1.2rem;}
  .btn-enhanced { min-width: 100%; }
}
  `]
})
export class TeamsComponent implements OnInit {
  // Enum constants for template access
  TeamType = TeamType;
  TeamVisibility = TeamVisibility;
  MemberRole = MemberRole;

  // Modal state
  showCreateTeam = false;
  showAddMember = false;
  showTeamSettings = false;
  showTeamDetails = false;
  showMembersModal = false;

  // Management mode
  isManagementMode = false;
  managingTeamId = '';

  // Create team data
  newTeam: CreateTeamRequest = {
    name: '',
    description: '',
    type: TeamType.CASUAL,
    visibility: TeamVisibility.PUBLIC,
    location: '',
    primaryColor: '#00B04F',
    secondaryColor: '#ffffff',
    preferredFormation: ''
  };

  // Member management
  selectedTeamId = '';
  selectedTeamForDetails: Team | null = null;
  selectedTeamForMembers: Team | null = null;
  memberUsername = '';
  memberPosition = '';
  memberJerseyNumber = '';

  // Loading states
  creating = false;
  loading = false;
  addingMember = false;

  // Messages
  errorMessage = '';
  successMessage = '';

  // Teams data
  userTeams: Team[] = [];

  // Options
  teamTypes = Object.values(TeamType);
  teamVisibilities = Object.values(TeamVisibility);

  constructor(
    public teamService: TeamService,
    private router: Router
  ) {}

  ngOnInit() {
    console.log('TeamsComponent initialized');
    this.loadAllTeams();
  }

  loadAllTeams() {
    this.loading = true;
    this.teamService.searchTeams(undefined, undefined, 50).subscribe({
      next: (teams) => {
        console.log('Loaded public teams:', teams);
        if (!Array.isArray(teams)) {
          console.warn('Teams response is not an array:', teams);
          this.errorMessage = 'Teams data from server is not an array.';
          this.userTeams = [];
        } else if (teams.length === 0) {
          console.warn('Teams array is empty.');
          this.userTeams = [];
        } else {
          // Log the first team for structure
          console.log('First team object:', teams[0]);
          this.userTeams = teams;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading teams:', error);
        this.loading = false;
      }
    });
  }

  openModal() {
    console.log('Opening modal...');
    this.showCreateTeam = true;
    console.log('showCreateTeam is now:', this.showCreateTeam);
  }

  closeModal() {
    console.log('Closing modal...');
    this.showCreateTeam = false;
    this.resetForm();
  }

  resetForm() {
    this.newTeam = {
      name: '',
      description: '',
      type: TeamType.CASUAL,
      visibility: TeamVisibility.PUBLIC,
      location: '',
      primaryColor: '#00B04F',
      secondaryColor: '#ffffff',
      preferredFormation: ''
    };
    this.errorMessage = '';
  }

  createTeam() {
    console.log('Creating team with data:', this.newTeam);

    // Check if user is authenticated
    const token = localStorage.getItem('token');
    console.log('Token exists:', !!token);
    if (token) {
      console.log('Token length:', token.length);
    }

    if (!token) {
      this.errorMessage = 'You need to be logged in to create a team. Please login first.';
      return;
    }

    if (!this.newTeam.name || !this.newTeam.type || !this.newTeam.visibility) {
      this.errorMessage = 'Please fill in all required fields';
      return;
    }

    this.creating = true;
    this.errorMessage = '';

    // Test connection first with search
    console.log('Testing connection with search endpoint...');
    this.teamService.searchTeams('test', '', 5).subscribe({
      next: (teams) => {
        console.log('Search test successful:', teams);
        // Now try creating the team
        this.teamService.createTeam(this.newTeam).subscribe({
          next: (team) => {
            console.log('Team created successfully:', team);
            this.successMessage = `Team "${team.name}" created successfully!`;
            this.closeModal();
            this.creating = false;
            // Reload teams to show the new team
            this.loadAllTeams();
            // Reload teams to show the new team
            this.loadAllTeams();
          },
          error: (error) => {
            console.error('Error creating team:', error);
            console.error('Error status:', error.status);
            console.error('Error message:', error.message);
            console.error('Error body:', error.error);

            if (error.status === 401 || error.status === 403) {
              this.errorMessage = 'You need to be logged in to create a team';
            } else if (error.status === 0) {
              this.errorMessage = 'Cannot connect to server. Please check if backend is running.';
            } else if (error.error?.error) {
              this.errorMessage = error.error.error;
            } else {
              this.errorMessage = error.message || 'Failed to create team';
            }
            this.creating = false;
          }
        });
      },
      error: (searchError) => {
        console.error('Search test failed:', searchError);
        if (searchError.status === 0) {
          this.errorMessage = 'Cannot connect to backend server. Please check CORS configuration.';
        } else {
          this.errorMessage = 'Connection test failed. Please check your internet connection.';
        }
        this.creating = false;
      }
    });
  }

  // Helper methods for display names
  getTypeDisplayName(type: TeamType): string {
    const typeNames: { [key in TeamType]: string } = {
      [TeamType.COMPETITIVE]: 'Competitive',
      [TeamType.CASUAL]: 'Casual',
      [TeamType.YOUTH]: 'Youth',
      [TeamType.CORPORATE]: 'Corporate',
      [TeamType.AMATEUR]: 'Amateur',
      [TeamType.PROFESSIONAL]: 'Professional'
    };
    return typeNames[type] || type;
  }

  getVisibilityDisplayName(visibility: TeamVisibility): string {
    const visibilityNames: { [key in TeamVisibility]: string } = {
      [TeamVisibility.PUBLIC]: 'Public',
      [TeamVisibility.PRIVATE]: 'Private',
      [TeamVisibility.INVITE_ONLY]: 'Invite Only',
      [TeamVisibility.CLOSED]: 'Closed'
    };
    return visibilityNames[visibility] || visibility;
  }

  getRoleDisplayName(role: string): string {
    const roleNames: { [key: string]: string } = {
      'CAPTAIN': 'Captain',
      'VICE_CAPTAIN': 'Vice Captain',
      'PLAYER': 'Player',
      'SUBSTITUTE': 'Substitute',
      'MANAGER': 'Manager',
      'COACH': 'Coach'
    };
    return roleNames[role] || role;
  }

  viewTeam(teamId: string) {
    const team = this.userTeams.find(t => t.id === teamId);
    if (team) {
      this.selectedTeamForDetails = team;
      this.showTeamDetails = true;
    }
  }

  closeTeamDetails() {
    this.showTeamDetails = false;
    this.selectedTeamForDetails = null;
  }

  manageTeam(teamId: string) {
    // Enter management mode for this team
    this.isManagementMode = true;
    this.managingTeamId = teamId;
    this.selectedTeamId = teamId;

    // Scroll to management section
    setTimeout(() => {
      const managementSection = document.getElementById('team-management-section');
      if (managementSection) {
        managementSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }

  exitManagementMode() {
    this.isManagementMode = false;
    this.managingTeamId = '';
    this.selectedTeamId = '';
  }

  showTeamMembers(teamId: string) {
    const team = this.userTeams.find(t => t.id === teamId);
    if (team) {
      this.selectedTeamForMembers = team;
      this.showMembersModal = true;
    }
  }

  closeTeamMembersModal() {
    this.showMembersModal = false;
    this.selectedTeamForMembers = null;
  }

  addMember(teamId: string) {
    console.log('Opening add member modal for team:', teamId);
    this.selectedTeamId = teamId;
    this.memberUsername = '';
    this.memberPosition = '';
    this.memberJerseyNumber = '';
    this.showAddMember = true;
  }

  closeAddMemberModal() {
    this.showAddMember = false;
    this.selectedTeamId = '';
    this.memberUsername = '';
    this.memberPosition = '';
    this.memberJerseyNumber = '';
  }

  submitAddMember() {
    if (!this.memberUsername.trim()) {
      this.errorMessage = 'Username is required';
      return;
    }

    this.addingMember = true;
    this.errorMessage = '';

    // First, search for the user by username to get their ID
    console.log('Searching for user:', this.memberUsername);

    this.teamService.searchUser(this.memberUsername.trim()).subscribe({
      next: (userData) => {
        console.log('User found:', userData);

        // Now add the member using the username (not userId)
        const addMemberRequest = {
          username: userData.username, // <-- use username as required by backend
          role: MemberRole.PLAYER, // use enum value
          position: this.memberPosition || undefined,
          jerseyNumber: this.memberJerseyNumber || undefined,
          personalMessage: `Added by team captain`
        };

        console.log('Adding member to team:', this.selectedTeamId, addMemberRequest);

        this.teamService.addMember(this.selectedTeamId, addMemberRequest).subscribe({
          next: (team) => {
            console.log('Member added successfully:', team);
            this.successMessage = `Member "${this.memberUsername}" (${userData.fullName || userData.username}) added successfully!`;
            this.closeAddMemberModal();
            this.addingMember = false;
            // Reload teams to show updated member count
            this.loadAllTeams();
          },
          error: (error) => {
            console.error('Error adding member:', error);
            if (error.error?.error) {
              this.errorMessage = error.error.error;
            } else {
              this.errorMessage = 'Failed to add member to team.';
            }
            this.addingMember = false;
          }
        });
      },
      error: (error) => {
        console.error('Error finding user:', error);
        if (error.status === 404) {
          this.errorMessage = `User "${this.memberUsername}" not found. Please check the username.`;
        } else if (error.error?.error) {
          this.errorMessage = error.error.error;
        } else {
          this.errorMessage = 'Failed to find user. Please check if the username exists.';
        }
        this.addingMember = false;
      }
    });
  }

  getSelectedTeam() {
    return this.userTeams.find(team => team.id === this.selectedTeamId);
  }

  closeTeamSettings() {
    this.showTeamSettings = false;
    this.selectedTeamId = '';
  }

  viewMembers() {
    const team = this.getSelectedTeam();
    if (team) {
      this.showTeamMembers(team.id);
    }
  }

  showEditTeamNameModal = false;
  editTeamName = '';
  isEditingTeamName = false;

  editTeamInfo() {
    const team = this.getSelectedTeam();
    if (team) {
      this.editTeamName = team.name;
      this.showEditTeamNameModal = true;
    }
  }

  confirmEditTeamName() {
    const team = this.getSelectedTeam();
    if (team && this.editTeamName.trim() && this.editTeamName.trim() !== team.name) {
      this.isEditingTeamName = true;
      this.teamService.updateTeam(team.id, { name: this.editTeamName.trim() })
        .subscribe({
          next: (updatedTeam) => {
            this.loadAllTeams();
            this.successMessage = 'Team name updated successfully!';
            this.isEditingTeamName = false;
            this.showEditTeamNameModal = false;
          },
          error: (error) => {
            console.error('Error updating team:', error);
            this.errorMessage = 'Failed to update team name';
            this.isEditingTeamName = false;
          }
        });
    } else {
      this.showEditTeamNameModal = false;
    }
  }

  cancelEditTeamName() {
    this.showEditTeamNameModal = false;
  }

  deleteTeam() {
    const team = this.getSelectedTeam();
    if (team) {
      const confirmed = confirm(`Are you sure you want to delete team "${team.name}"? This action cannot be undone.`);
      if (confirmed) {
        this.teamService.deleteTeam(team.id)
          .subscribe({
            next: () => {
              this.closeTeamSettings();
              this.loadAllTeams();
              this.successMessage = 'Team deleted successfully!';
            },
            error: (error) => {
              console.error('Error deleting team:', error);
              this.errorMessage = 'Failed to delete team';
            }
          });
      }
    }
  }
}
