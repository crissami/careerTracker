import { inject, Service } from '@angular/core';
import { Application, ApplicationFormValue, Status } from '../models/application';
import { OPEN_DB, openDb } from './db';

@Service()
export class Applications {
  private readonly openDb = inject(OPEN_DB);
  private dbPromise?: ReturnType<typeof openDb>;

  private getDb() {
    if (!this.dbPromise) {
      this.dbPromise = this.openDb().catch((error) => {
        this.dbPromise = undefined;
        throw error;
      });
    }
    return this.dbPromise;
  }

  async getAll(): Promise<Application[]> {
    const db = await this.getDb();
    return db.getAll('applications');
  }

  async create(value: ApplicationFormValue) {
    const now = new Date().toISOString();

    await this.save({
      ...value,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    });
  }

  async edit(existing: Application, value: ApplicationFormValue) {
    const now = new Date().toISOString();

    await this.save({
      ...value,
      id: existing?.id ?? crypto.randomUUID(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
  }

  async remove(id: string): Promise<void> {
    const db = await this.getDb();
    await db.delete('applications', id);
  }

  async changeStatus(existing: Application, status: Status) {
    const now = new Date().toISOString();
    await this.save({
      ...existing,
      status,
      updatedAt: now,
    });
  }

  async getById(id: string): Promise<Application | undefined> {
    const db = await this.getDb();
    return db.get('applications', id);
  }

  private async save(application: Application): Promise<void> {
    const db = await this.getDb();
    await db.put('applications', application);
  }
}
