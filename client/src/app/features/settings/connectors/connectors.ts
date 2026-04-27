import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JiraService } from '../../../core/services/jira.service';

@Component({
  selector: 'app-settings-connectors',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './connectors.html',
  styleUrl: './connectors.sass',
})
export class ConnectorsComponent implements OnInit {
  private jira = inject(JiraService);

  serverUrl  = '';
  email      = '';
  apiToken   = '';
  projectKey = '';

  isSaved    = signal(false);
  showToken  = signal(false);
  loading    = signal(false);
  testStatus = signal<'idle' | 'testing' | 'success' | 'error'>('idle');
  testMessage = signal('');

  get isConfigured(): boolean {
    return !!(this.serverUrl.trim() && this.email.trim() && this.apiToken.trim() && this.projectKey.trim());
  }

  ngOnInit(): void {
    this.loading.set(true);
    this.jira.getConfig().subscribe({
      next: cfg => {
        this.serverUrl  = cfg.serverUrl;
        this.email      = cfg.email;
        this.projectKey = cfg.projectKey;
        this.isSaved.set(cfg.isConfigured);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  save(): void {
    this.jira.saveConfig({
      serverUrl:  this.serverUrl.trim(),
      email:      this.email.trim(),
      apiToken:   this.apiToken.trim(),
      projectKey: this.projectKey.trim(),
    }).subscribe({
      next: cfg => {
        this.projectKey = cfg.projectKey;
        this.apiToken   = '';
        this.isSaved.set(true);
        this.testStatus.set('idle');
      },
    });
  }

  testConnection(): void {
    this.testStatus.set('testing');
    this.testMessage.set('');
    this.jira.testConnection().subscribe({
      next: result => {
        this.testStatus.set(result.success ? 'success' : 'error');
        this.testMessage.set(result.message);
      },
      error: () => {
        this.testStatus.set('error');
        this.testMessage.set('Request failed — check the API is running.');
      },
    });
  }

  disconnect(): void {
    this.jira.deleteConfig().subscribe({
      next: () => {
        this.serverUrl  = '';
        this.email      = '';
        this.apiToken   = '';
        this.projectKey = '';
        this.isSaved.set(false);
        this.testStatus.set('idle');
        this.testMessage.set('');
      },
    });
  }
}
