import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { HomeComponent } from './features/home/home';
import { ReleaseNotesComponent } from './features/release-notes/release-notes';
import { CurrentWorkComponent } from './features/current-work/current-work';
import { SettingsComponent } from './features/settings/settings';
import { SpacesComponent } from './features/settings/spaces/spaces';
import { FunctionalAreasComponent } from './features/settings/functional-areas/functional-areas';
import { UsersComponent } from './features/settings/users/users';
import { MigrationComponent } from './features/settings/migration/migration';
import { DivisionsComponent } from './features/settings/divisions/divisions';
import { PrioritizationComponent } from './features/settings/prioritization/prioritization';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { Champions } from './features/settings/champions/champions';
import { ConnectorsComponent } from './features/settings/connectors/connectors';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: 'release-notes', component: ReleaseNotesComponent, canActivate: [authGuard] },
  { path: 'current-work', component: CurrentWorkComponent, canActivate: [authGuard] },
  {
    path: 'settings',
    component: SettingsComponent,
    canActivate: [authGuard],
    children: [
      { path: 'functional-areas', component: FunctionalAreasComponent, canActivate: [adminGuard] },
      { path: 'spaces', component: SpacesComponent, canActivate: [adminGuard] },
      { path: 'users', component: UsersComponent, canActivate: [adminGuard] },
      { path: 'divisions', component: DivisionsComponent, canActivate: [adminGuard] },
      { path: 'migration', component: MigrationComponent, canActivate: [adminGuard] },
      { path: 'prioritization', component: PrioritizationComponent, canActivate: [adminGuard] },
      { path: 'champions', component: Champions, canActivate: [adminGuard] },
      { path: 'connectors', component: ConnectorsComponent, canActivate: [adminGuard] },
    ],
  },
  { path: '**', redirectTo: 'home' },
];
