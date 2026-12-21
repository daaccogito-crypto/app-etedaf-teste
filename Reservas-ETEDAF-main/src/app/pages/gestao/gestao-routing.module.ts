import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { GestaoPage } from './gestao.page';

const routes: Routes = [
  {
    path: '',
    component: GestaoPage,
  },
  {
    path: 'professores-pendentes',
    loadChildren: () =>
      import('./professores-pendentes/professores-pendentes.module').then(
        (m) => m.ProfessoresPendentesPageModule
      ),
  },
  {
    path: 'professores-cadastrados',
    loadChildren: () =>
      import('./professores-cadastrados/professores-cadastrados.module').then(
        (m) => m.ProfessoresCadastradosPageModule
      ),
  },
  {
    path: 'gerenciar-salas',
    loadChildren: () =>
      import('./gerenciar-salas/gerenciar-salas.module').then((m) => m.GerenciarSalasPageModule),
  },
  {
    path: 'gerenciar-equipamentos',
    loadChildren: () =>
      import('./gerenciar-equipamentos/gerenciar-equipamentos.module').then(
        (m) => m.GerenciarEquipamentosPageModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GestaoPageRoutingModule {}
