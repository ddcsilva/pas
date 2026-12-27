import { expect, test } from '@playwright/test';

test('filtra sem acento, ordena e pagina a lista', async ({ page }) => {
  await page.goto('/');
  const linhas = page.locator('tbody tr');
  await expect(linhas).toHaveCount(8);
  await expect(page.getByLabel('Por página')).toHaveValue('8');
  await page.getByLabel('Por página').selectOption('5');
  await expect(linhas).toHaveCount(5);
  await page.getByLabel('Próxima página').click();
  await expect(page.getByRole('status')).toContainText('6–10');
  await page.getByLabel('Buscar estudante').fill('andre');
  await expect(linhas).toHaveCount(1);
  await expect(linhas.first()).toContainText('André Costa');
  await page.getByLabel('Filtrar por gênero').selectOption('Feminino');
  await expect(linhas).toHaveCount(0);
  await page.getByText('Limpar filtros').click();
  await page.getByRole('button', { name: 'Estudante', exact: true }).click();
  await expect(linhas.first()).toContainText('Sofia Campos');
});

test('cria, altera, troca a foto e exclui com confirmação', async ({ page, request }) => {
  await page.goto('/estudantes/novo');
  await page.getByLabel('Nome', { exact: true }).fill('Ana');
  await expect(page.locator('input[type=file]')).toBeHidden();
  await page.getByLabel('Sobrenome').fill('Teste');
  await page.getByLabel('Data de nascimento').fill('2001-05-07');
  await page.getByLabel('Gênero').selectOption({ label: 'Feminino' });
  await page.getByLabel('E-mail').fill('teste@example.com');
  await page.getByLabel('Telefone com DDD').fill('11900000000');
  await page.getByLabel('Endereço físico').fill('Rua A');
  await page.getByLabel('Endereço postal').fill('Caixa B');
  const arquivo = page.locator('input[type=file]');
  await arquivo.setInputFiles({
    name: 'invalida.png',
    mimeType: 'image/png',
    buffer: Buffer.from('conteúdo incorreto'),
  });
  await page.getByText('Cadastrar estudante').click();
  await expect(page.getByRole('alert')).toContainText('Cadastro salvo');
  const id = page.url().split('/').pop();
  await page.getByLabel('Sobrenome').fill('Exemplo');
  const png = await page.locator('header img').screenshot();
  await arquivo.setInputFiles({ name: 'foto.PNG', mimeType: 'image/png', buffer: png });
  await page.getByText('Salvar alterações').click();
  await expect(page.locator('tbody tr', { hasText: 'Ana Exemplo' })).toHaveCount(1);
  await page.getByLabel('Editar Ana Exemplo').click();
  await page.reload();
  await expect(page.getByLabel('Data de nascimento')).toHaveValue('2001-05-07');
  const foto = page.getByAltText('Foto de perfil');
  await expect(foto).toHaveJSProperty('complete', true);
  const url = (await foto.getAttribute('src'))!;
  expect(await (await request.get(url)).body()).toEqual(png);
  await arquivo.setInputFiles({ name: 'nova.png', mimeType: 'image/png', buffer: png });
  await page.getByText('Salvar alterações').click();
  await page.getByLabel('Editar Ana Exemplo').click();
  await expect(foto).toBeVisible();
  expect((await request.get(url)).status()).toBe(404);
  const nova = (await foto.getAttribute('src'))!;
  await page.getByText('Excluir estudante', { exact: true }).click();
  await page.getByRole('dialog').getByText('Cancelar').click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByText('Excluir estudante', { exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir', exact: true }).click();
  await expect(page.locator('tbody tr')).toHaveCount(8);
  expect((await request.get('/api/estudantes/' + id)).status()).toBe(404);
  expect((await request.get(nova)).status()).toBe(404);
  expect(await (await request.get('/api/estudantes')).json()).toHaveLength(16);
});

test('a API rejeita dados inválidos sem criar registros', async ({ request }) => {
  const [genero] = await (await request.get('/api/generos')).json();
  const valido = {
    nome: 'Ana',
    sobrenome: 'Teste',
    telefone: 11900000000,
    email: 'ana@example.com',
    generoId: genero.id,
    dataNascimento: '2000-01-01',
    enderecoFisico: 'Rua A',
    enderecoPostal: 'Caixa B',
  };
  for (const invalido of [
    { nome: ' ' },
    { email: 'teste' },
    { telefone: 0 },
    { dataNascimento: '2999-01-01' },
    { generoId: '00000000-0000-0000-0000-000000000000' },
  ]) {
    const resposta = await request.post('/api/estudantes/adicionar', {
      data: { ...valido, ...invalido },
    });
    expect(resposta.status()).toBe(400);
  }
});

test('abre a lista e os detalhes em tela pequena', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await page.getByLabel('Editar Alice Monteiro').click();
  await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('Alice');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
