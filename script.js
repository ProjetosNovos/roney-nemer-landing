/* =========================================================
   RÔNEY NEMER — Landing Page
   Scroll nativo + animacoes leves
   ========================================================= */

// ============ PREVENIR PINCH-ZOOM NO iOS SAFARI ============
// iOS Safari ignora user-scalable=no, entao bloqueamos manualmente
document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });
document.addEventListener("gesturechange", (e) => e.preventDefault(), { passive: false });
document.addEventListener("gestureend", (e) => e.preventDefault(), { passive: false });
// Double-tap zoom
let __lastTouchEnd = 0;
document.addEventListener("touchend", (e) => {
  const now = Date.now();
  if (now - __lastTouchEnd <= 300) e.preventDefault();
  __lastTouchEnd = now;
}, { passive: false });

// ============ LOADER ============
function hideLoader() {
  document.getElementById("loader")?.classList.add("hidden");
  document.body.classList.add("ready");
}
if (document.readyState === "complete") {
  setTimeout(hideLoader, 800);
} else {
  window.addEventListener("load", () => setTimeout(hideLoader, 800));
}

// Force scroll to top on every reload
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
window.addEventListener("beforeunload", () => window.scrollTo(0, 0));

// ============ TOPBAR + SCROLL PROGRESS + HERO EXIT (otimizado) ============
const topbar = document.getElementById("topbar");
const scrollProgress = document.getElementById("scrollProgress");
const heroWrap = document.getElementById("heroWrap");
const heroEl = document.querySelector(".hero");
const heroLines = document.querySelectorAll(".hl-line");
const heroNameEl = document.querySelector(".hero-name");
const heroMetaEl = document.querySelector(".hero-meta");
const heroVoteEl = document.querySelector(".hero-vote");
const heroFootEl = document.querySelector(".hero-foot");
const heroPortraitEl = document.querySelector(".portrait");
const heroAsideEl = document.querySelector(".hero-aside");
const heroFloats = document.querySelectorAll(".hf");

// Cache de tamanhos (evita recalcular layout em cada scroll)
let cachedWrapHeight = 0;
let cachedWrapTop = 0;
let cachedDocHeight = 0;
let cachedViewport = 0;
let isMobileLayout = window.innerWidth < 1024;

// Bandeiras pinned scroll
const bandeirasPin = document.getElementById("bandeirasPin");
const bandeirasList = document.getElementById("bandeirasList");
const bandeirasProgressEl = document.getElementById("bandeirasProgress");
let bandeirasPinTop = 0;
let bandeirasPinHeight = 0;
let bandeirasMaxTranslate = 0;

// Voto pinned (urna scroll-controlled)
const votoPin = document.getElementById("votoPin");
let votoPinTop = 0;
let votoPinHeight = 0;

function refreshCache() {
  if (heroWrap) {
    const rect = heroWrap.getBoundingClientRect();
    cachedWrapHeight = heroWrap.offsetHeight;
    cachedWrapTop = rect.top + window.scrollY;
  }
  cachedViewport = window.innerHeight;
  cachedDocHeight = document.documentElement.scrollHeight - cachedViewport;
  isMobileLayout = window.innerWidth < 1024;

  if (bandeirasPin && bandeirasList) {
    const rect = bandeirasPin.getBoundingClientRect();
    bandeirasPinTop = rect.top + window.scrollY;
    bandeirasPinHeight = bandeirasPin.offsetHeight;
    bandeirasMaxTranslate = Math.max(0, bandeirasList.scrollWidth - window.innerWidth + 80);
  }

  if (votoPin) {
    const rect = votoPin.getBoundingClientRect();
    votoPinTop = rect.top + window.scrollY;
    votoPinHeight = votoPin.offsetHeight;
  }
}
window.addEventListener("resize", refreshCache, { passive: true });
window.addEventListener("load", refreshCache);

// Flag pra evitar conflito com animacao de entrada
let heroReady = false;
let scrollTicking = false;
let lastTopbarState = false;
let lastProgress = -1;

