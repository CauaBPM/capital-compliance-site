/* Detalhes animados do site. Carregar depois de site.js e exemplos.js. */
(function () {
  "use strict";
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pagina = document.body.getAttribute("data-pagina") || "";
  var C = window.CC_CONFIG;

  // Indicador que desliza (usado no menu e nas abas)
  function posicionar(ind, alvo, pai) {
    if (!alvo || !alvo.offsetParent) { ind.style.opacity = "0"; return; }
    var a = alvo.getBoundingClientRect(), p = pai.getBoundingClientRect();
    ind.style.opacity = "1";
    ind.style.left = (a.left - p.left) + "px";
    ind.style.width = a.width + "px";
  }

  /* 1 · Barra de leitura nas páginas internas */
  if (pagina !== "inicio") {
    var barra = document.createElement("div");
    barra.className = "cc-leitura"; barra.setAttribute("aria-hidden", "true");
    document.body.appendChild(barra);
    var ler = function () {
      var h = document.documentElement;
      barra.style.transform = "scaleX(" + (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + ")";
    };
    window.addEventListener("scroll", ler, { passive: true }); ler();
  }

  /* 2 · Menu do cabeçalho */
  var menu = document.querySelector(".nav ul");
  if (menu) {
    menu.classList.add("com-indicador");
    var indM = document.createElement("span"); indM.className = "cc-indicador"; indM.setAttribute("aria-hidden", "true");
    menu.appendChild(indM);
    var atual = menu.querySelector("[aria-current]");
    var topoInd = function () { var a = menu.querySelector("a"); if (a) indM.style.top = (a.getBoundingClientRect().bottom - menu.getBoundingClientRect().top - 2) + "px"; };
    var voltar = function () { topoInd(); posicionar(indM, atual, menu); };
    menu.querySelectorAll(":scope > li > a").forEach(function (a) {
      a.addEventListener("mouseenter", function () { topoInd(); posicionar(indM, a, menu); });
      a.addEventListener("focus", function () { topoInd(); posicionar(indM, a, menu); });
    });
    menu.addEventListener("mouseleave", voltar);
    menu.addEventListener("focusout", function (e) { if (!menu.contains(e.relatedTarget)) voltar(); });
    voltar();
    window.addEventListener("resize", voltar);
    document.fonts && document.fonts.ready.then(voltar);
  }

  /* 3 · Abas */
  window.CC_posicionarAba = function (lista) {
    var ind = lista.querySelector(".cc-indicador");
    if (ind) posicionar(ind, lista.querySelector("[aria-selected=true]"), lista);
  };
  document.querySelectorAll("[data-abas]").forEach(function (lista) {
    lista.classList.add("com-indicador");
    var ind = document.createElement("span"); ind.className = "cc-indicador"; ind.setAttribute("aria-hidden", "true");
    lista.appendChild(ind);
    window.CC_posicionarAba(lista);
    window.addEventListener("resize", function () { window.CC_posicionarAba(lista); });
    document.fonts && document.fonts.ready.then(function () { window.CC_posicionarAba(lista); });
    // Nas abas que rolam de lado no celular, acompanha a rolagem
    lista.addEventListener("scroll", function () { window.CC_posicionarAba(lista); }, { passive: true });
  });

  /* 4 · Rótulo e título que se desenham ao aparecer */
  var titulos = document.querySelectorAll("main .rotulo + h2");
  if (titulos.length && "IntersectionObserver" in window && !reduzido) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("visto");
        var r = e.target.previousElementSibling; if (r) r.classList.add("visto");
        io.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    titulos.forEach(function (h) {
      h.classList.add("desenha");
      h.previousElementSibling.classList.add("desenha");
      io.observe(h);
    });
  }

  /* 6 · Sinal + que vira − (botões que expandem) */
  document.querySelectorAll("[data-expande] .sinal").forEach(function (s) {
    s.textContent = "";
    s.classList.add("cruz");
  });

  /* 7 · Botões "Copiar" da faixa de contato (data-copiar="contabilidade" | "juridico") */
  document.querySelectorAll("[data-copiar]").forEach(function (b) {
    var linha = C.whatsapp.linhas[b.getAttribute("data-copiar")];
    if (!linha) return;
    var st = document.getElementById("cc-status-copiar");
    b.addEventListener("click", function () {
      var ok = function () { b.classList.add("feito"); st.textContent = "Número " + linha.exibicao + " copiado."; setTimeout(function () { b.classList.remove("feito"); st.textContent = ""; }, 1800); };
      var falha = function () { st.textContent = "Não foi possível copiar. Selecione o número para copiar."; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(linha.numero.replace(/^55/, "")).then(ok, falha);
      else falha();
    });
  });

  /* 8 · Campos do formulário que confirmam */
  var form = document.getElementById("form-proposta");
  if (form) {
    var svg = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9.5l4 4 8-9"/></svg>';
    var validar = {
      nome: function (v) { return v.trim().length >= 2; },
      contato: function (v) {
        var email = form.querySelector("input[name=retorno]:checked").value === "email";
        if (email) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
        var n = v.replace(/\D/g, "").length; return n === 10 || n === 11;
      }
    };
    Object.keys(validar).forEach(function (id) {
      var input = document.getElementById(id);
      var caixa = document.createElement("span"); caixa.className = "cc-caixa";
      input.parentNode.insertBefore(caixa, input); caixa.appendChild(input);
      caixa.insertAdjacentHTML("beforeend", svg);
      var campo = input.closest(".campo");
      var checar = function () { campo.classList.toggle("valido", validar[id](input.value)); };
      input.addEventListener("input", checar);
      form.addEventListener("change", checar);
      form.addEventListener("reset", function () { setTimeout(checar, 0); });
    });
  }

  /* 9 · Brilho único no botão principal da primeira tela */
  var wa = document.querySelector(".x-hero .btn-principal");
  if (wa) {
    wa.classList.add("cc-brilho");
    wa.insertAdjacentHTML("beforeend", ' <span class="cc-seta" aria-hidden="true">→</span>');
    if (!reduzido) setTimeout(function () { wa.classList.add("brilha"); }, 1100);
  }
})();

/* 10 · Fio que costura as etapas */
(function () {
  "use strict";
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var listas = Array.prototype.slice.call(document.querySelectorAll(".escuro ol.passos"));
  var itens = listas.map(function (ol) {
    ol.classList.add("costura-lista");
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "cc-fio"); svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(NS, "path"); svg.appendChild(path);
    // O desenho fica num invólucro ao redor da lista, para a <ol> conter só <li>
    var caixa = document.createElement("div"); caixa.className = "cc-costura";
    ol.parentNode.insertBefore(caixa, ol); caixa.appendChild(svg); caixa.appendChild(ol);
    return { ol: ol, svg: svg, path: path, pontos: [], L: 0 };
  });
  function montar(it) {
    var base = it.ol.getBoundingClientRect(), pts = [];
    it.ol.querySelectorAll("li").forEach(function (li, i) {
      var r = li.getBoundingClientRect();
      var esquerda = i % 2 === 1; // itens pares (2º, 4º) ficam à direita: ponto à esquerda deles
      var x = window.innerWidth < 760 ? 8 : (esquerda ? r.left - 22 : r.right + 22) - base.left;
      pts.push([clamp(x, 8, base.width - 8), r.top - base.top + 8]);
    });
    var d = "";
    pts.forEach(function (p, i) {
      if (!i) { d = "M" + p[0] + " " + p[1]; return; }
      var q = pts[i - 1], my = (q[1] + p[1]) / 2;
      d += " C" + q[0] + " " + my + " " + p[0] + " " + my + " " + p[0] + " " + p[1];
    });
    it.path.setAttribute("d", d);
    it.L = it.path.getTotalLength();
    it.path.style.strokeDasharray = it.L;
    it.pontos.forEach(function (c) { c.remove(); });
    it.pontos = pts.map(function (p) {
      var c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]); c.setAttribute("r", 6);
      it.svg.appendChild(c); return c;
    });
    desenhar(it);
  }
  function desenhar(it) {
    if (reduzido) { it.path.style.strokeDashoffset = 0; return; }
    var r = it.ol.getBoundingClientRect();
    var p = clamp((window.innerHeight * 0.65 - r.top) / r.height, 0, 1);
    it.path.style.strokeDashoffset = it.L * (1 - p);
    it.pontos.forEach(function (c, i) { c.classList.toggle("on", p >= i / Math.max(1, it.pontos.length - 1) - 0.02); });
  }
  var tudo = function () { itens.forEach(montar); };
  tudo();
  window.addEventListener("resize", tudo);
  if (document.fonts) document.fonts.ready.then(tudo);
  var pend = false;
  window.addEventListener("scroll", function () {
    if (pend) return; pend = true;
    requestAnimationFrame(function () { pend = false; itens.forEach(desenhar); });
  }, { passive: true });
})();


