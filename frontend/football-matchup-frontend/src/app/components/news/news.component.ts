import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NewsService, NewsArticle } from '../../services/news.service';

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './news.component.html',
  styleUrls: ['./news.component.css']
})
export class NewsComponent implements OnInit {
  articles: NewsArticle[] = [];
  loading = true;
  error: string | null = null;

  constructor(private newsService: NewsService) {}

  ngOnInit(): void {
    this.newsService.getGoalNews().subscribe({
      next: (data) => {
        this.articles = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load news.';
        this.loading = false;
      }
    });
  }
}
