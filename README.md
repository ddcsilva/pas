# PAS · Portal de Administração de Estudantes

Aplicação full stack para consultar e atualizar cadastros de estudantes. A interface em **Angular 22** consome uma API REST em **ASP.NET Core 10**. O **Entity Framework Core** persiste os dados em SQLite ou SQL Server.

![Lista de estudantes com pesquisa, filtro por gênero e paginação](docs/estudantes.png)

[Formulário de edição](docs/cadastro.png) · [Versão para celular](docs/celular.png) · [Testes de ponta a ponta](Frontend/PAS-UI/e2e/portal.spec.ts)

## Como executar

Instale o **SDK do .NET 10** e o **Node.js 24.15 ou superior da série 24**, com npm. Depois, execute os comandos abaixo.

```bash
git clone https://github.com/ddcsilva/PAS-NetCore-Angular.git
cd PAS-NetCore-Angular/Frontend/PAS-UI
npm ci
npm run demo
```

Abra o [portal](http://localhost:5110) ou explore os endpoints no [Swagger](http://localhost:5110/swagger). O comando compila o Angular e inicia a API, que serve os dois no mesmo endereço.

Na primeira execução, a API cria um banco SQLite com 16 estudantes fictícios. Para experimentar, pesquise por `andre` e abra o cadastro de André Costa. Altere o telefone, escolha uma foto PNG ou JPEG de até 2 MB e salve. Recarregue a página para conferir os dados.

> A demonstração é local e não exige login. Use dados fictícios. O banco `Backend/PAS.API/pas.db` e as fotos em `Backend/PAS.API/Resources/Images` ficam fora do Git.

## Decisões de implementação

O PAS começou em junho de 2023 como um projeto de estudo de integração entre Angular e ASP.NET Core. A primeira versão usava Angular 14, .NET 6 e SQL Server LocalDB. A revisão atual preserva os fluxos de cadastro e permite experimentar o portal sem instalar um servidor de banco de dados.

- **Consulta** — A [lista](Frontend/PAS-UI/src/app/estudantes/estudantes.component.ts) usa signals para combinar busca por nome, e-mail ou telefone, filtro por gênero, ordenação e paginação. Os dados são filtrados no navegador, uma escolha voltada ao volume pequeno da demonstração.
- **Cadastro** — O [formulário](Frontend/PAS-UI/src/app/estudantes/detalhe-estudante) usa os mesmos campos para criar e editar. A [API](Backend/PAS.API/Controllers/EstudantesController.cs) valida os dados recebidos e consulta o gênero antes de persistir o estudante e o endereço.
- **Fotos** — O envio ocorre depois de salvar o cadastro. Se o servidor recusar a foto, a interface abre o registro salvo para tentar novamente sem duplicá-lo. A troca de foto e a exclusão do cadastro removem o arquivo anterior.

## Testes

Na pasta `Frontend/PAS-UI`, depois de instalar as dependências, execute os comandos abaixo.

```bash
npx playwright install chromium
npm test
```

O Playwright inicia uma instância da API na porta 5111, com banco e fotos separados dos dados da demonstração. Os testes cobrem busca, ordenação, paginação, validação, cadastro, troca de foto, confirmação de exclusão e navegação em tela pequena.

## Desenvolvimento

Para trabalhar com recarga automática, rode `dotnet run --project Backend/PAS.API` na raiz e `npm start` em outro terminal na pasta [Frontend/PAS-UI](Frontend/PAS-UI). Acesse [localhost:4200](http://localhost:4200).

<details>
<summary>Usar SQL Server em vez de SQLite</summary>

Defina a variável de ambiente `ConnectionStrings__DefaultConnection` com a conexão de um banco de desenvolvimento. Com o `dotnet-ef` 10 instalado, execute `dotnet ef database update --project Backend/PAS.API` na raiz. Em um banco novo, execute [Backend/Seed.sql](Backend/Seed.sql) uma vez para carregar os gêneros e cadastros do projeto original.

Inicie o portal no mesmo ambiente. Para voltar ao SQLite, remova a variável e reinicie a aplicação.

</details>

## Licença

[MIT](LICENSE) · Danilo Silva