function onScroll() {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
    const scroll = window.scrollY;

    // Topbar (so muda classe quando necessario)
    const shouldScroll = scroll > 40;
    if (shouldScroll !== lastTopbarState) {
      lastTopbarState = shouldScroll;
      if (shouldScroll) topbar?.classList.add("scrolled");
      else topbar?.classList.remove("scrolled");
    }

    // Scroll progress (so atualiza quando muda significativamente)
    if (scrollProgress && cachedDocHeight > 0) {
      const progress = Math.round((scroll / cachedDocHeight) * 1000);
      if (progress !== lastProgress) {
        lastProgress = progress;
        scrollProgress.style.width = (progress / 10) + "%";
      }
    }

    // HERO EXIT — so no desktop e quando o hero esta visivel
    if (heroReady && heroWrap && !isMobileLayout && cachedWrapHeight > 0) {
      const pinScroll = cachedWrapHeight - cachedViewport;
      const wrapTop = scroll - cachedWrapTop;
      let p = 0;
      if (wrapTop > 0 && pinScroll > 0) {
        p = Math.min(1, wrapTop / pinScroll);
      } else if (wrapTop >= pinScroll) {
        p = 1;
      }
      // ease out cubic
      const ease = 1 - Math.pow(1 - p, 3);

      // Linhas do titulo — saem em sequencia
      for (let i = 0; i < heroLines.length; i++) {
        const lineP = ease * 1.4 - i * 0.08;
        const lp = lineP < 0 ? 0 : lineP > 1 ? 1 : lineP;
        heroLines[i].style.transform = `translate3d(0, ${lp * -110}%, 0)`;
        heroLines[i].style.opacity = 1 - lp;
      }

      // Nome
      if (heroNameEl) {
        const np = Math.min(1, ease * 1.5);
        heroNameEl.style.transform = `translate3d(0, ${-np * 50}px, 0)`;
        heroNameEl.style.opacity = 1 - np;
      }

      // Meta
      if (heroMetaEl) {
        const mp = Math.min(1, ease * 1.8);
        heroMetaEl.style.opacity = 1 - mp;
      }

      // Vote block sai pra baixo
      if (heroVoteEl) {
        const vp = Math.min(1, ease * 1.3);
        heroVoteEl.style.transform = `translate3d(0, ${vp * 60}px, 0)`;
        heroVoteEl.style.opacity = 1 - vp;
      }

      // Foot fade
      if (heroFootEl) {
        heroFootEl.style.opacity = Math.max(0, 1 - ease * 2);
      }

      // Portrait — CRESCE + VAI PARA O CENTRO
      if (heroPortraitEl) {
        const scale = 1 + ease * 0.5;
        const lift = ease * -20;
        const moveX = ease * -22;
        heroPortraitEl.style.transform = `translate3d(${moveX}vw, ${lift}px, 0) scale(${scale})`;
      }

      // Aside (embaixo da foto) some
      if (heroAsideEl) {
        const ap = Math.min(1, ease * 2);
        heroAsideEl.style.opacity = 1 - ap;
      }

      // Floating badges — 6 badges aparecem em sequencia ao redor da foto
      for (let i = 0; i < heroFloats.length; i++) {
        const start = 0.1 + i * 0.07;
        const fp = (ease - start) / 0.45;
        const op = fp < 0 ? 0 : fp > 1 ? 1 : fp;
        const xDir = i % 2 === 0 ? -1 : 1; // pares vem da esquerda, impares da direita
        heroFloats[i].style.transform = `translate3d(${xDir * (1 - op) * 30}px, ${(1 - op) * 20}px, 0)`;
        heroFloats[i].style.opacity = op;
      }
    }

    // VOTO PINNED — urna animada por scroll (so desktop)
    if (!isMobileLayout && votoPin && votoPinHeight > 0) {
      const pinScrollV = votoPinHeight - cachedViewport;
      const localScrollV = scroll - votoPinTop;
      let vp = 0;
      if (localScrollV > 0 && pinScrollV > 0) {
        vp = Math.min(1, localScrollV / pinScrollV);
      } else if (localScrollV >= pinScrollV) {
        vp = 1;
      }
      setUrnaProgress(vp);
    }

    // BANDEIRAS PINNED — scroll horizontal automatico (desktop e mobile)
    if (bandeirasList && bandeirasPinHeight > 0) {
      const pinScroll = bandeirasPinHeight - cachedViewport;
      const localScroll = scroll - bandeirasPinTop;
      let bp = 0;
      if (localScroll > 0 && pinScroll > 0) {
        bp = Math.min(1, localScroll / pinScroll);
      } else if (localScroll >= pinScroll) {
        bp = 1;
      }
      const tx = bp * bandeirasMaxTranslate;
      bandeirasList.style.transform = `translate3d(-${tx}px, 0, 0)`;
      if (bandeirasProgressEl) {
        bandeirasProgressEl.style.width = bp * 100 + "%";
      }
    }

    scrollTicking = false;
  });
}
window.addEventListener("scroll", onScroll, { passive: true });

// ============ MOBILE MENU ============
const burger = document.getElementById("navBurger");
const navLinks = document.getElementById("navLinks");
if (burger) {
  burger.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );
}

// ============ DATA-ANIM REVEAL (com replay sempre) ============
let animObsInstance = null;
let isAnchorJumping = false;