/* Abas no celular: tira o esmaecido quando a lista chega ao fim */
(function () {
  document.querySelectorAll("[data-abas]").forEach(function (l) {
    var ver = function () { l.classList.toggle("no-fim", l.scrollLeft + l.clientWidth >= l.scrollWidth - 4); };
    l.addEventListener("scroll", ver, { passive: true }); window.addEventListener("resize", ver); ver();
  });
})();

/* 12 · Transição E: a curva se desenha e o conteúdo sobe quando a seção azul entra na tela */
(function () {
  "use strict";
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var secoes = Array.prototype.filter.call(document.querySelectorAll("main > .x-secao.escuro"), function (s) {
    var antes = s.previousElementSibling;
    return antes && !antes.classList.contains("escuro");
  });
  var itens = secoes.map(function (s) {
    s.classList.add("cc-entrada");
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "cc-curva"); svg.setAttribute("viewBox", "0 0 1000 120");
    svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", "M0 10 C 300 10, 380 100, 520 100 S 800 40, 1000 60");
    p.setAttribute("vector-effect", "non-scaling-stroke");
    svg.appendChild(p); s.insertBefore(svg, s.firstChild);
    var L = p.getTotalLength(); p.style.strokeDasharray = L;
    // só esconde o conteúdo se a seção começa abaixo da primeira tela
    var abaixo = s.getBoundingClientRect().top > window.innerHeight;
    return { s: s, p: p, L: L, wrap: s.querySelector(".wrap"), anima: abaixo && !reduzido };
  });
  function quadro() {
    var H = window.innerHeight;
    itens.forEach(function (it) {
      if (reduzido) { it.p.style.strokeDashoffset = 0; return; }
      var pe = clamp((H - it.s.getBoundingClientRect().top) / (H * 0.8), 0, 1);
      it.p.style.strokeDashoffset = it.L * (1 - clamp(pe / 0.6, 0, 1));
      if (it.anima) {
        var sobe = clamp((pe - 0.35) / 0.4, 0, 1);
        it.wrap.style.transform = "translateY(" + (40 * (1 - sobe)) + "px)";
        it.wrap.style.opacity = sobe;
        if (sobe >= 1) it.anima = false; // depois de aparecer, fica
      }
    });
  }
  var pend = false;
  window.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; quadro(); }); } }, { passive: true });
  window.addEventListener("resize", quadro);
  quadro();
})();

