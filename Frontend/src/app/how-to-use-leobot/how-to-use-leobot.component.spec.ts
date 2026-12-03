import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HowToUseLeobotComponent } from './how-to-use-leobot.component';

describe('HowToUseLeobotComponent', () => {
  let component: HowToUseLeobotComponent;
  let fixture: ComponentFixture<HowToUseLeobotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HowToUseLeobotComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HowToUseLeobotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
