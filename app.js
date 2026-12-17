const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const money = (value) => new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: STORE.currency
}).format(value);

const wa = (text, num) =>
  `https://wa.me/${num || STORE.whatsapp}?text=${encodeURIComponent(text)}`;

/* PARCEIROS (sublojas): nome e número de WhatsApp de cada um */
const PARC_LISTA = (typeof PARCEIROS_PRODUTOS !== 'undefined' ? PARCEIROS_PRODUTOS : []);
const parcOf = (p) => PARC_LISTA.find(x => x.id === p.parceiro && !x.oculto);
const numOf = (p) => (parcOf(p) || {}).numero;
const escHtml = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dec = (s) => { try { return decodeURIComponent(s); } catch (e) { return ''; } };

for (let i = PRODUCTS.length - 1; i >= 0; i--) {
  const q = PRODUCTS[i];
  if (q.parceiro && !PARC_LISTA.some(x => x.id === q.parceiro && !x.oculto)) PRODUCTS.splice(i, 1);
}

function renderParceiros() {
  const sec = $('#parceiros');
  const nav = $('#navParceiros');
  if (!sec) return;
  const cards = [];
  PARC_LISTA.filter(x => !x.oculto).forEach(x =>
    PRODUCTS.filter(p => p.parceiro === x.id).forEach(p => cards.push([x, p])));
  sec.style.display = cards.length ? '' : 'none';
  if (nav) nav.style.display = cards.length ? '' : 'none';
  $('#feedParc').innerHTML = cards.map(([x, p]) => `
    <a class="feed-card" href="#parceiro/${encodeURIComponent(x.id)}/${encodeURIComponent(p.id)}">
      <div class="feed-img">${imageFor(p)}</div>
      <div class="feed-body">
        <span class="feed-tag">🤝 ${escHtml(x.nome)}</span>
        <h3>${p.name}</h3>
        <strong>${money(p.price)}</strong>
      </div>
    </a>`).join('');
  setupAllCarousels();
}

