
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class QuizBotService {
  private apiUrl = environment.apiUrl + '/quiz-bot';

  constructor(private http: HttpClient) {}

  askFootballQuestion(question: string): Observable<any> {
    const prompt = `You are a helpful football expert AI assistant. Answer football questions and deliver quizzes about football.\nUser: ${question}`;
    const body = { prompt };
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    console.log('Sending to backend:', this.apiUrl, body);
    return this.http.post(this.apiUrl, body, { headers });
  }

  getFootballQuiz(): Observable<any> {
    const prompt = `You are a football quiz master. Generate a 5-question multiple choice football quiz. Each question should have 4 options and indicate the correct answer.`;
    const body = { prompt };
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    console.log('Sending to backend:', this.apiUrl, body);
    return this.http.post(this.apiUrl, body, { headers });
  }
}
