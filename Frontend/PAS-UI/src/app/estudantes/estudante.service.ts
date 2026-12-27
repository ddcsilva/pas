import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Estudante } from '../models/estudante.model';
import { DadosEstudante } from '../models/dados-estudante.model';

@Injectable({ providedIn: 'root' })
export class EstudanteService {
  private http = inject(HttpClient);
  private base = '/api/estudantes';

  obterEstudantes() {
    return this.http.get<Estudante[]>(this.base);
  }

  obterEstudante(id: string) {
    return this.http.get<Estudante>(this.base + '/' + id);
  }

  salvar(id: string | null, dados: DadosEstudante) {
    return id
      ? this.http.put<Estudante>(this.base + '/' + id, dados)
      : this.http.post<Estudante>(this.base + '/adicionar', dados);
  }

  excluirEstudante(id: string) {
    return this.http.delete<void>(this.base + '/' + id);
  }

  uploadImagem(id: string, arquivo: File) {
    const formData = new FormData();
    formData.append('imagemPerfil', arquivo);
    return this.http.post(this.base + '/' + id + '/upload-imagem', formData, {
      responseType: 'text',
    });
  }
}
