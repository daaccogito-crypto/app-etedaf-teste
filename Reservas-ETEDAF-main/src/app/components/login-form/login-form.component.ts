import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth.service';
import { NotificationService } from 'src/app/services/notification.service';

@Component({
  selector: 'app-login-form',
  templateUrl: './login-form.component.html',
  styleUrls: ['./login-form.component.scss'],
})
export class LoginFormComponent {
  loginData = {
    email: '',
    password: '',
  };
  isPasswordRecoveryEnabled = false;
  isLoading = false;
  errorMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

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
          this.router.navigate(['/home']);
        },
        error: (err) => {
          console.error('Erro no login:', err);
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
      .forgotPassword(this.loginData.email)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: async () => {
          await this.notificationService.showToast(
            'Se o e-mail estiver cadastrado, enviaremos um link de redefinição.',
            'success'
          );
        },
        error: (err) => {
          console.error('Erro ao solicitar redefinição:', err);
          this.errorMessage = 'Erro ao enviar e-mail. Verifique o endereço.';
        },
      });
  }

  private handleLoginError(err: any) {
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