function initRevealAnimations() {
  const animEls = document.querySelectorAll("[data-anim]");

  if ("IntersectionObserver" in window) {
    animObsInstance = new IntersectionObserver(
      (entries) => {
        if (isAnchorJumping) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
          } else {
            // Toggle: remove sempre que sair da viewport (anima de novo ao reentrar)
            entry.target.classList.remove("in");
          }
        });
      },
      { threshold: 0, rootMargin: "-80px 0px -80px 0px" }
    );
    animEls.forEach((el) => animObsInstance.observe(el));
  } else {
    animEls.forEach((el) => el.classList.add("in"));
  }

  // Safety: revela imediatamente o que ja esta visivel no load
  setTimeout(() => {
    animEls.forEach((el) => {
      if (el.classList.contains("in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
    });
  }, 100);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initRevealAnimations);
} else {
  initRevealAnimations();
}

// ============ COUNTER ============
const counters = document.querySelectorAll(".stat-num");
if ("IntersectionObserver" in window) {
  const counterObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const duration = 1800;
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = formatNumber(target * eased, target);
          if (t < 1) requestAnimationFrame(tick);
          else el.textContent = formatNumber(target, target);
        };
        requestAnimationFrame(tick);
        counterObs.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => counterObs.observe(c));
}

function formatNumber(n, target) {
  if (target >= 1000) return (n / 1000).toFixed(1).replace(".0", "") + "K+";
  return Math.floor(n) + "+";
}

// ============ ANCHOR SCROLL — instantaneo (nao dispara animacoes pelo caminho) ============
function jumpToSection(target, offset = 80) {
  if (!target) return;
  isAnchorJumping = true;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: "instant" });
  // Marca todos os elementos visiveis como "in" instantaneamente (sem animar)
  setTimeout(() => {
    document.querySelectorAll("[data-anim]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        el.classList.add("in");
      }
    });
    isAnchorJumping = false;
  }, 50);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const href = link.getAttribute("href");
    if (href === "#" || href.length < 2) return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      jumpToSection(target);
    }
  });
});

// ============ FOOTER YEAR ============
const yEl = document.getElementById("year");
if (yEl) yEl.textContent = new Date().getFullYear();

// ============ HERO ENTRY ANIMATIONS ============
function setInitialHeroState() {
  // Esconde tudo IMEDIATAMENTE antes do paint pra evitar flash
  heroLines.forEach((line) => {
    line.style.transition = "";
    line.style.opacity = "0";
    line.style.transform = "translateY(110%)";
  });
  if (heroNameEl) {
    heroNameEl.style.transition = "";
    heroNameEl.style.opacity = "0";
    heroNameEl.style.transform = "translateY(30px)";
  }
  if (heroMetaEl) {
    heroMetaEl.style.transition = "";
    heroMetaEl.style.opacity = "0";
  }
  if (heroPortraitEl) {
    heroPortraitEl.style.transition = "";
    heroPortraitEl.style.opacity = "0";
    heroPortraitEl.style.transform = "translateY(40px)";
  }
  if (heroAsideEl) {
    heroAsideEl.style.transition = "";
    heroAsideEl.style.opacity = "0";
    heroAsideEl.style.transform = "translateY(20px)";
  }
  if (heroFootEl) {
    heroFootEl.style.transition = "";
    heroFootEl.style.opacity = "0";
  }
  if (heroVoteEl) {
    heroVoteEl.style.transition = "";
    heroVoteEl.style.opacity = "0";
    heroVoteEl.style.transform = "translateY(20px)";
  }
  // Reseta as badges flutuantes (bug fix)
  heroFloats.forEach((f) => {
    f.style.opacity = "";
    f.style.transform = "";
  });
}
setInitialHeroState();

