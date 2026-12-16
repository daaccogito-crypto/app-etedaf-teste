import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Location } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { of } from 'rxjs';
import { MinhasReservasPage } from './minhas-reservas.page';
import { ApiService } from 'src/app/services/api.service';
import { NotificationService } from 'src/app/services/notification.service';

describe('MinhasReservasPage', () => {
  let component: MinhasReservasPage;
  let fixture: ComponentFixture<MinhasReservasPage>;
  let apiServiceSpy: jasmine.SpyObj<ApiService>;
  let notificationServiceSpy: jasmine.SpyObj<NotificationService>;

  const sampleReservation = {
    id: 10,
    classId: 1,
    className: 'LabMóvel',
    date: '2026-12-20',
    time: 'Aula 01',
    teacherId: 2,
    subject: 'Química',
    classYear: '2º DG - A',
    objective: 'Experimento prático',
  };

  beforeEach(async () => {
    apiServiceSpy = jasmine.createSpyObj('ApiService', ['getMyReservations', 'deleteReservation']);
    apiServiceSpy.getMyReservations.and.returnValue(of([sampleReservation]));
    apiServiceSpy.deleteReservation.and.returnValue(of({ message: 'Excluída' }));

    notificationServiceSpy = jasmine.createSpyObj('NotificationService', ['showToast', 'confirm']);
    notificationServiceSpy.showToast.and.returnValue(Promise.resolve());
    notificationServiceSpy.confirm.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      declarations: [MinhasReservasPage],
      imports: [IonicModule.forRoot()],
      providers: [
        { provide: ApiService, useValue: apiServiceSpy },
        { provide: NotificationService, useValue: notificationServiceSpy },
        { provide: Location, useValue: { back: jasmine.createSpy('back') } },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(MinhasReservasPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load teacher reservations on init', () => {
    expect(component).toBeTruthy();
    expect(apiServiceSpy.getMyReservations).toHaveBeenCalled();
    expect(component.reservas.length).toBe(1);
    expect(component.reservas[0].className).toBe('LabMóvel');
  });

  it('should delete reservation when confirmed', async () => {
    await component.cancelarReserva(sampleReservation);

    expect(notificationServiceSpy.confirm).toHaveBeenCalled();
    expect(apiServiceSpy.deleteReservation).toHaveBeenCalledWith(10);
    expect(notificationServiceSpy.showToast).toHaveBeenCalledWith(
      'Reserva cancelada com sucesso!',
      'success'
    );
  });
});
