import { Component, signal, inject, HostListener, computed, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Ministere } from '../../../core/models/event.model';
import { environment } from '../../../../environments/environment';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  activeSection: string = '';
  mobileMenuOpen = signal(false);
  searchOpen = signal(false);

  // Dropdowns au survol
  ministereOpen = signal(false);
  ressourcesOpen = signal(false);

  // Position calculée dynamiquement (position: fixed)
  ministerePos = signal({ left: 0, top: 0 });
  ressourcesPos = signal({ left: 0, top: 0 });

  @ViewChild('ministereBtn') ministereBtn?: ElementRef<HTMLElement>;
  @ViewChild('ressourcesBtn') ressourcesBtn?: ElementRef<HTMLElement>;

  private ministereTimeout: any;
  private ressourcesTimeout: any;

  ministeres = signal<Ministere[]>([]);
  ministere = signal<Ministere | null>(null);

  private readonly API_URL = environment.FileUrl;
  private apiService = inject(ApiService);

  logoUrl = computed(() => {
    const min = this.ministere();
    return min?.logo
      ? this.API_URL + min.logo
      : 'assets/images/armoirie.png';
  });

  altText = computed(() => {
    return this.ministere()?.nomReel || 'Burkina Faso';
  });

  constructor(private router: Router) {}

  ngOnInit() {
    this.loadMinistere();
  }

  loadMinistere(): void {
    this.apiService.getAllMins(0, 10).subscribe({
      next: (response) => {
        if (response.success && response.data.content?.length > 0) {
          this.ministeres.set(response.data.content);
          const firstId = response.data.content[0].id;
          this.loadMinistereById(firstId);
        }
      },
      error: (err) => console.error('Erreur chargement ministères', err)
    });
  }

  loadMinistereById(id: number) {
    this.apiService.getminById(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.ministere.set(response.data);
        }
      },
      error: (err) => console.error('Erreur chargement ministère', err)
    });
  }

  // ==================== Menus mobile / recherche ====================
  toggleMobileMenu() {
    this.mobileMenuOpen.update(v => !v);
  }

  toggleSearch() {
    this.searchOpen.update(v => !v);
  }

  // ==================== Dropdown Ministère (survol) ====================
  onMinistereEnter() {
    clearTimeout(this.ministereTimeout);
    if (this.ministereBtn) {
      const rect = this.ministereBtn.nativeElement.getBoundingClientRect();
      this.ministerePos.set({ left: rect.left, top: rect.bottom + 4 });
    }
    this.ressourcesOpen.set(false);
    this.ministereOpen.set(true);
  }

  onMinistereLeave() {
    this.ministereTimeout = setTimeout(() => this.ministereOpen.set(false), 150);
  }

  // ==================== Dropdown Ressources (survol) ====================
  onRessourcesEnter() {
    clearTimeout(this.ressourcesTimeout);
    if (this.ressourcesBtn) {
      const rect = this.ressourcesBtn.nativeElement.getBoundingClientRect();
      this.ressourcesPos.set({ left: rect.left, top: rect.bottom + 4 });
    }
    this.ministereOpen.set(false);
    this.ressourcesOpen.set(true);
  }

  onRessourcesLeave() {
    this.ressourcesTimeout = setTimeout(() => this.ressourcesOpen.set(false), 150);
  }

  closeMenus() {
    this.ministereOpen.set(false);
    this.ressourcesOpen.set(false);
  }

  // ==================== Navigation ====================
  goToAccueil() {
    this.activeSection = '';
    this.closeMenus();
    this.router.navigate(['/']).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  goToSection(section: string) {
    this.activeSection = '';
    this.closeMenus();
    if (this.router.url !== '/') {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => this.scrollTo(section), 100);
      });
    } else {
      this.scrollTo(section);
    }
  }

  scrollTo(section: string) {
    const element = document.getElementById(section);
    element?.scrollIntoView({ behavior: 'smooth' });
  }

  setActive(section: string) {
    this.activeSection = section;
  }

  ressourcesRoutes = ['/ressources/documents', '/ressources/politiques', '/faq'];
  ministereRoutes = [
    '/ministere/ministre', '/ministere/missions',
    '/ministere/organigramme', '/ministere/structures',
    '/ministere/CabinetDuMinistre', '/ministere/SecretaireEtat'
  ];

  isRessourcesActive(): boolean {
    return this.ressourcesRoutes.some(route => this.router.url.startsWith(route));
  }

  isMinistereActive(): boolean {
    return this.ministereRoutes.some(route => this.router.url.startsWith(route));
  }

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth >= 1024) this.mobileMenuOpen.set(false);
    this.closeMenus();
  }

  @HostListener('window:scroll')
  onScroll() {
    // Ferme les menus si on scrolle la page (la position calculée deviendrait fausse)
    this.closeMenus();
  }
}