function playHeroEntry() {
  // Linhas do titulo
  heroLines.forEach((line, i) => {
    const delay = 0.1 + i * 0.12;
    line.style.transition = `transform 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}s, opacity 0.9s ease ${delay}s`;
    line.style.opacity = "1";
    line.style.transform = "translateY(0)";
  });

  // Meta
  if (heroMetaEl) {
    heroMetaEl.style.transition = "opacity 0.8s ease 0s";
    heroMetaEl.style.opacity = "1";
  }

  // Nome
  if (heroNameEl) {
    heroNameEl.style.transition = "all 0.8s cubic-bezier(0.22,1,0.36,1) 0.05s";
    heroNameEl.style.opacity = "1";
    heroNameEl.style.transform = "translateY(0)";
  }

  // Portrait
  if (heroPortraitEl) {
    heroPortraitEl.style.transition = "all 1s cubic-bezier(0.22,1,0.36,1) 0.3s";
    heroPortraitEl.style.opacity = "1";
    heroPortraitEl.style.transform = "translateY(0)";
  }

  // Aside
  if (heroAsideEl) {
    heroAsideEl.style.transition = "all 0.8s cubic-bezier(0.22,1,0.36,1) 0.6s";
    heroAsideEl.style.opacity = "1";
    heroAsideEl.style.transform = "translateY(0)";
  }

  // Vote block
  if (heroVoteEl) {
    heroVoteEl.style.transition = "all 0.8s cubic-bezier(0.22,1,0.36,1) 0.7s";
    heroVoteEl.style.opacity = "1";
    heroVoteEl.style.transform = "translateY(0)";
  }

  // Foot
  if (heroFootEl) {
    heroFootEl.style.transition = "opacity 0.8s ease 0.9s";
    heroFootEl.style.opacity = "1";
  }

  // Apos entrada terminar (~2s), remove transitions e libera scroll-linked
  setTimeout(() => {
    heroLines.forEach((e) => (e.style.transition = "none"));
    [heroNameEl, heroMetaEl, heroVoteEl, heroFootEl, heroPortraitEl, heroAsideEl].forEach((el) => {
      if (el) el.style.transition = "none";
    });
    heroFloats.forEach((f) => (f.style.transition = "none"));
    refreshCache();
    heroReady = true;
  }, 2300);
}

// Roda apos o loader sumir
function runHeroAnimation() {
  // Garante scroll no topo
  window.scrollTo(0, 0);
  // Pequeno delay pra loader sair
  setTimeout(playHeroEntry, 900);
}

if (document.readyState === "complete") {
  runHeroAnimation();
} else {
  window.addEventListener("load", runHeroAnimation);
}

// ============ PORTRAIT TILT (3D) — leve ============
const portraitFrame = document.querySelector(".portrait-frame");
const portraitWrap = document.querySelector(".portrait");
if (portraitFrame && portraitWrap) {
  let tiltRaf = null;
  portraitWrap.addEventListener("mousemove", (e) => {
    if (tiltRaf) return;
    tiltRaf = requestAnimationFrame(() => {
      const rect = portraitFrame.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
      portraitFrame.style.transform = `perspective(1200px) rotateX(${y * -4}deg) rotateY(${x * 4}deg)`;
      tiltRaf = null;
    });
  });
  portraitWrap.addEventListener("mouseleave", () => {
    portraitFrame.style.transform = "perspective(1200px) rotateX(0) rotateY(0)";
  });
}

// ============ CONFETE DOURADO ============
function fireConfetti(originX, originY) {
  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;inset:0;pointer-events:none;z-index:9999;width:100vw;height:100vh";
  document.body.appendChild(canvas);
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext("2d");

  const colors = ["#ffd24a", "#ffdf6b", "#fff0a3", "#ffb400", "#ffd000", "#ffffff"];
  const particles = [];
  const cx = originX || window.innerWidth / 2;
  const cy = originY || window.innerHeight / 2;

  for (let i = 0; i < 180; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 14 + 6;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 6,
      gravity: 0.35,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 14,
      life: 1,
      decay: Math.random() * 0.005 + 0.005,
    });
  }

  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = 0;
    particles.forEach((p) => {
      if (p.life <= 0) return;
      alive++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;
      p.life -= p.decay;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.55);
      ctx.restore();
    });

    frame++;
    if (alive > 0 && frame < 350) {
      requestAnimationFrame(animate);
    } else {
      canvas.remove();
    }
  }
  animate();
}

// ============ URNA ELETRONICA — CONTROLE POR SCROLL ============
const urnaEl = document.getElementById("urnaSim");
const urnaKeysEl = document.getElementById("urnaKeys");
let urnaState = {
  sequence: ["?", "?"],
  digitEls: null,
  nameEl: null,
  partyEl: null,
  photoImg: null,
  stateTyping: null,
  stateConfirmed: null,
  filledDigits: -1,
  confirmed: false,
  pressedKey: null,
};

if (urnaEl && urnaKeysEl) {
  urnaState.digitEls = urnaEl.querySelectorAll(".urna-input .ud");
  urnaState.nameEl = urnaEl.querySelector(".ud-name");
  urnaState.partyEl = urnaEl.querySelector(".ud-party");
  urnaState.photoImg = urnaEl.querySelector(".urna-photo img");
  urnaState.stateTyping = urnaEl.querySelector(".urna-typing");
  urnaState.stateConfirmed = urnaEl.querySelector(".urna-confirmed");
}

