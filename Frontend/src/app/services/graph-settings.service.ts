import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GraphSettingsService {
  maxPoints = 20;
  testSeconds = 30;
  testLength = 0;
  testStartedAt = 0;
  testName = '';
  testNote = '';
  startButtonPressed = false;
  stopButtonPressed = false;
  resetSignal = new Subject<void>();
  testId: number | null = null;
  port = 'COM3';
}
