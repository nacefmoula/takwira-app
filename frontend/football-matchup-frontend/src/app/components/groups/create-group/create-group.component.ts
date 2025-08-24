import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatchGroupService } from '../../../services/match-group.service';
import { MatchGroupRequest } from '../../../models/match.model';

@Component({
  selector: 'app-create-group',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <!-- Hero Section -->
    <div class="hero-section">
      <div class="container">
        <div class="hero-content">
          <div class="hero-text">
            <h1 class="hero-title">
              <i class="bi bi-plus-circle"></i>
              Create New Group
            </h1>
            <p class="hero-subtitle">Build your football community and bring passionate players together</p>
          </div>
          <div class="hero-illustration">
            <div class="creation-graphic">
              <div class="creation-circle main-circle">
                <i class="bi bi-people-fill"></i>
              </div>
              <div class="creation-lines">
                <div class="line line-1"></div>
                <div class="line line-2"></div>
                <div class="line line-3"></div>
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
              <i class="bi bi-gear-fill"></i>
              Group Details
            </h2>
            <p class="form-subtitle">Tell us about your football group to help others find and join</p>
          </div>

          <form [formGroup]="createGroupForm" (ngSubmit)="onSubmit()" class="create-form">
            <!-- Group Name Field -->
            <div class="form-group">
              <label for="name" class="form-label">
                <i class="bi bi-tag-fill"></i>
                Group Name *
              </label>
              <div class="input-wrapper">
                <input
                  type="text"
                  id="name"
                  class="form-input"
                  formControlName="name"
                  placeholder="Enter group name (e.g., Downtown Football Club)"
                  [class.invalid]="isFieldInvalid('name')">
                <div class="input-icon">
                  <i class="bi bi-people"></i>
                </div>
              </div>
              <div class="field-errors" *ngIf="isFieldInvalid('name')">
                <div class="error-item" *ngIf="createGroupForm.get('name')?.errors?.['required']">
                  <i class="bi bi-exclamation-circle"></i>
                  Group name is required
                </div>
                <div class="error-item" *ngIf="createGroupForm.get('name')?.errors?.['minlength']">
                  <i class="bi bi-exclamation-circle"></i>
                  Group name must be at least 3 characters
                </div>
                <div class="error-item" *ngIf="createGroupForm.get('name')?.errors?.['maxlength']">
                  <i class="bi bi-exclamation-circle"></i>
                  Group name cannot exceed 50 characters
                </div>
              </div>
            </div>

            <!-- Location Field -->
            <div class="form-group">
              <label for="location" class="form-label">
                <i class="bi bi-geo-alt-fill"></i>
                Location *
              </label>
              <div class="input-wrapper">
                <input
                  type="text"
                  id="location"
                  class="form-input"
                  formControlName="location"
                  placeholder="Enter location (e.g., Central Park, NYC)"
                  [class.invalid]="isFieldInvalid('location')">
                <div class="input-icon">
                  <i class="bi bi-geo-alt"></i>
                </div>
              </div>
              <div class="field-errors" *ngIf="isFieldInvalid('location')">
                <div class="error-item" *ngIf="createGroupForm.get('location')?.errors?.['required']">
                  <i class="bi bi-exclamation-circle"></i>
                  Location is required
                </div>
                <div class="error-item" *ngIf="createGroupForm.get('location')?.errors?.['minlength']">
                  <i class="bi bi-exclamation-circle"></i>
                  Location must be at least 3 characters
                </div>
              </div>
            </div>

            <!-- Description Field -->
            <div class="form-group">
              <label for="description" class="form-label">
                <i class="bi bi-card-text"></i>
                Description
                <span class="optional-badge">Optional</span>
              </label>
              <div class="textarea-wrapper">
                <textarea
                  id="description"
                  class="form-textarea"
                  formControlName="description"
                  rows="4"
                  placeholder="Describe your group's goals, playing style, or any specific requirements..."
                  [class.invalid]="isFieldInvalid('description')">
                </textarea>
                <div class="character-count">
                  {{ getCharacterCount() }}/500 characters
                </div>
              </div>
              <div class="field-errors" *ngIf="isFieldInvalid('description')">
                <div class="error-item" *ngIf="createGroupForm.get('description')?.errors?.['maxlength']">
                  <i class="bi bi-exclamation-circle"></i>
                  Description cannot exceed 500 characters
                </div>
              </div>
            </div>

            <!-- Tips Section -->
            <div class="tips-section">
              <div class="tips-header">
                <i class="bi bi-lightbulb-fill"></i>
                <h4>Tips for a Successful Group</h4>
              </div>
              <div class="tips-grid">
                <div class="tip-item">
                  <div class="tip-icon">
                    <i class="bi bi-bullseye"></i>
                  </div>
                  <div class="tip-content">
                    <h5>Be Specific</h5>
                    <p>Choose a clear, descriptive name that tells others what your group is about</p>
                  </div>
                </div>
                <div class="tip-item">
                  <div class="tip-icon">
                    <i class="bi bi-geo"></i>
                  </div>
                  <div class="tip-content">
                    <h5>Location Matters</h5>
                    <p>Specify the exact area where matches will be held to attract local players</p>
                  </div>
                </div>
                <div class="tip-item">
                  <div class="tip-icon">
                    <i class="bi bi-chat-text"></i>
                  </div>
                  <div class="tip-content">
                    <h5>Share Your Vision</h5>
                    <p>Add a description to help others understand your group's purpose and style</p>
                  </div>
                </div>
                <div class="tip-item">
                  <div class="tip-icon">
                    <i class="bi bi-shield-check"></i>
                  </div>
                  <div class="tip-content">
                    <h5>You're in Control</h5>
                    <p>As the creator, you'll manage members and organize matches</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="form-actions">
              <button
                type="button"
                class="btn-action secondary"
                (click)="onCancel()"
                [disabled]="isSubmitting">
                <i class="bi bi-x-circle"></i>
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                class="btn-action primary"
                [disabled]="createGroupForm.invalid || isSubmitting"
                [class.loading]="isSubmitting">
                <div class="btn-content">
                  <div class="spinner" *ngIf="isSubmitting"></div>
                  <i class="bi bi-plus-circle" *ngIf="!isSubmitting"></i>
                  <span>{{ isSubmitting ? 'Creating Group...' : 'Create Group' }}</span>
                </div>
              </button>
            </div>
          </form>

          <!-- Success Message -->
          <div *ngIf="successMessage" class="message-card success">
            <div class="message-icon">
              <i class="bi bi-check-circle-fill"></i>
            </div>
            <div class="message-content">
              <h4>Success!</h4>
              <p>{{ successMessage }}</p>
            </div>
          </div>

          <!-- Error Message -->
          <div *ngIf="errorMessage" class="message-card error">
            <div class="message-icon">
              <i class="bi bi-exclamation-triangle-fill"></i>
            </div>
            <div class="message-content">
              <h4>Error</h4>
              <p>{{ errorMessage }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* CSS Variables */
    :host {
      --primary-green: #10b981;
      --primary-blue: #3b82f6;
      --secondary-purple: #8b5cf6;
      --warning-orange: #f59e0b;
      --error-red: #ef4444;
      --success-green: #10b981;
      --gray-50: #f9fafb;
      --gray-100: #f3f4f6;
      --gray-200: #e5e7eb;
      --gray-300: #d1d5db;
      --gray-400: #9ca3af;
      --gray-500: #6b7280;
      --gray-600: #4b5563;
      --gray-700: #374151;
      --gray-800: #1f2937;
      --gray-900: #111827;
      display: block;
      min-height: 100vh;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
    }

    /* Hero Section */
    .hero-section {
      background: linear-gradient(135deg, var(--success-green) 0%, var(--primary-blue) 100%);
      color: white;
      padding: 4rem 0;
      position: relative;
      overflow: hidden;
    }

    .hero-section::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300"><defs><pattern id="creation-pattern" patternUnits="userSpaceOnUse" width="100" height="100"><circle cx="50" cy="50" r="2" fill="rgba(255,255,255,0.1)"/></pattern></defs><rect width="1000" height="300" fill="url(%23creation-pattern)"/></svg>');
      opacity: 0.3;
    }

    .hero-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      z-index: 2;
      gap: 3rem;
    }

    .hero-text {
      flex: 1;
    }

    .hero-title {
      font-size: 3.5rem;
      font-weight: 800;
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      text-shadow: 0 4px 20px rgba(0,0,0,0.2);
    }

    .hero-title i {
      font-size: 3rem;
      animation: rotate 3s ease-in-out infinite;
    }

    .hero-subtitle {
      font-size: 1.25rem;
      opacity: 0.9;
      margin-bottom: 2rem;
      line-height: 1.6;
    }

    .hero-illustration {
      flex: 1;
      max-width: 300px;
    }

    .creation-graphic {
      width: 100%;
      height: 200px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .creation-circle {
      position: absolute;
      background: rgba(255,255,255,0.2);
      border: 3px solid rgba(255,255,255,0.3);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      backdrop-filter: blur(10px);
      animation: pulse 2s ease-in-out infinite;
    }

    .main-circle {
      width: 80px;
      height: 80px;
      font-size: 2rem;
      background: rgba(255,255,255,0.3);
      border: 3px solid rgba(255,255,255,0.5);
    }

    .creation-lines {
      position: absolute;
      width: 100%;
      height: 100%;
    }

    .line {
      position: absolute;
      background: rgba(255,255,255,0.3);
      border-radius: 2px;
    }

    .line-1 {
      width: 60px;
      height: 2px;
      top: 50%;
      left: 20px;
      transform: translateY(-50%) rotate(45deg);
      animation: expand 2s ease-in-out infinite;
    }

    .line-2 {
      width: 60px;
      height: 2px;
      top: 50%;
      right: 20px;
      transform: translateY(-50%) rotate(-45deg);
      animation: expand 2s ease-in-out infinite;
      animation-delay: 0.5s;
    }

    .line-3 {
      width: 2px;
      height: 60px;
      left: 50%;
      bottom: 20px;
      transform: translateX(-50%);
      animation: expand 2s ease-in-out infinite;
      animation-delay: 1s;
    }

    /* Form Section */
    .form-section {
      padding: 4rem 0;
    }

    .form-wrapper {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      border-radius: 24px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .form-header {
      background: linear-gradient(135deg, var(--gray-50), white);
      padding: 3rem 3rem 2rem;
      text-align: center;
      border-bottom: 1px solid var(--gray-200);
    }

    .form-title {
      font-size: 2rem;
      font-weight: 700;
      color: var(--gray-800);
      margin-bottom: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
    }

    .form-subtitle {
      font-size: 1.1rem;
      color: var(--gray-600);
      margin: 0;
      line-height: 1.5;
    }

    .create-form {
      padding: 3rem;
    }

    /* Form Groups */
    .form-group {
      margin-bottom: 2rem;
    }

    .form-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      color: var(--gray-700);
      margin-bottom: 0.75rem;
      font-size: 1rem;
    }

    .optional-badge {
      background: var(--gray-200);
      color: var(--gray-600);
      padding: 0.25rem 0.5rem;
      border-radius: 8px;
      font-size: 0.75rem;
      font-weight: 500;
      margin-left: auto;
    }

    /* Input Wrapper */
    .input-wrapper {
      position: relative;
    }

    .form-input {
      width: 100%;
      padding: 1rem 1rem 1rem 3rem;
      border: 2px solid var(--gray-200);
      border-radius: 12px;
      font-size: 1rem;
      transition: all 0.3s ease;
      background: white;
    }

    .form-input:focus {
      outline: none;
      border-color: var(--success-green);
      box-shadow: 0 0 0 3px rgba(16,185,129,0.1);
    }

    .form-input.invalid {
      border-color: var(--error-red);
      box-shadow: 0 0 0 3px rgba(239,68,68,0.1);
    }

    .input-icon {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--gray-400);
      pointer-events: none;
    }

    .form-input:focus + .input-icon {
      color: var(--success-green);
    }

    .form-input.invalid + .input-icon {
      color: var(--error-red);
    }

    /* Textarea */
    .textarea-wrapper {
      position: relative;
    }

    .form-textarea {
      width: 100%;
      padding: 1rem;
      border: 2px solid var(--gray-200);
      border-radius: 12px;
      font-size: 1rem;
      resize: vertical;
      min-height: 120px;
      transition: all 0.3s ease;
      font-family: inherit;
    }

    .form-textarea:focus {
      outline: none;
      border-color: var(--success-green);
      box-shadow: 0 0 0 3px rgba(16,185,129,0.1);
    }

    .form-textarea.invalid {
      border-color: var(--error-red);
      box-shadow: 0 0 0 3px rgba(239,68,68,0.1);
    }

    .character-count {
      position: absolute;
      bottom: 0.75rem;
      right: 1rem;
      font-size: 0.875rem;
      color: var(--gray-500);
      background: white;
      padding: 0.25rem 0.5rem;
      border-radius: 6px;
    }

    /* Field Errors */
    .field-errors {
      margin-top: 0.5rem;
    }

    .error-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--error-red);
      font-size: 0.875rem;
      margin-bottom: 0.25rem;
    }

    .error-item i {
      flex-shrink: 0;
    }

    /* Tips Section */
    .tips-section {
      background: var(--gray-50);
      border-radius: 16px;
      padding: 2rem;
      margin: 2rem 0;
    }

    .tips-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }

    .tips-header i {
      font-size: 1.5rem;
      color: var(--warning-orange);
    }

    .tips-header h4 {
      color: var(--gray-800);
      margin: 0;
      font-weight: 600;
    }

    .tips-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .tip-item {
      display: flex;
      gap: 1rem;
    }

    .tip-icon {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--success-green), #059669);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      flex-shrink: 0;
    }

    .tip-content h5 {
      color: var(--gray-800);
      margin: 0 0 0.5rem 0;
      font-weight: 600;
      font-size: 0.95rem;
    }

    .tip-content p {
      color: var(--gray-600);
      margin: 0;
      font-size: 0.875rem;
      line-height: 1.4;
    }

    /* Form Actions */
    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 1px solid var(--gray-200);
    }

    .btn-action {
      padding: 1rem 2rem;
      border-radius: 12px;
      border: none;
      font-weight: 600;
      font-size: 1rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      transition: all 0.3s ease;
      text-decoration: none;
      position: relative;
      overflow: hidden;
    }

    .btn-action.primary {
      background: linear-gradient(135deg, var(--success-green), #059669);
      color: white;
      flex: 1;
      justify-content: center;
    }

    .btn-action.primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(16,185,129,0.3);
    }

    .btn-action.secondary {
      background: var(--gray-100);
      color: var(--gray-700);
      border: 2px solid var(--gray-200);
    }

    .btn-action.secondary:hover:not(:disabled) {
      background: var(--gray-200);
      transform: translateY(-2px);
    }

    .btn-action:disabled {
      opacity: 0.7;
      cursor: not-allowed;
      transform: none !important;
    }

    .btn-content {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .spinner {
      width: 20px;
      height: 20px;
      border: 2px solid transparent;
      border-top: 2px solid currentColor;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    /* Message Cards */
    .message-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
      border-radius: 12px;
      margin-top: 2rem;
    }

    .message-card.success {
      background: rgba(16,185,129,0.1);
      border: 1px solid rgba(16,185,129,0.2);
    }

    .message-card.error {
      background: rgba(239,68,68,0.1);
      border: 1px solid rgba(239,68,68,0.2);
    }

    .message-icon {
      font-size: 2rem;
      flex-shrink: 0;
    }

    .message-card.success .message-icon {
      color: var(--success-green);
    }

    .message-card.error .message-icon {
      color: var(--error-red);
    }

    .message-content h4 {
      margin: 0 0 0.5rem 0;
      font-weight: 600;
    }

    .message-content p {
      margin: 0;
      color: var(--gray-600);
    }

    .message-card.success .message-content h4 {
      color: var(--success-green);
    }

    .message-card.error .message-content h4 {
      color: var(--error-red);
    }

    /* Animations */
    @keyframes rotate {
      0%, 100% {
        transform: rotate(0deg);
      }
      50% {
        transform: rotate(180deg);
      }
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
        transform: scale(1);
      }
      50% {
        opacity: 0.8;
        transform: scale(1.05);
      }
    }

    @keyframes expand {
      0%, 100% {
        opacity: 0.3;
        transform: scale(1);
      }
      50% {
        opacity: 1;
        transform: scale(1.1);
      }
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .hero-content {
        flex-direction: column;
        text-align: center;
        gap: 2rem;
      }

      .hero-title {
        font-size: 2.5rem;
      }

      .form-wrapper {
        margin: 0 1rem;
        border-radius: 16px;
      }

      .form-header,
      .create-form {
        padding: 2rem 1.5rem;
      }

      .tips-grid {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column;
      }

      .btn-action {
        justify-content: center;
      }
    }

    @media (max-width: 480px) {
      .hero-section {
        padding: 2rem 0;
      }

      .hero-title {
        font-size: 2rem;
      }

      .hero-subtitle {
        font-size: 1rem;
      }

      .form-header,
      .create-form {
        padding: 1.5rem 1rem;
      }

      .tips-section {
        padding: 1.5rem;
      }

      .tip-item {
        flex-direction: column;
        text-align: center;
      }
    }
  `]
})
export class CreateGroupComponent implements OnInit {
  createGroupForm: FormGroup;
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';


  groupId: string | null = null;
  isEditMode = false;

  constructor(
    private fb: FormBuilder,
    private matchGroupService: MatchGroupService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.createGroupForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(500)]],
      location: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.groupId = params['groupId'] || null;
      if (this.groupId) {
        this.isEditMode = true;
        this.matchGroupService.getGroupById(this.groupId).subscribe({
          next: (group) => {
            this.createGroupForm.patchValue({
              name: group.name,
              description: group.description || '',
              location: group.location
            });
          },
          error: () => {
            this.errorMessage = 'Failed to load group data for editing.';
          }
        });
      } else {
        this.isEditMode = false;
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.createGroupForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getCharacterCount(): number {
    const description = this.createGroupForm.get('description')?.value || '';
    return description.length;
  }

  onSubmit(): void {
    if (this.createGroupForm.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';
      this.successMessage = '';

      const groupRequest: MatchGroupRequest = {
        name: this.createGroupForm.value.name,
        description: this.createGroupForm.value.description || undefined,
        location: this.createGroupForm.value.location
      };

      if (this.isEditMode && this.groupId) {
        this.matchGroupService.updateGroup(this.groupId, groupRequest).subscribe({
          next: (updatedGroup) => {
            this.isSubmitting = false;
            this.successMessage = 'Group updated successfully! Redirecting to the group...';
            setTimeout(() => {
              this.router.navigate(['/groups', updatedGroup.id]);
            }, 2000);
          },
          error: (error) => {
            this.isSubmitting = false;
            this.errorMessage = 'Failed to update group. Please try again.';
            console.error('Error updating group:', error);
          }
        });
      } else {
        this.matchGroupService.createGroup(groupRequest).subscribe({
          next: (createdGroup) => {
            this.isSubmitting = false;
            this.successMessage = 'Group created successfully! Redirecting to your new group...';
            setTimeout(() => {
              this.router.navigate(['/groups', createdGroup.id]);
            }, 2000);
          },
          error: (error) => {
            this.isSubmitting = false;
            this.errorMessage = 'Failed to create group. Please try again.';
            console.error('Error creating group:', error);
          }
        });
      }
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.createGroupForm.controls).forEach(key => {
        const control = this.createGroupForm.get(key);
        control?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/groups']);
  }
}