function setUrnaProgress(progress) {
  if (!urnaEl || !urnaState.digitEls) return;
  const { sequence, digitEls, nameEl, partyEl, photoImg, stateTyping, stateConfirmed } = urnaState;

  // Phases (apertado pra descer rapido apos confirmar):
  // 0.00 - 0.05: nada
  // 0.05 - 0.50: digita os 5 numeros
  // 0.50 - 0.62: pausa mostrando numero completo
  // 0.62 - 0.72: pressiona CONFIRMA
  // 0.72 - 1.00: VOTO CONFIRMADO + confete (ultimo terco)

  const typeStart = 0.05;
  const typeEnd = 0.5;
  const confirmStart = 0.62;
  const confirmedStart = 0.72;

  // Calcular quantos digitos estao preenchidos
  const totalDigits = sequence.length;
  let targetDigits = -1;
  if (progress >= typeStart) {
    const typeProgress = (progress - typeStart) / (typeEnd - typeStart);
    targetDigits = Math.min(totalDigits, Math.floor(typeProgress * totalDigits));
  }

  // Atualizar digitos
  if (targetDigits !== urnaState.filledDigits) {
    // Quando avanca: dispara press effect pra cada novo digito
    if (targetDigits > urnaState.filledDigits) {
      for (let i = Math.max(0, urnaState.filledDigits); i < targetDigits; i++) {
        if (i < 0 || i >= totalDigits) continue;
        // Preenche digito
        digitEls[i].textContent = sequence[i];
        digitEls[i].classList.remove("filled");
        void digitEls[i].offsetWidth; // restart animation
        digitEls[i].classList.add("filled");

        // Press effect (sempre, mesmo se for a mesma tecla)
        const k = urnaKeysEl.querySelector(`[data-key="${sequence[i]}"]`);
        if (k) {
          k.classList.remove("pressed");
          void k.offsetWidth;
          k.classList.add("pressed");
          if (k._pressTimeout) clearTimeout(k._pressTimeout);
          k._pressTimeout = setTimeout(() => k.classList.remove("pressed"), 380);
        }
      }
    } else {
      // Voltando: limpar digitos
      for (let i = targetDigits; i < totalDigits; i++) {
        if (i < 0) continue;
        digitEls[i].textContent = "_";
        digitEls[i].classList.remove("filled");
      }
    }
    urnaState.filledDigits = targetDigits;
  }

  // Mostrar nome/foto quando todos digitos preenchidos
  if (targetDigits >= totalDigits) {
    if (nameEl && nameEl.textContent !== "RÔNEY NEMER") {
      nameEl.textContent = "RÔNEY NEMER";
      partyEl.textContent = "PP";
      if (photoImg) photoImg.style.opacity = "1";
    }
  } else {
    if (nameEl && nameEl.textContent !== "—") {
      nameEl.textContent = "—";
      partyEl.textContent = "—";
      if (photoImg) photoImg.style.opacity = "0.15";
    }
  }

  // CONFIRMA pressionado
  const confirmaKey = urnaKeysEl.querySelector('[data-key="confirma"]');
  if (progress >= confirmStart && progress < confirmedStart) {
    if (confirmaKey && !confirmaKey.classList.contains("pressed")) {
      confirmaKey.classList.add("pressed");
    }
  } else if (progress < confirmStart) {
    if (confirmaKey && confirmaKey.classList.contains("pressed")) {
      confirmaKey.classList.remove("pressed");
    }
  }

  // Estado: VOTO CONFIRMADO + confete
  if (progress >= confirmedStart && !urnaState.confirmed) {
    urnaState.confirmed = true;
    if (stateTyping) stateTyping.classList.remove("active");
    if (stateConfirmed) stateConfirmed.classList.add("active");
    // Confete
    const rect = urnaEl.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      fireConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
  } else if (progress < confirmedStart && urnaState.confirmed) {
    urnaState.confirmed = false;
    if (stateConfirmed) stateConfirmed.classList.remove("active");
    if (stateTyping) stateTyping.classList.add("active");
  }
}

