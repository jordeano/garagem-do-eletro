// Gerado pelo painel Web. Liga cada produto ao seu modelo de cartão (id do produto: id do modelo).
const MODELOS_PRODUTOS = {};
const EDICOES_PRODUTOS = {
  "FER-001": {
    "price": 49.9,
    "stock": 1
  }
};
const NOVOS_PRODUTOS = [
  {
    "badge": "PARCEIRO",
    "category": "Perfumes",
    "condition": "novo",
    "description": "Elegância e sofisticação em uma fragrância marcante!\nO Attar Al Wesal é uma opção para quem gosta de perfumes com personalidade, presença e um toque de luxo. Seu frasco sofisticado chama atenção e é ideal para quem deseja deixar uma impressão especial por onde passa.\nUma excelente escolha para presentear ou valorizar sua coleção de perfumes árabes.",
    "id": "N-001",
    "image": "img/N-001.webp",
    "name": "Attar Al Wesal",
    "oculto": false,
    "parceiro": "p-002",
    "price": 249,
    "stock": 1
  },
  {
    "badge": "PARCEIRO",
    "category": "Perfumes",
    "condition": "novo",
    "description": "Khamrah Dukhan é perfeito para quem gosta de perfumes marcantes e com personalidade. Possui uma combinação envolvente de especiarias defumadas, tabaco, incenso e notas adocicadas.\nSua fragrância transmite elegância, força e presença. Ideal para noites, encontros e ocasiões especiais.\nNotas olfativas:\nSaída: Mandarina, pimenta-da-jamaica e especiarias defumadas.\nCoração: Incenso, flor de laranjeira, ládano e patchouli.\nFundo: Tabaco, âmbar, fava-tonka, benjoim e pralinê.\nUma excelente escolha para quem procura um perfume árabe com personalidade e presença.",
    "id": "N-002",
    "image": "img/N-002.webp",
    "name": "Khamrah Dukhan",
    "oculto": false,
    "parceiro": "p-002",
    "price": 339,
    "stock": 1
  },
  {
    "badge": "PARCEIRO",
    "category": "Perfumes",
    "condition": "novo",
    "description": "Delilah Pour Femme\nEstilo: feminino, floral e frutado.\nImpressão: delicado, elegante e romântico.\nOcasião: encontros, passeios e uso diário.\nPerfil: para quem gosta de perfumes femininos, sofisticados e delicados",
    "id": "N-003",
    "image": "img/N-003.webp",
    "name": "Delilah Pour Femme",
    "oculto": false,
    "parceiro": "p-002",
    "price": 279,
    "stock": 1
  },
  {
    "badge": "PARCEIRO",
    "category": "Perfumes",
    "condition": "novo",
    "description": "Sabah Al Ward – Al Wataniah\nEstilo: floral oriental, doce e envolvente.\nNotas: mandarina, pimenta rosa, cacau, jasmim e baunilha.\nImpressão: marcante, sofisticado e sensual.\nOcasião: encontros, passeios e principalmente à noite.\nÉ uma fragrância para quem gosta de perfumes doces e com personalidade.",
    "id": "N-004",
    "image": "img/N-004.webp",
    "name": "Al Wataniah",
    "oculto": false,
    "parceiro": "p-002",
    "price": 260,
    "stock": 1
  },
  {
    "badge": "PARCEIRO",
    "category": "Perfumes",
    "condition": "novo",
    "description": "Sabah Al Ward – Al Wataniah\nEstilo: floral oriental, doce e envolvente.\nNotas: mandarina, pimenta rosa, cacau, jasmim e baunilha.\nImpressão: marcante, sofisticado e sensual.\nOcasião: encontros, passeios e principalmente à noite.\nÉ uma fragrância para quem gosta de perfumes doces e com personalidade.",
    "id": "N-005",
    "image": "img/N-005.webp",
    "name": "Al Wataniah",
    "oculto": false,
    "parceiro": "p-002",
    "price": 260,
    "stock": 1
  },
  {
    "badge": "PARCEIRO",
    "category": "Perfumes",
    "condition": "novo",
    "description": "Fakhar Lattafa\nEstilo: floral, frutado e adocicado.\nNotas: frutas, romã, jasmim, tuberosa, baunilha e almíscar.\nImpressão: elegante, feminino e sofisticado.\nOcasião: trabalho, passeios e encontros.",
    "id": "N-006",
    "image": "img/N-006.webp",
    "name": "Fakhar Lattafa",
    "oculto": false,
    "parceiro": "p-002",
    "price": 289,
    "stock": 1
  }
];
const PROMOCOES_PRODUTOS = {};
const PARCEIROS_PRODUTOS = [
  {
    "id": "p-001",
    "nome": "Ilidia",
    "numero": "5538999448649",
    "oculto": true
  },
  {
    "id": "p-002",
    "nome": "Jonatan",
    "numero": "5538984272092",
    "oculto": false
  }
];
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
