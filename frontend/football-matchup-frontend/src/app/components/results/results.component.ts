
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ResultsService } from '../../services/results.service';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.css']
})
export class ResultsComponent implements OnInit {
  results: any;
  loading = true;
  error: string | null = null;

  constructor(private resultsService: ResultsService) {}

  ngOnInit(): void {
    this.resultsService.getResults().subscribe({
      next: (data: any) => {
        console.log('Results API data:', data);
        this.results = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Results API error:', err);
        this.error = 'Failed to load results.';
        this.loading = false;
      }
    });
  }
}
