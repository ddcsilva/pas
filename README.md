# PAS · Portal de Administração de Estudantes

![Angular 22](https://img.shields.io/badge/Angular%2022-57606A?style=flat)
![ASP.NET Core 10](https://img.shields.io/badge/ASP.NET%20Core%2010-57606A?style=flat)
![SQLite](https://img.shields.io/badge/SQLite-57606A?style=flat)

PAS helps school administrators find students, update contact details and manage profile photos. The Portuguese-language portal comes with 16 fictional students so you can try the full workflow locally.

[Getting started](#getting-started) · [Edit form](docs/cadastro.png) · [Mobile view](docs/celular.png) · [Tests](#tests)

![Student directory showing names, contact details, search, a gender filter and pagination](docs/estudantes.png)

## Features

- Search by name, email or phone number. Filter by gender, sort columns and page through results.
- Create and edit student records, including date of birth, phone number, email and physical and mailing addresses.
- Preview a JPEG or PNG up to 2 MB before saving. Replacing a photo removes the old file.
- Review the student's name before confirming deletion of the record and its photo.

## Tech stack

| Component | Technology | Role |
| --- | --- | --- |
| [Web interface](Frontend/PAS-UI/README.md) | Angular 22, TypeScript | Displays the directory and validates form input |
| [REST API](Backend/PAS.API/Controllers/EstudantesController.cs) | C#, ASP.NET Core 10 | Validates records, checks gender IDs and handles photo uploads |
| [Data access](Backend/PAS.API/Repositories/EstudanteRepository.cs) | Entity Framework Core 10 | Stores students and addresses in SQLite or SQL Server |
| [End-to-end tests](Frontend/PAS-UI/e2e/portal.spec.ts) | Playwright, Chromium | Exercises the UI and API together |

<a id="como-executar"></a>

## Getting started

Install the **.NET 10 SDK** and **Node.js 24** (24.15.0 or later in the 24.x series) with npm.

```sh
git clone https://github.com/ddcsilva/PAS-NetCore-Angular.git
cd PAS-NetCore-Angular/Frontend/PAS-UI
npm ci
npm run demo
```

Open the [student directory](http://localhost:5110) or explore the [Swagger API reference](http://localhost:5110/swagger). The command builds Angular and starts ASP.NET Core, which serves both the interface and the API. On first launch, the API creates the SQLite database and loads the [sample records](Backend/PAS.API/Models/DadosExemplo.cs).

> The local demo has no sign-in. Use fictional data only. Git ignores the database at `Backend/PAS.API/pas.db` and uploaded photos in `Backend/PAS.API/Resources/Images`.

## Usage

1. Search for `andre`. The directory finds **André Costa** even without the accent.
2. Open his record and change **Telefone com DDD** to `11900001234`.
3. Select **Adicionar foto**, choose a PNG or JPEG up to 2 MB and click **Salvar alterações**.
4. Reload the directory and search for `andre` again. The row should show the new photo and `(11) 90000-1234`.

## Technical decisions

**Saving a record and uploading a photo are separate requests.** The [form](Frontend/PAS-UI/src/app/estudantes/detalhe-estudante) uses the same fields for creation and editing. If the API rejects a photo after creating a record, the form opens that saved record for editing. Retrying the upload does not create a second student.

**The directory filters records in the browser.** [Angular signals](Frontend/PAS-UI/src/app/estudantes/estudantes.component.ts) combine search, filters, sorting and pagination without another API call per keystroke. This keeps the small demo responsive, but the browser must load the entire directory first.

**SQLite is the default** so the demo runs without a separate database server. SQL Server remains available for development.

<details>
<summary>Use SQL Server instead of SQLite</summary>

Set the `ConnectionStrings__DefaultConnection` environment variable to a development database connection string. With `dotnet-ef` 10 installed, apply the migration from the repository root.

```sh
dotnet ef database update --project Backend/PAS.API
```

For a new database, run [Backend/Seed.sql](Backend/Seed.sql) once against that database to load the original gender options and student records. Start the portal in the same environment. To return to SQLite, unset the variable and restart the application.

</details>

## Development

For live reload, run `dotnet run --project Backend/PAS.API` from the repository root. In a second terminal, run `npm start` from `Frontend/PAS-UI` and open [localhost:4200](http://localhost:4200). See the [frontend guide](Frontend/PAS-UI/README.md) for the proxy and build commands.

## Tests

After `npm ci`, run the following commands from `Frontend/PAS-UI`.

```sh
npx playwright install chromium
npm test
```

[Playwright](Frontend/PAS-UI/playwright.config.ts) starts a separate API instance on port 5111 with its own database and photo directory. The four tests cover search, filtering, sorting, pagination, API validation, record creation and editing, photo replacement, deletion confirmation and navigation on a small screen.

## Origin and credits

Danilo Silva started PAS in June 2023 to study how Angular and ASP.NET Core work together. The [original implementation](https://github.com/ddcsilva/PAS-NetCore-Angular/tree/57b7f2dc47b8fc5d93c78d01eb5b80e038e8b0e7) used Angular 14, .NET 6 and SQL Server LocalDB. Later updates added [SQLite support](https://github.com/ddcsilva/PAS-NetCore-Angular/commit/474130dabd7a7f094c960ae7e60742708aa38c96) and [a responsive interface with browser tests](https://github.com/ddcsilva/PAS-NetCore-Angular/commit/927b6588f3bdd1c017320151f94a8cd23c5804af).

[Danilo Silva](https://github.com/ddcsilva) · [MIT License](LICENSE)
