import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavComponent } from '../../core/components/nav/nav';

export type EpicStatus = 'In Progress' | 'To Do' | 'Blocked' | 'Done';
export type EpicPriority = 'Highest' | 'High' | 'Medium' | 'Low';

export interface JiraEpic {
  key: string;
  title: string;
  description: string;
  status: EpicStatus;
  priority: EpicPriority;
  functionalArea: string;
  assignee: { name: string; initials: string };
  storiesDone: number;
  storiesTotal: number;
  dueDate: string;
  labels: string[];
}

const MOCK_SPACE = 'ERP Team';

const MOCK_EPICS: JiraEpic[] = [
  {
    key: 'ERP-01',
    title: 'Customer Self-Service & Order Transparency',
    description: 'Give customers and internal reps real-time visibility into order status, estimated ship dates, and account health. Includes a self-service portal, automated order confirmations with ETAs, a credit limit warning at entry, and a structured RMA intake workflow.',
    status: 'In Progress',
    priority: 'Highest',
    functionalArea: 'Order Entry',
    assignee: { name: 'Dana Mills', initials: 'DM' },
    storiesDone: 4,
    storiesTotal: 8,
    dueDate: '2026-06-30',
    labels: ['Customer-Facing', 'Portal'],
  },
  {
    key: 'ERP-02',
    title: 'Production Digitization & Quality Visibility',
    description: 'Replace paper-based production workflows with digital processes covering job release previews, scrap reporting, deviation approvals, press downtime logs, and shift handoffs. First-pass yield tracking and cycle time benchmarks per part number are included.',
    status: 'In Progress',
    priority: 'High',
    functionalArea: 'Production',
    assignee: { name: 'Rick Sousa', initials: 'RS' },
    storiesDone: 6,
    storiesTotal: 11,
    dueDate: '2026-07-31',
    labels: ['Quality', 'Compliance'],
  },
  {
    key: 'ERP-03',
    title: 'Planning & Scheduling Intelligence',
    description: 'Improve schedule visibility for planners with overdue-job flagging, a press capacity heat map for the coming week, automatic material arrival notifications, due-date-ordered work queues, and role-based dashboard views for ops leadership.',
    status: 'To Do',
    priority: 'High',
    functionalArea: 'Planning',
    assignee: { name: 'Terri Vance', initials: 'TV' },
    storiesDone: 0,
    storiesTotal: 6,
    dueDate: '2026-08-15',
    labels: ['Scheduling', 'Capacity'],
  },
  {
    key: 'ERP-04',
    title: 'Finance & Accounting Modernization',
    description: 'Streamline month-end close with a digital checklist, eliminate double-entry through QuickBooks integration, and surface job-level profitability and AR aging inline. A monthly cost trend chart will replace the current spreadsheet-based review.',
    status: 'In Progress',
    priority: 'High',
    functionalArea: 'Finance',
    assignee: { name: 'Cheryl Banks', initials: 'CB' },
    storiesDone: 3,
    storiesTotal: 7,
    dueDate: '2026-06-15',
    labels: ['Integration', 'Reporting'],
  },
  {
    key: 'ERP-05',
    title: 'Inventory & Materials Control',
    description: 'Modernize inventory management with barcode scanning for cycle counts, low-stock alerts for consumables, a centralized material certification repository, a supplier lead time database, and a vendor performance scorecard to support purchasing decisions.',
    status: 'Blocked',
    priority: 'High',
    functionalArea: 'Inventory',
    assignee: { name: 'Greg Holloway', initials: 'GH' },
    storiesDone: 2,
    storiesTotal: 8,
    dueDate: '2026-07-01',
    labels: ['Materials', 'Purchasing'],
  },
  {
    key: 'ERP-06',
    title: 'Design & Engineering Toolset',
    description: 'Equip engineering with a drawing revision history tied directly to job records, one-click drawing attachments, a coil yield calculator for faster quoting, and smarter part number lookup by material type and gauge to reduce search time.',
    status: 'To Do',
    priority: 'Medium',
    functionalArea: 'Design',
    assignee: { name: 'Lena Marsh', initials: 'LM' },
    storiesDone: 0,
    storiesTotal: 6,
    dueDate: '2026-09-01',
    labels: ['Engineering', 'Drawings'],
  },
  {
    key: 'ERP-07',
    title: 'Quoting & Estimating Efficiency',
    description: 'Reduce quote turnaround with saved templates for common part specs, cost-at-a-glance embedded on job tickets, a bulk price update tool for product line changes, and a built-in freight cost estimator using historical carrier rates.',
    status: 'In Progress',
    priority: 'Medium',
    functionalArea: 'Sales',
    assignee: { name: 'Tom Healy', initials: 'TH' },
    storiesDone: 2,
    storiesTotal: 5,
    dueDate: '2026-06-01',
    labels: ['Estimating', 'Pricing'],
  },
  {
    key: 'ERP-08',
    title: 'Shipping & Logistics Integration',
    description: 'Connect outbound logistics directly to the ERP — surface live carrier tracking inside the system, enable partial shipments on orders where most items are ready, and automatically populate estimated delivery dates on order confirmation emails.',
    status: 'To Do',
    priority: 'Medium',
    functionalArea: 'Shipping',
    assignee: { name: 'Maria Quinto', initials: 'MQ' },
    storiesDone: 0,
    storiesTotal: 5,
    dueDate: '2026-08-30',
    labels: ['Integration', 'Logistics'],
  },
];

const STATUS_ORDER: EpicStatus[] = ['In Progress', 'Blocked', 'To Do', 'Done'];

@Component({
  selector: 'app-current-work',
  standalone: true,
  imports: [CommonModule, FormsModule, NavComponent],
  templateUrl: './current-work.html',
  styleUrl: './current-work.sass',
})
export class CurrentWorkComponent {
  readonly space = MOCK_SPACE;
  readonly allStatuses: EpicStatus[] = STATUS_ORDER;
  readonly allFunctionalAreas = [...new Set(MOCK_EPICS.map(e => e.functionalArea))].sort();

  activeStatus = signal<EpicStatus | 'All'>('All');
  activeFunctionalArea = signal('');

  epics = computed(() => {
    const status = this.activeStatus();
    const fa = this.activeFunctionalArea();
    return MOCK_EPICS.filter(e => {
      if (status !== 'All' && e.status !== status) return false;
      if (fa && e.functionalArea !== fa) return false;
      return true;
    });
  });

  countFor(status: EpicStatus): number {
    const fa = this.activeFunctionalArea();
    return MOCK_EPICS.filter(e => e.status === status && (!fa || e.functionalArea === fa)).length;
  }

  progress(epic: JiraEpic): number {
    if (epic.storiesTotal === 0) return 0;
    return Math.round((epic.storiesDone / epic.storiesTotal) * 100);
  }

  isOverdue(dueDate: string): boolean {
    return new Date(dueDate) < new Date();
  }
}
