namespace PAS.API.Models;

internal static class DadosExemplo
{
    public static async Task InserirAsync(Context db)
    {
        var feminino = new Genero { Descricao = "Feminino" };
        var masculino = new Genero { Descricao = "Masculino" };
        db.Generos.AddRange(feminino, masculino, new Genero { Descricao = "Outro" });

        (string Nome, string Sobrenome, string Email, string Data, int Ddd, Genero Genero)[] dados =
        [
            ("Alice", "Monteiro", "alice.monteiro", "2002-04-18", 11, feminino),
            ("André", "Costa", "andre.costa", "2001-08-23", 21, masculino),
            ("Beatriz", "Almeida", "beatriz.almeida", "2003-02-12", 31, feminino),
            ("Bruno", "Ferreira", "bruno.ferreira", "2000-10-05", 41, masculino),
            ("Camila", "Rocha", "camila.rocha", "2002-06-29", 11, feminino),
            ("Caio", "Mendes", "caio.mendes", "2001-11-14", 61, masculino),
            ("Daniel", "Oliveira", "daniel.oliveira", "2004-07-22", 81, masculino),
            ("Eduarda", "Martins", "eduarda.martins", "2000-12-16", 71, feminino),
            ("Felipe", "Ribeiro", "felipe.ribeiro", "2003-02-04", 11, masculino),
            ("Gabriela", "Lima", "gabriela.lima", "2002-08-18", 21, feminino),
            ("Helena", "Dias", "helena.dias", "2001-09-30", 31, feminino),
            ("João", "Silva", "joao.silva", "2000-03-15", 51, masculino),
            ("Larissa", "Azevedo", "larissa.azevedo", "2004-04-20", 21, feminino),
            ("Marcos", "Santana", "marcos.santana", "2002-06-02", 61, masculino),
            ("Rafael", "Araújo", "rafael.araujo", "2001-08-14", 11, masculino),
            ("Sofia", "Campos", "sofia.campos", "2003-09-11", 41, feminino)
        ];

        var numero = 100;
        foreach (var item in dados)
        {
            numero++;
            db.Estudantes.Add(new Estudante
            {
                Nome = item.Nome,
                Sobrenome = item.Sobrenome,
                Email = $"{item.Email}@example.com",
                DataNascimento = DateTime.ParseExact(item.Data, "yyyy-MM-dd", null),
                Telefone = item.Ddd * 1_000_000_000L + 900_000_000 + numero,
                Genero = item.Genero,
                Endereco = new Endereco
                {
                    EnderecoFisico = $"Rua das Letras, {numero}",
                    EnderecoPostal = $"Caixa Postal {numero}"
                }
            });
        }

        await db.SaveChangesAsync();
    }
}
