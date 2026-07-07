/* =====================================================================
   AMENITY — anim.js
   Efeitos: preloader · smooth scroll · menu fullscreen · imagem-cursor ·
   showreel · cards 3D · reveal por palavra · parallax.
   Requer (via CDN, carregados ANTES): gsap, ScrollTrigger, lenis.
   ===================================================================== */
(function () {
  'use strict';

  var REDUZIDO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function reduceAnim(el){
    if (!el) return;
    el.style.transition = 'none';
  }

  var hasGSAP  = !!window.gsap;
  var hasLenis = !!window.Lenis;
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* =================================================================
     1) PRELOADER — sempre limpa a tela, mesmo se algo falhar
     ================================================================= */
  var preloader = document.getElementById('preloader');
  var panels    = document.getElementById('plPanels');
  var lenis;
  var heroIntro = null;   // animação da logo, disparada após o preloader

  function revealSite() {
    if (lenis) lenis.start();
    document.documentElement.classList.remove('is-loading');
    if (heroIntro) { heroIntro(); heroIntro = null; }
  }

  function hidePreloader() {
    if (!preloader) { revealSite(); return; }
    if (hasGSAP) {
      var tl = gsap.timeline({ onComplete: function () {
        if (preloader) preloader.style.display = 'none';
        if (panels) panels.style.display = 'none';
        revealSite();
        ScrollTrigger.refresh();
      }});
      tl.to('#preloader', { opacity: 0, duration: .4, ease: 'power2.out' })
        .to('.pl-panels span', { yPercent: -100, duration: .7, stagger: .06, ease: 'power4.inOut' }, '-=.1');
    } else {
      preloader.style.transition = 'opacity .4s'; preloader.style.opacity = '0';
      setTimeout(function () {
        preloader.style.display = 'none';
        if (panels) panels.style.display = 'none';
        revealSite();
      }, 420);
    }
  }

  function runPreloader() {
    var num = document.getElementById('plNum');
    var bar = document.getElementById('plBar');
    if (REDUZIDO || !preloader) { hidePreloader(); return; }
    document.documentElement.classList.add('is-loading');
    if (lenis) lenis.stop();

    var start = performance.now(), dur = 1600;
    (function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      var val = Math.round(e * 100);
      if (num) num.textContent = val;
      if (bar) bar.style.width = val + '%';
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(hidePreloader, 250);
    })(start);

    // rede de segurança: nunca deixa o preloader travar o site
    setTimeout(function () {
      if (preloader && preloader.style.display !== 'none') hidePreloader();
    }, 5000);
  }

  /* =================================================================
     2) SMOOTH SCROLL (Lenis) + sincronização com ScrollTrigger
     ================================================================= */
  if (hasLenis && !REDUZIDO) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); });
    }
    // Âncoras (#sobre, #servicos...) rolam suave via Lenis
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: -80 });
      });
    });
  }

  /* =================================================================
     Daqui pra baixo depende do GSAP
     ================================================================= */
  if (hasGSAP && !REDUZIDO) {

    /* --- 3) REVEAL POR PALAVRA (estilo tomcardermedia) --------------- */
    function splitWords(el) {
      var nodes = Array.prototype.slice.call(el.childNodes);
      var frag = document.createDocumentFragment();
      var words = [];
      nodes.forEach(function (node) {
        if (node.nodeType === 3) {                       // texto
          node.textContent.split(/(\s+)/).forEach(function (chunk) {
            if (chunk.trim() === '') { frag.appendChild(document.createTextNode(chunk)); return; }
            var span = document.createElement('span');
            span.className = 'split-word'; span.textContent = chunk;
            frag.appendChild(span); words.push(span);
          });
        } else {                                          // <br>, <span>, etc.
          frag.appendChild(node);                          // preserva intacto (sem mexer no layout)
        }
      });
      el.innerHTML = ''; el.appendChild(frag);
      return words;
    }

    document.querySelectorAll('.sh h2, .tagline-strip blockquote, .cta h2').forEach(function (el) {
      var host = el.closest('.reveal');           // desliga o fade de bloco do main.js
      if (host) host.classList.add('in');
      var words = splitWords(el);
      gsap.set(words, { yPercent: 120, opacity: 0 });
      gsap.to(words, {
        yPercent: 0, opacity: 1, duration: .8, ease: 'power3.out', stagger: .045,
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    /* --- 4) PARALLAX suave na logo do hero -------------------------- */
    var heroBrand = document.querySelector('.hero-brand');
    if (heroBrand) {
      gsap.to(heroBrand, {
        yPercent: 30, opacity: .35, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    /* --- 4c) CÂMERA 3D — gira sozinha e reage à rolagem ------------- */
    // Câmera 3D antiga removida na home; o efeito agora é o "hero-film".
    var cam = null;

    if (cam) {
      var camY = -26, camScroll = 0;
      ScrollTrigger.create({
        trigger: document.body, start: 'top top', end: 'bottom bottom',
        onUpdate: function (self) { camScroll = self.progress; }
      });
      (function camLoop() {
        camY += 0.25;                                 // giro contínuo
        var tilt = -12 + camScroll * 42;              // inclina conforme a rolagem
        var yaw  = camY + camScroll * 180;            // rotação extra pela rolagem
        cam.style.transform = 'rotateX(' + tilt + 'deg) rotateY(' + yaw + 'deg)';
        requestAnimationFrame(camLoop);
      })();
    }

    /* --- 4b) LOGO ORIGINAL animada (bússola montando do centro) ------
       Fica escondida e só monta quando o preloader sai (revealSite).   */
    var heroChevrons = document.querySelectorAll('.compass-hero .cmp');
    if (heroChevrons.length) {
      gsap.set(heroChevrons, { scale: 0, opacity: 0, svgOrigin: '50 50', transformOrigin: '50 50' });
      gsap.set('.hero-wordmark-img', { opacity: 0, y: 14 });
      heroIntro = function () {
        gsap.to(heroChevrons, {
          scale: 1, opacity: 1, svgOrigin: '50 50', transformOrigin: '50 50',
          duration: .8, ease: 'back.out(1.7)', stagger: .12
        });
        gsap.to('.hero-wordmark-img', { opacity: 1, y: 0, duration: .7, delay: .5, ease: 'power3.out' });
      };
    }

    /* --- 5) SHOWREEL — reveal com escala/raio (estilo daima) --------- */
    var showreel = document.getElementById('showreel');
    if (showreel) {
      var mask = showreel.querySelector('.showreel-mask');

      // Entrada premium: escala/raio + máscara cinematográfica.
      if (REDUZIDO) {
        gsap.set(showreel, { clearProps: 'all' });
      } else {
        gsap.to(showreel, {
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.showreel', start: 'top 85%', end: 'top 20%', scrub: true }
        });
      }


      if (mask) {
        if (REDUZIDO) {
          gsap.set(mask, { clearProps: 'all', autoAlpha: 0 });
        } else {
          gsap.set(mask, { xPercent: -18, opacity: 1 });
          gsap.to(mask, {
            xPercent: 18,
            opacity: 0,
            ease: 'power2.out',
            scrollTrigger: { trigger: '.showreel', start: 'top 85%', end: 'top 35%', scrub: true }
          });
        }
      }


      var vid  = document.getElementById('showreelVid');
      var play = document.getElementById('showreelPlay');
      if (play && vid) {
        // garante estado inicial coerente
        vid.muted = true;
        play.setAttribute('aria-pressed', 'false');

        play.addEventListener('click', function () {
          if (vid.paused) {
            vid.play().catch(function(){});
            play.classList.add('hide');
            play.setAttribute('aria-pressed', 'true');
          } else {
            vid.pause();
            play.classList.remove('hide');
            play.setAttribute('aria-pressed', 'false');
          }
        });

        // toca sozinho e mudo quando entra na tela
        ScrollTrigger.create({
          trigger: '.showreel',
          start: 'top 60%',
          onEnter: function () {
            vid.muted = true;
            vid.play().catch(function(){});
            play.classList.add('hide');
            play.setAttribute('aria-pressed', 'true');
          },
          onLeaveBack: function () {
            // volta ao estado inicial sem poluir
            play.classList.remove('hide');
            play.setAttribute('aria-pressed', 'false');
            vid.pause();
          }
        });
      }

    }

    /* --- 6) CARDS 3D com tilt (estilo iper) ------------------------- */
    var tiltEls = document.querySelectorAll('.testi-card, .pill > div');
    tiltEls.forEach(function (card) {
      card.classList.add('tilt');
      var rX = gsap.quickTo(card, 'rotationX', { duration: .4, ease: 'power2.out' });
      var rY = gsap.quickTo(card, 'rotationY', { duration: .4, ease: 'power2.out' });
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width  - .5;
        var py = (e.clientY - r.top)  / r.height - .5;
        rY(px * 10); rX(-py * 10);
      });
      card.addEventListener('pointerleave', function () { rX(0); rY(0); });
    });

    /* --- 7) IMAGEM QUE SEGUE O MOUSE (estilo christoph-gey) --------- */
    // Cursor-follow removido da tela inicial.
    var follow = null;

    if (follow) {
      var xTo = gsap.quickTo(follow, 'x', { duration: .5, ease: 'power3.out' });
      var yTo = gsap.quickTo(follow, 'y', { duration: .5, ease: 'power3.out' });
      window.addEventListener('mousemove', function (e) { xTo(e.clientX); yTo(e.clientY); });
      document.querySelectorAll('.masonry-item').forEach(function (item) {
        var img = item.querySelector('img');
        item.addEventListener('mouseenter', function () {
          if (img) follow.src = img.currentSrc || img.src;
          gsap.to(follow, { opacity: 1, scale: 1, duration: .4, ease: 'power3.out' });
        });
        item.addEventListener('mouseleave', function () {
          gsap.to(follow, { opacity: 0, scale: .7, duration: .4, ease: 'power3.out' });
        });
      });
    }

    /* --- Reveal com stagger (serviços / depoimentos) ----------------
       O método (.pill > div) já revela via CSS/main.js — não mexemos.
       Aqui o GSAP assume o reveal dos filhos: marcamos o container como
       visível (.in) pra não haver fade duplo com o main.js.            */
    // Reveal do bloco inteiro (evita dependência do main.js aqui).
    document.querySelectorAll('#servicos .svc, .testimonials .testi-grid').forEach(function (c) {
      c.classList.add('in');
    });

    // Garante que os cards dos depoimentos apareçam.
    // Caso o ScrollTrigger/GSAp falhe (ou atrase), os .testi-card.reveal
    // ficam com opacity:0 por CSS e parecem “sumir”.
    document.querySelectorAll('.testimonials .testi-card.reveal').forEach(function (c) {
      c.classList.add('in');
    });


    // Serviços entram via GSAP. Depoimentos NÃO (têm class .reveal e já
    // recebem .in acima — o gsap.from criava conflito e os deixava invisíveis).
    [['#servicos .svc > div:not(.more)', .06]].forEach(function (cfg) {
      gsap.utils.toArray(cfg[0]).forEach(function (el, i) {
        gsap.from(el, {
          y: 50,
          opacity: 0,
          duration: .8,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
          delay: (i % 3) * cfg[1]
        });
      });
    });

    /* --- Frase com fotos (imagens surgem) + fluxo do método ---------- */
    gsap.utils.toArray('.phrase-photos .pp-img').forEach(function (el) {
      gsap.from(el, {
        scale: 0, opacity: 0, duration: .7, ease: 'back.out(1.7)',
        scrollTrigger: { trigger: el, start: 'top 90%' }
      });
    });
    gsap.utils.toArray('.mflow-step').forEach(function (el, i) {
      gsap.from(el, {
        y: 50, opacity: 0, duration: .8, ease: 'power3.out',
        scrollTrigger: { trigger: '.method-flow', start: 'top 82%' }, delay: i * 0.12
      });
    });

  }

  /* =================================================================
     8) PORTFÓLIO — carousel (Swiper) — independente do GSAP
     ================================================================= */
  if (window.Swiper && document.querySelector('.portfolio-swiper')) {
    new Swiper('.portfolio-swiper', {
      slidesPerView: 1.3,           // telas bem pequenas: 1 + prévia
      spaceBetween: 14,
      grabCursor: true,
      loop: true,
      speed: 650,
      keyboard: { enabled: true },
      mousewheel: { forceToAxis: true, sensitivity: .6 },
      autoplay: { delay: 3800, disableOnInteraction: false, pauseOnMouseEnter: true },
      breakpoints: {
        380:  { slidesPerView: 2,   spaceBetween: 14 },
        768:  { slidesPerView: 2.4, spaceBetween: 20 },
        1100: { slidesPerView: 3,   spaceBetween: 24 }
      },
      navigation: {
        nextEl: '.portfolio-swiper .swiper-button-next',
        prevEl: '.portfolio-swiper .swiper-button-prev'
      },
      pagination: { el: '.portfolio-swiper .swiper-pagination', clickable: true }
    });

    // vídeos do carousel tocam no hover
    document.querySelectorAll('.portfolio-swiper .masonry-vid').forEach(function (card) {
      var v = card.querySelector('video');
      if (!v) return;
      card.addEventListener('mouseenter', function () { v.muted = true; v.play().catch(function(){}); });
      card.addEventListener('mouseleave', function () { v.pause(); v.currentTime = 0; });
    });
  }

  /* =================================================================
     9) SPINE — progresso que percorre o site inteiro
     ================================================================= */
  (function () {
    var fill = document.getElementById('spineFill');
    var mark = document.getElementById('spineMark');
    var pct  = document.getElementById('spinePct');
    if (!fill && !mark) return;
    var ticking = false;
    function update() {
      ticking = false;
      var h = document.documentElement;
      var max = (h.scrollHeight - h.clientHeight) || 1;
      var y = window.scrollY || h.scrollTop || 0;
      var p = Math.min(Math.max(y / max, 0), 1);
      var n = Math.round(p * 100);
      if (fill) fill.style.height = (p * 100) + '%';
      if (mark) { mark.style.top = (p * 100) + '%'; mark.style.transform = 'translateY(-50%) rotate(' + (p * 720) + 'deg)'; }
      if (pct)  pct.textContent = n < 10 ? '0' + n : '' + n;
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    if (lenis) lenis.on('scroll', onScroll);
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  })();

  /* =================================================================
     10) CURSOR customizado — efeito no mouse
     ================================================================= */
  (function () {
    // Respeita "reduzir movimento": não esconde o cursor nativo (senão a
    // pessoa ficaria sem cursor nenhum, já que a bolinha some no reduce-motion).
    if (REDUZIDO || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    var dot  = document.getElementById('cursorDot');
    var ring = document.getElementById('cursorRing');
    if (!dot || !ring) return;

    var spot = document.querySelector('.site-spot');   // holofote que segue o mouse
    var dx = window.innerWidth / 2, dy = window.innerHeight / 2;
    var rx = dx, ry = dy;
    window.addEventListener('mousemove', function (e) {
      dx = e.clientX; dy = e.clientY;
      dot.style.transform = 'translate(' + dx + 'px,' + dy + 'px) translate(-50%,-50%)';
      if (spot) { spot.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; spot.style.opacity = '1'; }
    });
    (function loop() {
      rx += (dx - rx) * 0.18; ry += (dy - ry) * 0.18;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();

    // efeito ATIVO só nestas seções
    ['header.hero', '.showreel', '#portfolio'].forEach(function (sel) {
      var zone = document.querySelector(sel);
      if (!zone) return;
      zone.addEventListener('mouseenter', function () { document.body.classList.add('cursor-active'); });
      zone.addEventListener('mouseleave', function () { document.body.classList.remove('cursor-active'); });
    });

    var grow = function () { ring.classList.add('grow'); };
    var shrink = function () { ring.classList.remove('grow'); };
    document.querySelectorAll('a, button, .masonry-item, .masonry-vid, .swiper-button-next, .swiper-button-prev')
      .forEach(function (el) {
        el.addEventListener('mouseenter', grow);
        el.addEventListener('mouseleave', shrink);
      });
  })();

  /* =================================================================
     11) FAQ — acordeão
     ================================================================= */
  document.querySelectorAll('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.parentElement;
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* =================================================================
     12) IDIOMA — alternância PT / EN
     ================================================================= */
  (function () {
    var btn = document.getElementById('langToggle');
    if (!btn) return;

    // PT é o padrão: ao carregar, permanece em português.
    // Ao clicar, alterna para EN e depois volta para PT.
    var en = false;
    function apply() {
      document.querySelectorAll('[data-en]').forEach(function (el) {
        var enText = el.getAttribute('data-en');
        if (enText == null) return;
        if (!el.hasAttribute('data-pt')) el.setAttribute('data-pt', el.textContent);
        el.textContent = en ? enText : el.getAttribute('data-pt');
      });
      document.querySelectorAll('[data-en-html]').forEach(function (el) {
        var enHtml = el.getAttribute('data-en-html');
        if (enHtml == null) return;
        if (!el.hasAttribute('data-pt-html')) el.setAttribute('data-pt-html', el.innerHTML);
        el.innerHTML = en ? enHtml : el.getAttribute('data-pt-html');
      });
      document.documentElement.lang = en ? 'en' : 'pt-BR';

      // Bandeira (imagem real) + idioma no modo atual
      var flag = btn.querySelector('.lang-flag');
      var txt  = btn.querySelector('.lang-txt');
      if (flag && flag.tagName === 'IMG') {
        flag.src = en ? 'https://flagcdn.com/us.svg' : 'https://flagcdn.com/br.svg';
      }
      if (txt) txt.textContent = en ? 'EN' : 'PT';



    }
    // NÃO aplicamos no load: o HTML já inicia em PT (🇧🇷) e assim
    // preservamos o "reveal por palavra" dos títulos — que seria
    // destruído se reescrevêssemos textContent/innerHTML no carregamento.
    en = false;

    btn.addEventListener('click', function () { en = !en; apply(); });
  })();

  /* =================================================================
     13) FORMULÁRIO DE ORÇAMENTO -> WhatsApp
     ================================================================= */
  (function () {
    var form = document.getElementById('quoteForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var msg = 'Olá! Gostaria de um orçamento.\n\n'
        + 'Nome: ' + (d.get('nome') || '') + '\n'
        + 'Cidade: ' + (d.get('cidade') || '') + '\n'
        + 'Tipo de evento: ' + (d.get('tipo') || '') + '\n'
        + 'Data: ' + (d.get('data') || '') + '\n'
        + 'Sobre: ' + (d.get('msg') || '');
      window.open('https://wa.me/5511920660484?text=' + encodeURIComponent(msg), '_blank');
    });
  })();

  /* Dispara o preloader assim que a página carrega */
  if (document.readyState === 'complete') runPreloader();
  else window.addEventListener('load', runPreloader);

})();