// ============ URNA INTERATIVA — TOQUE NO MOBILE ============
// O usuario digita o numero como numa urna real (so smartphone)
if (isMobileLayout && urnaEl && urnaKeysEl) {
  let mobileTyped = [];
  let mobileConfirmed = false;

  const mDigitEls = urnaEl.querySelectorAll(".urna-input .ud");
  const mStateTyping = urnaEl.querySelector(".urna-typing");
  const mStateConfirmed = urnaEl.querySelector(".urna-confirmed");
  const mConfirmedName = urnaEl.querySelector(".confirmed-name");
  const mNameEl = urnaEl.querySelector(".ud-name");
  const mPartyEl = urnaEl.querySelector(".ud-party");
  const mPhotoImg = urnaEl.querySelector(".urna-photo img");

  function mPressFx(key) {
    const k = urnaKeysEl.querySelector(`[data-key="${key}"]`);
    if (!k) return;
    k.classList.remove("pressed");
    void k.offsetWidth;
    k.classList.add("pressed");
    if (k._mtt) clearTimeout(k._mtt);
    k._mtt = setTimeout(() => k.classList.remove("pressed"), 380);
  }

  const M_TOTAL = urnaState.sequence.length;

  function mAddDigit(d) {
    if (mobileTyped.length >= M_TOTAL) return;
    const idx = mobileTyped.length;
    mobileTyped.push(d);
    const el = mDigitEls[idx];
    if (!el) return;
    el.textContent = d;
    el.classList.remove("filled");
    void el.offsetWidth;
    el.classList.add("filled");

    // Numero oficial ainda nao definido: qualquer sequencia completa revela o candidato
    if (mobileTyped.length === M_TOTAL) {
      if (mNameEl) mNameEl.textContent = "RÔNEY NEMER";
      if (mPartyEl) mPartyEl.textContent = "PP";
      if (mPhotoImg) mPhotoImg.style.opacity = "1";
    }
  }

  function mCorrigir() {
    mobileTyped = [];
    mDigitEls.forEach((el) => {
      el.textContent = "_";
      el.classList.remove("filled");
    });
    if (mNameEl) mNameEl.textContent = "—";
    if (mPartyEl) mPartyEl.textContent = "—";
    if (mPhotoImg) mPhotoImg.style.opacity = "0.15";
  }

  function mConfirmar() {
    if (mobileTyped.length !== M_TOTAL) return;
    mobileConfirmed = true;
    if (mConfirmedName) {
      mConfirmedName.textContent = "RÔNEY NEMER · PROGRESSISTAS";
    }
    if (mStateTyping) mStateTyping.classList.remove("active");
    if (mStateConfirmed) mStateConfirmed.classList.add("active");

    // Confete
    const rect = urnaEl.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      fireConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
  }

  urnaKeysEl.querySelectorAll("[data-key]").forEach((k) => {
    k.style.cursor = "pointer";
    k.style.userSelect = "none";
    k.addEventListener("click", () => {
      const key = k.dataset.key;
      mPressFx(key);
      if (mobileConfirmed) return;
      if (key === "corrige") return mCorrigir();
      if (key === "confirma") return mConfirmar();
      if (/^[0-9]$/.test(key)) mAddDigit(key);
    });
  });
}

// ============ TITULO DO MOVIMENTO — entrada das linhas ============
function initAcordaTitle() {
  const lines = document.querySelectorAll(".acorda-title .ac-line");
  if (!lines.length) return;
  if (!("IntersectionObserver" in window)) {
    lines.forEach((l) => l.classList.add("in"));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          lines.forEach((line, i) => {
            setTimeout(() => line.classList.add("in"), i * 220);
          });
          obs.disconnect();
        }
      });
    },
    { threshold: 0.3 }
  );
  obs.observe(document.querySelector(".acorda"));
}
initAcordaTitle();

// ============ TEXT REVEAL — palavra por palavra ============
function initTextReveal() {
  const titles = document.querySelectorAll(".row-title, .voto-sub");
  titles.forEach((title) => {
    if (title.dataset.split === "done") return;
    // Preserva quebras de linha e tags
    const html = title.innerHTML;
    const parts = html.split(/(<br\s*\/?>|<em>.*?<\/em>[.,;:!?]*|<strong>.*?<\/strong>[.,;:!?]*)/gi);
    let newHtml = "";
    parts.forEach((part) => {
      if (!part) return;
      if (part.match(/^<br|^<em|^<strong/i)) {
        // Tag inteira: dividir conteudo interno em palavras
        const tagMatch = part.match(/^(<\w+>)(.*?)(<\/\w+>)([.,;:!?]*)$/i);
        if (tagMatch) {
          // Cola pontuacao final dentro da ultima palavra para evitar quebra de linha
          const innerText = tagMatch[2] + (tagMatch[4] || "");
          const inner = innerText
            .split(/(\s+)/)
            .map((w) =>
              w.trim() ? `<span class="rw"><span class="rw-i">${w}</span></span>` : w
            )
            .join("");
          newHtml += tagMatch[1] + inner + tagMatch[3];
        } else {
          newHtml += part;
        }
      } else {
        // Texto normal: dividir em palavras
        newHtml += part
          .split(/(\s+)/)
          .map((w) =>
            w.trim() ? `<span class="rw"><span class="rw-i">${w}</span></span>` : w
          )
          .join("");
      }
    });
    title.innerHTML = newHtml;
    title.dataset.split = "done";
  });

  // Observer pra disparar
  const splitObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const words = entry.target.querySelectorAll(".rw-i");
        words.forEach((w, i) => {
          setTimeout(() => w.classList.add("up"), i * 70);
        });
        splitObs.unobserve(entry.target);
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -50px 0px" }
  );
  titles.forEach((t) => splitObs.observe(t));
}
initTextReveal();

