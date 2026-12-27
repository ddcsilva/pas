using System.ComponentModel.DataAnnotations;
using PAS.API.Models;

namespace PAS.API.ViewModels;

public class DadosEstudante : IValidatableObject
{
    [Required, MaxLength(50)]
    public string Nome { get; set; }
    [Required, MaxLength(50)]
    public string Sobrenome { get; set; }
    public DateOnly DataNascimento { get; set; }
    [Required, EmailAddress, MaxLength(254)]
    public string Email { get; set; }
    [Range(typeof(long), "1000000000", "99999999999", ErrorMessage = "Informe um telefone com DDD.")]
    public long Telefone { get; set; }
    public Guid GeneroId { get; set; }
    [Required, MaxLength(100)]
    public string EnderecoFisico { get; set; }
    [Required, MaxLength(100)]
    public string EnderecoPostal { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext context)
    {
        if (DataNascimento == default || DataNascimento > DateOnly.FromDateTime(DateTime.Today))
            yield return new ValidationResult("Informe uma data de nascimento válida.", [nameof(DataNascimento)]);
    }

    public Estudante ParaModelo() => new()
    {
        Nome = Nome.Trim(),
        Sobrenome = Sobrenome.Trim(),
        DataNascimento = DataNascimento.ToDateTime(TimeOnly.MinValue),
        Email = Email.Trim(),
        Telefone = Telefone,
        GeneroId = GeneroId,
        Endereco = new Endereco
        {
            EnderecoFisico = EnderecoFisico.Trim(),
            EnderecoPostal = EnderecoPostal.Trim()
        }
    };
}
