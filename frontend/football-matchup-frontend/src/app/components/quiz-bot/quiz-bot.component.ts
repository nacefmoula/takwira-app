import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuizBotService } from '../../services/quiz-bot.service';

@Component({
  selector: 'app-quiz-bot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="quizbot-bg">
      <div class="quizbot-field-visuals">
        <svg class="quizbot-field-svg" viewBox="0 0 1200 320" width="100%" height="320" preserveAspectRatio="none">
          <ellipse cx="600" cy="240" rx="480" ry="40" fill="#13f28712"/>
          <ellipse cx="600" cy="240" rx="320" ry="20" fill="#0d6efd0a"/>
          <ellipse cx="600" cy="180" rx="160" ry="8" fill="#0d6efd26"/>
          <circle cx="600" cy="160" r="60" fill="none" stroke="#0d6efd55" stroke-width="4"/>
        </svg>
        <div class="quizbot-ball ball1"></div>
        <div class="quizbot-ball ball2"></div>
        <div class="quizbot-ball ball3"></div>
      </div>
      <div class="quizbot-container glassy">
        <div class="quizbot-header">
          <div class="quizbot-botlogo neon-glow">
            <svg width="56" height="56" viewBox="0 0 56 56">
              <defs>
                <radialGradient id="quizbot-botg" cx="50%" cy="50%" r="90%">
                  <stop offset="0%" stop-color="#13f287"/>
                  <stop offset="100%" stop-color="#0d6efd"/>
                </radialGradient>
              </defs>
              <circle cx="28" cy="28" r="25" fill="url(#quizbot-botg)" />
              <circle cx="28" cy="28" r="11" fill="#fff" fill-opacity="0.92"/>
              <polygon points="28,14 38,28 28,42 18,28" fill="#0d6efd" opacity="0.8"/>
              <circle cx="28" cy="28" r="5" fill="#13f287"/>
            </svg>
          </div>
          <div>
            <h2>Football AI Quiz Bot</h2>
            <div class="subtitle">Your smart football companion</div>
          </div>
        </div>
        <div class="quizbot-chat">
          <div *ngFor="let msg of messages" [ngClass]="msg.role === 'user' ? 'user-bubble' : 'bot-bubble'" class="chat-bubble">
            <span *ngIf="msg.role === 'user'" class="user-label">You</span>
            <span *ngIf="msg.role === 'assistant'" class="bot-label"><i class="bi bi-robot"></i> Bot</span>
            <span [innerHTML]="msg.content"></span>
          </div>
        </div>
        <form (ngSubmit)="sendMessage()" class="quizbot-input-row">
          <input [(ngModel)]="userMessage" name="userMessage" class="quizbot-input" placeholder="Ask a football question..." required [disabled]="loading" autocomplete="off" />
          <button class="quizbot-send-btn neon-btn" type="submit" [disabled]="loading">Send</button>
        </form>
        <button class="quizbot-gen-btn neon-btn" (click)="getQuiz()" [disabled]="loading">
          <i class="bi bi-lightbulb"></i> Generate Football Quiz
        </button>
        <div *ngIf="loading" class="quizbot-loading">
          <div class="loader"></div>
          <p>Thinking...</p>
        </div>
        <div *ngIf="quiz" class="quizbot-quizcard glassy">
          <div class="quizbot-quizheader">
            <span class="quizbot-botlogo small">
              <svg width="32" height="32" viewBox="0 0 56 56">
                <circle cx="28" cy="28" r="25" fill="#0d6efd"/>
                <circle cx="28" cy="28" r="11" fill="#fff" fill-opacity="0.93"/>
                <polygon points="28,14 38,28 28,42 18,28" fill="#13f287" opacity="0.93"/>
                <circle cx="28" cy="28" r="5" fill="#0d6efd"/>
              </svg>
            </span>
            <h4>Football Quiz</h4>
          </div>
          <div class="quizbot-quizcontent" [innerHTML]="quiz"></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
   .quizbot-bg {
  min-height: 100vh;
  width: 100vw;
  background: radial-gradient(ellipse 120% 80% at 60% 20%, #181e3a 50%, #0d0f1b 100%);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  position: relative;
  z-index: 0;
}

.quizbot-field-visuals {
  position: absolute;
  inset: 0;
  width: 100vw;
  height: 100%;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
}
.quizbot-field-svg {
  position: absolute;
  left: 0; right: 0; bottom: 0;
  z-index: 2;
  filter: blur(2px) brightness(1.08);
  opacity: .82;
}

.quizbot-ball {
  position: absolute;
  width: 54px; height: 54px;
  background: radial-gradient(circle 24px at 30% 30%, #12ffe2 60%, #1f2962 100%);
  border-radius: 50%;
  box-shadow: 0 0 16px #00ffe4aa, 0 0 32px #0ff7;
  opacity: 0.7;
  z-index: 3;
  animation: botball-float 3.2s infinite alternate cubic-bezier(.8,-0.25,.5,1.25);
}
.quizbot-ball.ball1 { left: 4%; top: 19%; animation-delay: 0s; }
.quizbot-ball.ball2 { right: 7%; top: 64%; animation-delay: 1.4s; }
.quizbot-ball.ball3 { left: 78%; top: 27%; animation-delay: 2.3s; }
@keyframes botball-float {
  0% { transform: translateY(0) scale(1);}
  40% { transform: translateY(-36px) scale(1.05);}
  100% { transform: translateY(0) scale(1);}
}

.quizbot-container {
  max-width: 750px;
  width: 96vw;
  min-width: 0;
  margin: 76px auto;
  padding: 3.2rem 2.5rem 2.5rem 2.5rem;
  background: rgba(20,28,54, 0.98);
  border-radius: 32px;
  box-shadow: 0 20px 64px #0ff4, 0 0 0 3px #13f28718;
  position: relative;
  z-index: 10;
  overflow: hidden;
  border: 2px solid #13f28766;
  backdrop-filter: blur(24px) saturate(1.15);
  transition: max-width 0.3s, padding 0.3s, border-radius 0.3s;
}
@media (max-width: 900px) {
  .quizbot-container {
    max-width: 99vw;
    padding: 2rem 0.5rem;
    border-radius: 24px;
  }
}

.quizbot-header {
  display: flex;
  align-items: center;
  gap: 1.3rem;
  margin-bottom: 1.7rem;
  border-bottom: 2px dashed #13f28733;
  padding-bottom: 0.8rem;
}
.quizbot-botlogo {
  width: 56px; height: 56px; border-radius: 50%;
  background: linear-gradient(135deg, #0ff, #13f287 60%, #0d6efd 100%);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 0 20px #13f28777, 0 0 40px #0ff4, 0 0 5px #13f28744;
  animation: botglow 2.2s infinite alternate;
}
@keyframes botglow {
  0% { box-shadow: 0 0 20px #13f28777, 0 0 40px #0ff4, 0 0 5px #13f28744; }
  100% { box-shadow: 0 0 30px #13f287cc, 0 0 60px #0ff8, 0 0 10px #13f28799; }
}
.quizbot-botlogo.small { width: 32px; height: 32px; }

.quizbot-header h2 {
  font-size: 2.1rem;
  font-weight: 800;
  margin: 0 0 2px 0;
  letter-spacing: -0.01em;
  background: linear-gradient(90deg,#0ff 40%, #13f287 80%, #fff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 6px #0ff7,0 2px 12px #13f28733;
}
.subtitle {
  color: #13f287;
  font-size: 1.08rem;
  margin: 0 0 2px 0;
  font-style: italic;
  letter-spacing: 0.5px;
  font-weight: 600;
  text-shadow: 0 0 8px #0ff5;
}

.quizbot-chat {
  min-height: 160px;
  max-height: 270px;
  overflow-y: auto;
  margin-bottom: 1.3rem;
  padding-right: 4px;
  scrollbar-width: thin;
  background: none;
}
.chat-bubble {
  margin-bottom: 0.8rem;
  padding: 0.97rem 1.28rem;
  border-radius: 30px 16px 30px 16px;
  max-width: 90%;
  word-break: break-word;
  font-size: 1.1rem;
  position: relative;
  box-shadow: 0 2.5px 16px #0ff3, 0 2px 8px #13f2870a;
  animation: botFadeIn 0.43s;
  border: none;
  opacity: 0.98;
}
.user-bubble {
  background: linear-gradient(95deg, #0ff 60%, #13f287 100%);
  color: #0c144a;
  margin-left: auto;
  text-align: right;
  font-weight: 800;
  border-right: 4px solid #0d6efd;
  box-shadow: 0 0 12px #0ff8, 0 0 8px #13f28733;
}
.bot-bubble {
  background: linear-gradient(to right, #191f3b 80%, #13f2871f 100%);
  color: #13f287;
  margin-right: auto;
  text-align: left;
  border-left: 4px solid #13f287;
  box-shadow: 0 0 10px #13f28722;
  font-weight: 500;
}
.user-label, .bot-label {
  font-size: 0.83em;
  font-weight: 900;
  margin-right: 0.6em;
  opacity: 0.58;
  letter-spacing: .01em;
  text-transform: uppercase;
}
.user-label { color: #13f287cc; }
.bot-label { color: #0ff; }

.quizbot-input-row {
  display: flex;
  gap: 0.6rem;
  margin-bottom: 1.1rem;
}
.quizbot-input {
  flex: 1;
  border-radius: 17px;
  border: none;
  padding: 0.77rem 1.19rem;
  font-size: 1.15rem;
  outline: none;
  transition: border 0.18s, box-shadow 0.18s;
  background: rgba(12,18,46,0.98);
  color: #fff;
  box-shadow: 0 0 0 2px #0ff3;
}
.quizbot-input:focus {
  border: none;
  box-shadow: 0 0 0 4px #13f28766;
  background: #111b34;
}
.neon-btn {
  background: linear-gradient(90deg, #0ff 60%, #13f287 100%);
  color: #0c144a;
  border: none;
  border-radius: 16px;
  padding: 0.74rem 1.3rem;
  font-size: 1.08rem;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.18s, box-shadow 0.18s, color 0.18s;
  box-shadow: 0 0 8px #0ff6, 0 0 16px #13f28733;
  text-shadow: 0 1px 5px #fff;
  letter-spacing: 0.01em;
}
.neon-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.quizbot-gen-btn { width: 100%; margin-bottom: 1.2rem;}
.quizbot-send-btn { min-width: 105px;}
.quizbot-loading {
  display: flex; flex-direction: column; align-items: center; margin: 1.2rem 0;
}
.loader {
  border: 4px solid #172148;
  border-top: 4px solid #13f287;
  border-radius: 50%;
  width: 38px; height: 38px;
  animation: botspin 1.1s linear infinite;
  margin-bottom: 0.6rem;
  box-shadow: 0 0 8px #0ff55;
}
@keyframes botspin { 0% { transform: rotate(0); } 100% { transform: rotate(360deg);} }

.quizbot-quizcard {
  background: linear-gradient(120deg, #0ff8 20%, #13f28711 100%);
  border-radius: 20px;
  box-shadow: 0 2px 16px #13f28726, 0 0 0 3px #0ff4;
  padding: 1.7rem 1.1rem;
  margin-top: 1.3rem;
  animation: botFadeIn 0.6s;
  border: none;
}
.quizbot-quizheader {
  display: flex; align-items: center; gap: .8rem; margin-bottom: .8rem;
}
.quizbot-quizcontent {
  font-size: 1.15rem;
  color: #fff;
  font-weight: 600;
  text-shadow: 0 0 2px #0ff9, 0 0 4px #13f28733;
  background: none;
}

@keyframes botFadeIn { from { opacity: 0; transform: translateY(10px);} to { opacity: 1; transform: translateY(0);} }

@media (max-width: 700px) {
  .quizbot-container { max-width: 99vw; margin: 32px auto;}
  .quizbot-header { gap: .8rem;}
  .quizbot-botlogo { width: 40px; height: 40px;}
  .quizbot-botlogo.small { width: 22px; height: 22px;}
  .quizbot-field-svg { height: 90px;}
}
  `]
})
export class QuizBotComponent {
  userMessage = '';
  messages: { role: string, content: string }[] = [];
  loading = false;
  quiz: string | null = null;

  constructor(private quizBotService: QuizBotService) {}

  sendMessage() {
    if (!this.userMessage.trim()) return;
    this.loading = true;
    this.messages.push({ role: 'user', content: this.userMessage });
    this.quizBotService.askFootballQuestion(this.userMessage).subscribe({
      next: (res) => {
        let content = 'No response.';
        if (res?.response) {
          content = res.response;
        } else if (Array.isArray(res) && res[0]?.response) {
          content = res[0].response;
        } else if (res?.generated_text) {
          content = res.generated_text;
        } else if (Array.isArray(res) && res[0]?.generated_text) {
          content = res[0].generated_text;
        }
        this.messages.push({ role: 'assistant', content });
        this.loading = false;
        this.userMessage = '';
      },
      error: () => {
        this.messages.push({ role: 'assistant', content: 'Error: Could not get a response.' });
        this.loading = false;
      }
    });
  }

  getQuiz() {
    this.loading = true;
    this.quizBotService.getFootballQuiz().subscribe({
      next: (res) => {
        let quiz = 'No quiz generated.';
        if (res?.response) {
          quiz = res.response;
        } else if (Array.isArray(res) && res[0]?.response) {
          quiz = res[0].response;
        } else if (res?.generated_text) {
          quiz = res.generated_text;
        } else if (Array.isArray(res) && res[0]?.generated_text) {
          quiz = res[0].generated_text;
        }
        this.quiz = quiz;
        this.loading = false;
      },
      error: () => {
        this.quiz = 'Error: Could not generate quiz.';
        this.loading = false;
      }
    });
  }
}
