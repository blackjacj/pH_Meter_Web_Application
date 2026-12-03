import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArduinoInstructionsComponent } from './arduino-instructions.component';

describe('ArduinoInstructionsComponent', () => {
  let component: ArduinoInstructionsComponent;
  let fixture: ComponentFixture<ArduinoInstructionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArduinoInstructionsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ArduinoInstructionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
