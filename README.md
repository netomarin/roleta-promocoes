# Roleta de Promoções — Havanna Plaza Shopping Itu

App web estático, feito para celular, de uma roleta de prêmios.

| Prêmio              | Proporção | Chance  | Fatias na roleta |
|---------------------|-----------|---------|------------------|
| Café Espresso       | 10        | 62,5%   | 10               |
| Cappuccino Havanna  | 5         | 31,25%  | 5                |
| Copo Pibe           | 1         | 6,25%   | 1                |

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
- `weight` — proporção de cada prêmio (atual 10:5:1).
- `repeat` — quantas vezes o conjunto se repete na roleta (1 → 16 fatias).
- `name`, `label`, `colors`, `img` — textos, cores e imagem do voucher.

As imagens dos vouchers ficam em `assets/`. Depois de alterar arquivos, aumente a versão
`CACHE` em `sw.js` para os celulares baixarem a versão nova.

## Uso na loja
- Toque em **Girar!**, no centro ou na própria roleta.
- O resultado mostra o voucher correspondente para a equipe entregar o físico.
- **Painel da equipe:** toque 5 vezes rápido no logo do topo para ver quantos prêmios de
  cada tipo já saíram naquele aparelho (e zerar a contagem).
- No celular, use "Adicionar à tela inicial" para abrir em tela cheia. Depois do primeiro
  acesso, funciona mesmo sem internet.
