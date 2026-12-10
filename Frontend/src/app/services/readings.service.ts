import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Reading {
  meter: number;
  time: number;
  ph_value: number;
  voltage: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReadingsService {
  private http = inject(HttpClient);
  private timer: any;
  private lastTime = -1;
  private startedAt: number = 0;
  public isRunning: boolean = false;

  newReadings$ = new Subject<Reading[]>();
  testFinished$ = new Subject<void>();

  start(testId: number, testLength: number) {
    this.stop();
    this.lastTime = -1;
    this.startedAt = Date.now();
    this.isRunning = true;

    this.timer = setInterval(() => {
      const elapsed = (Date.now() - this.startedAt) / 1000;

      if (elapsed >= testLength + 2) {
        this.stop();
        this.fetchNew(testId, () => this.testFinished$.next());
        return;
      }

      this.fetchNew(testId);
    }, 1000);
  }

  private fetchNew(testId: number, done?: () => void) {
    const after = this.lastTime - 1;
    this.http
      .get<Reading[]>(`${environment.apiUrl}/test/${testId}/readings?after=${after}`)
      .subscribe({
        next: (batch) => {
          if (batch.length > 0) {
            this.lastTime = Math.max(this.lastTime, ...batch.map((r) => r.time));
            this.newReadings$.next(batch);
          }
          done?.();
        },
        error: () => done?.()
      });
  }

  stop() {
    clearInterval(this.timer);
    this.isRunning = false;
  }
}