function rota() {
  const pg = $('#paginaParceiro');
  const m = location.hash.match(/^#parceiro\/([^\/]+)(?:\/([^\/]+))?$/);
  if (!m) {
    document.body.classList.remove('em-parceiro');
    if (pg.dataset.on) {
      pg.dataset.on = '';
      const alvoId = location.hash.length > 1 ? dec(location.hash.slice(1)) : '';
      const alvo = alvoId ? document.getElementById(alvoId) : null;
      if (alvo) alvo.scrollIntoView();
    }
    return;
  }
  const x = PARC_LISTA.find(y => y.id === dec(m[1]) && !y.oculto);
  if (!x) { location.hash = '#inicio'; return; }
  const lista = PRODUCTS.filter(p => p.parceiro === x.id);
  const alvo = lista.find(p => p.id === dec(m[2] || '')) || lista[0];
  const outros = lista.filter(p => p !== alvo);
  document.body.classList.add('em-parceiro');
  pg.dataset.on = '1';
  $('#parcTitulo').textContent = x.nome;
  $('#parcDestaque').innerHTML = alvo
    ? productCard(alvo) +
      `<a class="btn primary full" target="_blank" href="${wa(`Olá! Tenho interesse no produto ${alvo.name} [${alvo.id}] — ${money(alvo.price)}. Ainda está disponível?`, x.numero)}">💬 Comprar pelo WhatsApp</a>`
    : '<p>Este parceiro ainda não tem anúncios.</p>';
  $('#parcOutros').innerHTML = outros.map(productCard).join('');
  $('#parcOutrosTit').style.display = outros.length ? '' : 'none';
  pg.querySelectorAll('.interest-btn').forEach(b => b.addEventListener('click', () => addInterest(b.dataset.id)));
  pg.querySelectorAll('[data-details]').forEach(b => b.addEventListener('click', () => showDetails(b.dataset.details)));
  setupAllCarousels();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', rota);

const conditionLabel = {
  novo: 'Novo',
  seminovo: 'Seminovo',
  usado: 'Usado'
};

const icons = {
  Eletrônicos: '⚡',
  Ferramentas: '🧰',
  Informática: '💻',
  Games: '🎮',
  Seminovos: '♻️',
  Serviços: '🔧'
};

let interest = JSON.parse(
  localStorage.getItem('garagem_interest') || '[]'
);

function saveInterest() {
  localStorage.setItem(
    'garagem_interest',
    JSON.stringify(interest)
  );

  updateDrawer();
}

function productById(id) {
  return PRODUCTS.find(p => p.id === id);
}

/* ======================================
   MÍDIA
====================================== */

function getMedia(p) {
  // Mantém a foto principal e acrescenta as mídias extras na sequência.
  // O Set evita repetir a foto caso ela também esteja em `media`.
  const media = Array.isArray(p.media) ? p.media : [];
  return [...new Set([p.image, ...media].filter(
    src => typeof src === 'string' && src.trim()
  ).map(src => src.trim()))];
}

function isVideo(src) {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(src);
}

function mediaItem(src, productName) {

  if (isVideo(src)) {
    return `
      <video
        src="${src}"
        controls
        playsinline
        preload="metadata"
        aria-label="Vídeo de ${productName}">
      </video>
    `;
  }

  return `
    <img
      src="${src}"
      alt="${productName}"
      loading="lazy">
  `;
}

/* ======================================
   CARROSSEL
====================================== */

function carouselFor(p, extraClass = '') {

  const media = getMedia(p);

  if (!media.length) {
    return `
      <div class="placeholder">
        <span>${icons[p.category] || '📦'}</span>
        <small>Foto do produto</small>
      </div>
    `;
  }

  if (media.length === 1) {
    return `
      <div class="media-carousel single ${extraClass}">
        <div class="media-slide active">
          ${mediaItem(media[0], p.name)}
        </div>
      </div>
    `;
  }

  return `
    <div
      class="media-carousel ${extraClass}"
      data-carousel>

      <div class="media-track">

        ${media.map((src, index) => `
          <div
            class="media-slide ${index === 0 ? 'active' : ''}"
            data-slide="${index}">

            ${mediaItem(src, p.name)}

          </div>
        `).join('')}

      </div>

      <button
        class="media-prev"
        type="button"
        aria-label="Mídia anterior">
        ‹
      </button>

      <button
        class="media-next"
        type="button"
        aria-label="Próxima mídia">
        ›
      </button>

      <div class="media-dots">
        ${media.map((src, index) => `
          <button
            type="button"
            class="media-dot ${index === 0 ? 'active' : ''}"
            data-dot="${index}"
            aria-label="Ver mídia ${index + 1}">
          </button>
        `).join('')}
      </div>

    </div>
  `;
}

function setupCarousel(carousel) {

  const slides = [...carousel.querySelectorAll('.media-slide')];
  const dots = [...carousel.querySelectorAll('.media-dot')];
  const prev = carousel.querySelector('.media-prev');
  const next = carousel.querySelector('.media-next');

  if (slides.length <= 1) return;

  let current = 0;

  function show(index) {

    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === current);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });

    // Pausa vídeos que saíram da tela
    slides.forEach((slide, i) => {
      const video = slide.querySelector('video');

      if (video && i !== current) {
        video.pause();
      }
    });
  }

  prev?.addEventListener('click', (e) => {
    e.stopPropagation();
    show(current - 1);
  });

  next?.addEventListener('click', (e) => {
    e.stopPropagation();
    show(current + 1);
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      show(i);
    });
  });

  // Arrastar no celular
  let startX = 0;
  let endX = 0;

  carousel.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });

  carousel.addEventListener('touchend', (e) => {

    endX = e.changedTouches[0].clientX;

    const distance = endX - startX;

    if (Math.abs(distance) < 40) return;

    if (distance < 0) {
      show(current + 1);
    } else {
      show(current - 1);
    }

  }, { passive: true });
}

function setupAllCarousels() {
  $$('[data-carousel]').forEach(setupCarousel);
}

