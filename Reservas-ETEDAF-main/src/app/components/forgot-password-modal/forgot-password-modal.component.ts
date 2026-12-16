import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from '@ionic/angular/lazy';
import { finalize } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth.service';
import { NotificationService } from 'src/app/services/notification.service';

@Component({
  selector: 'app-forgot-password-modal',
  templateUrl: './forgot-password-modal.component.html',
  styleUrls: ['./forgot-password-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ForgotPasswordModalComponent {
  email = '';
  isLoading = false;

  constructor(
    private modalCtrl: ModalController,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  dismiss() {
    this.modalCtrl.dismiss();
  }

  async sendResetLink() {
    const normalizedEmail = this.email.trim().toLowerCase();
    if (!normalizedEmail) {
      await this.notificationService.showToast('Por favor, insira seu e-mail.', 'warning');
      return;
    }

    this.isLoading = true;

    this.authService
      .forgotPassword(normalizedEmail)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: async () => {
          await this.notificationService.showToast(
            'Se o e-mail estiver cadastrado, enviaremos um link de redefinição.',
            'success'
          );
          this.dismiss();
        },
        error: async () => {
          await this.notificationService.showToast(
            'Erro ao enviar e-mail. Verifique se o endereço está correto.',
            'danger'
          );
        },
      });
  }
}
