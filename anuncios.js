// Gerado pelo painel Web. Liga cada produto ao seu modelo de cartão (id do produto: id do modelo).
const MODELOS_PRODUTOS = {};
const EDICOES_PRODUTOS = {
  "FER-001": {
    "price": 49.9,
    "stock": 1
  }
};
const NOVOS_PRODUTOS = [];
const PROMOCOES_PRODUTOS = {};
(function () {
  if (typeof PRODUCTS === 'undefined') return;
  PRODUCTS.forEach(function (p) {
    var e = EDICOES_PRODUTOS[p.id];
    if (e) Object.keys(e).forEach(function (k) { p[k] = e[k]; });
  });
  NOVOS_PRODUTOS.forEach(function (n) {
    if (!PRODUCTS.some(function (p) { return p.id === n.id; })) PRODUCTS.push(Object.assign({}, n));
  });
  PRODUCTS.forEach(function (p) {
    var o = PROMOCOES_PRODUTOS[p.id];
    if (o && o.preco < p.price) {
      p.oldPrice = p.price;
      p.price = o.preco;
      p.badge = '-' + Math.max(1, Math.round((1 - o.preco / p.oldPrice) * 100)) + '%';
    }
  });
  for (var i = PRODUCTS.length - 1; i >= 0; i--) if (PRODUCTS[i].oculto) PRODUCTS.splice(i, 1);
})();
