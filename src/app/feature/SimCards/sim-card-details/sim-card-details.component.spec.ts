import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SimCardDetailsComponent } from './sim-card-details.component';

describe('SimCardDetailsComponent', () => {
  let component: SimCardDetailsComponent;
  let fixture: ComponentFixture<SimCardDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SimCardDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SimCardDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
