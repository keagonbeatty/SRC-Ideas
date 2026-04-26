import { Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  AdminService,
  AdminDivisionDto,
  AdminSpaceDto,
  AdminUserDto,
  FaChampionDto,
} from '../../../core/services/admin.service';

@Component({
  selector: 'app-champions',
  standalone: true,
  imports: [],
  templateUrl: './champions.html',
  styleUrl: './champions.sass',
})
export class Champions implements OnInit {
  private admin = inject(AdminService);

  divisions = signal<AdminDivisionDto[]>([]);
  spaces    = signal<AdminSpaceDto[]>([]);
  users     = signal<AdminUserDto[]>([]);

  selectedDivisionId = signal<string | null>(null);
  selectedSpaceId    = signal<string | null>(null);

  faChampions  = signal<FaChampionDto[]>([]);
  pickingFaId  = signal<string | null>(null);

  selectedDivision = computed(() =>
    this.divisions().find(d => d.id === this.selectedDivisionId()) ?? null
  );

  selectedSpace = computed(() =>
    this.spaces().find(s => s.id === this.selectedSpaceId()) ?? null
  );

  eligibleUsers = computed(() => {
    const divId = this.selectedDivisionId();
    if (!divId) return [];
    return this.users().filter(u => u.divisionId === divId);
  });

  ngOnInit(): void {
    this.admin.getDivisions().subscribe(d => this.divisions.set(d));
    this.admin.getSpaces().subscribe(s => this.spaces.set(s));
    this.admin.getUsers().subscribe(u => this.users.set(u));
  }

  selectDivision(id: string): void {
    if (this.selectedDivisionId() === id) {
      this.selectedDivisionId.set(null);
      this.selectedSpaceId.set(null);
      this.faChampions.set([]);
      this.pickingFaId.set(null);
      return;
    }
    this.selectedDivisionId.set(id);
    this.selectedSpaceId.set(null);
    this.faChampions.set([]);
    this.pickingFaId.set(null);
  }

  selectSpace(id: string): void {
    if (this.selectedSpaceId() === id) {
      this.selectedSpaceId.set(null);
      this.faChampions.set([]);
      this.pickingFaId.set(null);
      return;
    }
    this.selectedSpaceId.set(id);
    this.pickingFaId.set(null);
    this.loadChampions();
  }

  openPicker(faId: string): void {
    this.pickingFaId.set(this.pickingFaId() === faId ? null : faId);
  }

  assignChampion(faId: string, userId: string): void {
    const divId   = this.selectedDivisionId()!;
    const spaceId = this.selectedSpaceId()!;
    this.admin.setChampion(divId, spaceId, faId, userId).subscribe(() => {
      this.pickingFaId.set(null);
      this.loadChampions();
    });
  }

  clearChampion(faId: string): void {
    const divId   = this.selectedDivisionId()!;
    const spaceId = this.selectedSpaceId()!;
    this.admin.setChampion(divId, spaceId, faId, null).subscribe(() => this.loadChampions());
  }

  private loadChampions(): void {
    const divId   = this.selectedDivisionId();
    const spaceId = this.selectedSpaceId();
    if (!divId || !spaceId) return;
    this.admin.getChampions(divId, spaceId).subscribe(c => this.faChampions.set(c));
  }
}
