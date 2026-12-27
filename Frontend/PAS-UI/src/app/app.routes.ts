import { Routes } from '@angular/router';
import { EstudantesComponent } from './estudantes/estudantes.component';
import { DetalheEstudanteComponent } from './estudantes/detalhe-estudante/detalhe-estudante.component';

export const routes: Routes = [
  { path: 'estudantes', component: EstudantesComponent, title: 'Estudantes · PAS' },
  { path: 'estudantes/novo', component: DetalheEstudanteComponent, title: 'Novo estudante · PAS' },
  { path: 'estudantes/:id', component: DetalheEstudanteComponent, title: 'Editar estudante · PAS' },
  { path: '**', redirectTo: 'estudantes' },
];
