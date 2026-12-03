/* Capital Compliance — comportamento do protótipo.
   Cabeçalho e rodapé são montados aqui para não repetir o HTML em cada página.
   Na implementação final, use o sistema de templates do CMS/framework escolhido. */
(function () {
  "use strict";
  // Impede que o site seja exibido dentro de outro site (clickjacking).
  // O GitHub Pages não permite o cabeçalho X-Frame-Options, então a proteção é feita aqui.
  if (window.top !== window.self) {
    try { window.top.location.replace(window.self.location.href); }
    catch (e) { document.documentElement.style.display = "none"; }
    return;
  }
  var C = window.CC_CONFIG;

  // Medição de visitas (Cloudflare Web Analytics): sem cookies e sem dados pessoais.
  // Só liga com o token preenchido em config.js e fora do computador local.
  var token = C.analytics && C.analytics.cloudflareToken;
  if (token && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    var cf = document.createElement("script");
    cf.defer = true;
    cf.src = "https://static.cloudflareinsights.com/beacon.min.js";
    cf.setAttribute("data-cf-beacon", JSON.stringify({ token: token }));
    document.head.appendChild(cf);
  }

  var pagina = document.body.getAttribute("data-pagina") || "inicio";
  var CONF = "";

  // Código de origem no fim da mensagem: a equipe vê de qual página o contato veio
  // e consegue contar, por mês, quantas conversas cada página gerou (sem ferramenta de rastreio).
  function origem() { return "[site: " + pagina + "]"; }
  window.CC_origem = origem;
  function waLink(linha, msg) {
    var l = C.whatsapp.linhas[linha || C.whatsapp.principal];
    var texto = (msg || "Olá, vim pelo site da Capital Account e gostaria de conversar.") + "\n\n" + origem();
    return "https://wa.me/" + l.numero + "?text=" + encodeURIComponent(texto);
  }

  /* ---------- Barra do protótipo e modo revisão ----------
     Desligados por padrão. Para revisar, abra qualquer página com ?revisao=1 no endereço:
     aparecem a barra amarela e as marcas de pendência. */
  var pedirRevisao = /(^|[?&])revisao=1(&|$)/.test(location.search.slice(1));
  var revisao = pedirRevisao;
  document.body.classList.toggle("modo-revisao", revisao);
  if (pedirRevisao) {
  var barra = document.createElement("div");
  barra.className = "barra-prototipo";
  barra.setAttribute("role", "region");
  barra.setAttribute("aria-label", "Controles do protótipo");
  barra.innerHTML =
    '<div class="wrap"><span><b>Protótipo para avaliação.</b> Não é o site publicado. ' +
    'Formulário sem envio conectado; contatos copiados do site atual, a confirmar. ' +
    "</span>" +
    '<label for="alternar-revisao"><input type="checkbox" id="alternar-revisao"' + (revisao ? " checked" : "") +
    '> Mostrar pendências de revisão</label></div>';
  document.body.insertBefore(barra, document.body.firstChild);
  barra.querySelector("#alternar-revisao").addEventListener("change", function (ev) {
    document.body.classList.toggle("modo-revisao", ev.target.checked);
  });
  }

  /* ---------- Cabeçalho ---------- */
  var links = [
    ["servicos.html", "Serviços", "servicos"],
    ["index.html#como-funciona", "Como funciona", ""],
    ["index.html#perguntas", "Perguntas", ""],
    ["index.html#contato", "Contato", ""]
  ];
  // Lista de serviços do menu, em ordem alfabética (só a parte contábil).
  // Serviços ainda sem página própria (4º item = mensagem) abrem o WhatsApp com o assunto preenchido.
  var servicos = [
    ["abrir-empresa.html", "Abertura de empresa", "abrir-empresa"],
    ["", "Acompanhamento RT", "", "Olá, vim pelo site da Capital Account e quero saber sobre o acompanhamento da reforma tributária."],
    ["auditoria-contabil.html", "Auditoria contábil", "auditoria-contabil"],
    ["", "Benefícios tributários", "", "Olá, vim pelo site da Capital Account e quero saber sobre benefícios tributários."],
    ["", "Consultoria financeira", "", "Olá, vim pelo site da Capital Account e quero saber sobre consultoria financeira."],
    ["contabilidade-mensal.html", "Contabilidade construtiva", "contabilidade-mensal"],
    ["contabilidade-mensal.html#folha", "Folha de pagamento", ""],
    ["pericia-contabil.html", "Perícia contábil", "pericia-contabil"],
    ["", "Planejamento tributário", "", "Olá, vim pelo site da Capital Account e quero saber sobre planejamento tributário."],
    ["recuperacao-tributaria.html", "Recuperação tributária", "recuperacao-tributaria"]
  ];
  var emServico = servicos.some(function (s) { return s[2] && s[2] === pagina; });
  function subLista() {
    return servicos.map(function (s) {
      if (s[3]) return '<li><a data-wa data-wa-msg="' + s[3] + '" href="#">' + s[1] + "</a></li>";
      return '<li><a href="' + s[0] + '"' + (s[2] && s[2] === pagina ? ' aria-current="page"' : "") + ">" + s[1] + "</a></li>";
    }).join("");
  }
  var seta = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function itens(movel) {
    return links.map(function (l, i) {
      var atual = (l[2] && (pagina === l[2] || (i === 0 && emServico))) ? ' aria-current="page"' : "";
      var a = '<a href="' + l[0] + '"' + atual + ">" + l[1] + "</a>";
      if (i !== 0) return "<li>" + a + "</li>";
      if (movel) return '<li class="tem-sub-movel">' + a + '<ul class="sub-movel">' + subLista() + "</ul></li>";
      return '<li class="tem-sub">' + a +
        '<button class="sub-btn" type="button" aria-expanded="false" aria-controls="sub-servicos" aria-label="Mostrar a lista de serviços">' + seta + "</button>" +
        '<div class="sub-menu" id="sub-servicos"><ul>' + subLista() + '</ul><a class="sub-todos" href="servicos.html">Todos os serviços →</a></div></li>';
    }).join("");
  }
  var principal = C.whatsapp.linhas[C.whatsapp.principal];
  var topo = document.querySelector("[data-inc=topo]");
  if (topo) {
    topo.outerHTML =
      '<header class="topo" id="topo"><div class="wrap">' +
      '<a class="logo logo-img" href="index.html"><img src="assets/logo-colorido.png" alt="Capital Compliance, página inicial" width="1024" height="355"></a>' +
      '<nav class="nav" aria-label="Principal"><ul>' + itens() + "</ul>" +
      '<a class="btn btn-secundario" href="proposta.html">Solicitar proposta</a></nav>' +
      '<div class="menu-movel-acoes">' +
      '<a class="btn btn-secundario" href="proposta.html">Proposta</a>' +
      '<button class="btn btn-principal" type="button" id="botao-menu" aria-expanded="false" aria-controls="painel-menu">Menu</button>' +
      "</div></div></header>" +
      '<div class="painel-menu" id="painel-menu" role="dialog" aria-modal="true" aria-label="Menu" inert>' +
      '<div class="wrap"><ul>' + itens(true) + '<li><a href="proposta.html">Solicitar proposta</a></li></ul>' +
      '<a class="btn btn-principal" data-wa href="#">Falar pelo WhatsApp</a>' +
      '<div class="contatos-menu legenda"><span>Contabilidade · ' + C.whatsapp.linhas.contabilidade.exibicao + "</span></div>" +
      '<button class="btn btn-secundario" type="button" id="fechar-menu">Fechar menu</button></div></div>';
  }

  /* ---------- Rodapé ---------- */
  var rodape = document.querySelector("[data-inc=rodape]");
  if (rodape) {
    rodape.outerHTML =
      '<footer class="rodape escuro"><div class="wrap"><div class="rodape-colunas">' +
      '<div><a class="logo logo-img logo-rodape" href="index.html"><img src="assets/logo-branco.png" alt="Capital Compliance, página inicial" width="1024" height="355"></a>' +
      "<p>Contabilidade para a sua empresa, em Vila Velha/ES.</p></div>" +
      '<div><h2>Serviços</h2><ul><li><a href="contabilidade-mensal.html">Contabilidade construtiva</a></li><li><a href="abrir-empresa.html">Abertura de empresa</a></li><li><a href="recuperacao-tributaria.html">Recuperação tributária</a></li>' +
      '<li><a class="rodape-mais" href="servicos.html">Todos os serviços →</a></li></ul></div>' +
      '<div><h2>WhatsApp</h2><ul class="rodape-contatos">' +
      '<li><span>Contabilidade</span><a data-wa data-wa-linha="contabilidade" href="#">' + C.whatsapp.linhas.contabilidade.exibicao + "</a></li>" +
      '<li><span>E-mail</span><span class="rodape-email">' + C.email + "</span></li></ul></div>" +
      '<div><h2>Endereço</h2><p>' + C.endereco.linha1 + "<br>" + C.endereco.linha2 + '</p><p style="margin-top:8px"><a href="' + C.endereco.mapa + '" target="_blank" rel="noopener">Abrir no mapa →</a></p></div>' +
      "</div>" +
      '<div class="rodape-base"><span>© 2026 Capital Compliance · <a href="privacidade.html">Privacidade e dados pessoais</a></span>' + "</div></div></footer>";
  }

  /* ---------- Links de WhatsApp a partir da configuração ---------- */
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = waLink(a.getAttribute("data-wa-linha"), a.getAttribute("data-wa-msg"));
    a.target = "_blank";
    a.rel = "noopener";
  });
  document.querySelectorAll("[data-contato]").forEach(function (el) {
    var k = el.getAttribute("data-contato");
    if (k === "email") el.textContent = C.email;
    if (C.whatsapp.linhas[k]) el.textContent = C.whatsapp.linhas[k].exibicao;
  });
  void principal;

  /* ---------- Submenu de serviços: abre ao passar o mouse, no clique da seta ou pelo teclado ---------- */
  var sub = document.querySelector(".tem-sub");
  if (sub) {
    var subBtn = sub.querySelector(".sub-btn");
    var abrirSub = function (abrir) { sub.classList.toggle("aberto", abrir); subBtn.setAttribute("aria-expanded", abrir ? "true" : "false"); };
    subBtn.addEventListener("click", function () { abrirSub(!sub.classList.contains("aberto")); });
    sub.addEventListener("mouseenter", function () { abrirSub(true); });
    sub.addEventListener("mouseleave", function () { abrirSub(false); });
    sub.addEventListener("focusout", function (e) { if (!sub.contains(e.relatedTarget)) abrirSub(false); });
    sub.addEventListener("keydown", function (e) { if (e.key === "Escape" && sub.classList.contains("aberto")) { abrirSub(false); subBtn.focus(); } });
  }

  /* ---------- Cabeçalho compacto ao rolar (88 → 64px) ---------- */
  var header = document.getElementById("topo");
  if (header) {
    var compacto = false;
    var verificar = function () {
      // Dois limites (encolhe depois de 48px, volta só abaixo de 8px): ao encolher, a página sobe 24px
      // e o navegador corrige a rolagem; com um limite só, o topo ficava encolhendo e voltando sem parar.
      var y = window.scrollY;
      var c = compacto ? y > 8 : y > 48;
      if (c !== compacto) { compacto = c; header.classList.toggle("compacto", c); }
    };
    window.addEventListener("scroll", verificar, { passive: true });
    verificar();
  }

  /* ---------- Menu móvel: abre, prende o foco, Esc fecha, devolve o foco ---------- */
  var botaoMenu = document.getElementById("botao-menu");
  var painel = document.getElementById("painel-menu");
  function focaveis() {
    return Array.prototype.slice.call(painel.querySelectorAll("a[href], button:not([disabled])"));
  }
  function abrirMenu() {
    // o painel começa logo abaixo do cabeçalho, onde quer que ele esteja
    var h = document.getElementById("topo"); if (h) painel.style.top = Math.max(0, h.getBoundingClientRect().bottom) + "px";
    painel.removeAttribute("inert");
    painel.classList.add("aberto");
    document.body.classList.add("menu-aberto");
    botaoMenu.setAttribute("aria-expanded", "true");
    botaoMenu.textContent = "Fechar";
    var f = focaveis(); if (f[0]) f[0].focus();
  }
  function fecharMenu(devolverFoco) {
    painel.classList.remove("aberto");
    painel.setAttribute("inert", "");
    document.body.classList.remove("menu-aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
    botaoMenu.textContent = "Menu";
    if (devolverFoco) botaoMenu.focus();
  }
  if (botaoMenu && painel) {
    botaoMenu.addEventListener("click", function () {
      if (botaoMenu.getAttribute("aria-expanded") === "true") fecharMenu(true); else abrirMenu();
    });
    document.getElementById("fechar-menu").addEventListener("click", function () { fecharMenu(true); });
    painel.addEventListener("click", function (ev) {
      if (ev.target.closest("a[href*='#']") || ev.target.closest("a[href$='.html']")) fecharMenu(false);
    });
    document.addEventListener("keydown", function (ev) {
      if (!painel.classList.contains("aberto")) return;
      if (ev.key === "Escape") { ev.preventDefault(); fecharMenu(true); return; }
      if (ev.key === "Tab") {
        var f = focaveis().concat([botaoMenu]);
        var i = f.indexOf(document.activeElement);
        if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); }
        else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
      }
    });
    window.matchMedia("(min-width: 1024px)").addEventListener("change", function (m) { if (m.matches) fecharMenu(false); });
  }

  /* ---------- Detalhes que expandem junto ao título (serviços e perguntas) ---------- */
  document.querySelectorAll("[data-expande]").forEach(function (btn) {
    var alvo = document.getElementById(btn.getAttribute("aria-controls"));
    if (!alvo) return;
    alvo.setAttribute("inert", "");
    btn.addEventListener("click", function () {
      var aberto = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!aberto));
      alvo.classList.toggle("aberto", !aberto);
      if (aberto) alvo.setAttribute("inert", ""); else alvo.removeAttribute("inert");
      var s = btn.querySelector(".sinal"); if (s && !s.classList.contains("cruz")) s.textContent = aberto ? "+" : "−";
      var t = btn.querySelector(".texto-botao");
      if (t) t.textContent = aberto ? t.getAttribute("data-fechado") : t.getAttribute("data-aberto");
    });
  });

  /* ---------- Formulário de proposta ---------- */
  var form = document.getElementById("form-proposta");
  if (!form) return;

  var params = new URLSearchParams(location.search);
  var assunto = document.getElementById("assunto");
  if (params.get("servico") && assunto) {
    var op = assunto.querySelector('option[value="' + params.get("servico") + '"]');
    if (op) assunto.value = op.value;
  }

  var radios = form.querySelectorAll("input[name=retorno]");
  var rotuloContato = document.getElementById("rotulo-contato");
  var dicaContato = document.getElementById("dica-contato");
  var contato = document.getElementById("contato");
  function ajustarContato() {
    var email = form.querySelector("input[name=retorno]:checked").value === "email";
    rotuloContato.textContent = email ? "Seu e-mail" : "Seu WhatsApp com DDD";
    dicaContato.textContent = email ? "Usaremos só para responder a este pedido." : "Só números, com DDD. Usaremos só para responder a este pedido.";
    contato.type = email ? "email" : "tel";
    contato.autocomplete = email ? "email" : "tel-national";
    contato.inputMode = email ? "email" : "tel";
    limparErro(contato);
  }
  radios.forEach(function (r) { r.addEventListener("change", ajustarContato); });

  // Sem destino de envio configurado, o pedido segue pelo WhatsApp: o site monta a mensagem
  // e a pessoa só toca em enviar. Os campos de canal e contato saem, porque o WhatsApp já identifica quem escreve.
  var modoWa = !C.formEndpoint;
  if (modoWa) {
    form.querySelectorAll("[data-so-envio]").forEach(function (el) { el.hidden = true; });
    document.querySelectorAll("[data-texto-wa]").forEach(function (el) { el.textContent = el.getAttribute("data-texto-wa"); });
    document.getElementById("enviar").textContent = "Continuar no WhatsApp";
  }

  function erroDe(campo) { return document.getElementById(campo.id + "-erro"); }
  function marcarErro(campo, msg) {
    campo.setAttribute("aria-invalid", "true");
    var e = erroDe(campo); e.textContent = msg; e.hidden = false;
  }
  function limparErro(campo) {
    campo.removeAttribute("aria-invalid");
    var e = erroDe(campo); if (e) { e.textContent = ""; e.hidden = true; }
  }
  ["nome", "contato", "assunto"].forEach(function (id) {
    var c = document.getElementById(id);
    c.addEventListener("input", function () { if (c.getAttribute("aria-invalid")) limparErro(c); });
    c.addEventListener("change", function () { if (c.getAttribute("aria-invalid")) limparErro(c); });
  });

  function validar() {
    var erros = [];
    var nome = document.getElementById("nome");
    var porEmail = form.querySelector("input[name=retorno]:checked").value === "email";
    [nome, contato, assunto].forEach(limparErro);
    if (nome.value.trim().length < 2) { marcarErro(nome, "Informe seu nome."); erros.push(nome); }
    var v = contato.value.trim();
    if (modoWa) {
      // contato não é pedido: a conversa já vem do WhatsApp da pessoa
    } else if (porEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { marcarErro(contato, "Informe um e-mail completo, como nome@empresa.com.br."); erros.push(contato); }
    } else {
      var dig = v.replace(/\D/g, "");
      if (dig.length < 10 || dig.length > 11) { marcarErro(contato, "Informe o número com DDD: 10 ou 11 algarismos."); erros.push(contato); }
    }
    if (!assunto.value) { marcarErro(assunto, "Escolha um assunto. Se ainda não souber, marque “Ainda não sei”."); erros.push(assunto); }
    return erros;
  }

  var resumo = document.getElementById("resumo-erros");
  var resultado = document.getElementById("resultado");
  var botao = document.getElementById("enviar");

  function mostrarResultado(tipo, html) {
    resultado.className = "resultado " + tipo;
    resultado.innerHTML = html;
    resultado.hidden = false;
    resultado.focus();
  }

  var ultimoEnvio = 0;
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    // Robô de spam: preencheu o campo invisível. Não envia nada e não mostra erro.
    var armadilha = document.getElementById("site-empresa");
    if (armadilha && armadilha.value) return;
    // Evita envios repetidos em sequência (duplo clique ou insistência)
    if (Date.now() - ultimoEnvio < 15000 && C.formEndpoint) return;
    resultado.hidden = true;
    var erros = validar();
    if (erros.length) {
      resumo.innerHTML = "<p><b>Corrija " + (erros.length === 1 ? "1 campo" : erros.length + " campos") + " para enviar:</b></p><ul>" +
        erros.map(function (c) { return '<li><a href="#' + c.id + '">' + erroDe(c).textContent + "</a></li>"; }).join("") + "</ul>";
      resumo.hidden = false;
      resumo.focus();
      return;
    }
    resumo.hidden = true;

    var porEmail = form.querySelector("input[name=retorno]:checked").value === "email";
    var dados = {
      nome: document.getElementById("nome").value.trim(),
      retorno: porEmail ? "email" : "whatsapp",
      contato: contato.value.trim(),
      assunto: assunto.value,
      empresa: document.getElementById("empresa").value.trim(),
      detalhes: document.getElementById("detalhes").value.trim(),
      origem: location.pathname,
      enviadoEm: new Date().toISOString()
    };
    var textoBotao = botao.textContent;
    botao.setAttribute("aria-busy", "true");
    botao.disabled = true;
    botao.textContent = "Enviando…";

    function restaurar() { botao.removeAttribute("aria-busy"); botao.disabled = false; botao.textContent = textoBotao; }

    if (modoWa) {
      var linhas = ["Olá, vim pelo site da Capital Account e gostaria de pedir uma proposta.", "",
        "Nome: " + dados.nome,
        "Assunto: " + assunto.options[assunto.selectedIndex].text];
      if (dados.empresa) linhas.push("Empresa: " + dados.empresa);
      if (dados.detalhes) linhas.push("Detalhes: " + dados.detalhes);
      var link = waLink(null, linhas.join("\n"));
      restaurar();
      // Não dizemos que o pedido foi enviado: ele só chega quando a pessoa toca em enviar no WhatsApp.
      mostrarResultado("pendente",
        "<h2>Falta um passo: enviar no WhatsApp</h2>" +
        "<p>Abrimos o WhatsApp com o seu pedido já escrito. Ele só chega até nós quando você tocar em <b>enviar</b> na conversa.</p>" +
        '<p>O WhatsApp não abriu? <a data-wa-dinamico href="' + link + '" target="_blank" rel="noopener">Abrir o pedido no WhatsApp →</a></p>');
      window.open(link, "_blank", "noopener");
      return;
    }

    fetch(C.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        restaurar();
        form.reset(); ultimoEnvio = Date.now();
        ajustarContato();
        var quando = new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
        mostrarResultado("ok",
          "<h2>Pedido de proposta enviado</h2>" +
          "<p>Recebemos seu pedido em " + quando + ". A equipe vai retornar pelo " + (porEmail ? "e-mail" : "WhatsApp") + " que você informou para entender o caso e combinar a proposta por escrito.</p>" +
          '<p>Se quiser adiantar a conversa, <a href="' + waLink(null) + '" target="_blank" rel="noopener">fale pelo WhatsApp</a>.</p>');
      })
      .catch(function () {
        restaurar();
        mostrarResultado("falha",
          "<h2>Não conseguimos enviar seu pedido</h2>" +
          "<p>Seus dados continuam no formulário. Tente enviar de novo em alguns instantes ou fale pelo " +
          '<a href="' + waLink(null) + '" target="_blank" rel="noopener">WhatsApp</a>.</p>');
      });
  });
})();