// Garante o estado certo ao abrir a página direto numa âncora (ex.: #trocar)
window.addEventListener("load", function () { window.dispatchEvent(new Event("scroll")); });

/* 13 · Botão fixo do WhatsApp */
(function () {
  "use strict";
  var C = window.CC_CONFIG;
  if (!C) return;
  var linha = C.whatsapp.linhas[C.whatsapp.principal];
  var pagina = document.body.getAttribute("data-pagina") || "";
  var assunto = { servicos: "Vim pelo site da Capital Account, na página de serviços.", proposta: "Vim pelo site da Capital Account e gostaria de pedir uma proposta." }[pagina] || "Vim pelo site da Capital Account e gostaria de conversar.";
  var a = document.createElement("a");
  a.className = "cc-wa-fixo";
  a.href = "https://wa.me/" + linha.numero + "?text=" + encodeURIComponent("Olá! " + assunto + "\n\n" + (window.CC_origem ? window.CC_origem() : ""));
  a.target = "_blank"; a.rel = "noopener";
  a.setAttribute("aria-label", "Falar pelo WhatsApp com a " + linha.rotulo + " (abre em nova aba)");
  a.innerHTML = '<svg class="wa-logo" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg><span class="txt">WhatsApp</span>';
  document.body.appendChild(a);

  // O botão aparece depois da primeira tela e só some no fim da página (seção de contato e rodapé),
  // onde os contatos já estão à vista. Links de WhatsApp no meio do texto não o escondem,
  // senão ele pisca a cada um que passa na tela.
  var fim = Array.prototype.slice.call(document.querySelectorAll("main #contato, main .x-contato, .rodape"));
  var vistos = new Set();
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) vistos.add(e.target); else vistos.delete(e.target); });
      atualizar();
    }, { threshold: 0, rootMargin: "0px 0px -20% 0px" });
    fim.forEach(function (el) { io.observe(el); });
  }
  // Pequena espera antes de trocar de estado: evita liga-desliga na fronteira
  var estado = false, timer = 0;
  function atualizar() {
    var passouTopo = window.scrollY > window.innerHeight * 0.6;
    var quer = passouTopo && vistos.size === 0;
    if (quer === estado) { clearTimeout(timer); timer = 0; return; }
    if (timer) return;
    timer = setTimeout(function () { timer = 0; estado = quer; a.classList.toggle("visivel", estado); }, 200);
  }
  var pend = false;
  window.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; atualizar(); }); } }, { passive: true });
  atualizar();
})();


