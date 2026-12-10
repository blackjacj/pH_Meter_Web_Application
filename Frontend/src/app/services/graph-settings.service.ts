import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GraphSettingsService {
  private _maxPoints = 20;
  private _testSeconds = 30;
  private _testName = '';
  private _testNote = '';
  private _port = 'COM3';
  private _testId: number | null = null;
  private _testLength = 0;
  private _testStartedAt = 0;
  private _startButtonPressed = false;
  private _reset = new Subject<void>();
  reset$ = this._reset.asObservable();

  // GRAPH FUNCTIONS
  beginTest(id: number, length: number) {
    this._testId = id;
    this._testLength = length;
    this._testStartedAt = Date.now();
    this._startButtonPressed = true;
  }

  clearTest() {
    this._testId = null;
  }

  markStopped() {
    this._startButtonPressed = false;
  }

  requestReset() {
    this._reset.next();
  }

  // GETTERS AND SETTERS
  get maxPoints(): number {
    return this._maxPoints;
  }

  set maxPoints(value: number) {
    if (Number.isInteger(value) && value >= 5) {
      this._maxPoints = value;
    }
  }

  get testSeconds(): number {
    return this._testSeconds;
  }

  set testSeconds(value: number) {
    if (Number.isInteger(value) && value > 0) {
      this._testSeconds = value;
    }
  }

  get testName(): string {
    return this._testName;
  }

  set testName(value: string) {
    if (typeof value === "string" && value.length <= 80) {
      this._testName = value;
    }
  }

  get testNote(): string {
    return this._testNote;
  }

  set testNote(value: string) {
    if (typeof value === "string" && value.length <= 500) {
      this._testNote = value;
    }
  }

  get port(): string {
    return this._port;
  }

  set port(value: string) {
    if (typeof value === 'string' && value.length <= 100) {
      this._port = value;
    }
  }

  // GETTERS ONLY
  get testId(): number | null{
    return this._testId;
  }

  get testLength(): number {
  return this._testLength;
  }

  get testStartedAt(): number {
    return this._testStartedAt;
  }

  get startButtonPressed(): boolean {
    return this._startButtonPressed;
  }
}