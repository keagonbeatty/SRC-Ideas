import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SpaceService, Space, FunctionalArea } from '../../../core/services/space.service';

export interface IdeaFormValue {
  title: string;
  summary: string;
  spaceId: string;
  functionalAreaId: string;
}

@Component({
  selector: 'app-submit-idea',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './submit-idea.html',
  styleUrl: './submit-idea.sass',
})
export class SubmitIdeaComponent implements OnInit {
  private fb           = inject(FormBuilder);
  private spaceService = inject(SpaceService);

  isOpen    = input<boolean>(false);
  closed    = output<void>();
  submitted = output<IdeaFormValue>();

  loading               = signal(false);
  spaces                = signal<Space[]>([]);
  availableFunctionalAreas = signal<FunctionalArea[]>([]);

  form = this.fb.nonNullable.group({
    title:           ['', [Validators.required, Validators.maxLength(100)]],
    summary:         ['', [Validators.required, Validators.maxLength(500)]],
    spaceId:         ['', Validators.required],
    functionalAreaId: ['', Validators.required],
  });

  ngOnInit(): void {
    this.spaceService.getAll().subscribe(spaces => this.spaces.set(spaces));

    this.form.controls.spaceId.valueChanges.subscribe(spaceId => {
      const space = this.spaces().find(s => s.id === spaceId);
      this.availableFunctionalAreas.set(space?.functionalAreas ?? []);
      this.form.controls.functionalAreaId.reset('');
    });
  }

  get titleError(): string {
    const ctrl = this.form.controls.title;
    if (!ctrl.touched) return '';
    if (ctrl.hasError('required')) return 'Title is required';
    if (ctrl.hasError('maxlength')) return 'Title must be 100 characters or fewer';
    return '';
  }

  get summaryError(): string {
    const ctrl = this.form.controls.summary;
    if (!ctrl.touched) return '';
    if (ctrl.hasError('required')) return 'Summary is required';
    if (ctrl.hasError('maxlength')) return 'Summary must be 500 characters or fewer';
    return '';
  }

  get spaceError(): string {
    const ctrl = this.form.controls.spaceId;
    if (!ctrl.touched) return '';
    if (ctrl.hasError('required')) return 'Please select a space';
    return '';
  }

  get functionalAreaError(): string {
    const ctrl = this.form.controls.functionalAreaId;
    if (!ctrl.touched) return '';
    if (ctrl.hasError('required')) return 'Please select a functional area';
    return '';
  }

  close(): void {
    this.form.reset();
    this.availableFunctionalAreas.set([]);
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.close();
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    this.submitted.emit({
      title:            raw.title,
      summary:          raw.summary,
      spaceId:          raw.spaceId,
      functionalAreaId: raw.functionalAreaId,
    });

    this.form.reset();
    this.availableFunctionalAreas.set([]);
  }
}
