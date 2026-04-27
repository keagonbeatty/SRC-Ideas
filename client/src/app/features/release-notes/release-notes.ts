import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavComponent } from '../../core/components/nav/nav';
import { AuthService } from '../../core/services/auth.service';
import {
  ReleaseNotesService,
  ReleaseNote,
  MediaAttachment,
  FUNCTIONAL_AREAS,
} from '../../core/services/release-notes.service';

@Component({
  selector: 'app-release-notes',
  standalone: true,
  imports: [CommonModule, FormsModule, NavComponent],
  templateUrl: './release-notes.html',
  styleUrl: './release-notes.sass',
})
export class ReleaseNotesComponent implements OnInit {
  private auth = inject(AuthService);
  private rnService = inject(ReleaseNotesService);

  isAdmin = this.auth.isAdmin();
  readonly functionalAreas = FUNCTIONAL_AREAS;

  activeFA = signal('');
  modalOpen = signal(false);

  filteredNotes = computed(() => {
    const fa = this.activeFA();
    return fa
      ? this.rnService.notes().filter(n => n.functionalArea === fa)
      : this.rnService.notes();
  });

  // Form state
  formTitle = '';
  formVersion = '';
  formFA = '';
  formBody = '';
  formMedia = signal<MediaAttachment[]>([]);

  get formValid(): boolean {
    return !!this.formTitle.trim() && !!this.formBody.trim() && !!this.formFA;
  }

  ngOnInit(): void {
    this.rnService.markAllRead();
  }

  openModal(): void {
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
    this.resetForm();
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const additions: MediaAttachment[] = Array.from(input.files).map(file => ({
      type: file.type.startsWith('image/') ? 'image' : 'video',
      url: URL.createObjectURL(file),
      name: file.name,
    }));
    this.formMedia.update(prev => [...prev, ...additions]);
    input.value = '';
  }

  removeMedia(index: number): void {
    this.formMedia.update(prev => {
      const item = prev[index];
      if (item.url.startsWith('blob:')) URL.revokeObjectURL(item.url);
      return prev.filter((_, i) => i !== index);
    });
  }

  submitNote(): void {
    if (!this.formValid) return;
    const user = this.auth.getUser();
    const note: ReleaseNote = {
      id: crypto.randomUUID(),
      title: this.formTitle.trim(),
      body: this.formBody.trim(),
      functionalArea: this.formFA,
      version: this.formVersion.trim(),
      postedBy: {
        name: user ? `${user.firstName} ${user.lastName}` : 'Admin',
        initials: user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : 'A',
      },
      postedAt: new Date().toISOString(),
      media: this.formMedia(),
    };
    this.rnService.addNote(note);
    this.closeModal();
  }

  private resetForm(): void {
    this.formTitle = '';
    this.formVersion = '';
    this.formFA = '';
    this.formBody = '';
    this.formMedia.update(prev => {
      prev.forEach(m => { if (m.url.startsWith('blob:')) URL.revokeObjectURL(m.url); });
      return [];
    });
  }
}
