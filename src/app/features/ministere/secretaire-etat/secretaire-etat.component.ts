import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SecretaireEtat } from '../../../core/models/event.model';
import { environment } from '../../../../environments/environment';
import { MinistereService } from '../../../core/services/ministere.service';

@Component({
  selector: 'app-secretaire-etat',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './secretaire-etat.component.html',
  styleUrl: './secretaire-etat.component.scss',
})
export class SecretaireEtatComponent {

  private readonly API_URL = environment.FileUrl;
  secretaires: SecretaireEtat[] = [];
  selected: SecretaireEtat | null = null;
  loading = true;

  constructor(private apiService: MinistereService) {}

  ngOnInit(): void {
    this.apiService.getAllSecretaireEtat().subscribe({
      next: (response) => {
        this.secretaires = response;
        if (response.length > 0) {
          this.selected = response[0];
        }
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  selectSecretaire(s: SecretaireEtat) {
    this.selected = s;
  }

  getImageUrl(path?: string): string | null {
    return path ? this.API_URL + path : null;
  }
}
