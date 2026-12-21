import { inject, NgModule } from '@angular/core';
import { RedirectFunction, Router, RouterModule, Routes } from '@angular/router';

const redirectPreservingQuery =
  (target: string): RedirectFunction =>
  ({ queryParams, fragment }) =>
    inject(Router).createUrlTree([target], { queryParams, fragment: fragment ?? undefined });
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { GuestGuard } from './guards/guest.guard';
import { PortalGuard } from './guards/portal.guard';

const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [PortalGuard],
    loadChildren: () => import('./pages/portal/portal.module').then((m) => m.PortalPageModule),
  },
  {
    path: 'onlab',
    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
      },
      {
        path: 'login',
        canActivate: [GuestGuard],
        loadChildren: () => import('./pages/login/login.module').then((m) => m.LoginPageModule),
      },
      {
        path: 'home',
        canActivate: [AuthGuard],
        loadChildren: () => import('./home/home.module').then((m) => m.HomePageModule),
      },
      {
        path: 'reserva-sala',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./pages/reserva-sala/reserva-sala.module').then((m) => m.ReservaSalaPageModule),
      },
      {
        path: 'reserva-equipamentos',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./pages/reserva-equipamentos/reserva-equipamentos.module').then(
            (m) => m.ReservaEquipamentosPageModule
          ),
      },
      {
        path: 'home/reserva-sala/:id/calendario',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./pages/calendario/calendario.module').then((m) => m.CalendarioPageModule),
      },
      {
        path: 'gestao',
        canActivate: [AuthGuard, AdminGuard],
        loadChildren: () => import('./pages/gestao/gestao.module').then((m) => m.GestaoPageModule),
      },
      {
        path: 'agendamentos',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./pages/agendamentos/agendamentos.module').then((m) => m.AgendamentosPageModule),
      },
      {
        path: 'minhas-reservas',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./pages/minhas-reservas/minhas-reservas.module').then(
            (m) => m.MinhasReservasPageModule
          ),
      },
      {
        path: 'privacidade',
        loadChildren: () =>
          import('./pages/privacidade/privacidade.module').then((m) => m.PrivacidadePageModule),
      },
      {
        path: 'exclusao',
        loadChildren: () =>
          import('./pages/exclusao/exclusao.module').then((m) => m.ExclusaoPageModule),
      },
      {
        path: 'erro',
        loadChildren: () => import('./pages/erro/erro.module').then((m) => m.ErroPageModule),
      },
      {
        path: 'reset-password',
        loadChildren: () =>
          import('./pages/reset-password/reset-password.module').then(
            (m) => m.ResetPasswordPageModule
          ),
      },
    ],
  },
  // Retrocompatibilidade com URLs antigas (favoritos, e-mails anteriores e Play Store)
  { path: 'login', redirectTo: '/onlab/login', pathMatch: 'full' },
  { path: 'home', redirectTo: '/onlab/home', pathMatch: 'full' },
  {
    path: 'home/reserva-sala/:id/calendario',
    redirectTo: '/onlab/home/reserva-sala/:id/calendario',
    pathMatch: 'full',
  },
  { path: 'reserva-sala', redirectTo: '/onlab/reserva-sala', pathMatch: 'full' },
  { path: 'reserva-equipamentos', redirectTo: '/onlab/reserva-equipamentos', pathMatch: 'full' },
  { path: 'agendamentos', redirectTo: '/onlab/agendamentos', pathMatch: 'full' },
  { path: 'minhas-reservas', redirectTo: '/onlab/minhas-reservas', pathMatch: 'full' },
  { path: 'gestao', redirectTo: '/onlab/gestao', pathMatch: 'full' },
  {
    path: 'gestao/professores-pendentes',
    redirectTo: '/onlab/gestao/professores-pendentes',
    pathMatch: 'full',
  },
  {
    path: 'gestao/professores-cadastrados',
    redirectTo: '/onlab/gestao/professores-cadastrados',
    pathMatch: 'full',
  },
  {
    path: 'gestao/gerenciar-salas',
    redirectTo: '/onlab/gestao/gerenciar-salas',
    pathMatch: 'full',
  },
  {
    path: 'gestao/gerenciar-equipamentos',
    redirectTo: '/onlab/gestao/gerenciar-equipamentos',
    pathMatch: 'full',
  },
  { path: 'privacidade', redirectTo: '/onlab/privacidade', pathMatch: 'full' },
  { path: 'exclusao', redirectTo: '/onlab/exclusao', pathMatch: 'full' },
  { path: 'erro', redirectTo: '/onlab/erro', pathMatch: 'full' },
  {
    path: 'reset-password',
    redirectTo: redirectPreservingQuery('/onlab/reset-password'),
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '',
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { onSameUrlNavigation: 'reload' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
