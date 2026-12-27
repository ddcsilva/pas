import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideArrowDown,
  LucideArrowUp,
  LucideArrowUpDown,
  LucideChevronLeft,
  LucideChevronRight,
  LucideChevronDown,
  LucideListFilter,
  LucidePencil,
  LucidePlus,
  LucideSearch,
} from '@lucide/angular';
import { EstudanteService } from './estudante.service';
import { Estudante } from '../models/estudante.model';

const colunas = {
  nome: 'Estudante',
  email: 'E-mail',
  telefone: 'Telefone',
  dataNascimento: 'Nascimento',
  genero: 'Gênero',
};
type Coluna = keyof typeof colunas;

function normalizar(valor: string) {
  return valor.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
}

function valor(e: Estudante, coluna: Coluna) {
  if (coluna === 'nome') return e.nome + ' ' + e.sobrenome;
  if (coluna === 'genero') return e.genero.descricao;
  return String(e[coluna]);
}

@Component({
  selector: 'app-estudantes',
  imports: [
    RouterLink,
    DatePipe,
    LucideArrowDown,
    LucideArrowUp,
    LucideArrowUpDown,
    LucideChevronDown,
    LucideChevronLeft,
    LucideChevronRight,
    LucideListFilter,
    LucidePencil,
    LucidePlus,
    LucideSearch,
  ],
  templateUrl: './estudantes.component.html',
  styleUrl: './estudantes.component.scss',
})
export class EstudantesComponent {
  private service = inject(EstudanteService);
  estudantes = signal<Estudante[]>([]);
  carregando = signal(true);
  erro = signal(false);
  aviso = signal<string>(history.state?.aviso ?? '');
  busca = signal('');
  genero = signal('');
  ordem = signal<Coluna>('nome');
  crescente = signal(true);
  pagina = signal(1);
  tamanho = signal(8);
  titulos = colunas;
  colunas = Object.keys(colunas) as Coluna[];
  generos = computed(() => [...new Set(this.estudantes().map((e) => e.genero.descricao))].sort());

  filtrados = computed(() => {
    const texto = normalizar(this.busca());
    const telefone = /^[0-9() -]+$/.test(texto) ? texto.replace(/\D/g, '') : '';
    const coluna = this.ordem();
    const sentido = this.crescente() ? 1 : -1;
    return this.estudantes()
      .filter((e) => {
        if (this.genero() && this.genero() !== e.genero.descricao) return false;
        return (
          normalizar(valor(e, 'nome') + ' ' + e.email).includes(texto) ||
          (telefone && String(e.telefone).includes(telefone))
        );
      })
      .sort(
        (a, b) =>
          sentido * valor(a, coluna).localeCompare(valor(b, coluna), 'pt-BR', { numeric: true }),
      );
  });
  inicio = computed(() => (this.pagina() - 1) * this.tamanho());
  visiveis = computed(() => this.filtrados().slice(this.inicio(), this.inicio() + this.tamanho()));
  paginas = computed(() => Math.ceil(this.filtrados().length / this.tamanho()));

  constructor() {
    this.carregar();
    if (this.aviso()) {
      history.replaceState({ ...history.state, aviso: null }, '');
      setTimeout(() => this.aviso.set(''), 3500);
    }
  }

  carregar() {
    this.carregando.set(true);
    this.erro.set(false);
    this.service.obterEstudantes().subscribe({
      next: (dados) => {
        this.estudantes.set(dados);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }

  ordenar(coluna: Coluna) {
    this.crescente.set(this.ordem() !== coluna || !this.crescente());
    this.ordem.set(coluna);
    this.pagina.set(1);
  }

  telefone(numero: number) {
    return String(numero).replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
  }

  cor(e: Estudante) {
    return (e.nome.charCodeAt(0) + e.sobrenome.charCodeAt(0)) % 6;
  }
}
