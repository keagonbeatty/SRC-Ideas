import { Injectable, computed, signal } from '@angular/core';

export interface MediaAttachment {
  type: 'image' | 'video';
  url: string;
  name: string;
}

export interface ReleaseNote {
  id: string;
  title: string;
  body: string;
  functionalArea: string;
  version: string;
  postedBy: { name: string; initials: string };
  postedAt: string;
  media: MediaAttachment[];
}

export const FUNCTIONAL_AREAS = [
  'Sales', 'Order Entry', 'Design', 'Production', 'Planning',
  'Accounting', 'Finance', 'Inventory', 'Material Support', 'Shipping', 'Stock Coils',
];

const MOCK_NOTES: ReleaseNote[] = [
  {
    id: '1',
    title: 'Live Order Status Dashboard',
    body: `Order entry reps and customers can now see a real-time status tracker on every open order — from entry through shipping. The new dashboard shows the current stage, estimated ship date, and any holds directly on the order record.\n\nThis replaces the previous process of calling into production or checking the shared whiteboard. Internal reps also receive an automatic alert when an order moves into a new stage, reducing inbound status calls by an estimated 40%.\n\nTo access the dashboard, open any open order and click the new "Status" tab at the top of the record.`,
    functionalArea: 'Order Entry',
    version: 'v2.4',
    postedBy: { name: 'Dana Mills', initials: 'DM' },
    postedAt: '2026-04-18T09:00:00Z',
    media: [
      { type: 'image', url: 'https://placehold.co/720x400/f0e4d6/471401?text=Order+Status+Dashboard', name: 'order-status-dashboard.png' },
    ],
  },
  {
    id: '2',
    title: 'Digital Scrap Reporting Workflow',
    body: `Scrap is now reported digitally at the press, eliminating the paper tally sheets that were being aggregated manually at end of shift. Operators select the part number, enter the quantity scrapped, and choose a reason code — the record is immediately visible to production supervisors and quality.\n\nReal-time scrap data is now surfaced on the Production Overview dashboard, and a daily digest email is sent to department leads each morning. The old paper forms have been retired as of this release.\n\nIf a scrap event is flagged as a tooling-related failure, the system automatically creates a maintenance notification for the tooling team.`,
    functionalArea: 'Production',
    version: 'v2.3',
    postedBy: { name: 'Rick Sousa', initials: 'RS' },
    postedAt: '2026-04-10T08:30:00Z',
    media: [],
  },
  {
    id: '3',
    title: 'QuickBooks Invoice Integration',
    body: `Invoices marked as complete in the ERP are now automatically pushed to QuickBooks, eliminating the manual re-entry that was adding 30–45 minutes to the daily close process. Line items, customer info, and payment terms are mapped directly.\n\nThe integration runs on a 15-minute sync cycle. Any sync errors are surfaced in the new Accounting Alerts panel and emailed to the billing team. A full sync log is available under Settings → Integrations → QuickBooks.\n\nNote: the first sync after go-live will reconcile the past 30 days of invoices. Finance should review the reconciliation report before the next billing cycle.`,
    functionalArea: 'Finance',
    version: 'v2.3',
    postedBy: { name: 'Cheryl Banks', initials: 'CB' },
    postedAt: '2026-04-03T10:15:00Z',
    media: [
      { type: 'image', url: 'https://placehold.co/720x400/f0e4d6/471401?text=QuickBooks+Sync+Log', name: 'qb-sync-log.png' },
    ],
  },
  {
    id: '4',
    title: 'Barcode Scanning for Inventory Cycle Counts',
    body: `Cycle counts can now be performed using a handheld barcode scanner. Scan a coil or bin tag to pull up the inventory record, enter the counted quantity, and submit — no keyboard required. Counts are saved in real time and discrepancies are flagged automatically.\n\nThis replaces the printed count sheets that were being manually keyed in after each count, which frequently introduced transcription errors. Early pilots in the warehouse showed a 90% reduction in count entry time.\n\nScanners are checked out from the shipping office. A training video walkthrough is attached below.`,
    functionalArea: 'Inventory',
    version: 'v2.2',
    postedBy: { name: 'Greg Holloway', initials: 'GH' },
    postedAt: '2026-03-24T11:00:00Z',
    media: [
      { type: 'image', url: 'https://placehold.co/720x400/f0e4d6/471401?text=Barcode+Scan+Interface', name: 'barcode-scan-ui.png' },
      { type: 'video', url: '', name: 'cycle-count-walkthrough.mp4' },
    ],
  },
  {
    id: '5',
    title: 'Drawing Revision History on Job Records',
    body: `Engineering drawings attached to a job now include a full revision history — every upload is versioned and timestamped, and the system always displays the latest approved revision by default. Older revisions are accessible via a collapsible history panel.\n\nThis was a frequent pain point on the floor: production occasionally printed an outdated drawing that had been superseded by a change order. With this release, the job traveler will always reference the current revision, and a banner appears if a drawing is updated after a job has been released.\n\nDrawings can be attached as PDF, DXF, or DWG files. The maximum file size per attachment is 50 MB.`,
    functionalArea: 'Design',
    version: 'v2.2',
    postedBy: { name: 'Lena Marsh', initials: 'LM' },
    postedAt: '2026-03-14T14:00:00Z',
    media: [],
  },
  {
    id: '6',
    title: 'Quick-Quote Template Library',
    body: `Estimators can now save and reuse quote templates for common part configurations. A template captures the part number, material, gauge, tooling, and standard operations — retrieving one pre-fills the entire quote form in a single click.\n\nThe template library is shared across the sales team and searchable by part number, material type, or gauge. Individual estimators can also maintain a personal favorites list for their most-used specs.\n\nIn beta testing, estimators reported cutting average quote time for repeat parts from 12 minutes to under 2 minutes.`,
    functionalArea: 'Sales',
    version: 'v2.1',
    postedBy: { name: 'Tom Healy', initials: 'TH' },
    postedAt: '2026-03-05T09:45:00Z',
    media: [
      { type: 'image', url: 'https://placehold.co/720x400/f0e4d6/471401?text=Quote+Template+Library', name: 'quote-templates.png' },
    ],
  },
];

@Injectable({ providedIn: 'root' })
export class ReleaseNotesService {
  private readonly STORAGE_KEY = 'src_ideas_read_notes';

  private readIds = signal<Set<string>>(this.loadReadIds());
  notes = signal<ReleaseNote[]>(MOCK_NOTES);

  unreadCount = computed(() =>
    this.notes().filter(n => !this.readIds().has(n.id)).length
  );

  markAllRead(): void {
    const allIds = new Set(this.notes().map(n => n.id));
    this.readIds.set(allIds);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify([...allIds]));
  }

  addNote(note: ReleaseNote): void {
    this.notes.update(prev => [note, ...prev]);
    // Mark the new note as read immediately — the admin who posted it doesn't need to see it as unread
    this.readIds.update(prev => {
      const next = new Set(prev);
      next.add(note.id);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  }

  private loadReadIds(): Set<string> {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  }
}
