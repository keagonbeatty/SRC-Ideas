import { Component } from '@angular/core';
import { NavComponent } from '../../core/components/nav/nav';

@Component({
  selector: 'app-release-notes',
  standalone: true,
  imports: [NavComponent],
  templateUrl: './release-notes.html',
  styleUrl: './release-notes.sass',
})
export class ReleaseNotesComponent {}
