# Interface do PAS

O Angular 22 usa componentes standalone, formulários reativos e signals para filtrar, ordenar e paginar os cadastros. A fonte Manrope e os ícones Lucide são servidos localmente.

Para executar o portal, siga o [guia na raiz do repositório](../../README.md#como-executar).

## Desenvolvimento da interface

Com a API na porta 5110, execute `npm ci` e `npm start` nesta pasta. O servidor do Angular recarrega a interface em [localhost:4200](http://localhost:4200). O [proxy](proxy.conf.json) encaminha as chamadas de `/api` para o ASP.NET Core.

| Comando | Resultado |
| --- | --- |
| `npm run build` | Compila a interface em `dist/pas-ui/browser`. |
| `npm run demo` | Compila a interface e inicia o ASP.NET Core na porta 5110. |
| `npm test` | Compila a interface e executa os testes com Chromium na porta 5111. |

Antes do primeiro teste, instale o navegador com `npx playwright install chromium`.
