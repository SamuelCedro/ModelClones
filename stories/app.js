/* Editor dos modelos de story — edição de texto, troca de fotos e exportação PNG */
(() => {
  'use strict';

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stories = $$('.story');
  const STORE = 'stories-arapoanga:textos';

  /* ---------- escala do preview ---------- */
  function fit() {
    stories.forEach(st => {
      const w = st.parentElement.clientWidth;
      st.style.transform = `scale(${w / 1080})`;
    });
  }
  addEventListener('resize', fit);

  /* ---------- interface do Instagram (mockup) ---------- */
  const chromeToggle = $('#chrome-toggle');
  const applyChrome = () =>
    stories.forEach(st => st.classList.toggle('no-chrome', !chromeToggle.checked));
  chromeToggle.addEventListener('change', applyChrome);

  /* ---------- colunas ---------- */
  $('#cols').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    $$('#cols button').forEach(x => x.classList.toggle('on', x === b));
    $('#grid').className = `grid cols-${b.dataset.cols}`;
    requestAnimationFrame(fit);
  });

  /* ---------- textos: sincroniza campos iguais + salva ---------- */
  function salvar() {
    const dados = {};
    $$('[data-edit]').forEach(el => { dados[el.dataset.edit] = el.innerHTML; });
    try { localStorage.setItem(STORE, JSON.stringify(dados)); } catch (_) {}
  }

  function restaurar() {
    let dados;
    try { dados = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (_) {}
    if (!dados) return;
    $$('[data-edit]').forEach(el => {
      if (typeof dados[el.dataset.edit] === 'string') el.innerHTML = dados[el.dataset.edit];
    });
  }

  document.addEventListener('input', e => {
    const el = e.target.closest('[data-edit]');
    if (!el) return;
    // o mesmo campo aparece em vários templates (@perfil, número, hora)
    $$(`[data-edit="${el.dataset.edit}"]`).forEach(o => {
      if (o !== el) o.innerHTML = el.innerHTML;
    });
    salvar();
  });

  // cola sempre como texto puro, para não trazer formatação de fora
  document.addEventListener('paste', e => {
    if (!e.target.closest('[contenteditable]')) return;
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text'));
  });

  // Enter dentro de um texto vira quebra de linha simples
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.closest('[contenteditable]')) {
      e.preventDefault();
      document.execCommand('insertLineBreak');
    }
  });

  $('#reset').addEventListener('click', () => {
    try { localStorage.removeItem(STORE); } catch (_) {}
    location.reload();
  });

  /* ---------- fotos ---------- */
  const picker = $('#picker');
  let alvo = null;

  function aplicarFoto(el, file) {
    if (!file || !file.type.startsWith('image/')) return;
    const fr = new FileReader();
    fr.onload = () => {
      el.style.backgroundImage = `url("${fr.result}")`;
      el.classList.add('has-photo');
    };
    fr.readAsDataURL(file);
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[contenteditable]')) return; // editar texto não abre o seletor
    const slot = e.target.closest('[data-slot]');
    if (!slot) return;
    alvo = slot;
    picker.value = '';
    picker.click();
  });

  picker.addEventListener('change', () => {
    if (alvo) aplicarFoto(alvo, picker.files[0]);
  });

  $$('[data-slot]').forEach(slot => {
    slot.addEventListener('dragover', e => { e.preventDefault(); });
    slot.addEventListener('drop', e => {
      e.preventDefault();
      aplicarFoto(slot, e.dataTransfer.files[0]);
    });
  });

  /* ---------- exportação ---------- */
  const toast = $('#toast');
  let toastTimer;
  function aviso(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
  }

  // Renderiza o story em escala 1 → PNG de 1080x1920.
  // `moldura` remove fundo e áreas de vídeo, deixando só os grafismos
  // sobre transparência, para sobrepor ao vídeo no editor.
  async function render(story, moldura) {
    const holder = document.createElement('div');
    holder.className = 'capture-holder';
    const clone = story.cloneNode(true);
    clone.style.transform = 'none';
    clone.classList.remove('no-chrome');
    if (!chromeToggle.checked) clone.classList.add('no-chrome');
    if (moldura) {
      clone.classList.add('export-frame');
      // o fundo do template 2 é SVG: vaza a área do vídeo pelo clipPath.
      // Precisa ser atributo, não CSS — o html2canvas serializa o SVG sozinho,
      // sem as regras da folha de estilo da página.
      const fundo = clone.querySelector('#fundo-t2');
      if (fundo) fundo.setAttribute('clip-path', 'url(#buraco-t2)');
    }
    holder.appendChild(clone);
    document.body.appendChild(holder);
    try {
      await document.fonts.ready;
      return await html2canvas(clone, {
        backgroundColor: null,
        scale: 1,
        width: 1080,
        height: 1920,
        logging: false,
        useCORS: true
      });
    } finally {
      holder.remove();
    }
  }

  function baixar(canvas, nome) {
    canvas.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = nome;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, 'image/png');
  }

  document.addEventListener('click', async e => {
    const btn = e.target.closest('[data-export]');
    if (!btn) return;
    const moldura = btn.dataset.export === 'frame';
    const story = document.getElementById(btn.dataset.target);
    const n = btn.dataset.target.replace('s', '');
    btn.disabled = true;
    try {
      const canvas = await render(story, moldura);
      baixar(canvas, `story-${n}-${moldura ? 'moldura' : 'completo'}.png`);
      aviso(moldura ? `Moldura ${n} baixada (PNG transparente)` : `Story ${n} baixado — 1080×1920`);
    } catch (err) {
      console.error(err);
      aviso('Não deu para gerar o PNG — veja o console.');
    } finally {
      btn.disabled = false;
    }
  });

  // exposto para o script de pré-visualização (render.mjs)
  window.__render = render;

  /* ---------- início ---------- */
  restaurar();
  applyChrome();
  fit();
  document.fonts.ready.then(fit);
})();
