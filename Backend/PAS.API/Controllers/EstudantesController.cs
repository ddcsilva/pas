using Microsoft.AspNetCore.Mvc;
using PAS.API.Models;
using PAS.API.Repositories;
using PAS.API.ViewModels;

namespace PAS.API.Controllers;

[ApiController]
[Route("api/estudantes")]
public class EstudantesController(
    IEstudanteRepository estudantes,
    ImagemLocalStorageRepository imagens) : ControllerBase
{
    [HttpGet]
    public Task<List<Estudante>> Listar() => estudantes.ObterEstudantesAsync();

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<Estudante>> Obter(Guid id)
    {
        var estudante = await estudantes.ObterEstudanteAsync(id);
        return estudante == null ? NotFound() : Ok(estudante);
    }

    [HttpPost("adicionar")]
    public async Task<ActionResult<Estudante>> Adicionar(DadosEstudante dados)
    {
        if (!await estudantes.GeneroExisteAsync(dados.GeneroId))
            return BadRequest("Selecione um gênero válido.");

        var estudante = await estudantes.AdicionarEstudanteAsync(dados.ParaModelo());
        return CreatedAtAction(nameof(Obter), new { id = estudante.Id }, estudante);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<Estudante>> Atualizar(Guid id, DadosEstudante dados)
    {
        if (!await estudantes.GeneroExisteAsync(dados.GeneroId))
            return BadRequest("Selecione um gênero válido.");

        var estudante = await estudantes.AtualizarEstudanteAsync(id, dados.ParaModelo());
        return estudante == null ? NotFound() : Ok(estudante);
    }

    [HttpPost("{id:guid}/upload-imagem")]
    [RequestSizeLimit(ImagemLocalStorageRepository.Limite + 65536)]
    public async Task<IActionResult> UploadImagem(Guid id, IFormFile imagemPerfil)
    {
        var estudante = await estudantes.ObterEstudanteAsync(id);
        if (estudante == null) return NotFound();
        var anterior = estudante.ImagemPerfilUrl;
        var caminho = imagemPerfil == null ? null : await imagens.UploadAsync(imagemPerfil);
        if (caminho == null) return BadRequest("Envie um arquivo PNG ou JPEG de até 2 MB.");

        try
        {
            if (!await estudantes.AtualizarImagemPerfilAsync(id, caminho))
            {
                imagens.Remover(caminho);
                return NotFound();
            }
        }
        catch
        {
            imagens.Remover(caminho);
            throw;
        }

        imagens.Remover(anterior);
        return Content(caminho);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Excluir(Guid id)
    {
        var estudante = await estudantes.ExcluirEstudanteAsync(id);
        if (estudante == null) return NotFound();

        imagens.Remover(estudante.ImagemPerfilUrl);
        return NoContent();
    }
}
