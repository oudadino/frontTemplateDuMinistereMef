import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Cabinet } from '../../../../core/models/event.model';
import { MinistereService } from '../../../../core/services/ministere.service';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-cabinet-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './cabinet-detail.component.html',
  styleUrls: ['./cabinet-detail.component.scss']
})
export class CabinetDetailComponent implements OnInit {
  cabinet: Cabinet | null = null;
  loading = true;

  private route = inject(ActivatedRoute);
  private apiService = inject(MinistereService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      if (!id) {
        this.loading = false;
        this.cdr.detectChanges();
        return;
      }
      this.loadDetail(id);
    });
  }

  private loadDetail(id: number): void {
    this.loading = true;
    this.apiService.getCabinetById(id).subscribe({
      next: (response: any) => {
        this.cabinet = response.data ?? response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getImageUrl(image?: string): string {
    if (!image) {
      return 'assets/images/armoirie.png';
    }
    if (image.startsWith('http')) {
      return image;
    }
    return `${environment.FileUrl}${image}`;
  }

  goBack(): void {
    window.history.back();
  }
}
