# Creative Mode · site institucional

Site da Creative Mode, startup de IA e Dados em Luanda. Página estática em HTML, CSS e JS, sem dependências nem passo de build.

Segue a identidade nova: wordmark "creαtive mode" em Unbounded, preto e branco, lilás `#DF7BEF` como único destaque e o anel preenchido a meio como símbolo.

## Estrutura

```
index.html              Página principal (abertura, serviços, porquê, produtos, método, sobre, contacto)
decora.html             Página do decoRA (demo incorporada), com versão em en/
decora/app.html         Demonstração do decoRA (sala 3D, modo câmara, portal da loja)
decora/ar/              Página de RA do telemóvel e modelos GLB
clientes.html           Clientes: globo de marcas e um cartão por caso, com versão em en/
clientes-<marca>.html   Página de caso de cada cliente (trabalho, serviços, resultados, antes e depois)
assets/clientes.js      Globo de clientes, lista de clientes e comparador antes e depois
assets/globo-pontos.js  Pontos de terra do globo (Natural Earth, domínio público)
assets/clientes/        Imagens de cada caso
assets/styles.css       Estilos base e camada mobile
assets/main.js          Menu móvel
assets/favicon.svg      Símbolo
```

## Mobile

Abaixo de 760 px o menu passa a botão, o cabeçalho fica fixo, os produtos deslizam para o lado e aparece uma barra fixa em baixo com o contacto. Todos os alvos de toque têm pelo menos 44 px.

## Correr localmente

```sh
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicação

O workflow `.github/workflows/pages.yml` publica o site no GitHub Pages a cada push para `main`. Em Settings, Pages, escolher GitHub Actions como origem.

## Contacto

Os botões de contacto abrem um email para `ola@creativemode.ao`.

## Juntar um cliente

1. Acrescentar a marca à lista `CLIENTS` em `assets/clientes.js` (nome, latitude e longitude, logótipo, sector, serviços, resumo e página).
2. Criar a página `clientes-<marca>.html` (e a de `en/`) a partir de `clientes-alexandre-buzi.html`, com as imagens em `assets/clientes/<marca>/`.
3. Juntar o cartão do caso em `clientes.html` e o botão da marca na secção Clientes de `index.html`.

## Versões dos ficheiros

As páginas pedem `styles.css`, `main.js` e os scripts de clientes com `?v=<hash>`. Depois de mudar um ficheiro em `assets/`, correr `python3 tools/versao.py` antes do commit, para os visitantes receberem logo a versão nova em vez da que o browser guardou.

## Pesquisa e IA

- `robots.txt` e `sitemap.xml`: o sitemap lista as páginas PT e EN com hreflang. Ao criar uma página, juntá-la ao sitemap.
- Cada página tem, entre `<!-- seo -->` e `<!-- /seo -->`: URL canónico, hreflang (pt, en, x-default), Open Graph com `assets/og.jpg`, ícones e dados estruturados em JSON-LD (Organization em todas; WebSite e FAQPage no início; Service nos serviços; BreadcrumbList nas páginas internas; CreativeWork nos casos; SoftwareApplication nos produtos).
- `llms.txt`: resumo factual da empresa para assistentes de IA. Actualizar quando mudar um serviço, um produto ou um caso.
- `404.html`: página de erro com links para o início e os serviços.
- `assets/fonts/`: Unbounded e Archivo alojadas no site (licença OFL), sem pedidos ao Google Fonts.

## Movimento (GSAP)

`assets/motion.js` anima o site com GSAP (`assets/gsap.min.js`, com ScrollTrigger, SplitText, ScrambleText e DrawSVG, licença standard sem custos). Cada animação liga-se a um serviço: o título de abertura sobe linha a linha, o manifesto acende palavra a palavra, e nas capas de Serviços o Software empilha camadas, o BPM liga nós com o tracejado a correr, os Dados crescem como barras e as formas do Branding encaixam.

Tudo o que é animado começa visível no CSS. Com "reduzir movimento" o script não faz nada, e o título de abertura aparece sozinho ao fim de 2,5 s se o script não chegar. Depois de mexer em `motion.js` corre `python3 tools/versao.py`.
