import { Injectable } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';

export type ToastTone = 'success' | 'warning' | 'danger' | 'primary';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  constructor(
    private toastController: ToastController,
    private alertController: AlertController
  ) {}

  async showToast(message: string, color: ToastTone = 'primary', duration = 3000): Promise<void> {
    const toast = await this.toastController.create({
      message,
      color,
      duration,
      position: 'bottom',
    });
    await toast.present();
  }

  async confirm(options: {
    header: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    destructive?: boolean;
  }): Promise<boolean> {
    return new Promise((resolve) => {
      void this.alertController
        .create({
          header: options.header,
          message: options.message,
          buttons: [
            {
              text: options.cancelText || 'Cancelar',
              role: 'cancel',
              handler: () => resolve(false),
            },
            {
              text: options.confirmText || 'Confirmar',
              role: options.destructive ? 'destructive' : 'confirm',
              handler: () => resolve(true),
            },
          ],
        })
        .then((alert) => alert.present());
    });
  }
}
