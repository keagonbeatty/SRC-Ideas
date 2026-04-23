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
}
