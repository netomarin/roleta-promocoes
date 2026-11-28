# Roleta de Promoções — Havanna Plaza Shopping Itu

App web estático, feito para celular, de uma roleta de prêmios.

| Prêmio              | Proporção | Chance  | Fatias na roleta |
|---------------------|-----------|---------|------------------|
| Café Espresso       | 10        | 58,8%   | 10               |
| Cappuccino Havanna  | 5         | 29,4%   | 5                |
| Copo Pibe           | 2         | 11,8%   | 2                |

Não precisa de build, servidor nem banco de dados: são só arquivos HTML, CSS e JS.

## Hospedar

### Opção 1 — GitHub Pages (em uso)
Site publicado em **https://netomarin.github.io/roleta-promocoes/**, a partir da branch `gh-pages`
(Settings → Pages → Deploy from a branch → `gh-pages` / root).
Para atualizar o site, envie as alterações para a branch `gh-pages`:
```bash
git push origin main:gh-pages
```

### Opção 2 — Netlify (arrastar e soltar)
Acesse https://app.netlify.com/drop e arraste a pasta do projeto.

### Opção 3 — Vercel / Cloudflare Pages
Importe o repositório; framework **Other / None**, sem comando de build, pasta de saída `.` (raiz).

### Testar localmente
```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

## Personalizar
Tudo fica no objeto `CONFIG`, no topo do `app.js`:
- `weight` — proporção de cada prêmio (atual 10:5:2).
- `repeat` — quantas vezes o conjunto se repete na roleta (1 → 17 fatias).
- `name`, `label`, `colors`, `img` — textos, cores e imagem do voucher.

As imagens dos vouchers ficam em `assets/`. Depois de alterar arquivos, aumente a versão
`CACHE` em `sw.js` para os celulares baixarem a versão nova.

## Como a proporção é garantida
Os prêmios saem de uma **urna sem reposição**: a cada ciclo de 17 giros saem exatamente
10 Café Espresso, 5 Cappuccino Havanna e 2 Copo Pibe, em ordem embaralhada. Quando o ciclo
acaba, outro é embaralhado. O estado fica salvo no `localStorage` do navegador, então
recarregar a página, fechar o navegador ou desligar o celular não reinicia o ciclo.
Se a página for recarregada no meio de um giro, o prêmio já sorteado é exibido.

Limites: a urna é **por aparelho e por navegador**. Use sempre o mesmo celular/navegador na
loja; limpar os dados do site ou usar aba anônima começa um ciclo novo. Para ciclos maiores
(menos previsíveis), aumente `cycleRepeat` no `CONFIG`.

## Uso na loja
- Toque em **Girar!**, no centro ou na própria roleta.
- O resultado mostra o voucher correspondente para a equipe entregar o físico.
- **Painel da equipe:** toque 5 vezes rápido no logo do topo para ver quantos prêmios de
  cada tipo saíram hoje e no total, quantos faltam no ciclo atual, zerar a contagem ou
  embaralhar um ciclo novo.
- No celular, use "Adicionar à tela inicial" para abrir em tela cheia. Depois do primeiro
  acesso, funciona mesmo sem internet.
