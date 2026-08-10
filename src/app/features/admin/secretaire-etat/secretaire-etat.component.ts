import { Component, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { MinistereService } from '../../../core/services/ministere.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SecretaireEtat } from '../../../core/models/event.model';

@Component({
  selector: 'app-admin-secretaire-etat',
  standalone: true,
  imports: [RouterModule, FormsModule, CommonModule],
  templateUrl: './secretaire-etat.component.html',
  styleUrl: './secretaire-etat.component.scss',
})
export class AdminSecretaireEtatComponent {

  readonly API_URL = environment.FileUrl;

  secretaires = signal<SecretaireEtat[]>([]);
  loading = signal(true);
  showModal = signal(false);
  editingSecretaire = signal<SecretaireEtat | null>(null);
  saving = signal(false);
  currentPage = signal(1);
  pageSize = 6;
  totalPages = signal(1);

  form: any = {
    nom: '',
    prenom: '',
    titre: '',
    biographie: '',
    secretariat: '',
    photo: null,
    ordreAffichage: 1,
    isActif: true,
    ministereId: 1
  };

  notification = signal<{ show: boolean; type: string; message: string }>({
    show: false, type: 'success', message: ''
  });

  confirmModal = signal<{ show: boolean; message: string; onConfirm: () => void }>({
    show: false, message: '', onConfirm: () => {}
  });

  constructor(private apiService: MinistereService) {}

  ngOnInit(): void {
    this.loadSecretaires();
  }

  loadSecretaires(): void {
    this.loading.set(true);
    this.apiService.getAllSecretaireEtat().subscribe({
      next: (res) => {
        this.secretaires.set(res);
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

  paginatedSecretaires() {
    const all = this.secretaires();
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
    this.form = { nom: '', prenom: '', titre: '', biographie: '', secretariat: '', photo: null, ordreAffichage: 1, isActif: true, ministereId: 1 };
    this.editingSecretaire.set(null);
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.editingSecretaire.set(null);
  }

  editSecretaire(s: SecretaireEtat) {
    this.form = { ...s, photo: null };
    this.editingSecretaire.set(s);
    this.showModal.set(true);
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.form.photo = input.files[0];
    }
  }

  getImageUrl(path?: string): string | null {
    return path ? this.API_URL + path : null;
  }

  saveSecretaire() {
    this.saving.set(true);

    const data = {
      nom: this.form.nom,
      prenom: this.form.prenom,
      titre: this.form.titre,
      biographie: this.form.biographie,
      secretariat: this.form.secretariat || '',
      ordreAffichage: this.form.ordreAffichage || 1,
      isActif: this.form.isActif ?? true,
      ministereId: this.form.ministereId || 1
    };

    const formData = new FormData();
    formData.append('secretaire', new Blob([JSON.stringify(data)], { type: 'application/json' }));

    if (this.form.photo instanceof File) {
      formData.append('photo', this.form.photo);
    }

    const edit = this.editingSecretaire();
    const request = edit
      ? this.apiService.updateSecretaireEtat(edit.id, formData)
      : this.apiService.createSecretaireEtat(formData);

    request.subscribe({
      next: () => {
        this.showNotification('success', edit ? 'Secrétaire modifié !' : 'Secrétaire créé !');
        this.loadSecretaires();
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

  deleteSecretaire(s: SecretaireEtat) {
    this.confirmModal.set({
      show: true,
      message: `Voulez-vous vraiment supprimer "${s.prenom} ${s.nom}" ?`,
      onConfirm: () => {
        this.apiService.deleteSecretaireEtat(s.id).subscribe({
          next: () => {
            this.showNotification('success', 'Secrétaire supprimé.');
            this.loadSecretaires();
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
    setTimeout(() => this.notification.set({ show: false, type: '', message: '' }), 3000);
  }
}
