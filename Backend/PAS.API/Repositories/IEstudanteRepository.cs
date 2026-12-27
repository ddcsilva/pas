using PAS.API.Models;

namespace PAS.API.Repositories;

public interface IEstudanteRepository
{
    Task<List<Estudante>> ObterEstudantesAsync();
    Task<Estudante> ObterEstudanteAsync(Guid estudanteId);

    Task<List<Genero>> ObterGenerosAsync();
    Task<bool> GeneroExisteAsync(Guid generoId);
    Task<Estudante> AdicionarEstudanteAsync(Estudante estudante);
    Task<Estudante> AtualizarEstudanteAsync(Guid estudanteId, Estudante estudante);
    Task<bool> AtualizarImagemPerfilAsync(Guid estudanteId, string caminhoImagem);
    Task<Estudante> ExcluirEstudanteAsync(Guid estudanteId);
}