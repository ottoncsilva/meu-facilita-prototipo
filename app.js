/* Meu Facilita: protótipo navegável (cliente + painel do atendente).
   Tudo fica salvo só neste aparelho (localStorage). Nada é cobrado. */
(function () {
  'use strict';
  var D = window.MF_DATA;
  var app = document.getElementById('app');
  var topEl = document.getElementById('top');
  var navEl = document.getElementById('nav');
  var overlayEl = document.getElementById('overlay');
  var toastEl = document.getElementById('toast');
  var KEY = 'mf-prototipo-v1';

  /* ---------------- utilidades ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function brl(v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
  function prod(id) { return D.produtos.find(function (p) { return p.id === id; }); }
  function precoEtapa(p, e) { return p.precos && p.precos[e] != null ? p.precos[e] : D.etapas[e].preco; }
  function rotuloPreco(p, e) {
    if (p.precos && p.precos[e] != null) return 'valor em estudo';
    return D.etapas[e].tipoPreco === 'referencia' ? 'valor de referência' : 'preço de exemplo';
  }
  function minPreco(p) { return Math.min.apply(null, p.etapas.map(function (e) { return precoEtapa(p, e); })); }
  function desloc(km) { return D.desloc.fixo + km * 2 * D.desloc.porKm; }
  function kmCidade(nome) { var c = D.cidades.find(function (c) { return c[0] === nome; }); return c ? c[1] : 0; }
  function parcela(total, n) {
    if (n <= 1) return total;
    var i = D.jurosMes;
    return total * i / (1 - Math.pow(1 + i, -n));
  }
  function digitos(s) { return String(s || '').replace(/\D/g, ''); }
  function mascaraCel(v) {
    var d = digitos(v).slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 7) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function primeiroNome(n) { return String(n || '').trim().split(/\s+/)[0]; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function deIso(s) { return new Date(s + 'T12:00:00'); }
  function fmtDia(s) {
    return deIso(s).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' });
  }
  function fmtDiaCurto(s) {
    var d = deIso(s);
    var w = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
    return { w: w, d: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) };
  }
  function dataHora(ts) {
    return new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  }
  function proximosDias(n) {
    var out = [], d = new Date();
    d.setHours(12, 0, 0, 0);
    while (out.length < n) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) out.push(iso(d));
    }
    return out;
  }
  function ago(ts) {
    var m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return 'agora';
    if (m < 60) return 'há ' + m + ' min';
    var h = Math.round(m / 60);
    if (h < 24) return 'há ' + h + ' h';
    var d = Math.round(h / 24);
    return d === 1 ? 'ontem' : 'há ' + d + ' dias';
  }

  /* ---------------- ícones (traço) ---------------- */
  var ICONS = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    chev: '<path d="M9 18l6-6-6-6"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 1 1 3.6 2.4c-.7.3-1.1 1-1.1 1.7v.4"/><path d="M12 17.2h.01"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>',
    building: '<path d="M4 21V5l8-3 8 3v16"/><path d="M9 21v-4h6v4"/><path d="M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pause: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    upload: '<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M5 20h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    share: '<path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    plusbox: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5h.01"/>',
    qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    inss: '<circle cx="12" cy="5.5" r="2.5"/><path d="M12 8v7M8.5 21l3.5-6 3.5 6M7 11.5h10"/>',
    sus: '<path d="M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11.4 8.8 11.4s8.8-6 8.8-11.4z"/><path d="M7 12h2.5l1.5-2.5 2 5 1.5-2.5H17"/>',
    govbr: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.6 18.4a6.5 6.5 0 0 1 10.8 0"/>',
    cadunico: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><circle cx="12" cy="13" r="2"/><path d="M9 20a3 3 0 0 1 6 0"/>',
    receita: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    mei: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
    ctps: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16a3 3 0 0 1 6 0M14 10h4M14 14h4"/>',
    cdt: '<path d="M5 16V12l2-5h10l2 5v4"/><path d="M3 12h18"/><path d="M4 16h16v2H4z"/><circle cx="7.5" cy="14" r=".5"/><circle cx="16.5" cy="14" r=".5"/>',
    etitulo: '<rect x="4" y="11" width="16" height="10" rx="1"/><path d="M8 11V4h8v7"/><path d="M10 7.5l1.5 1.5 3-3"/>',
    rural: '<path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 4-3 7-8 7z"/><path d="M12 15c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z"/><path d="M4 21h16"/>'
  };
  function ic(n, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';
  }

  /* ---------------- estado salvo ---------------- */
  function histSeed(o) {
    var t = o.criadoEm, h = [{ t: t, txt: 'Pagamento confirmado (Pix).' }];
    if (o.agenda) h.push({ t: t + 60000, txt: 'Atendimento marcado para ' + fmtDia(o.agenda.dia) + ', ' + o.agenda.periodo.toLowerCase() + '.' });
    if (['atendimento', 'pausada', 'entregue', 'encerrada'].indexOf(o.status) >= 0) h.push({ t: t + 600000, txt: 'Atendimento iniciado.' });
    if (o.status === 'pausada') h.push({ t: t + 1200000, txt: 'Pausado. Falta: ' + o.pendencia + '.' });
    if (o.status === 'entregue' || o.status === 'encerrada') h.push({ t: t + 3600000, txt: 'Entrega registrada.' });
    if (o.status === 'encerrada') h.push({ t: t + 7200000, txt: 'Pedido encerrado.' });
    return h;
  }
  function seed() {
    var now = Date.now();
    var s = { v: 1, seq: { mf: 125, ordem: 1042 }, sessao: null, intro: false, fonte: false, banner: true, clientes: [], ordens: [] };
    D.seed.clientes.forEach(function (c) { s.clientes.push(Object.assign({}, c)); });
    D.seed.ordens.forEach(function (x) {
      var p = prod(x.produto);
      var o = Object.assign({}, x);
      o.criadoEm = now - x.minAtras * 60000;
      delete o.minAtras;
      o.preco = precoEtapa(p, x.etapa);
      o.km = x.modalidade === 'casa' ? kmCidade(x.cidade) : 0;
      o.deslocamento = x.modalidade === 'casa' ? desloc(o.km) : 0;
      o.total = o.preco + o.deslocamento;
      o.pagamento = { metodo: 'pix', parcelas: 1, valorParcela: o.total, totalPago: o.total };
      o.agenda = null;
      if (x.agendaDias) {
        var dias = proximosDias(x.agendaDias);
        o.agenda = { dia: dias[dias.length - 1], periodo: x.periodo || 'Manhã' };
      } else if (x.modalidade === 'central') {
        o.agenda = { dia: iso(new Date(o.criadoEm + 86400000)), periodo: 'Tarde' };
      }
      delete o.agendaDias;
      o.consentimento = x.etapa === 'E3' && x.modalidade === 'remoto' ? o.criadoEm : null;
      o.checks = {};
      o.historico = histSeed(o);
      o.entregaEm = (o.status === 'entregue' || o.status === 'encerrada') ? o.criadoEm + 3600000 : null;
      s.ordens.push(o);
    });
    return s;
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1 && s.ordens) return s;
    } catch (e) { /* sem estado salvo */ }
    return seed();
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* modo privado */ } }
  function sessaoCliente() { return S.sessao ? S.clientes.find(function (c) { return c.id === S.sessao; }) : null; }
  function cliente(id) { return S.clientes.find(function (c) { return c.id === id; }); }
  function ordem(id) { return S.ordens.find(function (o) { return o.id === id; }); }

  /* estado só da tela (não salvo) */
  var busca = '';
  var draft = null;
  var login = { passo: 1, celular: '', codigo: '', erro: '' };
  var filtro = 'abertas';
  var calcCidade = 'Uberaba (MG)';
  var introPasso = 0;
  var deferredPrompt = null;

  /* ---------------- status ---------------- */
  var STATUS = {
    aguardando: { nome: 'Aguardando pagamento', cliente: 'Falta só o pagamento para a gente começar.' },
    fila: { nome: 'Na fila', cliente: 'Pagamento confirmado. Em breve a gente te chama no WhatsApp.' },
    agendada: { nome: 'Agendado', cliente: 'Seu atendimento está marcado.' },
    atendimento: { nome: 'Em atendimento', cliente: 'Estamos cuidando do seu pedido.' },
    pausada: { nome: 'Falta algo', cliente: 'Precisamos de uma coisa sua para continuar.' },
    entregue: { nome: 'Entregue', cliente: 'Pronto! Sua entrega está aqui embaixo.' },
    encerrada: { nome: 'Encerrado', cliente: 'Pedido encerrado. Obrigado pela confiança.' }
  };
  function chip(st) { return '<span class="chip st-' + st + '">' + STATUS[st].nome + '</span>'; }
  function nomeMetodo(pg) {
    if (pg.metodo === 'pix') return 'Pix';
    if (pg.metodo === 'debito') return 'cartão de débito';
    return 'cartão de crédito em ' + pg.parcelas + 'x';
  }
  function nomeModalidade(o) {
    var m = D.modalidades[o.modalidade].nome;
    return o.modalidade === 'casa' && o.cidade ? m + ' · ' + o.cidade : m;
  }

  /* ---------------- partes reutilizadas ---------------- */
  function zeroSenha() {
    return '<aside class="zero">' + ic('lock') + '<div><strong>Regra Zero Senha</strong>' +
      '<p>A gente nunca pede, vê ou guarda suas senhas e códigos. Você digita, você confirma, e o celular fica na sua mão.</p></div></aside>';
  }
  function etapasResumo() {
    return '<ol class="etapas-lista">' + ['E1', 'E2', 'E3', 'E4'].map(function (k) {
      var e = D.etapas[k];
      return '<li><span class="badge">' + k + '</span><div><strong>' + e.nome + '</strong><span>' + e.resumo + '</span></div></li>';
    }).join('') + '</ol><p class="muted small">Cada etapa é paga separada. Você faz só a que precisa e para quando quiser.</p>';
  }
  function installEstado() {
    var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (standalone) return 'instalado';
    if (deferredPrompt) return 'pronto';
    var ua = navigator.userAgent;
    if (/android/i.test(ua)) return 'android';
    if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
    return 'outro';
  }
  function installCard() {
    var st = installEstado();
    if (st === 'instalado') return '<div class="card ok-card">' + ic('check') + '<p><strong>O app já está instalado.</strong> Ele abre pelo ícone na tela do celular.</p></div>';
    if (st === 'pronto') return '<div class="card"><p>Instale o Meu Facilita na tela do celular, como um aplicativo.</p><button class="btn block" data-act="instalar">' + ic('plusbox') + 'Instalar o app</button></div>';
    if (st === 'ios') return '<div class="card"><p><strong>No iPhone, pelo Safari:</strong></p><ol class="passos">' +
      '<li>Toque no botão <b>Compartilhar</b> ' + ic('share', 'inl') + ' na barra do Safari.</li>' +
      '<li>Role e toque em <b>Adicionar à Tela de Início</b> ' + ic('plusbox', 'inl') + '.</li>' +
      '<li>Toque em <b>Adicionar</b>. O ícone aparece na tela do celular.</li></ol></div>';
    if (st === 'android') return '<div class="card"><p><strong>No Android, pelo Chrome:</strong></p><ol class="passos">' +
      '<li>Toque nos <b>três pontinhos</b> no canto de cima.</li>' +
      '<li>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li>' +
      '<li>Confirme. O ícone aparece na tela do celular.</li></ol></div>';
    return '<div class="card"><p>Abra este link no celular (Safari no iPhone ou Chrome no Android) para instalar o app na tela inicial.</p></div>';
  }
  function cardEtapa(p, k) {
    var e = D.etapas[k];
    var mods = e.modalidades.map(function (m) { return D.modalidades[m].nome; }).join(', ');
    return '<article class="card etapa-card">' +
      '<header><span class="badge">' + k + '</span><h3>' + e.nome + '</h3></header>' +
      '<p>' + e.desc + '</p>' +
      '<dl class="mini"><div><dt>Você recebe</dt><dd>' + e.entrega + '</dd></div>' +
      '<div><dt>Prazo</dt><dd>' + e.prazo + '</dd></div>' +
      '<div><dt>Atendimento</dt><dd>' + mods + '</dd></div></dl>' +
      '<footer><div class="preco">' + brl(precoEtapa(p, k)) + '<small>' + rotuloPreco(p, k) + '</small></div>' +
      '<a class="btn" href="#/contratar/' + p.id + '/' + k + '">Contratar</a></footer></article>';
  }
  function listaProdutos() {
    var q = norm(busca.trim());
    var lista = D.produtos.filter(function (p) {
      return !q || norm(p.nome + ' ' + p.resumo + ' ' + p.tags + ' ' + p.exemplos.join(' ')).indexOf(q) >= 0;
    });
    if (!lista.length) return '<p class="vazio">Nenhum serviço encontrado. Tente outra palavra ou fale com a gente no WhatsApp.</p>';
    return lista.map(function (p) {
      return '<a class="prod" href="#/produto/' + p.id + '"><span class="prod-ic">' + ic(p.icon) + '</span>' +
        '<strong>' + p.nome + '</strong><small>' + p.resumo + '</small>' +
        '<span class="from">a partir de ' + brl(minPreco(p)) + '</span></a>';
    }).join('');
  }
  function linhaOrdem(o, painel) {
    var p = prod(o.produto), c = cliente(o.clienteId);
    var href = painel ? '#/painel/ordem/' + o.id : '#/pedido/' + o.id;
    var sub = painel ? esc(c ? c.nome : o.contato.nome) : D.etapas[o.etapa].nome;
    var extra = painel ? D.modalidades[o.modalidade].nome + ' · ' + ago(o.criadoEm) : o.id + ' · ' + ago(o.criadoEm);
    return '<a class="linha" href="' + href + '"><span class="prod-ic sm">' + ic(p.icon) + '</span>' +
      '<span class="linha-txt"><strong>' + p.nome + ' · ' + o.etapa + '</strong><span>' + sub + '</span><small>' + extra + '</small></span>' +
      '<span class="linha-fim">' + chip(o.status) + ic('chev') + '</span></a>';
  }

  /* ---------------- telas do cliente ---------------- */
  function viewHome() {
    var c = sessaoCliente();
    var inst = installEstado();
    var banner = S.banner && inst !== 'instalado' ?
      '<div class="banner-inst"><span class="prod-ic sm">' + ic('phone') + '</span><div><strong>Coloque o app no celular</strong><span>Fica com ícone na tela, como os outros apps.</span></div>' +
      '<a class="btn sm" href="#/ajuda">Como</a><button class="icon-btn sm" data-act="fecharBanner" aria-label="Fechar aviso">' + ic('x') + '</button></div>' : '';
    return '<section class="hero">' +
      (c ? '<p class="ola">Olá, ' + esc(primeiroNome(c.nome)) + '!</p>' : '') +
      '<h1>O que você precisa resolver?</h1>' +
      '<p>A gente ajuda você com os serviços públicos no celular: explica o caminho, organiza os documentos e faz junto com você.</p>' +
      '<label class="busca">' + ic('search') + '<span class="sr">Buscar serviço</span><input type="search" data-bind="busca" placeholder="Buscar: INSS, CPF, CNH, vacina…" value="' + esc(busca) + '"></label>' +
      '</section>' + banner +
      '<section class="sec"><h2>Serviços</h2><div class="grid-prod" id="lista-produtos">' + listaProdutos() + '</div></section>' +
      '<section class="sec"><h2>Como funciona</h2>' + etapasResumo() + '</section>' +
      zeroSenha() +
      '<section class="sec"><h2>Onde a gente atende</h2><div class="onde">' +
      ['remoto', 'central', 'casa'].map(function (m) {
        var x = D.modalidades[m];
        var desc = m === 'remoto' ? 'No Brasil todo, pelo celular.' : m === 'central' ? 'Com hora marcada, sem custo extra.' : 'Na região de Uberaba, só na etapa "Fazer junto". Tem deslocamento.';
        return '<div class="onde-item"><span class="prod-ic sm">' + ic(x.icon) + '</span><div><strong>' + x.nome + '</strong><span>' + desc + '</span></div></div>';
      }).join('') + '</div></section>' +
      '<button class="btn ghost block" data-act="whats">' + ic('chat') + 'Falar com a gente no WhatsApp</button>';
  }

  function viewProduto(id) {
    var p = prod(id);
    if (!p) return naoAchou();
    var limitesP = p.naoFaz.concat(['Não pedimos nem guardamos senhas']);
    return '<section class="prod-head"><span class="prod-ic lg">' + ic(p.icon) + '</span><div><h1>' + p.nome + '</h1><p>' + p.resumo + '</p></div></section>' +
      (p.nota ? '<aside class="nota">' + ic('info') + '<p>' + p.nota + '</p></aside>' : '') +
      '<section class="sec"><h2>Dá para resolver, por exemplo</h2><ul class="lista-ic ok">' +
      p.exemplos.map(function (x) { return '<li>' + ic('check') + '<span>' + x + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="sec"><h2>Escolha a etapa</h2><p class="muted">Cada etapa é paga separada. Se não sabe por onde começar, comece pela triagem (E1).</p>' +
      p.etapas.map(function (k) { return cardEtapa(p, k); }).join('') + '</section>' +
      '<section class="sec"><h2>O que a gente não faz</h2><ul class="lista-ic nao">' +
      limitesP.map(function (x) { return '<li>' + ic('x') + '<span>' + x + '</span></li>'; }).join('') + '</ul></section>';
  }

  function getDraft(pid, eid) {
    if (!draft || draft.pid !== pid || draft.eid !== eid) {
      var c = sessaoCliente();
      draft = {
        pid: pid, eid: eid, passo: 1, resposta: '', texto: '', modalidade: D.etapas[eid].modalidades[0],
        cidade: 'Uberaba (MG)', dia: '', periodo: 'Manhã', nome: c ? c.nome : '', celular: c ? c.celular : '',
        aceite: false, aceiteTela: false, metodo: 'pix', parcelas: 1
      };
    }
    return draft;
  }
  function valoresDraft(d) {
    var p = prod(d.pid);
    var preco = precoEtapa(p, d.eid);
    var km = d.modalidade === 'casa' ? kmCidade(d.cidade) : 0;
    var des = d.modalidade === 'casa' ? desloc(km) : 0;
    return { preco: preco, km: km, des: des, total: preco + des };
  }
  function opt(name, value, checked, title, desc, extra) {
    return '<label class="opt' + (checked ? ' sel' : '') + '"><input type="radio" name="' + name + '" value="' + esc(value) + '" data-bind="' + name + '"' + (checked ? ' checked' : '') + '>' +
      '<span class="opt-txt"><strong>' + title + '</strong>' + (desc ? '<span>' + desc + '</span>' : '') + (extra || '') + '</span></label>';
  }
  function blocoDesloc(km, cidade) {
    var v = desloc(km);
    return '<div class="calc"><div class="calc-linha"><span>Parte fixa</span><span>' + brl(D.desloc.fixo) + '</span></div>' +
      '<div class="calc-linha"><span>' + (km * 2) + ' km (ida e volta) × ' + brl(D.desloc.porKm) + '</span><span>' + brl(km * 2 * D.desloc.porKm) + '</span></div>' +
      '<div class="calc-linha total"><span>Deslocamento até ' + esc(cidade) + '</span><span>' + brl(v) + '</span></div>' +
      '<p class="muted small">Distância aproximada, só para o protótipo. No app de verdade, a rota é calculada pelo seu CEP.</p></div>';
  }
  function selectCidade(bind, atual) {
    var lista = D.cidades.slice().sort(function (a, b) {
      if (a[0] === 'Uberaba (MG)') return -1;
      if (b[0] === 'Uberaba (MG)') return 1;
      return a[0].localeCompare(b[0], 'pt-BR');
    });
    return '<label class="campo"><span>Cidade</span><select data-bind="' + bind + '">' + lista.map(function (c) {
      return '<option' + (c[0] === atual ? ' selected' : '') + '>' + c[0] + '</option>';
    }).join('') + '</select></label>';
  }

  function viewContratar(pid, eid) {
    var p = prod(pid);
    if (!p || p.etapas.indexOf(eid) < 0) return naoAchou();
    var e = D.etapas[eid], d = getDraft(pid, eid), v = valoresDraft(d);
    var nomes = ['O que inclui', 'Sua necessidade', 'Como ser atendido', 'Seus dados', 'Revisar e pagar'];
    var corpo = '', botao = 'Continuar';

    if (d.passo === 1) {
      corpo = '<h2>O que está incluído</h2><p>' + e.desc + '</p>' +
        '<ul class="lista-ic ok">' + e.inclui.map(function (x) { return '<li>' + ic('check') + '<span>' + x + '</span></li>'; }).join('') + '</ul>' +
        '<h3 class="h-sub">Não está incluído</h3><ul class="lista-ic nao">' + e.naoInclui.map(function (x) { return '<li>' + ic('x') + '<span>' + x + '</span></li>'; }).join('') + '</ul>' +
        '<dl class="mini"><div><dt>Você recebe</dt><dd>' + e.entrega + '</dd></div><div><dt>Prazo</dt><dd>' + e.prazo + '</dd></div>' +
        '<div><dt>Preço</dt><dd>' + brl(v.preco) + ' <small class="muted">(' + rotuloPreco(p, eid) + ')</small></dd></div></dl>';
    } else if (d.passo === 2) {
      corpo = '<h2>' + p.triagem.pergunta + '</h2><div class="opts">' +
        p.triagem.opcoes.map(function (o) { return opt('resposta', o, d.resposta === o, o); }).join('') + '</div>' +
        '<label class="campo"><span>Quer contar mais? (opcional)</span><textarea rows="3" data-bind="texto" placeholder="Ex.: meu pedido foi negado em março e não entendi o motivo.">' + esc(d.texto) + '</textarea></label>';
    } else if (d.passo === 3) {
      corpo = '<h2>Como você quer ser atendido?</h2><div class="opts">' +
        e.modalidades.map(function (m) {
          var x = D.modalidades[m];
          return opt('modalidade', m, d.modalidade === m, x.nome, x.desc, '<em class="custo">' + x.custo + '</em>');
        }).join('') + '</div>';
      if (d.modalidade === 'casa') {
        corpo += '<h3 class="h-sub">Onde é o atendimento?</h3>' + selectCidade('cidade', d.cidade) + blocoDesloc(v.km, d.cidade);
      }
      if (d.modalidade !== 'remoto') {
        corpo += '<h3 class="h-sub">Qual dia é melhor?</h3><div class="dias">' + proximosDias(5).map(function (s) {
          var f = fmtDiaCurto(s);
          return '<label class="dia' + (d.dia === s ? ' sel' : '') + '"><input type="radio" name="dia" value="' + s + '" data-bind="dia"' + (d.dia === s ? ' checked' : '') + '><b>' + f.w + '</b><span>' + f.d + '</span></label>';
        }).join('') + '</div><div class="seg">' + ['Manhã', 'Tarde'].map(function (t) {
          return '<label class="seg-item' + (d.periodo === t ? ' sel' : '') + '"><input type="radio" name="periodo" value="' + t + '" data-bind="periodo"' + (d.periodo === t ? ' checked' : '') + '>' + t + '</label>';
        }).join('') + '</div>';
      }
    } else if (d.passo === 4) {
      var c = sessaoCliente();
      if (c) {
        corpo = '<h2>Seus dados</h2><div class="card perfil">' + ic('user') + '<div><strong>' + esc(c.nome) + '</strong><span>' + esc(c.celular) + ' · ' + c.mf + '</span></div></div>' +
          '<p class="muted">Este pedido vai para o seu cadastro.</p>';
      } else {
        corpo = '<h2>Seus dados</h2><p class="muted">Para a gente falar com você. O cadastro só é criado depois do pagamento.</p>' +
          '<label class="campo"><span>Seu nome</span><input type="text" autocomplete="name" data-bind="nome" value="' + esc(d.nome) + '" placeholder="Nome completo"></label>' +
          '<label class="campo"><span>Celular com WhatsApp</span><input type="tel" inputmode="numeric" autocomplete="tel" data-bind="celular" value="' + esc(d.celular) + '" placeholder="(34) 90000-0000"></label>' +
          '<p class="muted small">O CPF só é pedido se o serviço precisar dele.</p>';
      }
    } else {
      var linhas = '<div class="calc-linha"><span>' + eid + ' · ' + e.nome + '</span><span>' + brl(v.preco) + '</span></div>';
      if (v.des) linhas += '<div class="calc-linha"><span>Deslocamento até ' + esc(d.cidade) + '</span><span>' + brl(v.des) + '</span></div>';
      linhas += '<div class="calc-linha total"><span>Total à vista</span><span>' + brl(v.total) + '</span></div>';
      var parc = '';
      if (d.metodo === 'credito') {
        var opts = '';
        for (var n = 1; n <= D.maxParcelas; n++) {
          var vp = parcela(v.total, n);
          opts += '<option value="' + n + '"' + (d.parcelas === n ? ' selected' : '') + '>' + n + 'x de ' + brl(vp) + (n > 1 ? ' (total ' + brl(vp * n) + ')' : ' sem juros') + '</option>';
        }
        parc = '<label class="campo"><span>Parcelas</span><select data-bind="parcelas">' + opts + '</select></label>' +
          '<p class="muted small">Parcelado tem juros de 3% ao mês (Tabela Price). O total aparece antes de pagar.</p>';
      }
      var agenda = d.modalidade !== 'remoto' && d.dia ? ' · ' + fmtDia(d.dia) + ', ' + d.periodo.toLowerCase() : '';
      corpo = '<h2>Revise e pague</h2>' +
        '<div class="card resumo"><strong>' + p.nome + '</strong><span>' + eid + ' · ' + e.nome + '</span><span>' + D.modalidades[d.modalidade].nome + agenda + '</span></div>' +
        '<div class="calc">' + linhas + '</div>' +
        '<h3 class="h-sub">Forma de pagamento</h3><div class="seg seg3">' +
        [['pix', 'Pix'], ['debito', 'Débito'], ['credito', 'Crédito']].map(function (m) {
          return '<label class="seg-item' + (d.metodo === m[0] ? ' sel' : '') + '"><input type="radio" name="metodo" value="' + m[0] + '" data-bind="metodo"' + (d.metodo === m[0] ? ' checked' : '') + '>' + m[1] + '</label>';
        }).join('') + '</div>' + parc +
        '<label class="check"><input type="checkbox" data-bind="aceite"' + (d.aceite ? ' checked' : '') + '><span>Li o que está e o que não está incluído e aceito os termos desta etapa.</span></label>' +
        (eid === 'E3' && d.modalidade === 'remoto' ? '<label class="check"><input type="checkbox" data-bind="aceiteTela"' + (d.aceiteTela ? ' checked' : '') + '><span>Aceito compartilhar a tela do meu celular durante o atendimento e sei que posso parar quando quiser.</span></label>' : '') +
        zeroSenha();
      var tot = d.metodo === 'credito' ? parcela(v.total, d.parcelas) * d.parcelas : v.total;
      botao = 'Pagar ' + brl(tot);
    }

    return '<div class="ctr-top"><span class="prod-ic sm">' + ic(p.icon) + '</span><div><strong>' + p.nome + '</strong><span>' + eid + ' · ' + e.nome + '</span></div></div>' +
      '<div class="progresso" aria-hidden="true">' + nomes.map(function (_, i) { return '<i class="' + (i < d.passo ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<p class="passo-n">Passo ' + d.passo + ' de 5 · ' + nomes[d.passo - 1] + '</p>' +
      '<section class="ctr-corpo">' + corpo + '</section>' +
      '<div class="acoes">' + (d.passo > 1 ? '<button class="btn ghost" data-act="voltarPasso">Voltar</button>' : '') +
      '<button class="btn grow" data-act="avancar">' + botao + '</button></div>';
  }

  function qrSvg(txt) {
    var N = 25, h = 2166136261;
    for (var k = 0; k < txt.length; k++) { h ^= txt.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; }
    function rnd() { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }
    function fora(x, y) { return !((x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9)); }
    function finder(x, y) {
      return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#14285C"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#14285C"/>';
    }
    var r = '';
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (fora(x, y) && rnd() > 0.5) r += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    return '<svg viewBox="-1 -1 27 27" role="img" aria-label="QR Code de demonstração, não paga nada" shape-rendering="crispEdges"><rect x="-1" y="-1" width="27" height="27" fill="#fff"/><g fill="#14285C">' + r + '</g>' + finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7) + '</svg>';
  }

  function viewPagar(id) {
    var o = ordem(id);
    if (!o) return naoAchou();
    if (o.status !== 'aguardando') { setTimeout(function () { location.replace('#/confirmado/' + id); }, 0); return ''; }
    var p = prod(o.produto);
    var valor = o.pagamento.totalPago;
    var corpo;
    if (o.pagamento.metodo === 'pix') {
      corpo = '<h1 class="h-centro">Pague com Pix</h1><p class="centro">Abra o app do seu banco, escolha <b>Pix › Pagar com QR Code</b> e aponte a câmera.</p>' +
        '<div class="qr">' + qrSvg(o.id) + '<span class="qr-demo">DEMONSTRAÇÃO</span></div>' +
        '<p class="valor-grande">' + brl(valor) + '</p>' +
        '<button class="btn ghost block" data-act="copiarPix">' + ic('copy') + 'Copiar código Pix</button>' +
        '<p class="muted small centro">Assim que o banco confirmar, o app avisa sozinho.</p>';
    } else {
      corpo = '<h1 class="h-centro">Pagamento com cartão</h1>' +
        '<div class="card centro">' + ic('card', 'grande') + '<p>No app de verdade, aqui abre a <b>tela segura da empresa de pagamento</b> para você digitar o cartão.</p>' +
        '<p class="muted small">O Meu Facilita nunca vê nem guarda os dados do seu cartão.</p></div>' +
        '<p class="valor-grande">' + (o.pagamento.parcelas > 1 ? o.pagamento.parcelas + 'x de ' + brl(o.pagamento.valorParcela) : brl(valor)) + '</p>' +
        (o.pagamento.parcelas > 1 ? '<p class="centro muted">Total de ' + brl(valor) + ' com juros</p>' : '');
    }
    return '<div class="pagar"><p class="centro muted">' + p.nome + ' · ' + o.etapa + ' · ' + o.id + '</p>' + corpo +
      '<div class="simula"><p><strong>Protótipo:</strong> nada é cobrado de verdade. Toque abaixo para simular que o pagamento foi aprovado.</p>' +
      '<button class="btn yellow block" data-act="simularPgto" data-id="' + o.id + '">' + ic('check') + 'Simular pagamento aprovado</button></div></div>';
  }

  function viewConfirmado(id) {
    var o = ordem(id);
    if (!o) return naoAchou();
    var c = cliente(o.clienteId), p = prod(o.produto);
    var passos;
    if (o.modalidade === 'remoto') passos = ['A gente te chama no WhatsApp ' + (o.etapa === 'E3' ? 'para combinar o horário' : 'em até 1 dia útil') + '.', 'Se faltar alguma coisa, avisamos aqui no app e no WhatsApp.', 'A entrega fica guardada em "Meus pedidos".'];
    else if (o.modalidade === 'central') passos = ['Seu horário: ' + fmtDia(o.agenda.dia) + ', ' + o.agenda.periodo.toLowerCase() + '.', 'Venha à central em Uberaba com seu celular carregado e seus documentos.', 'A entrega fica guardada em "Meus pedidos".'];
    else passos = ['Seu horário: ' + fmtDia(o.agenda.dia) + ', ' + o.agenda.periodo.toLowerCase() + ', em ' + o.cidade + '.', 'Na véspera, a gente confirma o endereço pelo WhatsApp.', 'Deixe o celular carregado e os documentos separados.'];
    return '<div class="confirma"><span class="ok-big">' + ic('check') + '</span><h1>Pagamento confirmado!</h1>' +
      '<p>' + p.nome + ' · ' + o.etapa + ' · ' + D.etapas[o.etapa].nome + '</p></div>' +
      (o.novoCadastro ? '<div class="card mf"><span>Seu cadastro foi criado. Seu número é</span><strong>' + c.mf + '</strong><small>É por ele que a gente encontra seus pedidos.</small></div>' : '') +
      '<section class="sec"><h2>E agora?</h2><ol class="passos">' + passos.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></section>' +
      '<a class="btn block" href="#/pedido/' + o.id + '">Ver meu pedido</a>' +
      '<a class="btn ghost block mt" href="#/">Voltar ao início</a>' +
      '<p class="dica">' + ic('info') + '<span>Para ver o outro lado, vá em <b>Ajuda › Ver o lado do atendente</b>. O seu pedido aparece lá como "Na fila".</span></p>';
  }

  function viewPedidos() {
    var c = sessaoCliente();
    if (!c) {
      return '<h1>Meus pedidos</h1><div class="card vazio-card">' + ic('list', 'grande') +
        '<p>Você ainda não tem pedidos neste celular.</p><p class="muted small">O cadastro é criado na primeira compra. Depois, é só entrar com o número do celular.</p>' +
        '<a class="btn block" href="#/entrar">Entrar com meu celular</a>' +
        '<button class="btn ghost block mt" data-act="demoLogin">Ver uma cliente de exemplo</button></div>';
    }
    var minhas = S.ordens.filter(function (o) { return o.clienteId === c.id && o.status !== 'aguardando'; })
      .sort(function (a, b) { return b.criadoEm - a.criadoEm; });
    return '<div class="card perfil">' + ic('user') + '<div><strong>' + esc(c.nome) + '</strong><span>' + esc(c.celular) + '</span></div><span class="mf-tag">' + c.mf + '</span></div>' +
      '<h1 class="mt-g">Meus pedidos</h1>' +
      (minhas.length ? '<div class="linhas">' + minhas.map(function (o) { return linhaOrdem(o, false); }).join('') + '</div>' : '<p class="vazio">Nenhum pedido ainda.</p>') +
      '<a class="btn ghost block mt-g" href="#/">Contratar outro serviço</a>' +
      '<button class="link-btn" data-act="sair">Sair deste celular</button>';
  }

  function docEntrega(o) {
    var p = prod(o.produto), e = D.etapas[o.etapa], c = cliente(o.clienteId);
    var nat = '';
    if (o.produto === 'inss' && o.etapa === 'E1') {
      var r = o.triagem.resposta || '';
      var natureza = /primeira/i.test(r) ? 'Pedido inicial' : /revis/i.test(r) ? 'Pedido de revisão' : /recorr/i.test(r) ? 'Recurso administrativo' : 'A confirmar na conversa';
      nat = '<h4>Tipo de pedido</h4><p>' + natureza + '. Tudo é feito pela via administrativa, sem Justiça.</p>';
    }
    var corpo;
    if (o.etapa === 'E1') {
      var prox = p.etapas.filter(function (k) { return k !== 'E1'; });
      corpo = nat + '<h4>Onde se faz</h4><p>' + p.canal + '</p>' +
        '<h4>Documentos para separar</h4><ul>' + p.documentos.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
        '<h4>Próximos passos (só se você quiser)</h4><ul>' + prox.map(function (k) { return '<li>' + k + ' · ' + D.etapas[k].nome + ': ' + brl(precoEtapa(p, k)) + '</li>'; }).join('') + '</ul>' +
        '<p>Com esta orientação, você também pode fazer sozinho. Se fizer, ótimo: esse é o objetivo.</p>';
    } else if (o.etapa === 'E2') {
      corpo = '<h4>Arquivos prontos</h4><ul>' + p.documentos.slice(0, 3).map(function (x, i) { return '<li>' + (i + 1) + '. ' + x + '.pdf</li>'; }).join('') + '<li>' + (Math.min(3, p.documentos.length) + 1) + '. Requerimento de apoio (revisado por você).pdf</li></ul>' +
        '<h4>Como enviar</h4><p>' + p.canal + ' Anexe os arquivos nesta ordem.</p>';
    } else if (o.etapa === 'E3') {
      corpo = '<h4>O que foi feito</h4><p>Você fez o procedimento no seu celular, com nosso acompanhamento, e confirmou o envio pessoalmente.</p>' +
        '<h4>Onde acompanhar</h4><p>' + p.canal + '</p>';
    } else {
      corpo = '<h4>Resposta organizada</h4><p>Documentos e texto da resposta separados e revisados por você.</p><h4>Como enviar</h4><p>' + p.canal + '</p>';
    }
    return '<div class="doc"><div class="doc-top"><img src="icons/logo-mark.svg" alt="" width="28" height="28"><div><strong>' +
      (o.etapa === 'E1' ? 'Orientação' : e.nome) + ' · ' + p.nome + '</strong><span>' + o.id + ' · ' + esc(c ? c.nome : '') + (c ? ' · ' + c.mf : '') + '</span></div></div>' +
      '<h4>O que você pediu</h4><p>' + esc(o.triagem.resposta || '—') + (o.triagem.texto ? '<br><i>"' + esc(o.triagem.texto) + '"</i>' : '') + '</p>' +
      corpo + '<p class="doc-aviso">Esta orientação não garante aprovação. Quem decide é o órgão público.</p></div>';
  }

  function viewPedido(id) {
    var o = ordem(id);
    if (!o) return naoAchou();
    if (o.clienteId !== S.sessao) return '<h1>Pedido</h1><div class="card"><p>Entre com seu celular para ver este pedido.</p><a class="btn block" href="#/entrar">Entrar</a></div>';
    var p = prod(o.produto), e = D.etapas[o.etapa];
    var idx = { fila: 0, agendada: 0, atendimento: 1, pausada: 1, entregue: 2, encerrada: 3 }[o.status];
    var tl = ['Pago', 'Em atendimento', 'Entregue', 'Encerrado'].map(function (t, i) {
      var cls = i < idx ? 'feito' : i === idx ? (o.status === 'pausada' ? 'alerta' : 'atual') : '';
      if (i === idx && (o.status === 'entregue' || o.status === 'encerrada')) cls = 'feito';
      if (i === 0) cls = 'feito';
      return '<li class="' + cls + '"><span></span>' + t + '</li>';
    }).join('');
    var bloco = '';
    if (o.status === 'pausada') {
      bloco = '<div class="card alerta-card">' + ic('alert') + '<div><strong>Falta isto para continuar:</strong><p>' + esc(o.pendencia) + '</p>' +
        '<button class="btn block" data-act="enviarPendencia" data-id="' + o.id + '">' + ic('upload') + 'Enviar foto (simulação)</button></div></div>';
    }
    if (o.status === 'entregue' || o.status === 'encerrada') {
      bloco = '<div class="card entrega"><span class="prod-ic sm">' + ic('file') + '</span><div><strong>' + (o.etapa === 'E1' ? 'Sua orientação está pronta' : 'Sua entrega está pronta') + '</strong><span>' + e.entrega + '</span></div>' +
        '<button class="btn sm" data-act="abrirEntrega" data-id="' + o.id + '">Abrir</button></div>';
    }
    var proximos = '';
    if (o.status === 'entregue' || o.status === 'encerrada') {
      var outras = p.etapas.filter(function (k) { return k !== o.etapa; });
      if (outras.length) proximos = '<section class="sec"><h2>Quer ajuda no próximo passo?</h2><p class="muted">Só se você quiser. Você pode parar aqui.</p><div class="linhas">' +
        outras.map(function (k) {
          return '<a class="linha" href="#/contratar/' + p.id + '/' + k + '"><span class="badge">' + k + '</span><span class="linha-txt"><strong>' + D.etapas[k].nome + '</strong><small>' + brl(precoEtapa(p, k)) + '</small></span><span class="linha-fim">' + ic('chev') + '</span></a>';
        }).join('') + '</div></section>';
    }
    var agenda = o.agenda ? '<div><dt>Quando</dt><dd>' + fmtDia(o.agenda.dia) + ', ' + o.agenda.periodo.toLowerCase() + '</dd></div>' : '';
    return '<div class="ctr-top"><span class="prod-ic sm">' + ic(p.icon) + '</span><div><strong>' + p.nome + '</strong><span>' + o.etapa + ' · ' + e.nome + '</span></div></div>' +
      '<div class="card status-card">' + chip(o.status) + '<p>' + STATUS[o.status].cliente + '</p><ol class="tl">' + tl + '</ol></div>' +
      bloco +
      '<section class="sec"><h2>Detalhes</h2><dl class="mini"><div><dt>Pedido</dt><dd>' + o.id + '</dd></div>' +
      '<div><dt>Atendimento</dt><dd>' + nomeModalidade(o) + '</dd></div>' + agenda +
      '<div><dt>Pago</dt><dd>' + brl(o.pagamento.totalPago) + ' no ' + nomeMetodo(o.pagamento) + '</dd></div></dl></section>' +
      '<section class="sec"><h2>Histórico</h2><ul class="hist">' + o.historico.slice().reverse().map(function (h) {
        return '<li><time>' + dataHora(h.t) + '</time><span>' + esc(h.txt) + '</span></li>';
      }).join('') + '</ul></section>' + proximos +
      '<button class="btn ghost block" data-act="whats">' + ic('chat') + 'Falar sobre este pedido</button>';
  }

  function viewEntrar() {
    var corpo;
    if (login.passo === 1) {
      corpo = '<p>Digite o celular que você usou na compra. A gente manda um código pelo WhatsApp.</p>' +
        '<label class="campo"><span>Celular com WhatsApp</span><input type="tel" inputmode="numeric" data-bind="loginCel" value="' + esc(login.celular) + '" placeholder="(34) 90000-0000"></label>' +
        (login.erro ? '<p class="erro">' + login.erro + '</p>' : '') +
        '<button class="btn block" data-act="enviarCodigo">Receber código</button>' +
        '<p class="muted small mt">Para testar, use o celular da cliente de exemplo: <b>(34) 90000-0087</b>.</p>';
    } else {
      corpo = '<p>Mandamos um código de 6 números para <b>' + esc(login.celular) + '</b>.</p>' +
        '<label class="campo"><span>Código</span><input type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" data-bind="loginCod" value="' + esc(login.codigo) + '" placeholder="000000" class="codigo"></label>' +
        (login.erro ? '<p class="erro">' + login.erro + '</p>' : '') +
        '<button class="btn block" data-act="confirmarCodigo">Entrar</button>' +
        '<button class="link-btn" data-act="trocarCel">Usar outro número</button>' +
        '<p class="muted small">No protótipo, o código é <b>' + D.codigoTeste + '</b>.</p>';
    }
    return '<h1>Entrar</h1>' + corpo +
      '<p class="dica">' + ic('lock') + '<span>Este código é só para entrar no Meu Facilita. Nunca passe para ninguém códigos do gov.br, do banco ou do INSS.</span></p>';
  }

  function viewAjuda() {
    return '<h1>Ajuda</h1>' +
      '<section class="sec"><h2>Instalar o app no celular</h2>' + installCard() + '</section>' +
      '<section class="sec"><h2>Como funciona</h2>' + etapasResumo() + '</section>' +
      zeroSenha() +
      '<section class="sec"><h2>Perguntas comuns</h2>' +
      faq('Preciso contratar todas as etapas?', 'Não. Cada etapa é paga separada. Você contrata só a que precisa e pode parar depois de qualquer uma.') +
      faq('Vocês garantem que meu pedido vai ser aprovado?', 'Não. A gente orienta e ajuda você a fazer certo, mas quem decide é o órgão público.') +
      faq('Vocês vão saber minha senha?', 'Nunca. Você digita suas senhas e códigos. A gente só vê a tela quando você compartilha, e você pode parar quando quiser.') +
      faq('Atendem em casa?', 'Sim, na etapa "Fazer junto com você", na região de Uberaba. O deslocamento é cobrado à parte: ' + brl(D.desloc.fixo) + ' fixos mais ' + brl(D.desloc.porKm) + ' por km de ida e volta. Você vê o valor antes de pagar.') +
      faq('Como posso pagar?', 'Pix, cartão de débito ou cartão de crédito em até 6 vezes, com juros de 3% ao mês. O valor total aparece antes de você confirmar.') +
      '</section>' +
      '<section class="sec"><h2>O que a gente não faz</h2><ul class="lista-ic nao">' + D.limites.map(function (x) { return '<li>' + ic('x') + '<span>' + x + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="sec lado"><h2>Protótipo</h2><p class="muted">Veja como o atendente recebe e cuida dos pedidos.</p>' +
      '<a class="btn block" href="#/painel">' + ic('grid') + 'Ver o lado do atendente</a>' +
      '<button class="btn ghost block mt" data-act="verIntro">Ver a apresentação de novo</button>' +
      '<button class="btn ghost block mt" data-act="reset">' + ic('refresh') + 'Recomeçar o protótipo do zero</button></section>';
  }
  function faq(q, a) { return '<details class="faq"><summary>' + q + '</summary><p>' + a + '</p></details>'; }

  /* ---------------- painel do atendente ---------------- */
  var ORDEM_STATUS = ['fila', 'pausada', 'atendimento', 'agendada', 'entregue', 'encerrada'];
  function viewPainel() {
    var todas = S.ordens.filter(function (o) { return o.status !== 'aguardando'; });
    function conta(st) { return todas.filter(function (o) { return o.status === st; }).length; }
    var mes = new Date(); mes.setDate(1); mes.setHours(0, 0, 0, 0);
    var recebido = todas.filter(function (o) { return o.criadoEm >= mes.getTime(); }).reduce(function (s, o) { return s + o.pagamento.totalPago; }, 0);
    var filtros = [['abertas', 'Abertas'], ['fila', 'Na fila'], ['pausada', 'Falta algo'], ['atendimento', 'Em atendimento'], ['agendada', 'Agendados'], ['entregue', 'Entregues'], ['encerrada', 'Encerrados']];
    var lista = todas.filter(function (o) {
      if (filtro === 'abertas') return ['fila', 'pausada', 'atendimento', 'agendada'].indexOf(o.status) >= 0;
      return o.status === filtro;
    }).sort(function (a, b) {
      var d = ORDEM_STATUS.indexOf(a.status) - ORDEM_STATUS.indexOf(b.status);
      return d || a.criadoEm - b.criadoEm;
    });
    return '<h1>Ordens de atendimento</h1>' +
      '<div class="kpis">' +
      kpi(conta('fila'), 'Na fila', 'fila') + kpi(conta('pausada'), 'Falta algo do cliente', 'pausada') +
      kpi(conta('atendimento'), 'Em atendimento', 'atendimento') + kpi(conta('agendada'), 'Agendados', 'agendada') +
      '</div>' +
      '<div class="card receita"><span>Recebido este mês</span><strong>' + brl(recebido) + '</strong><small>Valores do protótipo</small></div>' +
      '<div class="filtros" role="group" aria-label="Filtrar ordens">' + filtros.map(function (f) {
        return '<button class="filtro' + (filtro === f[0] ? ' on' : '') + '" data-act="filtro" data-v="' + f[0] + '" aria-pressed="' + (filtro === f[0]) + '">' + f[1] + '</button>';
      }).join('') + '</div>' +
      (lista.length ? '<div class="linhas">' + lista.map(function (o) { return linhaOrdem(o, true); }).join('') + '</div>' : '<p class="vazio">Nenhuma ordem aqui.</p>');
  }
  function kpi(n, t, st) { return '<button class="kpi st-b-' + st + '" data-act="filtro" data-v="' + st + '"><strong>' + n + '</strong><span>' + t + '</span></button>'; }

  function viewPainelOrdem(id) {
    var o = ordem(id);
    if (!o) return naoAchou();
    var p = prod(o.produto), e = D.etapas[o.etapa], c = cliente(o.clienteId) || { nome: o.contato.nome, celular: o.contato.celular, mf: '—' };
    var acoes = '';
    if (o.status === 'fila' || o.status === 'agendada') acoes = '<button class="btn block" data-act="op" data-op="iniciar" data-id="' + o.id + '">Iniciar atendimento</button>';
    else if (o.status === 'atendimento') acoes = '<button class="btn block" data-act="entregarSheet" data-id="' + o.id + '">' + ic('file') + 'Registrar entrega</button>' +
      '<button class="btn ghost block mt" data-act="pausarSheet" data-id="' + o.id + '">' + ic('pause') + 'Pausar: falta algo do cliente</button>';
    else if (o.status === 'pausada') acoes = '<div class="card alerta-card">' + ic('alert') + '<div><strong>Esperando o cliente</strong><p>Falta: ' + esc(o.pendencia) + '</p></div></div>' +
      '<button class="btn block" data-act="op" data-op="retomar" data-id="' + o.id + '">Retomar atendimento</button>';
    else if (o.status === 'entregue') acoes = '<button class="btn block" data-act="op" data-op="encerrar" data-id="' + o.id + '">Encerrar ordem</button>' +
      '<button class="btn ghost block mt" data-act="abrirEntrega" data-id="' + o.id + '">Ver a entrega</button>';
    else acoes = '<p class="muted centro">Ordem encerrada. O cliente decide se quer contratar outra coisa.</p><button class="btn ghost block" data-act="abrirEntrega" data-id="' + o.id + '">Ver a entrega</button>';
    var lista = D.checklists[o.etapa];
    var feitos = lista.filter(function (_, i) { return o.checks[i]; }).length;
    var desl = o.modalidade === 'casa' ? '<div><dt>Deslocamento</dt><dd>' + brl(o.deslocamento) + ' (' + (o.km * 2) + ' km ida e volta)</dd></div>' : '';
    return '<div class="ctr-top"><span class="prod-ic sm">' + ic(p.icon) + '</span><div><strong>' + o.id + ' · ' + p.nome + '</strong><span>' + o.etapa + ' · ' + e.nome + '</span></div>' + chip(o.status) + '</div>' +
      '<div class="card perfil">' + ic('user') + '<div><strong>' + esc(c.nome) + '</strong><span>' + esc(c.celular) + ' · ' + c.mf + '</span></div>' +
      '<button class="icon-btn" data-act="whats" aria-label="Chamar no WhatsApp">' + ic('chat') + '</button></div>' +
      '<section class="sec"><h2>O que o cliente contou</h2><div class="card"><p><b>' + esc(o.triagem.resposta || '—') + '</b></p>' + (o.triagem.texto ? '<p class="muted">"' + esc(o.triagem.texto) + '"</p>' : '') + '</div></section>' +
      '<section class="sec"><h2>Pedido</h2><dl class="mini"><div><dt>Atendimento</dt><dd>' + nomeModalidade(o) + '</dd></div>' +
      (o.agenda ? '<div><dt>Quando</dt><dd>' + fmtDia(o.agenda.dia) + ', ' + o.agenda.periodo.toLowerCase() + '</dd></div>' : '') +
      '<div><dt>Etapa</dt><dd>' + brl(o.preco) + '</dd></div>' + desl +
      '<div><dt>Pago</dt><dd>' + brl(o.pagamento.totalPago) + ' · ' + nomeMetodo(o.pagamento) + ' · ' + ago(o.criadoEm) + '</dd></div>' +
      (o.consentimento ? '<div><dt>Compartilhar tela</dt><dd>Cliente aceitou em ' + dataHora(o.consentimento) + '</dd></div>' : '') + '</dl></section>' +
      (o.etapa === 'E3' ? zeroSenha() : '') +
      '<section class="sec"><h2>Roteiro da etapa <small class="muted">' + feitos + ' de ' + lista.length + '</small></h2><div class="checklist">' +
      lista.map(function (t, i) {
        return '<label class="check"><input type="checkbox" data-act-change="check" data-id="' + o.id + '" data-i="' + i + '"' + (o.checks[i] ? ' checked' : '') + '><span>' + t + '</span></label>';
      }).join('') + '</div></section>' +
      '<section class="sec">' + acoes + '</section>' +
      '<section class="sec"><h2>Histórico</h2><ul class="hist">' + o.historico.slice().reverse().map(function (h) {
        return '<li><time>' + dataHora(h.t) + '</time><span>' + esc(h.txt) + '</span></li>';
      }).join('') + '</ul></section>';
  }

  function viewAgenda() {
    var ag = S.ordens.filter(function (o) { return o.agenda && ['agendada', 'atendimento', 'pausada', 'fila'].indexOf(o.status) >= 0; })
      .sort(function (a, b) { return a.agenda.dia < b.agenda.dia ? -1 : a.agenda.dia > b.agenda.dia ? 1 : 0; });
    var km = kmCidade(calcCidade);
    return '<h1>Agenda</h1><p class="muted">Atendimentos com hora marcada: na central e na casa do cliente.</p>' +
      (ag.length ? '<div class="linhas">' + ag.map(function (o) {
        var p = prod(o.produto), c = cliente(o.clienteId), f = fmtDiaCurto(o.agenda.dia);
        return '<a class="linha" href="#/painel/ordem/' + o.id + '"><span class="data-box"><b>' + f.w + '</b>' + f.d + '</span><span class="linha-txt"><strong>' + esc(c ? c.nome : '') + '</strong>' +
          '<span>' + p.nome + ' · ' + o.etapa + ' · ' + o.agenda.periodo + '</span><small>' + nomeModalidade(o) + (o.modalidade === 'casa' ? ' · deslocamento ' + brl(o.deslocamento) : '') + '</small></span>' +
          '<span class="linha-fim">' + ic('chev') + '</span></a>';
      }).join('') + '</div>' : '<p class="vazio">Nada agendado.</p>') +
      '<section class="sec"><h2>Calculadora de deslocamento</h2><p class="muted">' + brl(D.desloc.fixo) + ' fixos + ' + brl(D.desloc.porKm) + ' por km rodado (ida e volta).</p>' +
      selectCidade('calcCidade', calcCidade) + blocoDesloc(km, calcCidade) + '</section>';
  }

  function naoAchou() { return '<h1>Página não encontrada</h1><a class="btn block" href="#/">Voltar ao início</a>'; }

  /* ---------------- cabeçalho, menu, apresentação ---------------- */
  function renderTop(o) {
    var voltar = o.tab ? '' : '<button class="icon-btn" data-act="voltar" aria-label="Voltar">' + ic('back') + '</button>';
    topEl.innerHTML = '<div class="top-in">' + voltar +
      '<a class="brand" href="' + (o.painel ? '#/painel' : '#/') + '"><img src="icons/logo-mark.svg" alt="" width="30" height="30"><span>Meu Facilita</span></a>' +
      '<button class="icon-btn fonte' + (S.fonte ? ' on' : '') + '" data-act="fonte" aria-pressed="' + S.fonte + '" aria-label="Letras maiores">A<sup>+</sup></button></div>' +
      '<button class="proto-strip" data-act="sobreProto">' + (o.painel ? 'Lado do atendente · protótipo para teste' : 'Protótipo para teste · nada aqui é cobrado') + '</button>';
  }
  function renderNav(o) {
    var itens = o.painel ?
      [['#/painel', 'ordens', 'grid', 'Ordens'], ['#/painel/agenda', 'agenda', 'calendar', 'Agenda'], ['#/ajuda', 'sair', 'logout', 'Sair do painel']] :
      [['#/', 'inicio', 'home', 'Início'], ['#/pedidos', 'pedidos', 'list', 'Meus pedidos'], ['#/ajuda', 'ajuda', 'help', 'Ajuda']];
    navEl.innerHTML = itens.map(function (x) {
      var on = o.tab === x[1];
      return '<a href="' + x[0] + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + ic(x[2]) + '<span>' + x[3] + '</span></a>';
    }).join('');
  }
  function renderIntro() {
    if (S.intro) { overlayEl.innerHTML = ''; document.body.classList.remove('travado'); return; }
    document.body.classList.add('travado');
    var slides = [
      '<img class="intro-logo" src="icons/logo-mark.svg" alt="" width="120" height="120"><p class="intro-nome">Meu Facilita</p>' +
      '<h1>Protótipo do aplicativo</h1><p>Isto é uma simulação para mostrar como o app vai funcionar. Pode tocar em tudo: <b>nada é cobrado</b> e nenhum dado sai deste celular.</p>',
      '<h1>Como funciona</h1><ol class="passos grandes"><li>A pessoa escolhe o serviço: INSS, Gov.br, Receita…</li><li>Escolhe só a etapa que precisa: orientação, documentos, fazer junto ou exigência.</li><li>Paga aquela etapa por Pix ou cartão.</li><li>É atendida pelo WhatsApp, na central ou em casa.</li></ol>',
      '<h1>Os dois lados do app</h1><div class="lados"><div class="card"><span class="prod-ic">' + ic('user') + '</span><strong>Cliente</strong><p>Escolhe, paga e acompanha o pedido. Recebe a entrega no app.</p></div>' +
      '<div class="card"><span class="prod-ic">' + ic('grid') + '</span><strong>Atendente</strong><p>Vê as ordens, segue o roteiro, pausa quando falta algo e registra a entrega.</p></div></div>' +
      '<p class="muted">O lado do atendente fica em <b>Ajuda › Ver o lado do atendente</b>.</p>',
      '<h1>Coloque na tela do celular</h1>' + installCard()
    ];
    var ult = introPasso === slides.length - 1;
    overlayEl.innerHTML = '<div class="intro" role="dialog" aria-modal="true" aria-label="Apresentação do protótipo"><div class="intro-in">' +
      '<div class="intro-corpo">' + slides[introPasso] + '</div>' +
      '<div class="pontos">' + slides.map(function (_, i) { return '<i class="' + (i === introPasso ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="acoes">' + (ult ? '' : '<button class="btn ghost" data-act="introFim">Pular</button>') +
      '<button class="btn grow" data-act="' + (ult ? 'introFim' : 'introProx') + '">' + (ult ? 'Começar' : 'Próximo') + '</button></div></div></div>';
  }

  /* ---------------- roteador ---------------- */
  var ROTAS = [
    [/^$/, viewHome, { tab: 'inicio' }],
    [/^produto\/(\w+)$/, viewProduto, {}],
    [/^contratar\/(\w+)\/(E[1-4])$/, viewContratar, {}],
    [/^pagar\/([\w-]+)$/, viewPagar, {}],
    [/^confirmado\/([\w-]+)$/, viewConfirmado, {}],
    [/^pedidos$/, viewPedidos, { tab: 'pedidos' }],
    [/^pedido\/([\w-]+)$/, viewPedido, {}],
    [/^entrar$/, viewEntrar, {}],
    [/^ajuda$/, viewAjuda, { tab: 'ajuda' }],
    [/^painel$/, viewPainel, { tab: 'ordens', painel: true }],
    [/^painel\/agenda$/, viewAgenda, { tab: 'agenda', painel: true }],
    [/^painel\/ordem\/([\w-]+)$/, viewPainelOrdem, { painel: true }]
  ];
  var ultimaRota = null;
  function render(manterScroll) {
    var path = location.hash.replace(/^#\/?/, '');
    var hit = null, m = null;
    for (var i = 0; i < ROTAS.length; i++) { m = path.match(ROTAS[i][0]); if (m) { hit = ROTAS[i]; break; } }
    if (!hit) { location.replace('#/'); return; }
    var y = window.scrollY;
    var opts = hit[2];
    document.body.classList.toggle('modo-painel', !!opts.painel);
    renderTop(opts);
    renderNav(opts);
    app.innerHTML = hit[1].apply(null, m.slice(1));
    if (manterScroll && ultimaRota === path) window.scrollTo(0, y); else window.scrollTo(0, 0);
    ultimaRota = path;
    renderIntro();
  }
  function rerender() { render(true); }
  function ir(h) { if (location.hash === h) render(); else location.hash = h; }

  /* ---------------- avisos e janelas ---------------- */
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 3200);
  }
  function sheet(html) {
    overlayEl.innerHTML = '<div class="ov" data-act="fecharFundo"><div class="sheet" role="dialog" aria-modal="true">' +
      '<button class="icon-btn fechar" data-act="fechar" aria-label="Fechar">' + ic('x') + '</button>' + html + '</div></div>';
    document.body.classList.add('travado');
  }
  function fecharSheet() { overlayEl.innerHTML = ''; document.body.classList.remove('travado'); renderIntro(); }

  /* ---------------- ações ---------------- */
  function validarPasso(d) {
    var p = prod(d.pid);
    if (d.passo === 2 && !d.resposta) return 'Escolha uma das opções.';
    if (d.passo === 3 && d.modalidade !== 'remoto' && !d.dia) return 'Escolha o dia do atendimento.';
    if (d.passo === 4 && !sessaoCliente()) {
      if (d.nome.trim().length < 3) return 'Digite seu nome.';
      if (digitos(d.celular).length < 10) return 'Digite o celular com DDD.';
    }
    if (d.passo === 5) {
      if (!d.aceite) return 'Marque que você aceita os termos desta etapa.';
      if (d.eid === 'E3' && d.modalidade === 'remoto' && !d.aceiteTela) return 'Marque que aceita compartilhar a tela.';
    }
    return p ? '' : 'Serviço não encontrado.';
  }
  function criarOrdem(d) {
    var v = valoresDraft(d);
    var n = d.metodo === 'credito' ? d.parcelas : 1;
    var vp = d.metodo === 'credito' ? parcela(v.total, n) : v.total;
    var o = {
      id: 'OA-' + (S.seq.ordem++), clienteId: S.sessao || null, contato: { nome: d.nome.trim(), celular: d.celular },
      produto: d.pid, etapa: d.eid, modalidade: d.modalidade, cidade: d.modalidade === 'casa' ? d.cidade : '',
      km: v.km, deslocamento: v.des, preco: v.preco, total: v.total,
      pagamento: { metodo: d.metodo, parcelas: n, valorParcela: vp, totalPago: Math.round(vp * n * 100) / 100 },
      status: 'aguardando', triagem: { resposta: d.resposta, texto: d.texto.trim() },
      agenda: d.modalidade !== 'remoto' ? { dia: d.dia, periodo: d.periodo } : null,
      consentimento: d.eid === 'E3' && d.modalidade === 'remoto' ? Date.now() : null,
      checks: {}, historico: [{ t: Date.now(), txt: 'Pedido criado. Esperando o pagamento.' }], criadoEm: Date.now(), entregaEm: null
    };
    S.ordens.push(o);
    save();
    return o;
  }
  function confirmarPagamento(o) {
    var novo = false;
    if (!o.clienteId) {
      var c = S.clientes.find(function (x) { return digitos(x.celular) === digitos(o.contato.celular); });
      if (!c) {
        c = { id: 'c' + Date.now(), nome: o.contato.nome, celular: o.contato.celular, mf: 'MF-' + String(S.seq.mf++).padStart(6, '0') };
        S.clientes.push(c);
        novo = true;
      }
      o.clienteId = c.id;
      S.sessao = c.id;
    }
    o.novoCadastro = novo;
    o.status = o.agenda ? 'agendada' : 'fila';
    o.criadoEm = Date.now();
    o.historico.push({ t: Date.now(), txt: 'Pagamento confirmado (' + nomeMetodo(o.pagamento) + ').' });
    if (o.agenda) o.historico.push({ t: Date.now(), txt: 'Atendimento marcado para ' + fmtDia(o.agenda.dia) + ', ' + o.agenda.periodo.toLowerCase() + '.' });
    if (o.consentimento) o.historico.push({ t: Date.now(), txt: 'Cliente aceitou compartilhar a tela durante o atendimento.' });
    draft = null;
    save();
  }
  function hist(o, txt) { o.historico.push({ t: Date.now(), txt: txt }); }

  var ACOES = {
    voltar: function () {
      var path = location.hash.replace(/^#\/?/, '');
      if (/^contratar\//.test(path) && draft && draft.passo > 1) { draft.passo--; render(); return; }
      if (/^entrar$/.test(path) && login.passo === 2) { login.passo = 1; login.erro = ''; render(); return; }
      if (/^painel\/ordem\//.test(path)) { ir('#/painel'); return; }
      if (/^(pedido|confirmado)\//.test(path)) { ir('#/pedidos'); return; }
      if (/^pagar\//.test(path)) { history.back(); return; }
      if (history.length > 1) history.back(); else ir('#/');
    },
    voltarPasso: function () { if (draft && draft.passo > 1) { draft.passo--; render(); } },
    avancar: function () {
      var d = draft;
      if (!d) return;
      var erro = validarPasso(d);
      if (erro) { toast(erro); return; }
      if (d.passo < 5) { d.passo++; render(); return; }
      var o = criarOrdem(d);
      ir('#/pagar/' + o.id);
    },
    simularPgto: function (el) {
      var o = ordem(el.dataset.id);
      if (!o || o.status !== 'aguardando') return;
      confirmarPagamento(o);
      ir('#/confirmado/' + o.id);
    },
    copiarPix: function () {
      var txt = 'PROTOTIPO-MEU-FACILITA-SEM-VALOR';
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(function () {});
      toast('Código copiado. (É só de demonstração, não paga nada.)');
    },
    whats: function () { toast('No app de verdade, isto abre a conversa com o Meu Facilita no WhatsApp.'); },
    fonte: function () { S.fonte = !S.fonte; save(); aplicarFonte(); rerender(); },
    fecharBanner: function () { S.banner = false; save(); rerender(); },
    demoLogin: function () { S.sessao = 'c1'; save(); toast('Você entrou como Maria Aparecida, cliente de exemplo.'); render(); },
    sair: function () { S.sessao = null; draft = null; save(); ir('#/'); },
    enviarCodigo: function () {
      if (digitos(login.celular).length < 10) { login.erro = 'Digite o celular com DDD.'; render(); return; }
      login.passo = 2; login.erro = ''; login.codigo = '';
      toast('Código enviado pelo WhatsApp. (No protótipo: ' + D.codigoTeste + ')');
      render();
    },
    trocarCel: function () { login.passo = 1; login.erro = ''; render(); },
    confirmarCodigo: function () {
      if (login.codigo !== D.codigoTeste) { login.erro = 'Código errado. No protótipo, use ' + D.codigoTeste + '.'; render(); return; }
      var c = S.clientes.find(function (x) { return digitos(x.celular) === digitos(login.celular); });
      if (!c) { login.passo = 1; login.erro = 'Não achamos cadastro com esse número. O cadastro é criado na primeira compra.'; render(); return; }
      S.sessao = c.id; save();
      login = { passo: 1, celular: '', codigo: '', erro: '' };
      toast('Bem-vindo(a), ' + primeiroNome(c.nome) + '!');
      ir('#/pedidos');
    },
    enviarPendencia: function (el) {
      var o = ordem(el.dataset.id);
      if (!o) return;
      hist(o, 'Cliente enviou: ' + o.pendencia + '.');
      hist(o, 'Atendimento retomado.');
      o.pendencia = null; o.status = 'atendimento'; save();
      toast('Recebido! Seu pedido voltou para atendimento.');
      rerender();
    },
    abrirEntrega: function (el) { var o = ordem(el.dataset.id); if (o) sheet(docEntrega(o)); },
    fechar: fecharSheet,
    fecharFundo: function (el, ev) { if (ev.target === el) fecharSheet(); },
    sobreProto: function () {
      sheet('<h2>Sobre este protótipo</h2><p>É uma simulação para mostrar como o Meu Facilita vai funcionar, baseada no planejamento de 03/12/2026.</p>' +
        '<ul class="lista-ic ok"><li>' + ic('check') + '<span>Nada é cobrado. O Pix e o cartão são de mentira.</span></li>' +
        '<li>' + ic('check') + '<span>Os dados ficam só neste celular.</span></li>' +
        '<li>' + ic('check') + '<span>Os preços, menos a triagem, são exemplos: ainda não foram decididos.</span></li>' +
        '<li>' + ic('check') + '<span>As pessoas dos pedidos de exemplo são inventadas.</span></li></ul>' +
        '<p><b>Experimente:</b> contrate uma triagem do Meu INSS, depois vá em <b>Ajuda › Ver o lado do atendente</b> e cuide do seu próprio pedido.</p>');
    },
    instalar: function () {
      if (!deferredPrompt) { toast('Use o menu do navegador para instalar.'); return; }
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; rerender(); });
    },
    reset: function () {
      if (!window.confirm('Apagar tudo o que foi feito no protótipo e começar de novo?')) return;
      try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
      S = seed(); draft = null; busca = ''; filtro = 'abertas'; introPasso = 0; save();
      aplicarFonte();
      ir('#/');
    },
    verIntro: function () { S.intro = false; introPasso = 0; save(); renderIntro(); },
    introProx: function () { introPasso++; renderIntro(); },
    introFim: function () { S.intro = true; save(); renderIntro(); },
    filtro: function (el) { filtro = el.dataset.v; if (location.hash !== '#/painel') ir('#/painel'); else rerender(); },
    op: function (el) {
      var o = ordem(el.dataset.id);
      if (!o) return;
      var op = el.dataset.op;
      if (op === 'iniciar') { o.status = 'atendimento'; hist(o, 'Atendimento iniciado.'); toast('Atendimento iniciado.'); }
      if (op === 'retomar') { o.status = 'atendimento'; o.pendencia = null; hist(o, 'Atendimento retomado.'); }
      if (op === 'encerrar') { o.status = 'encerrada'; hist(o, 'Pedido encerrado.'); toast('Ordem encerrada.'); }
      save(); rerender();
    },
    pausarSheet: function (el) {
      var id = el.dataset.id;
      var motivos = ['Foto do RG ou CNH (frente e verso)', 'Comprovante de endereço', 'Informação que só o cliente sabe', 'Laudo ou documento médico'];
      sheet('<h2>O que está faltando?</h2><p class="muted">O cliente recebe o aviso no app e no WhatsApp. A ordem fica pausada até chegar.</p><div class="opts">' +
        motivos.map(function (m, i) { return '<label class="opt"><input type="radio" name="motivo" value="' + esc(m) + '"' + (i === 0 ? ' checked' : '') + '><span class="opt-txt"><strong>' + m + '</strong></span></label>'; }).join('') +
        '</div><button class="btn block" data-act="pausar" data-id="' + id + '">' + ic('pause') + 'Pausar e avisar o cliente</button>');
    },
    pausar: function (el) {
      var o = ordem(el.dataset.id);
      var sel = overlayEl.querySelector('input[name=motivo]:checked');
      if (!o || !sel) return;
      o.status = 'pausada'; o.pendencia = sel.value; hist(o, 'Pausado. Falta: ' + sel.value + '.');
      save(); fecharSheet(); toast('Ordem pausada. Cliente avisado.'); rerender();
    },
    entregarSheet: function (el) {
      var o = ordem(el.dataset.id);
      if (!o) return;
      var falta = D.checklists[o.etapa].length - D.checklists[o.etapa].filter(function (_, i) { return o.checks[i]; }).length;
      sheet('<h2>Registrar entrega</h2>' + (falta ? '<p class="erro">Ainda faltam ' + falta + ' itens do roteiro. Dá para entregar mesmo assim, mas confira antes.</p>' : '<p class="muted">Roteiro completo.</p>') +
        '<p>O cliente vai ver isto em "Meus pedidos":</p>' + docEntrega(o) +
        '<button class="btn block mt" data-act="entregar" data-id="' + o.id + '">' + ic('check') + 'Confirmar entrega</button>');
    },
    entregar: function (el) {
      var o = ordem(el.dataset.id);
      if (!o) return;
      o.status = 'entregue'; o.entregaEm = Date.now(); hist(o, 'Entrega registrada.');
      save(); fecharSheet(); toast('Entrega registrada. O cliente já pode ver.'); rerender();
    }
  };

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act]');
    if (!el) return;
    var f = ACOES[el.dataset.act];
    if (f) f(el, ev);
  });

  function aplicarBind(el) {
    var b = el.dataset.bind;
    if (!b) return false;
    if (b === 'busca') { busca = el.value; var l = document.getElementById('lista-produtos'); if (l) l.innerHTML = listaProdutos(); return false; }
    if (b === 'loginCel') { el.value = mascaraCel(el.value); login.celular = el.value; return false; }
    if (b === 'loginCod') { el.value = digitos(el.value).slice(0, 6); login.codigo = el.value; return false; }
    if (b === 'calcCidade') { calcCidade = el.value; return true; }
    if (!draft) return false;
    if (b === 'celular') { el.value = mascaraCel(el.value); draft.celular = el.value; return false; }
    if (b === 'nome' || b === 'texto') { draft[b] = el.value; return false; }
    if (b === 'aceite' || b === 'aceiteTela') { draft[b] = el.checked; return false; }
    if (b === 'parcelas') { draft.parcelas = parseInt(el.value, 10) || 1; return true; }
    if (b === 'metodo') { draft.metodo = el.value; if (el.value !== 'credito') draft.parcelas = 1; return true; }
    draft[b] = el.value;
    return true;
  }
  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (el.type === 'radio' || el.type === 'checkbox' || el.tagName === 'SELECT') return;
    aplicarBind(el);
  });
  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.dataset.actChange === 'check') {
      var o = ordem(el.dataset.id);
      if (o) { o.checks[el.dataset.i] = el.checked; save(); rerender(); }
      return;
    }
    if (el.type === 'radio' || el.type === 'checkbox' || el.tagName === 'SELECT') {
      if (aplicarBind(el)) rerender();
    }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && overlayEl.querySelector('.ov')) fecharSheet();
  });

  function aplicarFonte() { document.documentElement.classList.toggle('fonte-grande', !!S.fonte); }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredPrompt = e; rerender(); });
  window.addEventListener('appinstalled', function () { deferredPrompt = null; toast('App instalado!'); rerender(); });
  window.addEventListener('hashchange', function () { render(); });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  aplicarFonte();
  save();
  render();
})();
