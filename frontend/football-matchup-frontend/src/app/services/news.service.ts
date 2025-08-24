import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface NewsArticle {
  title: string;
  description: string;
  link: string;
  pubDate: string;
  imageUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class NewsService {
  constructor(private http: HttpClient) {}

  getGoalNews(): Observable<NewsArticle[]> {
    return this.http.get<NewsArticle[]>('/api/news/goal');
  }
}
