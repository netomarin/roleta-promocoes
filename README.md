# Roleta de Promoções — Havanna Plaza Shopping Itu

App web estático, feito para celular, de uma roleta de prêmios.

| Prêmio              | Proporção | Chance  | Fatias na roleta |
|---------------------|-----------|---------|------------------|
| Café Espresso       | 5         | 55,6%   | 10               |
| Copo Pibe           | 3         | 33,3%   | 6                |
| Cappuccino Havanna  | 1         | 11,1%   | 2                |

Não precisa de build, servidor nem banco de dados: são só arquivos HTML, CSS e JS.

## Hospedar

### Opção 1 — GitHub Pages (automático)
1. Faça o merge deste código na branch `main`.
2. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. A cada push na `main`, o workflow `.github/workflows/pages.yml` publica o site.
   O endereço aparece na aba **Actions** / em **Settings → Pages**.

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
- `weight` — proporção de cada prêmio (atual 5:3:1).
- `repeat` — quantas vezes o conjunto se repete na roleta (2 → 18 fatias).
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
