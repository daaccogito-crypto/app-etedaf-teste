import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { GerenciarSalasPage } from './gerenciar-salas.page';

const routes: Routes = [{ path: '', component: GerenciarSalasPage }];

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, SharedModule, RouterModule.forChild(routes)],
  declarations: [GerenciarSalasPage],
})
export class GerenciarSalasPageModule {}