// ============ NUMERO DO PARTIDO SCRAMBLE ============
const votoDigits = document.querySelectorAll(".voto-number .d");
if (votoDigits.length && "IntersectionObserver" in window) {
  const votoObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        votoDigits.forEach((digit, i) => {
          const final = digit.textContent;
          let count = 0;
          const max = 12 + i;
          digit.style.opacity = "0";
          setTimeout(() => {
            digit.style.opacity = "1";
            const interval = setInterval(() => {
              digit.textContent = Math.floor(Math.random() * 10);
              count++;
              if (count >= max) {
                clearInterval(interval);
                digit.textContent = final;
              }
            }, 60);
          }, i * 100);
        });
        votoObs.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );
  const votoNumber = document.querySelector(".voto-number");
  if (votoNumber) votoObs.observe(votoNumber);
}

// ============ TOAST NOTIFICATIONS ============
const toastContainer = document.getElementById("toastContainer");
function showToast(title, message, type = "info") {
  if (!toastContainer) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  const iconEl = document.createElement("div");
  iconEl.className = "toast-icon";
  iconEl.textContent = type === "success" ? "✓" : type === "error" ? "✕" : "ⓘ";

  const msgEl = document.createElement("div");
  msgEl.className = "toast-msg";

  const strongEl = document.createElement("strong");
  strongEl.textContent = title;
  msgEl.appendChild(strongEl);

  if (message) {
    const smallEl = document.createElement("small");
    smallEl.textContent = message;
    msgEl.appendChild(smallEl);
  }

  toast.appendChild(iconEl);
  toast.appendChild(msgEl);
  toastContainer.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 500);
  }, 3500);
}

// ============ MENU ATIVO POR SECAO ============
function initActiveSection() {
  const sections = [
    { id: "home", label: "Início" },
    { id: "sobre", label: "Sobre" },
    { id: "bandeiras", label: "Bandeiras" },
    { id: "voto", label: "★" },
    { id: "trajetoria", label: "Trajetória" },
    { id: "contato", label: "Contato" },
  ];
  const navLinks = document.querySelectorAll(".tb-right a");
  if (!navLinks.length) return;

  const sectionEls = sections
    .map((s) => document.getElementById(s.id))
    .filter(Boolean);

  if (!("IntersectionObserver" in window)) return;

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const href = link.getAttribute("href");
            if (href === "#" + id) link.classList.add("active");
            else link.classList.remove("active");
          });
        }
      });
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
  );

  sectionEls.forEach((sec) => obs.observe(sec));
}
initActiveSection();

// ============ BACK TO TOP ============
const backToTopBtn = document.getElementById("backToTop");
const shareBtnFloat = document.getElementById("shareBtn");

window.addEventListener("scroll", () => {
  if (window.scrollY > 600) {
    backToTopBtn?.classList.add("visible");
    shareBtnFloat?.classList.add("visible");
  } else {
    backToTopBtn?.classList.remove("visible");
    shareBtnFloat?.classList.remove("visible");
  }
}, { passive: true });

backToTopBtn?.addEventListener("click", () => {
  // Scroll instantaneo pro topo
  isAnchorJumping = true;
  window.scrollTo({ top: 0, behavior: "instant" });

  // Reseta todos os data-anim (vao re-disparar conforme rolar)
  document.querySelectorAll("[data-anim]").forEach((el) => {
    el.classList.remove("in");
  });

  // Reseta a animacao de entrada do hero e dispara de novo
  setInitialHeroState();
  heroReady = false;
  setTimeout(() => {
    playHeroEntry();
    isAnchorJumping = false;
    // Marca o que esta visivel agora (no topo) como "in"
    document.querySelectorAll("[data-anim]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        el.classList.add("in");
      }
    });
  }, 100);

  showToast("Voltando ao topo", "★ Rôney Nemer · Progressistas");
});

// ============ SHARE (Web Share API + fallback) ============
async function sharePage() {
  const shareData = {
    title: "Rôney Nemer · Progressistas · DF",
    text: "Rôney Nemer — Pré-candidato a Deputado Distrital pelo Progressistas (PP) · Trabalho por todo o DF em 2026!",
    url: window.location.href,
  };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      showToast("Compartilhado!", "Obrigado por espalhar a palavra ★", "success");
    } catch (err) {
      if (err.name !== "AbortError") {
        copyToClipboard(window.location.href, "Link copiado!");
      }
    }
  } else {
    copyToClipboard(window.location.href, "Link copiado!");
  }
}

shareBtnFloat?.addEventListener("click", sharePage);