/* 15 · Costura entre seções: curva suave com fio dourado em toda troca de cor, inclusive abaixo da primeira tela */
(function () {
  "use strict";
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var main = document.querySelector("main");
  if (!main) return;
  var corBody = getComputedStyle(document.body).backgroundColor;
  var cor = function (el) {
    var c = getComputedStyle(el).backgroundColor;
    return (!c || c === "transparent" || c === "rgba(0, 0, 0, 0)") ? corBody : c;
  };
  var blocos = Array.prototype.filter.call(main.children, function (el) { return el.tagName === "SECTION" || el.tagName === "NAV"; });
  var rodape = document.querySelector("footer.rodape");
  if (rodape) blocos.push(rodape);
  blocos = blocos.filter(function (el) { return el.offsetHeight > 0; });
  var fios = [], n = 0;
  for (var i = 0; i < blocos.length - 1; i++) {
    var a = blocos[i], b = blocos[i + 1];
    var ca = cor(a), cb = cor(b);
    if (ca === cb) continue;
    var espelho = n++ % 2 === 1;                            // alterna o sentido da curva
    var borda = "C 760 12, 640 26, 480 26 S 180 16, 0 20";
    var d = "M1000 12 " + borda;
    var div = document.createElement("div");
    div.className = "cc-costura-secao"; div.setAttribute("aria-hidden", "true");
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 1000 36"); svg.setAttribute("preserveAspectRatio", "none");
    if (espelho) svg.style.transform = "scaleX(-1)";
    svg.innerHTML = '<rect width="1000" height="36" fill="' + cb + '"/>' +
      '<path d="M0 0 H1000 V12 ' + borda + ' Z" fill="' + ca + '"/>' +
      '<path class="fio" d="' + d + '" vector-effect="non-scaling-stroke"/>';
    div.appendChild(svg);
    b.parentNode.insertBefore(div, b);
    var fio = svg.querySelector(".fio");
    // O traço usa espessura fixa na tela (non-scaling-stroke), então o tracejado também é medido em pixels de tela:
    // converte o comprimento do desenho (largura 1000) para a largura real da faixa.
    fios.push({ el: div, svg: svg, fio: fio, L0: fio.getTotalLength(), L: 0 });
  }
  function quadro() {
    var H = window.innerHeight;
    fios.forEach(function (f) {
      var Lp = Math.ceil(f.L0 * (f.svg.getBoundingClientRect().width / 1000)) + 20;
      if (Lp !== f.L) { f.L = Lp; f.fio.style.strokeDasharray = Lp + " " + Lp; }
      if (reduzido) { f.fio.style.strokeDashoffset = 0; return; }
      var top = f.el.getBoundingClientRect().top;
      // Quanto falta rolar até o fim da página: perto do rodapé não dá para subir 45% da tela,
      // então a distância exigida encolhe para o fio sempre se completar ao chegar no fim.
      var docH = document.documentElement.scrollHeight;
      var topoNoFim = top + window.scrollY - (docH - H);
      var percurso = Math.max(1, Math.min(H * 0.45, H - topoNoFim - 4));
      var p = Math.max(0, Math.min(1, (H - top) / percurso));
      if (window.scrollY + H >= docH - 8 && top < H) p = 1;   // chegou ao fim da página: fecha o fio que estiver à vista
      f.fio.style.strokeDashoffset = f.L * (1 - p);
    });
  }
  var pend = false;
  window.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; quadro(); }); } }, { passive: true });
  window.addEventListener("resize", quadro);
  quadro();
})();
