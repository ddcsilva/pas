namespace PAS.API.Repositories;

public class ImagemLocalStorageRepository
{
    public const int Limite = 2 * 1024 * 1024;
    public string Pasta { get; }

    public ImagemLocalStorageRepository(IWebHostEnvironment ambiente, IConfiguration config)
    {
        Pasta = config["PastaImagens"] ?? Path.Combine(ambiente.ContentRootPath, "Resources", "Images");
        Directory.CreateDirectory(Pasta);
    }

    public async Task<string> UploadAsync(IFormFile arquivo)
    {
        if (arquivo.Length is < 8 or > Limite) return null;

        var extensao = Path.GetExtension(arquivo.FileName).ToLowerInvariant();
        await using var entrada = arquivo.OpenReadStream();
        var inicio = new byte[8];
        await entrada.ReadExactlyAsync(inicio);
        var valido = extensao switch
        {
            ".png" => inicio.SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }),
            ".jpg" or ".jpeg" => inicio is [255, 216, 255, ..],
            _ => false
        };
        if (!valido) return null;

        var nome = Guid.NewGuid() + extensao;
        await using var saida = File.Create(Path.Combine(Pasta, nome));
        await saida.WriteAsync(inicio);
        await entrada.CopyToAsync(saida);
        return $"Resources/Images/{nome}";
    }

    public void Remover(string caminho)
    {
        if (string.IsNullOrWhiteSpace(caminho)) return;
        var nome = Path.GetFileName(caminho.Replace('\\', '/'));
        if (Guid.TryParse(Path.GetFileNameWithoutExtension(nome), out _))
            File.Delete(Path.Combine(Pasta, nome));
    }
}
