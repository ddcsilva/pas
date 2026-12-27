using Microsoft.EntityFrameworkCore;
using PAS.API.Models;

namespace PAS.API.Repositories;

public class EstudanteRepository : IEstudanteRepository
{
    private readonly Context _context;

    public EstudanteRepository(Context context)
    {
        _context = context;
    }

    public async Task<List<Estudante>> ObterEstudantesAsync()
    {
        return await _context.Estudantes.AsNoTracking()
            .Include(e => e.Genero)
            .Include(e => e.Endereco)
            .OrderBy(e => e.Nome)
            .ToListAsync();
    }

    public async Task<Estudante> ObterEstudanteAsync(Guid estudanteId)
    {
        return await _context.Estudantes
            .Include(e => e.Genero)
            .Include(e => e.Endereco)
            .FirstOrDefaultAsync(x => x.Id == estudanteId);
    }

    public async Task<List<Genero>> ObterGenerosAsync()
    {
        return await _context.Generos.ToListAsync();
    }

    public async Task<bool> GeneroExisteAsync(Guid generoId)
    {
        return await _context.Generos.AnyAsync(x => x.Id == generoId);
    }

    public async Task<Estudante> AdicionarEstudanteAsync(Estudante estudante)
    {
        var estudanteAdicionado = await _context.Estudantes.AddAsync(estudante);
        await _context.SaveChangesAsync();
        return await ObterEstudanteAsync(estudanteAdicionado.Entity.Id);
    }

    public async Task<Estudante> AtualizarEstudanteAsync(Guid estudanteId, Estudante estudante)
    {
        var estudanteEncontrado = await ObterEstudanteAsync(estudanteId);

        if (estudanteEncontrado != null)
        {
            estudanteEncontrado.Nome = estudante.Nome;
            estudanteEncontrado.Sobrenome = estudante.Sobrenome;
            estudanteEncontrado.DataNascimento = estudante.DataNascimento;
            estudanteEncontrado.Email = estudante.Email;
            estudanteEncontrado.Telefone = estudante.Telefone;
            estudanteEncontrado.GeneroId = estudante.GeneroId;
            estudanteEncontrado.Endereco ??= new Endereco();
            estudanteEncontrado.Endereco.EnderecoFisico = estudante.Endereco.EnderecoFisico;
            estudanteEncontrado.Endereco.EnderecoPostal = estudante.Endereco.EnderecoPostal;

            await _context.SaveChangesAsync();
            return await ObterEstudanteAsync(estudanteId);
        }

        return null;
    }

    public async Task<bool> AtualizarImagemPerfilAsync(Guid estudanteId, string caminhoImagem)
    {
        var estudanteEncontrado = await ObterEstudanteAsync(estudanteId);

        if (estudanteEncontrado != null)
        {
            estudanteEncontrado.ImagemPerfilUrl = caminhoImagem;
            await _context.SaveChangesAsync();
            return true;
        }

        return false;
    }

    public async Task<Estudante> ExcluirEstudanteAsync(Guid estudanteId)
    {
        var estudanteEncontrado = await ObterEstudanteAsync(estudanteId);

        if (estudanteEncontrado != null)
        {
            _context.Estudantes.Remove(estudanteEncontrado);
            await _context.SaveChangesAsync();
            return estudanteEncontrado;
        }

        return null;
    }
}