/* ======================================
   IMAGEM / MÍDIA DO PRODUTO
====================================== */

function imageFor(p) {
  return carouselFor(p);
}

/* ======================================
   CARD DO PRODUTO
====================================== */

function formatDescription(text = '') {
  const raw = String(text || '').trim();

  if (!raw) return '';

  const escapeHtml = value => value.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

  const items = raw
    .split(/\n+/)
    .map(item => item.trim())
    .filter(Boolean)
    .map(item => item.replace(/^[-•*]\s*/, ''))
    .map(escapeHtml);

  if (items.length > 1) {
    return `
      <ul class="feature-list">
        ${items.map(item => `<li>${item}</li>`).join('')}
      </ul>
    `;
  }

  return escapeHtml(raw)
    .replace(/\s*\|\s*/g, '<br>')
    .replace(/\n/g, '<br>');
}

function descriptionDrawer(p) {
  return `
    <details class="description-drawer">
      <summary>Ver descrição</summary>
      <div class="description-content">${formatDescription(p.description)}</div>
    </details>
  `;
}

function modeloClass(p) {
  const m = typeof MODELOS_PRODUTOS !== 'undefined' ? MODELOS_PRODUTOS[p.id] : '';
  return m && /^[a-z0-9-]+$/.test(m) ? ' modelo-' + m : '';
}

function productCard(p) {

  const available = p.stock > 0;

  return `
    <article class="product-card${modeloClass(p)}">

      <div class="product-image">

        ${imageFor(p)}

        <span class="badge">
          ${p.badge || conditionLabel[p.condition]}
        </span>

      </div>

      <div class="product-body">

        <div class="product-cat">
          ${icons[p.category] || '•'} ${p.category}
        </div>

        <h3>${p.name}</h3>

        ${descriptionDrawer(p)}

        <div class="condition">
          ${available ? '● Disponível' : '● Vendido'}
          · ${conditionLabel[p.condition]}
        </div>

        <div class="product-bottom">

          <strong>${money(p.price)}</strong>

          <button
            class="interest-btn"
            data-id="${p.id}"
            ${!available ? 'disabled' : ''}>

            ${available ? 'Tenho interesse' : 'Vendido'}

          </button>

        </div>

        <button
          class="details-link"
          data-details="${p.id}">

          Ver detalhes →

        </button>

      </div>

    </article>
  `;
}

/* ======================================
   CATEGORIAS
====================================== */

function renderCategories() {

  const cats = [
    ...new Set(PRODUCTS.filter(p => !p.parceiro).map(p => p.category))
  ];

  $('#categoryFilter').innerHTML =
    '<option value="todos">Todas as categorias</option>' +
    cats
      .map(c => `<option value="${c}">${c}</option>`)
      .join('');

  $('#categoryRow').innerHTML =
    cats
      .map(c => `
        <button
          class="category-pill"
          data-cat="${c}">

          <span>${icons[c] || '📦'}</span>
          ${c}

        </button>
      `)
      .join('');
}

/* ======================================
   PRODUTOS
====================================== */

function renderProducts() {

  const q =
    $('#search')?.value.toLowerCase().trim() || '';

  const cat = $('#categoryFilter').value;
  const cond = $('#conditionFilter').value;

  const list = PRODUCTS.filter(p =>

    (!q ||
      `${p.name} ${p.description} ${p.category}`
        .toLowerCase()
        .includes(q)
    ) &&

    (cat === 'todos' || p.category === cat) &&

    (cond === 'todos' || p.condition === cond) &&

    !p.parceiro

  );

  $('#productGrid').innerHTML =
    list.map(productCard).join('');

  $('#emptyState').hidden = list.length > 0;

  $('#stockNote').textContent =
    `${PRODUCTS.filter(p => p.stock > 0 && !p.parceiro).length} produtos cadastrados`;

  bindProductEvents();
  setupAllCarousels();
}

/* ======================================
   OFERTAS
====================================== */

