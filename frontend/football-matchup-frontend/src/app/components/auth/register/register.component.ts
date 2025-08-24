import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ErrorHandlerService } from '../../../services/error-handler.service';
import { SignupRequest } from '../../../models/auth.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <!-- Background Elements -->
      <div class="auth-background">
        <div class="football-pattern"></div>
        <div class="gradient-overlay"></div>
      </div>

      <!-- Features Section -->
      <div class="features-section">
        <div class="feature-item">
          <div class="feature-icon">
            <i class="bi bi-people"></i>
          </div>
          <h4>Join the Community</h4>
          <p>Connect with thousands of football enthusiasts in your area</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon">
            <i class="bi bi-calendar-event"></i>
          </div>
          <h4>Easy Scheduling</h4>
          <p>Create and manage football matches with our intuitive tools</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon">
            <i class="bi bi-award"></i>
          </div>
          <h4>Track Achievements</h4>
          <p>Monitor your progress and earn badges for your performance</p>
        </div>
      </div>

      <!-- Main Content -->
      <div class="auth-content">
        <!-- Logo Section -->
        <div class="logo-section">
          <div class="logo-container">
            <i class="bi bi-dribbble football-icon"></i>
            <h1 class="app-title">Takwira</h1>
          </div>
          <p class="app-subtitle">Start Your Football Journey</p>
        </div>

        <!-- Register Form -->
        <div class="auth-form-container">
          <div class="auth-form-header">
            <h2><i class="bi bi-person-plus"></i> Create Account</h2>
            <p>Join thousands of football players</p>
          </div>

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
            <!-- Name Fields -->
            <div class="form-row">
              <div class="form-group">
                <label for="firstName" class="form-label">
                  <i class="bi bi-person"></i> First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  formControlName="firstName"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('firstName')"
                  placeholder="Enter your first name"
                  autocomplete="given-name"
                >
                <div *ngIf="isFieldInvalid('firstName')" class="invalid-feedback">
                  <i class="bi bi-exclamation-circle"></i>
                  <span *ngIf="registerForm.get('firstName')?.errors?.['required']">First name is required</span>
                </div>
              </div>

              <div class="form-group">
                <label for="lastName" class="form-label">
                  <i class="bi bi-person"></i> Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  formControlName="lastName"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('lastName')"
                  placeholder="Enter your last name"
                  autocomplete="family-name"
                >
                <div *ngIf="isFieldInvalid('lastName')" class="invalid-feedback">
                  <i class="bi bi-exclamation-circle"></i>
                  <span *ngIf="registerForm.get('lastName')?.errors?.['required']">Last name is required</span>
                </div>
              </div>
            </div>

            <!-- Username Field -->
            <div class="form-group">
              <label for="username" class="form-label">
                <i class="bi bi-at"></i> Username
              </label>
              <input
                type="text"
                id="username"
                formControlName="username"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('username')"
                placeholder="Choose a username"
                autocomplete="username"
              >
              <div *ngIf="isFieldInvalid('username')" class="invalid-feedback">
                <i class="bi bi-exclamation-circle"></i>
                <span *ngIf="registerForm.get('username')?.errors?.['required']">Username is required</span>
                <span *ngIf="registerForm.get('username')?.errors?.['minlength']">Username must be at least 3 characters</span>
              </div>
            </div>

            <!-- Email Field -->
            <div class="form-group">
              <label for="email" class="form-label">
                <i class="bi bi-envelope"></i> Email Address
              </label>
              <input
                type="email"
                id="email"
                formControlName="email"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('email')"
                placeholder="Enter your email"
                autocomplete="email"
              >
              <div *ngIf="isFieldInvalid('email')" class="invalid-feedback">
                <i class="bi bi-exclamation-circle"></i>
                <span *ngIf="registerForm.get('email')?.errors?.['required']">Email is required</span>
                <span *ngIf="registerForm.get('email')?.errors?.['email']">Please enter a valid email</span>
              </div>
            </div>

            <!-- Phone Number Field -->
            <div class="form-group">
              <label for="phoneNumber" class="form-label">
                <i class="bi bi-telephone"></i> Phone Number <span class="optional">(Optional)</span>
              </label>
              <input
                type="tel"
                id="phoneNumber"
                formControlName="phoneNumber"
                class="form-control"
                placeholder="Enter your phone number"
                autocomplete="tel"
              >
            </div>

            <!-- Password Field -->
            <div class="form-group">
              <label for="password" class="form-label">
                <i class="bi bi-lock"></i> Password
              </label>
              <div class="password-input-container">
                <input
                  [type]="showPassword ? 'text' : 'password'"
                  id="password"
                  formControlName="password"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('password')"
                  placeholder="Create a password"
                  autocomplete="new-password"
                >
                <button
                  type="button"
                  class="password-toggle"
                  (click)="togglePassword()"
                  [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'"
                >
                  <i [class]="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                </button>
              </div>
              <div *ngIf="isFieldInvalid('password')" class="invalid-feedback">
                <i class="bi bi-exclamation-circle"></i>
                <span *ngIf="registerForm.get('password')?.errors?.['required']">Password is required</span>
                <span *ngIf="registerForm.get('password')?.errors?.['minlength']">Password must be at least 6 characters</span>
              </div>
              <div class="password-strength">
                <div class="strength-bar">
                  <div [class]="getPasswordStrengthClass()"></div>
                </div>
                <span class="strength-text">{{ getPasswordStrengthText() }}</span>
              </div>
            </div>

            <!-- Terms and Conditions -->
            <div class="form-group">
              <label class="checkbox-container">
                <input type="checkbox" formControlName="agreeToTerms">
                <span class="checkmark"></span>
                <span class="checkbox-label">
                  I agree to the <a href="#" class="terms-link">Terms of Service</a> and
                  <a href="#" class="terms-link">Privacy Policy</a>
                </span>
              </label>
              <div *ngIf="isFieldInvalid('agreeToTerms')" class="invalid-feedback">
                <i class="bi bi-exclamation-circle"></i>
                <span>You must agree to the terms and conditions</span>
              </div>
            </div>

            <!-- Error/Success Alerts -->
            <div *ngIf="errorMessage" class="alert alert-error">
              <i class="bi bi-exclamation-triangle"></i>
              <span>{{ errorMessage }}</span>
            </div>

            <div *ngIf="successMessage" class="alert alert-success">
              <i class="bi bi-check-circle"></i>
              <span>{{ successMessage }}</span>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              class="btn btn-primary btn-lg w-100"
              [disabled]="registerForm.invalid || isLoading"
            >
              <i *ngIf="!isLoading" class="bi bi-person-plus"></i>
              <div *ngIf="isLoading" class="spinner"></div>
              {{ isLoading ? 'Creating Account...' : 'Create Account' }}
            </button>

            <!-- Sign In Link -->
            <div class="auth-footer">
              <p>Already have an account?
                <a [routerLink]="['/login']" class="auth-link">
                  <i class="bi bi-box-arrow-in-right"></i> Sign in
                </a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
  .auth-container {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
  position: relative;
  background: radial-gradient(ellipse 120% 90% at 70% 20%, #0e1120 80%, #0ff2 100%);
  overflow: hidden;
  font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
}

/* --- BACKGROUNDS --- */
.auth-background {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}
.football-pattern {
  position: absolute;
  inset: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="900" height="700"><g><circle cx="70" cy="70" r="2.5" fill="rgba(255,255,255,0.12)"/><circle cx="430" cy="220" r="1.5" fill="rgba(255,255,255,0.09)"/><circle cx="800" cy="480" r="3" fill="rgba(255,255,255,0.08)"/></g></svg>');
  background-size: 400px 400px;
  opacity: 0.33;
  animation: float 28s ease-in-out infinite;
  pointer-events: none;
}
.gradient-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, #0ff3 10%, #13f28733 100%);
  z-index: 1;
  pointer-events: none;
}
@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg);}
  50% { transform: translateY(-18px) rotate(2deg);}
}

