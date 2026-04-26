import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

const BASE = 'http://localhost:5001/api/admin';

export interface AdminFaDto {
  id: string;
  name: string;
  spaceNames: string[];
}

export interface AdminSpaceDto {
  id: string;
  name: string;
  functionalAreas: AdminFaDto[];
}

export interface AdminDivisionDto {
  id: string;
  name: string;
  userCount: number;
}

export interface AdminUserDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  divisionId: string | null;
  divisionName: string | null;
  position: string | null;
  voter: boolean;
  weight: number;
  championCount: number;
}

export interface ChampionUserDto {
  userId: string;
  fullName: string;
  initials: string;
}

export interface FaChampionDto {
  faId: string;
  faName: string;
  champion: ChampionUserDto | null;
}

export interface PrioritizationSessionDto {
  id: string;
  title: string;
  votesPerUser: number;
  startedAt: string;
  endedAt: string | null;
  startedByName: string;
  isActive: boolean;
}

export interface PrioritizationStatusDto {
  active: PrioritizationSessionDto | null;
  history: PrioritizationSessionDto[];
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);

  // Spaces
  getSpaces(): Observable<AdminSpaceDto[]> {
    return this.http.get<AdminSpaceDto[]>(`${BASE}/spaces`);
  }

  createSpace(name: string, functionalAreaIds: string[]): Observable<AdminSpaceDto> {
    return this.http.post<AdminSpaceDto>(`${BASE}/spaces`, { name, functionalAreaIds });
  }

  updateSpace(id: string, name: string, functionalAreaIds: string[]): Observable<AdminSpaceDto> {
    return this.http.put<AdminSpaceDto>(`${BASE}/spaces/${id}`, { name, functionalAreaIds });
  }

  deleteSpace(id: string): Observable<void> {
    return this.http.delete<void>(`${BASE}/spaces/${id}`);
  }

  // Functional Areas
  getFunctionalAreas(): Observable<AdminFaDto[]> {
    return this.http.get<AdminFaDto[]>(`${BASE}/functional-areas`);
  }

  createFunctionalArea(name: string): Observable<AdminFaDto> {
    return this.http.post<AdminFaDto>(`${BASE}/functional-areas`, { name });
  }

  updateFunctionalArea(id: string, name: string): Observable<AdminFaDto> {
    return this.http.put<AdminFaDto>(`${BASE}/functional-areas/${id}`, { name });
  }

  deleteFunctionalArea(id: string): Observable<void> {
    return this.http.delete<void>(`${BASE}/functional-areas/${id}`);
  }

  // Divisions
  getDivisions(): Observable<AdminDivisionDto[]> {
    return this.http.get<AdminDivisionDto[]>(`${BASE}/divisions`);
  }

  createDivision(name: string): Observable<AdminDivisionDto> {
    return this.http.post<AdminDivisionDto>(`${BASE}/divisions`, { name });
  }

  updateDivision(id: string, name: string): Observable<AdminDivisionDto> {
    return this.http.put<AdminDivisionDto>(`${BASE}/divisions/${id}`, { name });
  }

  deleteDivision(id: string): Observable<void> {
    return this.http.delete<void>(`${BASE}/divisions/${id}`);
  }

  // Users
  getUsers(): Observable<AdminUserDto[]> {
    return this.http.get<AdminUserDto[]>(`${BASE}/users`);
  }

  updateUser(id: string, data: { role: string; divisionId: string | null; position: string | null; voter: boolean; weight: number }): Observable<AdminUserDto> {
    return this.http.put<AdminUserDto>(`${BASE}/users/${id}`, data);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${BASE}/users/${id}`);
  }

  // Champions
  getChampions(divisionId: string, spaceId: string): Observable<FaChampionDto[]> {
    return this.http.get<FaChampionDto[]>(`${BASE}/champions`, {
      params: { divisionId, spaceId },
    });
  }

  setChampion(divisionId: string, spaceId: string, functionalAreaId: string, userId: string | null): Observable<void> {
    return this.http.put<void>(`${BASE}/champions`, { divisionId, spaceId, functionalAreaId, userId });
  }

  // Prioritization
  getPrioritizationStatus(): Observable<PrioritizationStatusDto> {
    return this.http.get<PrioritizationStatusDto>(`${BASE}/prioritization`);
  }

  startPrioritization(title: string, votesPerUser: number): Observable<PrioritizationSessionDto> {
    return this.http.post<PrioritizationSessionDto>(`${BASE}/prioritization/start`, { title, votesPerUser });
  }

  endPrioritization(): Observable<PrioritizationSessionDto> {
    return this.http.post<PrioritizationSessionDto>(`${BASE}/prioritization/end`, {});
  }
}
