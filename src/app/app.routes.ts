import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { HomeComponent } from './features/home/home';
import { SettingsComponent } from './features/settings/settings';
import { SpacesComponent } from './features/settings/spaces/spaces';
import { FunctionalAreasComponent } from './features/settings/functional-areas/functional-areas';
import { UsersComponent } from './features/settings/users/users';
import { MigrationComponent } from './features/settings/migration/migration';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '',         redirectTo: 'home', pathMatch: 'full' },
  { path: 'login',    component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'home',     component: HomeComponent, canActivate: [authGuard] },
  {
    path: 'settings',
    component: SettingsComponent,
    canActivate: [authGuard],
    children: [
      { path: 'functional-areas', component: FunctionalAreasComponent, canActivate: [adminGuard] },
      { path: 'spaces',           component: SpacesComponent,           canActivate: [adminGuard] },
      { path: 'users',            component: UsersComponent,            canActivate: [adminGuard] },
      { path: 'migration',        component: MigrationComponent,        canActivate: [adminGuard] },
    ],
  },
  { path: '**', redirectTo: 'home' },
];
