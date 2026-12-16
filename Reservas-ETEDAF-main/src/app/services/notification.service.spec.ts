import { TestBed } from '@angular/core/testing';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;
  let toastControllerSpy: jasmine.SpyObj<ToastController>;
  let alertControllerSpy: jasmine.SpyObj<AlertController>;

  beforeEach(() => {
    toastControllerSpy = jasmine.createSpyObj('ToastController', ['create']);
    alertControllerSpy = jasmine.createSpyObj('AlertController', ['create']);

    TestBed.configureTestingModule({
      providers: [
        NotificationService,
        { provide: ToastController, useValue: toastControllerSpy },
        { provide: AlertController, useValue: alertControllerSpy },
      ],
    });

    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should present a toast with the expected options', async () => {
    const presentSpy = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    toastControllerSpy.create.and.returnValue(
      Promise.resolve({ present: presentSpy } as unknown as HTMLIonToastElement)
    );

    await service.showToast('Operação concluída', 'success', 2500);

    expect(toastControllerSpy.create).toHaveBeenCalledWith({
      message: 'Operação concluída',
      color: 'success',
      duration: 2500,
      position: 'bottom',
    });
    expect(presentSpy).toHaveBeenCalled();
  });

  it('should resolve true when user clicks confirm in dialog', async () => {
    const presentSpy = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    alertControllerSpy.create.and.callFake((opts) => {
      const buttons = (opts?.buttons ?? []) as Array<{ role?: string; handler?: () => void }>;
      const confirmBtn = buttons.find((b) => b.role !== 'cancel');
      setTimeout(() => confirmBtn?.handler?.(), 0);
      return Promise.resolve({ present: presentSpy } as unknown as HTMLIonAlertElement);
    });

    const confirmed = await service.confirm({
      header: 'Confirmar',
      message: 'Deseja prosseguir?',
    });

    expect(confirmed).toBeTrue();
    expect(presentSpy).toHaveBeenCalled();
  });
});
