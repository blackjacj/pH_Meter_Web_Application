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

  sketch = `#define PIN_1 A0
#define PIN_2 A1
#define OFFSET_1 0.00        // calibration offset for meter 1
#define OFFSET_2 0.00        // calibration offset for meter 2
#define SAMPLING_INTERVAL 20
#define PRINT_INTERVAL 1000
#define ARRAY_LENGTH 40

const bool USE_METER_2 = true;   // set to false if you only use one meter

int array1[ARRAY_LENGTH];
int array2[ARRAY_LENGTH];
int arrayIndex = 0;

float voltage1 = 0, voltage2 = 0;
float ph1 = 0, ph2 = 0;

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
}

void loop() {
  static unsigned long samplingTime = millis();
  static unsigned long printTime = millis();

  if (millis() - samplingTime > SAMPLING_INTERVAL) {
    array1[arrayIndex] = analogRead(PIN_1);
    array2[arrayIndex] = analogRead(PIN_2);
    arrayIndex++;
    if (arrayIndex == ARRAY_LENGTH) arrayIndex = 0;

    voltage1 = averageArray(array1, ARRAY_LENGTH) * 5.0 / 1024;
    voltage2 = averageArray(array2, ARRAY_LENGTH) * 5.0 / 1024;
    ph1 = 3.5 * voltage1 + OFFSET_1;
    ph2 = 3.5 * voltage2 + OFFSET_2;
    samplingTime = millis();
  }

  if (millis() - printTime > PRINT_INTERVAL) {
    printMeter(1, ph1, voltage1);
    if (USE_METER_2) printMeter(2, ph2, voltage2);
    printTime = millis();
  }
}`;
}