// ============ COPIAR PRO CLIPBOARD ============
async function copyToClipboard(text, successMsg = "Copiado!") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg, "Cole onde quiser ★", "success");
  } catch {
    // Fallback: textarea hack
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg, "Cole onde quiser ★", "success");
    } catch {
      showToast("Erro ao copiar", "Tente novamente", "error");
    }
    ta.remove();
  }
}

// ============ MODAIS GENÉRICOS (apoio, termos, privacidade) ============
const apoioModal = document.getElementById("apoioModal");
const termsModal = document.getElementById("termsModal");
const privacyModal = document.getElementById("privacyModal");

function openModal(modal) {
  if (!modal) return;
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeAllModals() {
  document.querySelectorAll(".modal.open").forEach((m) => m.classList.remove("open"));
  document.body.style.overflow = "";
}
function openApoioModal() { openModal(apoioModal); }
function closeApoioModal() { closeAllModals(); }

// Triggers
document.querySelectorAll("[data-open-apoio]").forEach((btn) => {
  btn.addEventListener("click", (e) => { e.preventDefault(); openModal(apoioModal); });
});
document.querySelectorAll("[data-open-terms]").forEach((btn) => {
  btn.addEventListener("click", (e) => { e.preventDefault(); openModal(termsModal); });
});
document.querySelectorAll("[data-open-privacy]").forEach((btn) => {
  btn.addEventListener("click", (e) => { e.preventDefault(); openModal(privacyModal); });
});

// Fechar
document.querySelectorAll("[data-modal-close]").forEach((btn) => {
  btn.addEventListener("click", closeAllModals);
});

// ESC fecha tudo
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.querySelector(".modal.open")) {
    closeAllModals();
  }
});

// Acoes do modal
document.querySelector("[data-share-whatsapp]")?.addEventListener("click", () => {
  const text = encodeURIComponent(
    "★ Rôney Nemer — Progressistas (PP), Deputado Distrital DF · Trabalho por todo o DF · " + window.location.href
  );
  window.open(`https://wa.me/?text=${text}`, "_blank");
  showToast("Abrindo WhatsApp", "Compartilhe com a galera ★", "success");
});

document.querySelector("[data-copy-number]")?.addEventListener("click", () => {
  copyToClipboard(
    "Rôney Nemer · Progressistas (PP) · Deputado Distrital DF",
    "Copiado! Número oficial em breve."
  );
});

document.querySelector("[data-share-native]")?.addEventListener("click", () => {
  sharePage();
  closeApoioModal();
});

// ============ COOKIES BANNER (LGPD) — so fecha por click ============
const cookiesBanner = document.getElementById("cookiesBanner");
const COOKIES_KEY = "roney_cookies_consent";

function showCookiesBanner() {
  if (!cookiesBanner) return;
  const consent = localStorage.getItem(COOKIES_KEY);
  if (consent) return;
  setTimeout(() => {
    cookiesBanner.classList.add("visible");
    cookiesBanner.setAttribute("aria-hidden", "false");
  }, 2500);
}

function setCookiesConsent(value) {
  try {
    localStorage.setItem(COOKIES_KEY, value);
    localStorage.setItem(COOKIES_KEY + "_date", new Date().toISOString());
  } catch (e) {}
  cookiesBanner?.classList.remove("visible");
  cookiesBanner?.setAttribute("aria-hidden", "true");
  showToast(
    value === "accepted" ? "Cookies aceitos" : "Cookies rejeitados",
    value === "accepted" ? "Obrigado pelo consentimento ★" : "Sua preferência foi salva",
    "success"
  );
}

document.querySelector("[data-cookies-accept]")?.addEventListener("click", () => {
  setCookiesConsent("accepted");
});
document.querySelector("[data-cookies-reject]")?.addEventListener("click", () => {
  setCookiesConsent("rejected");
});

// Banner NAO fecha por click no link "Saiba mais" (so abre o modal)
document.querySelectorAll(".cb-link").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.stopPropagation();
  });
});

showCookiesBanner();

// ============ PRE-LOADER DE IMAGENS CRITICAS ============
function preloadImages(srcs) {
  return Promise.all(
    srcs.map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = resolve;
          img.onerror = resolve; // continua mesmo se falhar
          img.src = src;
        })
    )
  );
}

// Espera fontes + imagens criticas antes de liberar o site
const criticalImages = [
  "img/roney.png?v=3",
];

Promise.all([
  preloadImages(criticalImages),
  document.fonts ? document.fonts.ready : Promise.resolve(),
]).then(() => {
  document.documentElement.classList.add("assets-ready");
});

// ============ CONSOLE SIGNATURE ============
console.log(
  "%c★ RÔNEY NEMER · PROGRESSISTAS · DF ★",
  "background: #ffb400; color: #131002; font-size: 24px; font-weight: bold; padding: 12px 24px; border-radius: 4px;"
);
