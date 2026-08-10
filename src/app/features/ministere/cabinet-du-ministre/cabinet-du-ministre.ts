import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Cabinet } from '../../../core/models/event.model';
import { environment } from '../../../../environments/environment';
import { MinistereService } from '../../../core/services/ministere.service';

@Component({
  selector: 'app-cabinet-du-ministre',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './cabinet-du-ministre.html',
  styleUrl: './cabinet-du-ministre.scss',
})
export class CabinetDuMinistre implements OnInit {

  private readonly API_URL = environment.FileUrl;
  private cdr = inject(ChangeDetectorRef);

  cabinets: Cabinet[] = [];
  loading = true;

  constructor(
    private apiService: MinistereService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCabinets();
  }

  private loadCabinets(): void {
    this.apiService.getAllCabinet().subscribe({
      next: (response: any) => {                    // ← Correction ici
        this.cabinets = Array.isArray(response)
          ? response
          : (response?.data || []);

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur chargement cabinet:', err);
        this.cabinets = [];
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getImageUrl(path?: string): string {
    return path ? this.API_URL + path : 'assets/images/armoirie.png';
  }

  getAcronyme(cabinet: any): string {
    if (!cabinet) return '??';
    const text = cabinet.acronyme || cabinet.nomComplet || '??';
    return text.slice(0, 2).toUpperCase();
  }

   voirDetail(id: number) {
    if (id) {
      this.router.navigate(['/ministere/cabinet', id]);
    } else {
      console.warn('ID du cabinet manquant');
    }
  }
}
