import { Component, signal } from '@angular/core';
import { Cabinet } from '../../../core/models/event.model';
import { RouterModule } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { MinistereService } from '../../../core/services/ministere.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cabinet-des',
  imports: [RouterModule, FormsModule, CommonModule],
  templateUrl: './cabinet-des.html',
  styleUrl: './cabinet-des.scss',
})
export class CabinetDes {

  readonly API_URL = environment.FileUrl;

  cabinets = signal<Cabinet[]>([]);
  loading = signal(true);
  showModal = signal(false);
  editingCabinet = signal<Cabinet | null>(null);
  saving = signal(false);
  currentPage = signal(1);
  pageSize = 6;
  totalPages = signal(1);

  form: any = {
    nomComplet: '',
    acronyme: '',
    description: '',
    logo: null,
    ordreAffichage: 1,
    isActif: true
  };

  notification = signal<{ show: boolean; type: string; message: string }>({
    show: false,
    type: 'success',
    message: ''
  });

  confirmModal = signal<{ show: boolean; message: string; onConfirm: () => void }>({
    show: false,
    message: '',
    onConfirm: () => {}
  });

  constructor(private apiService: MinistereService) {}

  ngOnInit(): void {
    this.loadCabinets();
  }

  loadCabinets(): void {
    this.loading.set(true);
    this.apiService.getAllCabinet().subscribe({
      next: (res) => {
        this.cabinets.set(res);
        this.totalPages.set(Math.ceil(res.length / this.pageSize));
        this.currentPage.set(1);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.loading.set(false);
      }
    });
  }

  paginatedCabinets() {
    const all = this.cabinets();
    const start = (this.currentPage() - 1) * this.pageSize;
    return all.slice(start, start + this.pageSize);
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
    }
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
    }
  }

  openModal() {
    this.form = { nomComplet: '', acronyme: '', description: '', logo: null, ordreAffichage: 1, isActif: true };
    this.editingCabinet.set(null);
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.editingCabinet.set(null);
  }

  editCabinet(c: Cabinet) {
    this.form = { ...c, logo: null };
    this.editingCabinet.set(c);
    this.showModal.set(true);
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.form.logo = input.files[0];
    }
  }

  getImageUrl(path?: string): string | null {
    return path ? this.API_URL + path : null;
  }

  saveCabinet() {
    this.saving.set(true);

    const cabinetData = {
      nomComplet: this.form.nomComplet,
      acronyme: this.form.acronyme || '',
      description: this.form.description || '',
      ordreAffichage: this.form.ordreAffichage || 1,
      isActif: this.form.isActif ?? true,
      ministereId: this.form.ministereId || 1
    };

    const formData = new FormData();
    formData.append('cabinet', new Blob([JSON.stringify(cabinetData)], { type: 'application/json' }));

    if (this.form.logo instanceof File) {
      formData.append('logo', this.form.logo);
    }

    const edit = this.editingCabinet();

    const request = edit
      ? this.apiService.updateCabinet(edit.id, formData)
      : this.apiService.createCabinet(formData);

    request.subscribe({
      next: () => {
        this.showNotification('success', edit ? 'Cabinet modifié !' : 'Cabinet créé !');
        this.loadCabinets();
        this.closeModal();
        this.saving.set(false);
      },
      error: (err) => {
        console.error('Erreur save:', err);
        this.showNotification('error', 'Une erreur est survenue.');
        this.saving.set(false);
      }
    });
  }

  deleteCabinet(c: Cabinet) {
    this.confirmModal.set({
      show: true,
      message: `Voulez-vous vraiment supprimer "${c.nomComplet}" ?`,
      onConfirm: () => {
        this.apiService.deleteCabinet(c.id).subscribe({
          next: () => {
            this.showNotification('success', 'Cabinet supprimé.');
            this.loadCabinets();
          },
          error: () => this.showNotification('error', 'Erreur lors de la suppression.')
        });
        this.closeConfirmModal();
      }
    });
  }

  closeConfirmModal() {
    this.confirmModal.set({ show: false, message: '', onConfirm: () => {} });
  }

  showNotification(type: string, message: string) {
    this.notification.set({ show: true, type, message });
    setTimeout(() => this.notification.set({
      show: false, type: '', message: ''
    }), 3000);
  }
}
