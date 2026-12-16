import { Component, ChangeDetectionStrategy } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ModalController } from '@ionic/angular/lazy';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-register-form',
  templateUrl: './register-form.component.html',
  styleUrls: ['./register-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RegisterFormComponent {
  registerForm: FormGroup;
  isSubmitting = false;

  constructor(
    private modalCtrl: ModalController,
    private fb: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {
    this.registerForm = this.fb.group(
      {
        name: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        confirmEmail: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: [this.checkEmails, this.checkPasswords] }
    );
  }

  checkEmails(group: AbstractControl): ValidationErrors | null {
    const email = String(group.get('email')?.value || '')
      .trim()
      .toLowerCase();
    const confirmEmail = String(group.get('confirmEmail')?.value || '')
      .trim()
      .toLowerCase();
    if (!email || !confirmEmail) {
      return null;
    }
    return email === confirmEmail ? null : { emailMismatch: true };
  }

  checkPasswords(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    if (!password || !confirmPassword) {
      return null;
    }
    return password === confirmPassword ? null : { notSame: true };
  }

  onSubmit() {
    if (this.registerForm.invalid || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    const { name, email, password } = this.registerForm.value;

    this.authService
      .register({
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        password,
      })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: async () => {
          await this.notificationService.showToast(
            'Solicitação de cadastro enviada com sucesso! Aguarde a aprovação de um administrador.',
            'success'
          );
          this.closeModal();
        },
        error: async (error) => {
          const message =
            error?.error?.message || 'Erro ao enviar a solicitação de cadastro. Tente novamente.';
          await this.notificationService.showToast(message, 'danger');
        },
      });
  }

  closeModal() {
    this.modalCtrl.dismiss();
  }
}
