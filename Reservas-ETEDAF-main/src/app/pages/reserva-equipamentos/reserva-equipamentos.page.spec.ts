import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular/lazy';
import { of } from 'rxjs';
import { ReservaEquipamentosPage } from './reserva-equipamentos.page';
import { ApiService } from 'src/app/services/api.service';
import { AuthService } from 'src/app/services/auth.service';
import { NotificationService } from 'src/app/services/notification.service';
import { Equipment, EquipmentReservation } from 'src/app/models/equipment.model';

describe('ReservaEquipamentosPage', () => {
  let component: ReservaEquipamentosPage;
  let fixture: ComponentFixture<ReservaEquipamentosPage>;
  let apiServiceSpy: jasmine.SpyObj<ApiService>;
  let modalCtrlSpy: jasmine.SpyObj<ModalController>;

  const sampleEquipments: Equipment[] = [
    { id: 1, code: 'P1', name: 'Projetor 1', type: 'projector', active: 1 },
    { id: 2, code: 'P2', name: 'Projetor 2', type: 'projector', active: 1 },
    { id: 3, code: 'C3', name: 'Caixa de Som 3', type: 'speaker', active: 1 },
  ];

  const sampleReservations: EquipmentReservation[] = [
    {
      id: 1,
      date: '2026-12-21',
      time: 'Aula 01',
      teacherId: 2,
      teacherName: 'Savita',
      projectorId: 1,
      projectorCode: 'P1',
      speakerId: 3,
      speakerCode: 'C3',
    },
    {
      id: 2,
      date: '2026-12-21',
      time: 'Aula 03',
      teacherId: 3,
      teacherName: 'Diego',
      projectorId: 2,
      projectorCode: 'P2',
      speakerId: null,
      speakerCode: null,
    },
  ];

  beforeEach(async () => {
    apiServiceSpy = jasmine.createSpyObj('ApiService', [
      'getEquipments',
      'getEquipmentReservations',
    ]);
    apiServiceSpy.getEquipments.and.returnValue(of(sampleEquipments));
    apiServiceSpy.getEquipmentReservations.and.returnValue(of(sampleReservations));

    modalCtrlSpy = jasmine.createSpyObj('ModalController', ['create']);
    modalCtrlSpy.create.and.resolveTo({
      present: () => Promise.resolve(),
      onDidDismiss: () => Promise.resolve({ data: { saved: true } }),
    } as HTMLIonModalElement);

    await TestBed.configureTestingModule({
      declarations: [ReservaEquipamentosPage],
      imports: [IonicModule.forRoot(), FormsModule],
      providers: [
        { provide: ApiService, useValue: apiServiceSpy },
        {
          provide: AuthService,
          useValue: { getCurrentUser: () => of({ id: 2, role: 'teacher', name: 'Savita' }) },
        },
        {
          provide: NotificationService,
          useValue: { showToast: () => Promise.resolve(), confirm: () => Promise.resolve(true) },
        },
        { provide: ModalController, useValue: modalCtrlSpy },
        { provide: Location, useValue: { back: jasmine.createSpy('back') } },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ReservaEquipamentosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load equipments and build schedule rows when a date is selected', () => {
    component.onDateSelected({ detail: { value: '2026-12-21T00:00:00' } });

    expect(apiServiceSpy.getEquipments).toHaveBeenCalledWith(true);
    expect(apiServiceSpy.getEquipmentReservations).toHaveBeenCalledWith({ date: '2026-12-21' });
    const aula01 = component.scheduleRows.find((r) => r.aula === 'Aula 01');
    const aula02 = component.scheduleRows.find((r) => r.aula === 'Aula 02');
    const aula03 = component.scheduleRows.find((r) => r.aula === 'Aula 03');

    expect(aula01?.projector).toBe('P1');
    expect(aula01?.speaker).toBe('C3');
    expect(aula01?.teacher).toBe('Savita');
    expect(aula02?.reserved).toBeFalse();
    expect(aula03?.projector).toBe('P2');
    expect(aula03?.speaker).toBe('-');
    expect(aula03?.teacher).toBe('Diego');
  });

  it('should toggle schedule table without clearing selectedDate', () => {
    component.onDateSelected({ detail: { value: '2026-12-21' } });
    expect(component.exibirAgendamentos).toBeFalse();

    component.alternarAgendamentos();
    expect(component.exibirAgendamentos).toBeTrue();
    expect(component.selectedDate).toBe('2026-12-21');
  });

  it('should open reservation modal and reload day data when saved', async () => {
    component.selectedDate = '2026-12-21';
    await component.abrirModalReserva();

    expect(modalCtrlSpy.create).toHaveBeenCalled();
    expect(apiServiceSpy.getEquipmentReservations).toHaveBeenCalledWith({ date: '2026-12-21' });
  });
});