/* --- FEATURES PANEL --- */
.features-section {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 4.2rem 2.2rem;
  min-height: 100vh;
  background: linear-gradient(135deg, #181e3a 70%, #0ff2 100%);
  box-shadow: 0 0 32px #0ff3;
}
.feature-item {
  text-align: center;
  margin-bottom: 3.2rem;
  max-width: 330px;
  background: #0ff2;
  border-radius: 18px;
  box-shadow: 0 0 20px #0ff3;
  padding: 2.2rem 1.3rem 1.6rem 1.3rem;
  border-left: 5px solid #13f287;
  color: #181e3a;
}
.feature-icon {
  width: 88px; height: 88px;
  border-radius: 50%;
  background: linear-gradient(135deg, #13f287 0%, #0ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.3rem;
  font-size: 2.7rem;
  color: #fff;
  box-shadow: 0 0 22px #0ff6;
}
.feature-item h4 {
  color: #0ff;
  margin-bottom: 0.95rem;
  font-size: 1.3rem;
  font-weight: 900;
  letter-spacing: 0.01em;
}
.feature-item p {
  color: #181e3a;
  line-height: 1.7;
  margin: 0;
  font-weight: 700;
  opacity: 0.89;
}

/* --- AUTH CONTENT PANEL --- */
.auth-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 3.2rem 2rem 3.2rem 2rem;
  min-height: 100vh;
  background: rgba(22,28,54,0.96);
  backdrop-filter: blur(18px) saturate(1.12);
  box-shadow: 0 0 32px #0ff3, 0 0 0 6px #13f28733;
  overflow-y: auto;
  max-height: 100vh;
}

.logo-section {
  text-align: center;
  margin-bottom: 2.8rem;
}
.logo-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.2rem;
  margin-bottom: 0.6rem;
}
.football-icon {
  font-size: 3.5rem;
  color: #13f287;
  animation: pulse 2.5s infinite;
  filter: drop-shadow(0 0 8px #0ff4);
}
.app-title {
  font-family: 'Poppins', sans-serif;
  font-size: 2.9rem;
  font-weight: 900;
  letter-spacing: -0.01em;
  background: linear-gradient(90deg, #fff 40%, #0ff 90%, #13f287 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  text-shadow: 0 0 18px #0ff7;
}
.app-subtitle {
  color: #0ff;
  font-size: 1.19rem;
  font-weight: 700;
  margin: 0 0 0.9rem 0;
  letter-spacing: 0.01em;
  text-shadow: 0 0 6px #13f28766;
}

.auth-form-container {
  max-width: 450px;
  margin: 0 auto;
  width: 100%;
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 28px;
  box-shadow: 0 10px 40px #0ff4, 0 0 0 5px #13f28722;
  padding: 2.6rem 2.1rem 2.1rem 2.1rem;
  position: relative;
  z-index: 10;
}
.auth-form-header {
  text-align: center;
  margin-bottom: 2.2rem;
}
.auth-form-header h2 {
  color: #0ff;
  font-size: 1.7rem;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  font-weight: 900;
  text-shadow: 0 0 6px #13f28799;
}
.auth-form-header p {
  color: #13f287;
  margin: 0;
  font-weight: 700;
  opacity: 0.76;
}
.form-group {
  margin-bottom: 1.7rem;
}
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
  margin-bottom: 0.5rem;
  font-size: 1.07rem;
  letter-spacing: 0.01em;
}
.optional {
  font-weight: 600;
  color: #13f287;
  font-size: 0.85rem;
  opacity: 0.72;
}
.password-input-container { position: relative; }
.password-toggle {
  position: absolute;
  right: 14px; top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #0ff;
  cursor: pointer;
  padding: 5px;
  border-radius: 6px;
  transition: all 0.18s;
  font-size: 1.13rem;
}
.password-toggle:hover {
  color: #13f287;
  background: #13f28722;
}
.password-strength {
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.strength-bar {
  flex: 1;
  height: 6px;
  background: #181e3a;
  border-radius: 2px;
  overflow: hidden;
  box-shadow: 0 0 6px #0ff4;
}
.strength-bar > div {
  height: 100%;
  transition: all 0.3s;
  border-radius: 2px;
}
.strength-weak { width: 25%; background: #ff2d66; }
.strength-fair { width: 50%; background: #f59e0b; }
.strength-good { width: 75%; background: #3b82f6; }
.strength-strong { width: 100%; background: #13f287; }
.strength-text {
  font-size: 0.88rem;
  font-weight: 900;
  min-width: 70px;
  color: #0ff;
  text-shadow: 0 0 2px #13f28788;
}
.checkbox-container {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  cursor: pointer;
  position: relative;
  font-size: 1em;
}
.checkbox-container input[type="checkbox"] {
  opacity: 0;
  position: absolute;
}
.checkmark {
  width: 19px;
  height: 19px;
  border: 2.5px solid #0ff2;
  border-radius: 4px;
  background: #181e3a;
  position: relative;
  transition: all 0.2s;
  flex-shrink: 0;
  margin-top: 2px;
}
.checkbox-container input[type="checkbox"]:checked + .checkmark {
  background: #13f287;
  border-color: #13f287;
  box-shadow: 0 0 8px #13f28799;
}
.checkbox-container input[type="checkbox"]:checked + .checkmark::after {
  content: '✓';
  position: absolute;
  color: #fff;
  font-size: 13px;
  font-weight: 900;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
}
.checkbox-label {
  font-size: 0.95rem;
  color: #0ff;
  opacity: 0.85;
  font-weight: 700;
  line-height: 1.4;
}
.terms-link {
  color: #13f287;
  text-decoration: underline;
  font-weight: 800;
  transition: all 0.18s;
}
.terms-link:hover { color: #0ff; }

.alert {
  padding: 1.1rem;
  border-radius: 14px;
  margin-bottom: 1.4rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-weight: 900;
}
.alert-error {
  background: linear-gradient(90deg, #ff2d6618, #181e3a);
  border: 2.5px solid #ff2d66;
  color: #ff2d66;
  box-shadow: 0 0 10px #ff2d6688;
}
.alert-success {
  background: linear-gradient(90deg, #13f28722, #0ff3 100%);
  border: 2.5px solid #13f287;
  color: #13f287;
  box-shadow: 0 0 10px #13f28788;
}
.spinner {
  width: 17px;
  height: 17px;
  border: 2.5px solid transparent;
  border-top: 2.5px solid #13f287;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg);} }

.auth-footer {
  text-align: center;
  margin-top: 2.2rem;
}
.auth-footer p {
  color: #13f287;
  opacity: 0.7;
  margin: 0;
  font-weight: 700;
}
.auth-link {
  color: #0ff;
  font-weight: 900;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  transition: color 0.18s;
}
.auth-link:hover { color: #13f287; text-decoration: underline; }

/* --- RESPONSIVE DESIGN --- */
@media (max-width: 1100px) {
  .features-section { padding: 2rem 1.3rem; }
  .feature-item { margin-bottom: 2.2rem;}
  .feature-icon { width: 60px; height: 60px; font-size: 1.7rem;}
  .app-title { font-size: 2.3rem;}
  .auth-content { padding: 2.1rem;}
}
@media (max-width: 900px) {
  .auth-container { grid-template-columns: 1fr; grid-template-rows: auto 1fr;}
  .features-section { min-height: 0; padding: 1.7rem 1rem;}
  .auth-content { padding: 1.2rem;}
}
@media (max-width: 700px) {
  .features-section { padding: 1.1rem 0.6rem;}
  .feature-item { margin-bottom: 1.1rem;}
  .feature-icon { width: 40px; height: 40px; font-size: 1.2rem;}
  .app-title { font-size: 1.4rem;}
  .form-row { grid-template-columns: 1fr;}
}
  `]
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  showPassword = false;
  errorMessage = '';
  successMessage = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private errorHandler: ErrorHandlerService
  ) {}

  ngOnInit() {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: [''],
      password: ['', [Validators.required, Validators.minLength(6)]],
      agreeToTerms: [false, [Validators.requiredTrue]]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  getPasswordStrengthClass(): string {
    const password = this.registerForm.get('password')?.value || '';
    const strength = this.calculatePasswordStrength(password);

    if (strength < 2) return 'strength-weak';
    if (strength < 3) return 'strength-fair';
    if (strength < 4) return 'strength-good';
    return 'strength-strong';
  }

  getPasswordStrengthText(): string {
    const password = this.registerForm.get('password')?.value || '';
    const strength = this.calculatePasswordStrength(password);

    if (!password) return '';
    if (strength < 2) return 'Weak';
    if (strength < 3) return 'Fair';
    if (strength < 4) return 'Good';
    return 'Strong';
  }

  private calculatePasswordStrength(password: string): number {
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const signupData: SignupRequest = {
        firstName: this.registerForm.value.firstName,
        lastName: this.registerForm.value.lastName,
        username: this.registerForm.value.username,
        email: this.registerForm.value.email,
        phoneNumber: this.registerForm.value.phoneNumber || '',
        password: this.registerForm.value.password
      };

      this.authService.register(signupData).subscribe({
        next: (response) => {

          this.successMessage = 'Account created successfully! You can now log in.';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        },
        error: (error) => {
          // Use the error handler for standardized error processing
          const apiError = this.errorHandler.handleHttpError(error, 'Registration');
          this.errorMessage = apiError.userMessage || 'Registration failed. Please try again.';
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    } else {
      Object.keys(this.registerForm.controls).forEach(key => {
        this.registerForm.get(key)?.markAsTouched();
      });
    }
  }
}

