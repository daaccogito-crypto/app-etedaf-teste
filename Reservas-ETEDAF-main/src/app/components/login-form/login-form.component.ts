import { Component, Optional, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth.service';
import { NotificationService } from 'src/app/services/notification.service';

@Component({
  selector: 'app-login-form',
  templateUrl: './login-form.component.html',
  styleUrls: ['./login-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoginFormComponent {
  loginData = {
    email: '',
    password: '',
  };
  isPasswordRecoveryEnabled = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService,
    @Optional() private route?: ActivatedRoute
  ) {}

  private getSafeRedirectUrl(): string {
    const rawRedirect = this.route?.snapshot?.queryParamMap?.get('redirect') || '';
    if (
      rawRedirect.startsWith('/onlab/') &&
      !rawRedirect.startsWith('//') &&
      !rawRedirect.startsWith('/onlab/login')
    ) {
      return rawRedirect;
    }

    return '/onlab/home';
  }

  onSubmit() {
    if (!this.loginData.email || !this.loginData.password) {
      this.errorMessage = 'Preencha todos os campos obrigatórios.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const email = this.loginData.email.trim().toLowerCase();
    this.authService
      .login(email, this.loginData.password)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: () => {
          void this.router.navigateByUrl(this.getSafeRedirectUrl());
        },
        error: (err) => {
          this.handleLoginError(err);
        },
      });
  }

  onForgotPassword() {
    if (!this.loginData.email) {
      this.errorMessage = 'Adicione um e-mail válido.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService
      .forgotPassword(this.loginData.email.trim().toLowerCase())
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: async () => {
          await this.notificationService.showToast(
            'Se o e-mail estiver cadastrado, enviaremos um link de redefinição.',
            'success'
          );
        },
        error: () => {
          this.errorMessage = 'Erro ao enviar e-mail. Verifique o endereço.';
        },
      });
  }

  private handleLoginError(err: { status?: number; error?: { message?: string } }) {
    if (err.status === 401) {
      this.errorMessage = 'E-mail ou senha incorretos.';
      return;
    }

    if (err.status === 0) {
      this.errorMessage = 'Sem conexão com o servidor. Tente novamente mais tarde.';
      return;
    }

    this.errorMessage = err?.error?.message || 'Erro inesperado. Tente novamente.';
  }
}
