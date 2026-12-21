import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { GerenciarEquipamentosPage } from './gerenciar-equipamentos.page';

const routes: Routes = [{ path: '', component: GerenciarEquipamentosPage }];

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, SharedModule, RouterModule.forChild(routes)],
  declarations: [GerenciarEquipamentosPage],
})
export class GerenciarEquipamentosPageModule {}
