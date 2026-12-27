using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using PAS.API.Models;
using PAS.API.Repositories;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddSwaggerGen();

var sqlServer = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<Context>(options =>
{
    if (string.IsNullOrWhiteSpace(sqlServer))
        options.UseSqlite(builder.Configuration.GetConnectionString("Sqlite"));
    else
        options.UseSqlServer(sqlServer);
});

builder.Services.AddScoped<IEstudanteRepository, EstudanteRepository>();
builder.Services.AddSingleton<ImagemLocalStorageRepository>();

var app = builder.Build();
var imagens = app.Services.GetRequiredService<ImagemLocalStorageRepository>();

await using (var scope = app.Services.CreateAsyncScope())
{
    var db = scope.ServiceProvider.GetRequiredService<Context>();
    if (db.Database.IsSqlite() && await db.Database.EnsureCreatedAsync())
        await DadosExemplo.InserirAsync(db);
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    app.UseExceptionHandler();
}

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(imagens.Pasta),
    RequestPath = "/api/Resources/Images",
    OnPrepareResponse = ctx => ctx.Context.Response.Headers.XContentTypeOptions = "nosniff"
});

app.MapControllers();

// O build do Angular é opcional durante o desenvolvimento da API.
var dist = Path.GetFullPath("../../Frontend/PAS-UI/dist/pas-ui/browser", app.Environment.ContentRootPath);
if (File.Exists(Path.Combine(dist, "index.html")))
{
    var ui = new StaticFileOptions { FileProvider = new PhysicalFileProvider(dist) };
    app.UseStaticFiles(ui);
    app.MapFallbackToFile("/", "index.html", ui);
    app.MapFallbackToFile("/estudantes/{*path:nonfile}", "index.html", ui);
}

app.Run();
