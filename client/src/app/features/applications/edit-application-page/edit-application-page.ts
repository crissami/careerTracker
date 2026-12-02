import { Component, inject, input, resource } from '@angular/core';
import { ApplicationFormValue } from '../../../core/models/application';
import { Applications } from '../../../core/storage/applications';
import { ApplicationForm } from '../application-form/application-form';
import { Router, RouterLink } from '@angular/router';

@Component({
  imports: [ApplicationForm, RouterLink],
  selector: 'app-edit-application-page',
  styleUrl: './edit-application-page.scss',
  templateUrl: './edit-application-page.html',
})
export class EditApplicationPage {
  protected readonly router = inject(Router);
  protected readonly applications = inject(Applications);
  readonly id = input.required<string>();
  protected readonly appResource = resource({
    params: () => this.id(),
    loader: ({ params: id }) => this.applications.getById(id),
  });

  async onSaved(value: ApplicationFormValue) {
    const existing = this.appResource.value();
    if (existing) await this.applications.edit(existing, value);
    this.router.navigate(['/applications']);
  }
}
