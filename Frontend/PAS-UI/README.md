# PAS · Student directory interface

![Angular 22](https://img.shields.io/badge/Angular%2022-57606A?style=flat)
![TypeScript](https://img.shields.io/badge/TypeScript-57606A?style=flat)

The Angular interface lets administrators search the directory, edit student records and preview profile photos. The interface labels are in Portuguese.

[Run the full portal](../../README.md#getting-started) · [Develop the interface](#development) · [End-to-end tests](e2e/portal.spec.ts)

## Development

Install the .NET 10 SDK and Node.js 24 (24.15.0 or later in the 24.x series). For live reload, start the API from the repository root.

```sh
dotnet run --project Backend/PAS.API
```

Open a second terminal in `Frontend/PAS-UI` and run the following commands.

```sh
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200) and search for `andre`. The directory should show André Costa. The [development proxy](proxy.conf.json) forwards requests under `/api` to ASP.NET Core on port 5110.

## Commands

Run these commands from `Frontend/PAS-UI` after installing dependencies.

| Command | Result |
| --- | --- |
| `npm run build` | Compiles the interface into `dist/pas-ui/browser`. |
| `npm run demo` | Builds Angular and starts ASP.NET Core on port 5110. Stop any API already using that port first. |
| `npm test` | Builds the interface and runs Chromium tests against a separate API on port 5111. |

Before the first test run, install Chromium with `npx playwright install chromium`. The [test configuration](playwright.config.ts) keeps test records and photos separate from the demo.

## Interface design

The [directory](src/app/estudantes/estudantes.component.ts) uses Angular signals to filter, sort and paginate records locally. The [student form](src/app/estudantes/detalhe-estudante) uses reactive forms for both new and existing records. Both are standalone components. The build includes the Manrope font and Lucide icons so the browser can load them locally.
