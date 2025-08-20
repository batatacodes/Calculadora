```md
# Calculadora (React)

Calculadora em React que aceita expressões com + - * /, parênteses, ponto e porcentagem (%).
Principais pontos:
- Limite de até 20 operações por cálculo.
- Histórico local (localStorage) com até 20 entradas.
- Suporte a teclado (Enter = calcular, Esc = limpar, Backspace = apagar).
- Interface responsiva, suporte a pointer events.

Como rodar localmente:
1. Instalar dependências:
   npm install

2. Rodar em desenvolvimento:
   npm start

3. Para produção:
   npm run build

Criando o repositório remoto:
- pela interface do GitHub (recomendado) crie um repo chamado `Calculadora` e depois rode os comandos git abaixo; ou use a CLI do GitHub.

Segurança:
- A expressão é validada para permitir apenas dígitos, operadores + - * / . ( ) e %.
- Símbolos % são transformados para divisão por 100 antes da avaliação (ex.: 50% -> 0.5).
```