function renderOffers() {

  const offers =
    PRODUCTS
      .filter(p => p.featured && p.stock > 0 && !p.parceiro)
      .slice(0, 3);

  $('#offerGrid').innerHTML =
    offers.map(p => `

      <article class="offer-card">

        <div class="offer-img">
          ${imageFor(p)}
        </div>

        <div>

          <span>${p.badge || 'ACHADO'}</span>

          <h3>${p.name}</h3>

          <strong>${money(p.price)}</strong>

          <button
            class="offer-interest"
            data-id="${p.id}">

            Quero esse

          </button>

        </div>

      </article>

    `).join('');

  $$('.offer-interest').forEach(b =>
    b.addEventListener(
      'click',
      () => addInterest(b.dataset.id)
    )
  );

  setupAllCarousels();
}

/* ======================================
   INTERESSE
====================================== */

function addInterest(id) {

  if (!interest.includes(id)) {
    interest.push(id);
  }

  saveInterest();
  openDrawer();
}

function removeInterest(id) {

  interest =
    interest.filter(x => x !== id);

  saveInterest();
}

/* ======================================
   DRAWER
====================================== */

function updateDrawer() {

  $('#cartCount').textContent =
    interest.length;

  $('#drawerItems').innerHTML =
    interest.length

      ? interest.map(id => {

          const p = productById(id);

          return p
            ? `
              <div class="drawer-item">

                <div>
                  <b>${p.name}</b>
                  <small>${money(p.price)}</small>
                </div>

                <button
                  data-remove="${p.id}">
                  ×
                </button>

              </div>
            `
            : '';

        }).join('')

      : `
        <div class="drawer-empty">
          Sua lista está vazia.<br>
          Adicione produtos que você quer consultar.
        </div>
      `;

  $$('[data-remove]').forEach(b =>
    b.addEventListener(
      'click',
      () => removeInterest(b.dataset.remove)
    )
  );

  const items =
    interest
      .map(id => productById(id))
      .filter(Boolean);

  const message =
    items.length

      ? `Olá! Tenho interesse nestes produtos da Garagem do Eletrônico:\n\n${
          items
            .map(p =>
              `• ${p.name} — ${money(p.price)} [${p.id}]`
            )
            .join('\n')
        }\n\nGostaria de confirmar disponibilidade.`

      : `Olá! Gostaria de conhecer os produtos da Garagem do Eletrônico.`;

  const si = $('#sendInterest');
  const prin = items.filter(p => !numOf(p));
  const msgLista = (lista) =>
    `Olá! Tenho interesse nestes produtos da Garagem do Eletrônico:\n\n${lista.map(p => `• ${p.name} — ${money(p.price)} [${p.id}]`).join('\n')}\n\nGostaria de confirmar disponibilidade.`;
  si.href = wa(prin.length ? msgLista(prin) : message);
  si.style.display = (items.length && !prin.length) ? 'none' : '';
  const grupos = {};
  items.forEach(p => {
    const n = numOf(p);
    if (n) (grupos[n] = grupos[n] || { nome: parcOf(p).nome, lista: [] }).lista.push(p);
  });
  let box = $('#sendParceiros');
  if (!box) {
    box = document.createElement('div');
    box.id = 'sendParceiros';
    si.insertAdjacentElement('afterend', box);
  }
  box.innerHTML = Object.keys(grupos).map(n =>
    `<a class="btn primary full" style="margin-top:8px" target="_blank" href="${wa(msgLista(grupos[n].lista), n)}">💬 Enviar para ${escHtml(grupos[n].nome)}</a>`
  ).join('');
}

function openDrawer() {

  $('#drawer').classList.add('open');
  $('#drawer').setAttribute(
    'aria-hidden',
    'false'
  );

  $('#drawerOverlay').classList.add('show');
}

function closeDrawer() {

  $('#drawer').classList.remove('open');

  $('#drawer').setAttribute(
    'aria-hidden',
    'true'
  );

  $('#drawerOverlay').classList.remove('show');
}

/* ======================================
   DETALHES DO PRODUTO
====================================== */

