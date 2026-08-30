# Modelos de Story — Rogério Arapoanga

Os 4 modelos dos mockups, em HTML, prontos para editar e exportar em **1080 × 1920**
(tamanho nativo de story do Instagram).

## Como usar

Abra o **`index.html`** com dois cliques. Não precisa de internet, servidor nem instalar
nada — fontes e bibliotecas já estão embutidas na pasta.

Na página:

- **Clique em qualquer texto** para editar direto no story.
- **Clique numa área de foto** (ou arraste uma imagem em cima) para trocar a imagem.
  As áreas são as faixas `FOTO 1/2/3`, o círculo `RECORTE PNG`, a moldura de `VÍDEO` e a foto de perfil.
- Campos repetidos (`@Rogerio_arapoanga`, o número `7022`, a hora) se atualizam
  nos 4 modelos de uma vez. Os textos ficam salvos no navegador; **Restaurar textos** volta ao original.
- **4 / 2 / 1** muda o número de colunas — em 1 coluna dá para editar com mais precisão.

## Os dois botões de exportação

| Botão | O que sai | Quando usar |
|---|---|---|
| **PNG completo** | O story inteiro, com fundo | Modelo 1 (só fotos): já é o post final |
| **PNG moldura** | Só os grafismos, **fundo transparente** | Modelos 2, 3 e 4: sobrepor ao vídeo |

Nos modelos com vídeo, o fluxo é: exporta a **moldura**, joga o vídeo no CapCut / InShot /
editor do Instagram e coloca o PNG por cima como camada. No modelo 2 a janela do vídeo sai
vazada de verdade — o vídeo aparece pelo buraco, e o contorno branco, os grafismos coloridos,
o título e a caixa de apoio ficam por cima.

## Interface do Instagram

O checkbox **Interface do Instagram** liga as barrinhas de progresso, a foto de perfil e o
`@`, só para comparar com o mockup. Ele vem **desligado**, e é assim que deve ficar na hora
de exportar — senão a interface falsa fica queimada na imagem em cima da interface real do app.

## Observações sobre os modelos

- **1 · Pra fazer** — três faixas de foto e o lockup por cima. É o único que já sai pronto como post.
- **2 · Aqui no Arapoanga** — a legenda de apoio é editável; troque `@perfil` pelo @ real.
- **3 · Eu tô com** — o círculo laranja é para um recorte PNG (pessoa sem fundo). O botão verde
  "Farmando aura" e a pílula de localização estão desenhados no template; se preferir, apague-os
  e use os **stickers reais** do Instagram (o "Adicione o seu" e o de localização) — os de verdade
  são clicáveis e rendem mais alcance.
- **4 · Passei no Arapoanga** — a frase é uma só, quebrada entre o topo e a base:
  "Passei no Arapoanga pra te mostrar … já fez pelo Arapoanga".

O `CNPJ 00.000.000/0001-00` do modelo 3 é um lugar reservado — troque pelo número real
antes de publicar.

## Arquivos

```
index.html        os 4 modelos + a interface de edição
templates.css     o desenho dos 4 modelos, em tamanho nativo 1080x1920
style.css         a interface do editor (não faz parte dos stories)
app.js            edição de texto, troca de foto e exportação PNG
assets/           Montserrat embutida em base64 (funciona offline, sem CORS)
lib/              html2canvas, usado para gerar o PNG
preview/          as 8 prévias já exportadas (completo + moldura de cada modelo)
render.mjs        opcional: regera a pasta preview/ (precisa de Node + Playwright)
```

### Uma regra ao mexer no CSS

O PNG é gerado pelo html2canvas, que **não reproduz todo o CSS**. Ao editar `templates.css`,
evite:

- `inline-flex`, e filhos `display:block` dentro de um `inline-block` — o texto some do PNG;
- `clip-path` e `filter` — não saem. Formas diagonais, anéis tracejados e brilhos são
  **SVG inline** no HTML, justamente por isso;
- `box-shadow` — ignorado no PNG. Para sombra de texto use `text-shadow`, que funciona.

Depois de mexer, rode `node render.mjs` e confira a pasta `preview/`: ela é gerada pelo
mesmo caminho do botão de exportação, então mostra exatamente o que o usuário vai baixar.
