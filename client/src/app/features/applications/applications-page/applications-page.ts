import { Component, effect, inject, resource, ResourceRef, signal } from '@angular/core';
import { Application, Status } from '../../../core/models/application';
import { Applications } from '../../../core/storage/applications';
import { Router, RouterLink } from '@angular/router';
import { ApplicationTable } from '../application-table/application-table';
import { ApplicationKanban } from '../application-kanban/application-kanban';

type View = 'kanban' | 'table';

@Component({
  imports: [ApplicationTable, ApplicationKanban, RouterLink],
  selector: 'app-applications-page',
  styleUrl: './applications-page.scss',
  templateUrl: './applications-page.html',
})
export class ApplicationsPage {
  private applications = inject(Applications);
  private router = inject(Router);

  protected readonly view = signal<View>(
    localStorage.getItem('view') === 'kanban' ? 'kanban' : 'table',
  );
  protected readonly applicationsResource: ResourceRef<Application[]> = resource({
    loader: () => this.applications.getAll(),
    defaultValue: [],
  });

  constructor() {
    effect(() => localStorage.setItem('view', this.view()));
  }

  async onDelete(application: Application) {
    const confirmed = confirm(`Delete ${application.company} — ${application.role}?`);
    if (!confirmed) {
      return;
    }
    await this.applications.remove(application.id);
    this.applicationsResource.reload();
  }

  protected onEdit(value: Application) {
    this.router.navigate(['/', value.id, 'edit']);
  }

  protected changeView() {
    this.view.update((v) => (v === 'table' ? 'kanban' : 'table'));
  }

  protected async changeStatus(event: { application: Application; status: Status }) {
    await this.applications.changeStatus(event.application, event.status);
    this.applicationsResource.reload();
  }
}