function showDetails(id) {

  const p = productById(id);

  if (!p) return;

  $('#modalContent').innerHTML = `

    <div class="modal-image">

      ${carouselFor(p, 'modal-carousel')}

    </div>

    <div class="modal-info">

      <span class="eyebrow">
        ${p.id} • ${p.category}
      </span>

      <h2 id="modalTitle">
        ${p.name}
      </h2>

      ${descriptionDrawer(p)}

      <div class="modal-meta">

        <span>
          Condição:
          <b>${conditionLabel[p.condition]}</b>
        </span>

        <span>
          Estoque:
          <b>
            ${
              p.stock > 0
                ? p.stock + ' unidade(s)'
                : 'Vendido'
            }
          </b>
        </span>

      </div>

      <strong class="modal-price">
        ${money(p.price)}
      </strong>

      ${
        p.stock > 0

          ? `
            <div class="modal-actions">

              <button
                class="btn primary"
                id="modalInterest">

                Adicionar à lista

              </button>

              <a
                class="btn secondary"
                href="${wa(
                  `Olá! Tenho interesse no produto ${p.name} [${p.id}] — ${money(p.price)}. Ainda está disponível?`, numOf(p)
                )}"
                target="_blank">

                WhatsApp

              </a>

            </div>
          `

          : ''
      }

    </div>

  `;

  $('#modalBackdrop').hidden = false;

  $('#modalInterest')?.addEventListener(
    'click',
    () => {
      addInterest(id);
      closeModal();
    }
  );

  setupAllCarousels();
}

function closeModal() {
  $('#modalBackdrop').hidden = true;
}

/* ======================================
   EVENTOS
====================================== */

function bindProductEvents() {

  $$('.interest-btn').forEach(b =>
    b.addEventListener(
      'click',
      () => addInterest(b.dataset.id)
    )
  );

  $$('[data-details]').forEach(b =>
    b.addEventListener(
      'click',
      () => showDetails(b.dataset.details)
    )
  );
}

$('#search')?.addEventListener(
  'input',
  renderProducts
);

$('#categoryFilter').addEventListener(
  'change',
  renderProducts
);

$('#conditionFilter').addEventListener(
  'change',
  renderProducts
);

$('#categoryRow').addEventListener(
  'click',
  e => {

    const b =
      e.target.closest('[data-cat]');

    if (!b) return;

    $('#categoryFilter').value =
      b.dataset.cat;

    renderProducts();

    document
      .querySelector('#produtos')
      .scrollIntoView({
        behavior: 'smooth'
      });

  }
);

$('#cartBtn').addEventListener(
  'click',
  openDrawer
);

$('#drawerClose').addEventListener(
  'click',
  closeDrawer
);

$('#drawerOverlay').addEventListener(
  'click',
  closeDrawer
);

$('#clearInterest').addEventListener(
  'click',
  () => {
    interest = [];
    saveInterest();
  }
);

$('#modalClose').addEventListener(
  'click',
  closeModal
);

$('#modalBackdrop').addEventListener(
  'click',
  e => {
    if (e.target.id === 'modalBackdrop') {
      closeModal();
    }
  }
);

$('#menuBtn').addEventListener(
  'click',
  () => $('#nav').classList.toggle('open')
);

$$('.nav a').forEach(a =>
  a.addEventListener(
    'click',
    () => $('#nav').classList.remove('open')
  )
);

/* ======================================
   WHATSAPP / RODAPÉ  
 /\_/\
( -.- )
  >_<

====================================== */

const genericWhatsApp =
  wa(
    `Olá! Vim pelo site da Garagem do Eletrônico e gostaria de atendimento.`
  );

$('#heroWhatsapp').href =
  genericWhatsApp;

$('#contactWhatsapp').href =
  genericWhatsApp;

$('#footerLocation').textContent =
  STORE.location;

$('#footerHours').textContent =
  STORE.hours;

$('#year').textContent =
  new Date().getFullYear();

/* ======================================
   INICIALIZAÇÃO
====================================== */

renderParceiros();
renderCategories();
renderProducts();
renderOffers();
updateDrawer();
rota();