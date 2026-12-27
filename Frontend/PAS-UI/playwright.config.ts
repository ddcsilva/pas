import { defineConfig } from '@playwright/test';
import { resolve } from 'node:path';

const baseURL = 'http://127.0.0.1:5111';
const pasta = resolve('test-results', 'dados');

export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  use: { baseURL, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' },
  webServer: {
    command: 'dotnet run --no-launch-profile --project ../../Backend/PAS.API',
    url: baseURL + '/api/generos',
    env: {
      ASPNETCORE_URLS: baseURL,
      ConnectionStrings__DefaultConnection: '',
      ConnectionStrings__Sqlite: 'Data Source=' + resolve(pasta, 'pas.db'),
      PastaImagens: resolve(pasta, 'imagens'),
    },
    timeout: 120000,
  },
});
