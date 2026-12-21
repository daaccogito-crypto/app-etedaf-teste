import { Component, OnDestroy, OnInit, Optional, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalController } from '@ionic/angular/lazy';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { RegisterFormComponent } from 'src/app/components/register-form/register-form.component';
import { ForgotPasswordModalComponent } from 'src/app/components/forgot-password-modal/forgot-password-modal.component';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoginPage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  constructor(
    private modalCtrl: ModalController,
    private authService: AuthService,
    private router: Router,
    @Optional() private route?: ActivatedRoute
  ) {}

  ngOnInit() {
    this.authService
      .ensureCurrentUser()
      .pipe(take(1), takeUntil(this.destroy$))
      .subscribe({
        next: (user) => {
          if (user && this.router.url.startsWith('/onlab/login')) {
            void this.router.navigateByUrl(this.getPostLoginTarget(), { replaceUrl: true });
          }
        },
        error: () => {
          // Mantém a tela de login disponível sem bloquear o usuário.
        },
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private getPostLoginTarget(): string {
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

  // Abre o modal de Cadastro
  async openRegisterModal() {
    const modal = await this.modalCtrl.create({
      component: RegisterFormComponent,
      cssClass: 'custom-modal',
    });
    await modal.present();
  }

  // Abre o modal de Esqueci minha senha
  async openForgotPasswordModal() {
    const modal = await this.modalCtrl.create({
      component: ForgotPasswordModalComponent,
      cssClass: 'custom-modal',
    });
    await modal.present();
  }
}
