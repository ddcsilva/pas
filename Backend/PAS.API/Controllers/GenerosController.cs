using Microsoft.AspNetCore.Mvc;
using PAS.API.Models;
using PAS.API.Repositories;

namespace PAS.API.Controllers;

[ApiController]
[Route("api/generos")]
public class GenerosController(IEstudanteRepository estudantes) : ControllerBase
{
    [HttpGet]
    public Task<List<Genero>> ObterGeneros() => estudantes.ObterGenerosAsync();
}
