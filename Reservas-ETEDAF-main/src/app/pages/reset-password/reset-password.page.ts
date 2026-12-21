import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth.service';
import { NotificationService } from 'src/app/services/notification.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ResetPasswordPage implements OnInit {
  token = '';
  newPassword = '';
  confirmPassword = '';
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.token = params['token'] || '';
      if (!this.token) {
        void this.notificationService.showToast('Token inválido ou ausente.', 'danger');
        this.router.navigate(['/onlab/login']);
      }
    });
  }

  async resetPassword() {
    if (this.newPassword !== this.confirmPassword) {
      await this.notificationService.showToast('As senhas não coincidem.', 'warning');
      return;
    }

    if (this.newPassword.length < 6) {
      await this.notificationService.showToast(
        'A senha deve ter pelo menos 6 caracteres.',
        'warning'
      );
      return;
    }

    this.isLoading = true;

    this.authService
      .resetPassword(this.token, this.newPassword)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: async () => {
          await this.notificationService.showToast(
            'Senha redefinida com sucesso! Faça login.',
            'success'
          );
          this.router.navigate(['/onlab/login']);
        },
        error: async (error) => {
          const message =
            error?.error?.message || 'Erro ao redefinir senha. O link pode ter expirado.';
          await this.notificationService.showToast(message, 'danger');
        },
      });
  }
}
