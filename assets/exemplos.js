/* Efeitos dos exemplos. Sem JS, tudo aparece normalmente. */
(function () {
  "use strict";
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Título palavra por palavra
  document.querySelectorAll(".palavras").forEach(function (h) {
    var palavras = h.textContent.trim().split(/\s+/);
    h.setAttribute("aria-label", h.textContent.trim());
    h.innerHTML = palavras.map(function (p, i) {
      return '<span class="p" aria-hidden="true" style="animation-delay:' + (i * 45) + 'ms">' + p + "</span>";
    }).join(" ");
  });

  // Revelar ao rolar: só o que começa abaixo da primeira tela
  if (!reduzido && "IntersectionObserver" in window) {
    var alvos = Array.prototype.filter.call(document.querySelectorAll(".revela, .passos"), function (el) {
      return el.getBoundingClientRect().top > window.innerHeight * 0.9;
    });
    document.documentElement.classList.add("js-revela");
    document.querySelectorAll(".revela, .passos").forEach(function (el) { if (alvos.indexOf(el) < 0) el.classList.add("visto"); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    alvos.forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".passos").forEach(function (el) { el.classList.add("visto"); });
  }

  // Arcos se afastam levemente ao rolar
  var a = document.querySelector(".arcos .grupo-a"), b = document.querySelector(".arcos .grupo-b");
  if (a && b && !reduzido) {
    var pend = false;
    window.addEventListener("scroll", function () {
      if (pend) return; pend = true;
      requestAnimationFrame(function () {
        var d = Math.min(window.scrollY, 500) * 0.06;
        a.style.transform = "translateX(" + (-d) + "px)";
        b.style.transform = "translateX(" + d + "px)";
        pend = false;
      });
    }, { passive: true });
  }

  // Anel de progresso do mês
  var ciclo = document.querySelector(".ciclo-mes");
  if (ciclo) {
    var prog = ciclo.querySelector(".ciclo-prog"), marcas = ciclo.querySelectorAll(".ciclo-marca"), labs = ciclo.querySelectorAll(".ciclo-lab");
    // Animação de "mês fechado" (variação A): duas ondas douradas saem do anel e o traço engrossa por um instante.
    var NS = "http://www.w3.org/2000/svg";
    var ondas = [0, 1].map(function () {
      var o = document.createElementNS(NS, "circle");
      o.setAttribute("class", "ciclo-onda"); o.setAttribute("cx", 260); o.setAttribute("cy", 220); o.setAttribute("r", 150);
      ciclo.insertBefore(o, prog); return o;
    });
    var comemorar = function () {
      ciclo.classList.remove("fechou"); void ciclo.getBoundingClientRect(); ciclo.classList.add("fechou");
      setTimeout(function () { ciclo.classList.remove("fechou"); }, 1700);
    };
    var pctTxt = ciclo.querySelector(".ciclo-pct"), titTxt = ciclo.querySelector(".ciclo-tit");
    var etapas = ["Escrituração", "Impostos", "Folha", "Relatório"];
    var desenhar = function (pct) {
      prog.setAttribute("stroke-dasharray", pct + " 100");
      var q = Math.floor(pct / 25);
      marcas.forEach(function (m, i) { m.classList.toggle("on", i < q); labs[i].classList.toggle("on", i < q); });
      pctTxt.textContent = pct + "%";
      titTxt.textContent = pct === 100 ? "Mês fechado" : q === 0 ? "Início do mês" : etapas[q - 1] + " ok";
    };
    if (reduzido) {
      // Sem movimento: anel completo, com a mensagem estática
      prog.setAttribute("stroke-dasharray", "100 100");
      marcas.forEach(function (m, i) { m.classList.add("on"); labs[i].classList.add("on"); });
    } else {
      // Animação contínua com requestAnimationFrame (60 fps), guiada pelo tempo e não por passos fixos.
      // Cada quarto do anel desacelera ao chegar na rotina; no fim, segura "Mês fechado", esmaece e recomeça.
      var QUARTO = 1500, SEGURA = 1700, SOME = 500;   // cada rotina leva 1,5 s (antes 2,3 s)
      var CICLO = QUARTO * 4 + SEGURA + SOME;
      var suave = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
      var etapaAtual = -1, pctAtual = -1, inicio = null, visivel = true, pausadoEm = 0;
      var trocarTitulo = function (txt) {
        if (titTxt.textContent === txt) return;
        titTxt.classList.add("troca");
        setTimeout(function () { titTxt.textContent = txt; titTxt.classList.remove("troca"); }, 180);
      };
      var quadro = function (agora) {
        if (!visivel) return;
        if (inicio === null) inicio = agora;
        var t = (agora - inicio) % CICLO, pct;
        if (t < QUARTO * 4) {
          var q = Math.floor(t / QUARTO), dentro = (t % QUARTO) / QUARTO;
          pct = (q + suave(dentro)) * 25;
          prog.style.opacity = 1;
        } else {
          pct = 100;
          prog.style.opacity = t < QUARTO * 4 + SEGURA ? 1 : 1 - (t - QUARTO * 4 - SEGURA) / SOME;
        }
        prog.setAttribute("stroke-dasharray", pct.toFixed(2) + " 100");
        var inteiro = Math.round(pct);
        if (inteiro !== pctAtual) { pctAtual = inteiro; pctTxt.textContent = inteiro + "%"; }
        var etapa = pct >= 99.85 ? 4 : Math.floor((pct + 0.15) / 25); // acende a rotina quando o traço chega nela
        if (t >= QUARTO * 4 + SEGURA) etapa = 5; // esmaecendo para recomeçar
        if (etapa !== etapaAtual) {
          marcas.forEach(function (m, i) {
            var acesa = etapa <= 4 && i < etapa;
            if (acesa && !m.classList.contains("on")) { m.classList.add("pulso"); setTimeout(function () { m.classList.remove("pulso"); }, 600); }
            m.classList.toggle("on", acesa); labs[i].classList.toggle("on", acesa);
          });
          trocarTitulo(etapa >= 4 ? "Mês fechado" : etapa === 0 ? "Início do mês" : etapas[etapa - 1] + " ok");
          if (etapa === 4) comemorar();
          etapaAtual = etapa;
        }
        requestAnimationFrame(quadro);
      };
      // Pausa quando o anel sai da tela, para não gastar processamento à toa
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (es) {
          var v = es[0].isIntersecting;
          if (v && !visivel) { visivel = true; if (inicio !== null) inicio += performance.now() - pausadoEm; requestAnimationFrame(quadro); }
          else if (!v && visivel) { visivel = false; pausadoEm = performance.now(); }
        }).observe(ciclo);
      }
      requestAnimationFrame(quadro);
    }
  }

  // Abas (exemplo B)
  document.querySelectorAll("[data-abas]").forEach(function (lista) {
    var botoes = lista.querySelectorAll("[role=tab]");
    function ativar(btn, foco) {
      botoes.forEach(function (x) {
        var sel = x === btn;
        x.setAttribute("aria-selected", String(sel));
        x.tabIndex = sel ? 0 : -1;
        var p = document.getElementById(x.getAttribute("aria-controls"));
        p.hidden = !sel;
        if (sel) { p.classList.remove("painel-aba"); void p.offsetWidth; p.classList.add("painel-aba"); }
      });
      if (window.CC_posicionarAba) window.CC_posicionarAba(lista);
      if (foco) btn.focus();
    }
    // Abre a aba indicada no endereço (ex.: servicos.html#tributario)
    function peloEndereco() {
      var h = location.hash.slice(1);
      if (!h) return;
      botoes.forEach(function (btn) {
        var p = document.getElementById(btn.getAttribute("aria-controls"));
        if (p.getAttribute("data-hash") === h) { ativar(btn); lista.scrollIntoView({ block: "start" }); }
      });
    }
    peloEndereco();
    window.addEventListener("hashchange", peloEndereco);
    botoes.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        ativar(btn);
        var h = document.getElementById(btn.getAttribute("aria-controls")).getAttribute("data-hash");
        if (h && history.replaceState) history.replaceState(null, "", "#" + h);
      });
      btn.addEventListener("keydown", function (ev) {
        var n = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
        if (n) { ev.preventDefault(); ativar(botoes[(i + n + botoes.length) % botoes.length], true); }
      });
    });
  });

  // Guia por situação (exemplo C)
  var guia = document.querySelector("[data-guia]");
  if (guia) {
    var C = window.CC_CONFIG;
    var dados = JSON.parse(document.getElementById("guia-dados").textContent);
    var saida = document.getElementById("guia-resposta");
    function mostrar(chave) {
      var d = dados[chave];
      var wa = "https://wa.me/" + C.whatsapp.linhas[C.whatsapp.principal].numero + "?text=" +
        encodeURIComponent("Olá, vim pelo site. " + d.msg);
      saida.innerHTML = '<div class="conteudo"><span class="rotulo">' + d.frente + "</span><h2>" + d.titulo + "</h2><p>" + d.texto + "</p>" +
        '<div class="acoes"><a class="btn btn-principal" href="' + wa + '" target="_blank" rel="noopener">Falar pelo WhatsApp</a>' +
        '<a class="btn btn-secundario" href="' + d.link + '">' + d.botao + ' <span class="seta-btn" aria-hidden="true">→</span></a></div></div>';
      guia.querySelectorAll(".ficha").forEach(function (f) { f.setAttribute("aria-pressed", String(f.getAttribute("data-chave") === chave)); });
    }
    guia.querySelectorAll(".ficha").forEach(function (f) {
      f.addEventListener("click", function () { mostrar(f.getAttribute("data-chave")); });
    });
    mostrar(guia.querySelector(".ficha").getAttribute("data-chave"));
  }
})();
