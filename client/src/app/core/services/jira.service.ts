import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

const BASE = 'http://localhost:5001/api';

export interface JiraConfigResponse {
  isConfigured: boolean;
  serverUrl: string;
  email: string;
  projectKey: string;
}

export interface SaveJiraConfigRequest {
  serverUrl: string;
  email: string;
  apiToken: string;
  projectKey: string;
}

export interface TestConnectionResponse {
  success: boolean;
  message: string;
}

export interface JiraEpicAssignee {
  name: string;
  initials: string;
}

export interface JiraEpicDto {
  key: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  functionalArea: string;
  assignee: JiraEpicAssignee;
  storiesDone: number;
  storiesTotal: number;
  dueDate: string;
  labels: string[];
}

@Injectable({ providedIn: 'root' })
export class JiraService {
  private http = inject(HttpClient);

  getConfig(): Observable<JiraConfigResponse> {
    return this.http.get<JiraConfigResponse>(`${BASE}/admin/connectors/jira`);
  }

  saveConfig(req: SaveJiraConfigRequest): Observable<JiraConfigResponse> {
    return this.http.put<JiraConfigResponse>(`${BASE}/admin/connectors/jira`, req);
  }

  deleteConfig(): Observable<void> {
    return this.http.delete<void>(`${BASE}/admin/connectors/jira`);
  }

  testConnection(): Observable<TestConnectionResponse> {
    return this.http.post<TestConnectionResponse>(`${BASE}/admin/connectors/jira/test`, {});
  }

  getEpics(): Observable<JiraEpicDto[]> {
    return this.http.get<JiraEpicDto[]>(`${BASE}/jira/epics`);
  }
}
