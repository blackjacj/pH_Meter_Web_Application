import { Component } from '@angular/core';

@Component({
  selector: 'app-arduino-instructions',
  standalone: true,
  imports: [],
  templateUrl: './arduino-instructions.component.html',
  styleUrl: './arduino-instructions.component.css'
})
export class ArduinoInstructionsComponent {
 copied = false;

  copySketch() {
    navigator.clipboard.writeText(this.sketch).then(() => {
      this.copied = true;
      setTimeout(() => (this.copied = false), 2000);
    });
  }

  sketch = `#define SAMPLING_INTERVAL 20
#define PRINT_INTERVAL 1000
#define ARRAY_LENGTH 40
#define MAX_METERS 12

// How many meters are connected (1 to 12).
// Connect them in order: meter 1 on multiplexer channel 0, meter 2 on channel 1, and so on.
const int METER_COUNT = 12;

// Multiplexer connections
const int SIG_PIN = A0;                   // multiplexer SIG (common) pin goes to A0
const int SELECT_PINS[4] = {4, 5, 6, 7};  // S0, S1, S2, S3
const unsigned int SETTLE_US = 100;       // wait after switching channels (microseconds)

// Calibration offset for each meter (see the calibration steps)
const float OFFSETS[MAX_METERS] = {
  0.00, 0.00, 0.00, 0.00, 0.00, 0.00,
  0.00, 0.00, 0.00, 0.00, 0.00, 0.00
};

int samples[MAX_METERS][ARRAY_LENGTH];
int sampleIndex = 0;

float voltages[MAX_METERS];
float phValues[MAX_METERS];

void selectChannel(int channel) {
  for (int bit = 0; bit < 4; bit++) {
    digitalWrite(SELECT_PINS[bit], (channel >> bit) & 1);
  }
  delayMicroseconds(SETTLE_US);
}

int readMeter(int channel) {
  selectChannel(channel);
  analogRead(SIG_PIN);            // throw away the first read after switching
  return analogRead(SIG_PIN);
}

float averageArray(int* arr, int n) {
  long total = 0;
  int minV = arr[0], maxV = arr[0];
  for (int i = 0; i < n; i++) {
    total += arr[i];
    if (arr[i] < minV) minV = arr[i];
    if (arr[i] > maxV) maxV = arr[i];
  }
  // drop the highest and lowest reading, then average the rest
  return (total - minV - maxV) / (float)(n - 2);
}

void printMeter(int meter, float ph, float voltage) {
  Serial.print(meter);
  Serial.print(",");
  Serial.print(ph, 2);
  Serial.print(",");
  Serial.println(voltage, 2);
}

void setup() {
  Serial.begin(9600);
  for (int bit = 0; bit < 4; bit++) {
    pinMode(SELECT_PINS[bit], OUTPUT);
    digitalWrite(SELECT_PINS[bit], LOW);
  }
}

void loop() {
  static unsigned long samplingTime = millis();
  static unsigned long printTime = millis();

  if (millis() - samplingTime > SAMPLING_INTERVAL) {
    for (int m = 0; m < METER_COUNT; m++) {
      samples[m][sampleIndex] = readMeter(m);
    }
    sampleIndex++;
    if (sampleIndex == ARRAY_LENGTH) sampleIndex = 0;

    for (int m = 0; m < METER_COUNT; m++) {
      voltages[m] = averageArray(samples[m], ARRAY_LENGTH) * 5.0 / 1024;
      phValues[m] = 3.5 * voltages[m] + OFFSETS[m];
    }
    samplingTime = millis();
  }

  if (millis() - printTime > PRINT_INTERVAL) {
    for (int m = 0; m < METER_COUNT; m++) {
      printMeter(m + 1, phValues[m], voltages[m]);
    }
    printTime = millis();
  }
}`;
}