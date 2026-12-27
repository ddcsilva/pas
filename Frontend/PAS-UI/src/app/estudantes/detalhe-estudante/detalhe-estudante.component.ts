import { Component, inject, signal, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  LucideArrowLeft,
  LucideCamera,
  LucideCheck,
  LucideTrash,
  LucideUserRound,
} from '@lucide/angular';
import { firstValueFrom } from 'rxjs';
import { EstudanteService } from '../estudante.service';
import { GeneroService } from '../../services/genero.service';
import { Genero } from '../../models/genero.model';

@Component({
  selector: 'app-detalhe-estudante',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    LucideArrowLeft,
    LucideCamera,
    LucideCheck,
    LucideTrash,
    LucideUserRound,
  ],
  templateUrl: './detalhe-estudante.component.html',
  styleUrl: './detalhe-estudante.component.scss',
})
export class DetalheEstudanteComponent implements OnDestroy {
  private service = inject(EstudanteService);
  private router = inject(Router);
  private generoService = inject(GeneroService);
  private arquivo?: File;
  private previa?: string;
  private fotoSalva = '';
  id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  carregando = signal(true);
  falha = signal(false);
  ocupado = signal(false);
  erro = signal('');
  foto = signal('');
  generos: Genero[] = [];
  hoje = new Date().toLocaleDateString('sv-SE');
  form = inject(FormBuilder).nonNullable.group({
    nome: '',
    sobrenome: '',
    email: '',
    telefone: '',
    generoId: '',
    dataNascimento: '',
    enderecoFisico: '',
    enderecoPostal: '',
  });

  constructor() {
    if (history.state?.fotoRecusada) {
      this.erro.set(
        'Cadastro salvo. Não foi possível enviar a foto. Escolha outra imagem e salve novamente.',
      );
      history.replaceState({ ...history.state, fotoRecusada: false }, '');
    }
    this.carregar();
  }

  async carregar() {
    this.carregando.set(true);
    this.falha.set(false);
    try {
      this.generos = await firstValueFrom(this.generoService.obterGeneros());
      if (this.id) {
        const e = await firstValueFrom(this.service.obterEstudante(this.id));
        this.form.setValue({
          nome: e.nome,
          sobrenome: e.sobrenome,
          email: e.email,
          telefone: String(e.telefone),
          generoId: e.generoId,
          dataNascimento: e.dataNascimento.slice(0, 10),
          enderecoFisico: e.endereco?.enderecoFisico ?? '',
          enderecoPostal: e.endereco?.enderecoPostal ?? '',
        });
        if (e.imagemPerfilUrl) this.fotoSalva = '/api/' + e.imagemPerfilUrl.replaceAll('\\', '/');
        this.foto.set(this.fotoSalva);
      }
    } catch {
      this.falha.set(true);
    } finally {
      this.carregando.set(false);
    }
  }

  selecionar(input: HTMLInputElement) {
    const arquivo = input.files?.[0];
    if (!arquivo) return;
    input.value = '';
    this.descartarFoto();
    if (!['image/jpeg', 'image/png'].includes(arquivo.type) || arquivo.size > 2 * 1024 * 1024) {
      this.erro.set('Escolha uma imagem PNG ou JPEG de até 2 MB.');
      return;
    }
    this.arquivo = arquivo;
    this.previa = URL.createObjectURL(arquivo);
    this.foto.set(this.previa);
  }

  descartarFoto() {
    if (this.previa) URL.revokeObjectURL(this.previa);
    this.previa = undefined;
    this.arquivo = undefined;
    this.foto.set(this.fotoSalva);
    this.erro.set('');
  }

  ngOnDestroy() {
    if (this.previa) URL.revokeObjectURL(this.previa);
  }

  async salvar() {
    if (this.ocupado()) return;
    this.erro.set('');
    const valores = this.form.getRawValue();
    if (Object.values(valores).some((v) => !v.trim())) {
      this.erro.set('Preencha todos os campos antes de salvar.');
      return;
    }
    this.ocupado.set(true);
    const novo = !this.id;
    try {
      const salvo = await firstValueFrom(
        this.service.salvar(this.id, { ...valores, telefone: Number(valores.telefone) }),
      );
      if (this.arquivo) {
        try {
          await firstValueFrom(this.service.uploadImagem(salvo.id, this.arquivo));
        } catch {
          if (novo) {
            await this.router.navigate(['/estudantes', salvo.id], {
              replaceUrl: true,
              state: { fotoRecusada: true },
            });
          } else {
            this.erro.set(
              'Dados salvos. Não foi possível enviar a foto. Selecione outra imagem ou descarte a alteração.',
            );
          }
          return;
        }
      }
      await this.voltar(novo ? 'Estudante cadastrado.' : 'Alterações salvas.');
    } catch {
      this.erro.set('Não foi possível salvar. Confira os dados e tente novamente.');
    } finally {
      this.ocupado.set(false);
    }
  }

  async excluir() {
    if (!this.id || this.ocupado()) return;
    this.ocupado.set(true);
    try {
      await firstValueFrom(this.service.excluirEstudante(this.id));
      await this.voltar('Estudante excluído.');
    } catch {
      this.erro.set('Não foi possível excluir o cadastro. Tente novamente.');
    } finally {
      this.ocupado.set(false);
    }
  }

  private voltar(aviso: string) {
    return this.router.navigate(['/estudantes'], { state: { aviso } });
  }
}
