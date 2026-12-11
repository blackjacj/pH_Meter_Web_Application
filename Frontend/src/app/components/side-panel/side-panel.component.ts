import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { GraphSettingsService } from '../../services/graph-settings.service';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ReadingsService } from '../../services/readings.service';
import { Subscription } from 'rxjs';
import { DecimalPipe } from '@angular/common';
import { environment } from '../../../environments/environment'

@Component({
  selector: 'app-side-panel',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './side-panel.component.html',
  styleUrl: './side-panel.component.css'
})
export class SidePanelComponent implements OnInit, OnDestroy{
  constructor() { }
  private http = inject(HttpClient);
  private readingsService = inject(ReadingsService);
  public settings = inject(GraphSettingsService);
  private subs = new Subscription();

  totalSeconds: number = 0;
  error: string = '';

  hours = Math.floor(this.settings.testSeconds / 3600);
  minutes = Math.floor((this.settings.testSeconds % 3600) / 60);
  seconds = this.settings.testSeconds % 60;
  private clock: any;
  ports: { device: string; description: string }[] = [];

  ngOnInit() {
    this.loadPorts();

    this.subs.add(
      this.readingsService.testFinished$.subscribe(() => this.pressStop())
    );

    if (this.settings.startButtonPressed) {
      if (this.readingsService.isRunning) {
        this.runClock();                       // test still going: restart the clock
      } else {
        setTimeout(() => this.pressStop(), 0); // test ended while away: finish up
      }
    }
  }

  loadPorts() {
    this.http.get<any[]>(`${environment.apiUrl}/ports`).subscribe({
      next: (list) => {
        this.ports = list;
        // pick the first one if nothing is chosen yet
        if (list.length > 0 && !list.some(p => p.device === this.settings.port)) {
          this.settings.port = list[0].device;
        }
      },
      error: () => this.ports = []
    });
  }

  setSeconds(hours: number, minutes: number, seconds: number) {
    this.totalSeconds = Math.floor((hours || 0) * 3600 + (minutes || 0) * 60 + (seconds || 0));
    if (this.totalSeconds > 0) {
      this.settings.testSeconds = this.totalSeconds;
    }
  }

  remaining = 0;
  get clockHours() { return Math.floor(this.remaining / 3600); }
  get clockMinutes() { return Math.floor((this.remaining % 3600) / 60); }
  get clockSeconds() { return this.remaining % 60; }

  runClock() {
    clearInterval(this.clock);
    const tick = () => {
      const passed = Math.floor((Date.now() - this.settings.testStartedAt) / 1000);
      this.remaining = Math.max(0, this.settings.testLength - passed);
      if (this.remaining === 0) clearInterval(this.clock);
    };
    tick();
    this.clock = setInterval(tick, 1000);
  }

  pressStart() {
    if (this.settings.startButtonPressed) return;

    if (!localStorage.getItem('email')) {
      this.error = 'Please log in to run a test.'
      return;
    }
    if (!this.settings.testName.trim()) {
      this.error = 'Please enter a test name.';
      return;
    }
    if (!this.settings.port.trim()) {
      this.error = 'Please enter the Arduino port.';
      return;
    }


    this.error = '';
    this.http.post<any>(`${environment.apiUrl}/test`, {
      name: this.settings.testName.trim(),
      note: this.settings.testNote
    }).subscribe({
      next: (res) => this.startReading(res.id, this.settings.testSeconds),
      error: (err) => this.error = err.error?.message || 'Could not create the test.'
    });
  }

  private startReading(id: number, testLength: number) {
  this.http.post(`${environment.apiUrl}/test/${id}/start`, {
    port: this.settings.port,
    seconds: testLength
  }).subscribe({
    next: () => {
      this.settings.beginTest(id, testLength)
      this.readingsService.start(id, testLength);
      this.runClock();
    },
    error: (err) => this.error = err.error?.message || 'Could not start the test.'
  });
}


  pressStop() {
  if (!this.settings.startButtonPressed) return;


  const id = this.settings.testId;
  this.settings.markStopped();
  this.readingsService.stop();
  clearInterval(this.clock);
  this.remaining = 0;

  if (id === null) {
    this.finish();
    return;
  }

  const askAboutCsv = () => {
    if (confirm('Test complete. Download a CSV file?')) {
      this.downloadCsv(id, () => this.finish());
    } else {
      this.finish();
    }
  };

  this.http.post(`${environment.apiUrl}/test/${id}/stop`, {}).subscribe({
    next: askAboutCsv,
    error: askAboutCsv
  });
}

  private downloadCsv(id: number, done: () => void) {
    this.http.get(`${environment.apiUrl}/test/${id}/export`, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${this.settings.testName || 'test'}.csv`;
        a.click();
        URL.revokeObjectURL(a.href);
        done();
      },
      error: () => {
        this.error = 'Could not download the CSV.';
        done();
      }
    });
  }

  private finish() {
    this.settings.requestReset();
    this.settings.clearTest();
    this.settings.testName = '';
    this.settings.testNote = '';
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    clearInterval(this.clock);
  }
}
