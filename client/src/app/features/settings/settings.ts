import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NavComponent } from '../../core/components/nav/nav';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NavComponent],
  templateUrl: './settings.html',
  styleUrl: './settings.sass',
})
export class SettingsComponent {}
