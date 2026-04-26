import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface FunctionalArea {
  id: string;
  name: string;
}

export interface Space {
  id: string;
  name: string;
  functionalAreas: FunctionalArea[];
}

@Injectable({ providedIn: 'root' })
export class SpaceService {
  private http = inject(HttpClient);

  getAll(): Observable<Space[]> {
    return this.http.get<Space[]>('http://localhost:5001/api/spaces');
  }

  getFunctionalAreas(): Observable<FunctionalArea[]> {
    return this.http.get<FunctionalArea[]>('http://localhost:5001/api/functional-areas');
  }
}
