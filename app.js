/* ==========================================================================
   牟伯然 · 劳力士教授 | 金陵时计宗师典藏馆
   Interactive Chronometry Engine, 3-Page Navigation & Particle Burst System
   ========================================================================== */

(() => {
  const PAGE_META = {
    1: 'CHAPTER I · 牟伯然 宗师档案',
    2: 'CHAPTER II · 劳力士教授定律',
    3: 'CHAPTER III · 金陵雅颂礼赞',
  };

  let currentPage = 1;
  let isTransitioning = false;
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, nx: 0, ny: 0 };

  // ==================== 1. CHRONOS CANVAS ENGINE ====================
  const canvas = document.getElementById('chronos-canvas');
  const ctx = canvas.getContext('2d');
  let cw = 0;
  let ch = 0;

  const dustParticles = [];
  const burstParticles = [];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initDust() {
    dustParticles.length = 0;
    const count = Math.min(72, Math.floor((window.innerWidth * window.innerHeight) / 22000));
    for (let i = 0; i < count; i++) {
      dustParticles.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        r: Math.random() * 1.8 + 0.5,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -Math.random() * 0.35 - 0.08,
        alpha: Math.random() * 0.55 + 0.15,
        gold: Math.random() > 0.25,
      });
    }
  }

  function spawnGoldBurst(cx, cy, count = 42) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = Math.random() * 5.2 + 2.2;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * 2.8 + 1.2,
        life: 1,
        decay: Math.random() * 0.018 + 0.012,
        emerald: Math.random() > 0.72,
      });
    }
  }

  function drawChronosBackground(nowMs) {
    ctx.clearRect(0, 0, cw, ch);

    const centerX = cw * 0.5 + mouse.nx * 18;
    const centerY = ch * 0.5 + mouse.ny * 14;
    const baseRadius = Math.min(cw, ch) * 0.44;
    const t = nowMs * 0.001;

    ctx.save();
    ctx.translate(centerX, centerY);

    // Outer hairlines & 60 minute ticks
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(t * 0.025);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const isMajor = i % 5 === 0;
      const r1 = baseRadius - (isMajor ? 14 : 6);
      const r2 = baseRadius;
      ctx.strokeStyle = isMajor ? 'rgba(212, 175, 55, 0.22)' : 'rgba(212, 175, 55, 0.08)';
      ctx.lineWidth = isMajor ? 1.4 : 0.7;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.restore();

    // Inner counter-rotating emerald tourbillon track
    ctx.save();
    ctx.rotate(-t * 0.05);
    ctx.setLineDash([4, 12]);
    ctx.strokeStyle = 'rgba(0, 140, 86, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius * 0.76, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Silky Rolex-style continuous sweep second hand
    const now = new Date();
    const secAngle =
      ((now.getSeconds() + now.getMilliseconds() / 1000) / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(secAngle);
    const grad = ctx.createLinearGradient(0, 0, baseRadius * 0.94, 0);
    grad.addColorStop(0, 'rgba(212, 175, 55, 0.02)');
    grad.addColorStop(1, 'rgba(245, 225, 164, 0.22)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-baseRadius * 0.14, 0);
    ctx.lineTo(baseRadius * 0.94, 0);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Floating Jinling gold & emerald dust
    for (const p of dustParticles) {
      p.x += p.vx + mouse.nx * 0.12;
      p.y += p.vy;
      if (p.y < -10) {
        p.y = ch + 10;
        p.x = Math.random() * cw;
      }
      if (p.x < -10) p.x = cw + 10;
      if (p.x > cw + 10) p.x = -10;

      ctx.fillStyle = p.gold
        ? `rgba(232, 198, 108, ${p.alpha})`
        : `rgba(24, 190, 120, ${p.alpha * 0.85})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Burst shockwave particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vx *= 0.96;
      b.vy *= 0.96;
      b.life -= b.decay;
      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      ctx.fillStyle = b.emerald
        ? `rgba(38, 224, 144, ${b.life})`
        : `rgba(245, 225, 164, ${b.life})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(drawChronosBackground);
  }

  resizeCanvas();
  initDust();
  requestAnimationFrame(drawChronosBackground);
  window.addEventListener('resize', () => {
    resizeCanvas();
    initDust();
  });

  // ==================== 2. CUSTOM MAGNETIC CURSOR & TILT ====================
  const cursorGlow = document.getElementById('cursor-glow');
  const cursorRing = document.getElementById('cursor-ring');

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.nx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ny = (e.clientY / window.innerHeight - 0.5) * 2;

    if (cursorGlow) {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }
    if (cursorRing) {
      cursorRing.style.left = `${e.clientX}px`;
      cursorRing.style.top = `${e.clientY}px`;
    }
  });

  document.querySelectorAll('button, a, .tilt-card, .clickable-spec, .vermilion-seal').forEach((el) => {
    el.addEventListener('mouseenter', () => cursorRing?.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursorRing?.classList.remove('hovering'));
  });

  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -7;
      const ry = ((x / rect.width) - 0.5) * 7;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      card.style.setProperty('--gx', `${(x / rect.width) * 100}%`);
      card.style.setProperty('--gy', `${(y / rect.height) * 100}%`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    });
  });

  // ==================== 3. LIVE NANJING CHRONOMETER CLOCK ====================
  const clockEl = document.getElementById('nanjing-clock');
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const cs = String(Math.floor(now.getMilliseconds() / 10)).padStart(2, '0');
    clockEl.textContent = `${formatter.format(now)}.${cs}`;
    requestAnimationFrame(updateClock);
  }
  requestAnimationFrame(updateClock);

  // ==================== 4. 3-PAGE EXHIBITION NAVIGATION ====================
  const curtain = document.getElementById('page-curtain');
  const curtainLabel = document.getElementById('curtain-label');
  const pageViews = document.querySelectorAll('.page-view');
  const navPills = document.querySelectorAll('.nav-pill');
  const dockDots = document.querySelectorAll('.dock-dot');
  const pageCounter = document.getElementById('page-counter');
  const prevBtn = document.getElementById('prev-page-btn');
  const nextBtn = document.getElementById('next-page-btn');

  function applyPageState(targetPage) {
    currentPage = targetPage;

    pageViews.forEach((pv) => {
      const idx = Number(pv.dataset.pageIndex);
      pv.classList.toggle('active', idx === currentPage);
    });

    navPills.forEach((pill) => {
      pill.classList.toggle('active', Number(pill.dataset.page) === currentPage);
    });

    dockDots.forEach((dot) => {
      dot.classList.toggle('active', Number(dot.dataset.page) === currentPage);
    });

    if (pageCounter) pageCounter.textContent = `PAGE 0${currentPage} / 03`;
    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === 3;

    window.scrollTo({ top: 0, behavior: 'instant' });
    history.replaceState(null, '', `#page-${currentPage}`);

    if (currentPage === 1) runCounters();
  }

  function goToPage(targetPage, skipCurtain = false) {
    const next = Math.max(1, Math.min(3, Number(targetPage)));
    if (next === currentPage && !skipCurtain) return;
    if (isTransitioning) return;

    if (skipCurtain) {
      applyPageState(next);
      return;
    }

    isTransitioning = true;
    if (curtainLabel) curtainLabel.textContent = PAGE_META[next];
    curtain.classList.remove('exit');
    curtain.classList.add('active');

    setTimeout(() => {
      applyPageState(next);
      curtain.classList.remove('active');
      curtain.classList.add('exit');

      setTimeout(() => {
        curtain.classList.remove('exit');
        isTransitioning = false;
      }, 480);
    }, 460);
  }

  document.querySelectorAll('[data-page]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      goToPage(Number(el.dataset.page));
    });
  });

  document.querySelectorAll('[data-goto]').forEach((el) => {
    el.addEventListener('click', () => {
      goToPage(Number(el.dataset.goto));
    });
  });

  prevBtn?.addEventListener('click', () => goToPage(currentPage - 1));
  nextBtn?.addEventListener('click', () => goToPage(currentPage + 1));

  window.addEventListener('keydown', (e) => {
    if (document.activeElement?.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
    if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
  });

  // Initial Hash Check
  const hashMatch = window.location.hash.match(/page-(\d)/);
  if (hashMatch) {
    const p = Number(hashMatch[1]);
    if (p >= 1 && p <= 3) applyPageState(p);
  }

  // ==================== 5. ANIMATED COUNTERS (PAGE 1) ====================
  function runCounters() {
    document.querySelectorAll('.counter').forEach((el) => {
      const fixedVal = el.dataset.fixed;
      if (fixedVal) {
        let step = 0;
        const timer = setInterval(() => {
          step++;
          el.textContent = (0.09 - step * 0.01).toFixed(2);
          if (step >= 8) {
            el.textContent = fixedVal;
            clearInterval(timer);
          }
        }, 55);
        return;
      }

      const target = Number(el.dataset.target || 0);
      const duration = 900;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
  runCounters();

  // ==================== 6. TOAST & COPY WECHAT ====================
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function handleCopyWechat(e) {
    const id = e.currentTarget.dataset.wechat || 'KIKIandLeo201123';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(id).then(() => {
        showToast(`✦ 已复制劳力士教授微信号：${id}`);
      }).catch(() => {
        showToast(`✦ 教授微信号：${id}`);
      });
    } else {
      showToast(`✦ 教授微信号：${id}`);
    }
    const rect = e.currentTarget.getBoundingClientRect();
    spawnGoldBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
  }

  document.getElementById('copy-wechat-hero')?.addEventListener('click', handleCopyWechat);
  document.getElementById('copy-wechat-card')?.addEventListener('click', handleCopyWechat);

  // ==================== 7. PAGE 2 INTERACTIVE HOROLOGY DIAL ====================
  const pillarCards = document.querySelectorAll('.pillar-card');
  const dialNeedle = document.getElementById('dial-needle');
  const readoutTag = document.getElementById('readout-tag');
  const readoutTitle = document.getElementById('readout-title');
  const readoutDesc = document.getElementById('readout-desc');
  const readoutScore = document.getElementById('readout-score');
  const readoutBar = document.getElementById('readout-bar');

  pillarCards.forEach((card) => {
    card.addEventListener('click', () => {
      pillarCards.forEach((c) => c.classList.remove('active'));
      card.classList.add('active');

      const angle = card.dataset.angle || '0';
      if (dialNeedle) dialNeedle.style.transform = `translateX(-50%) rotate(${angle}deg)`;
      if (readoutTag) readoutTag.textContent = card.dataset.calibre || '';
      if (readoutTitle) readoutTitle.textContent = card.dataset.title || '';
      if (readoutDesc) readoutDesc.textContent = card.dataset.desc || '';
      if (readoutScore) readoutScore.textContent = card.dataset.score || '100%';
      if (readoutBar) {
        readoutBar.style.width = '72%';
        requestAnimationFrame(() => {
          setTimeout(() => {
            readoutBar.style.width = '100%';
          }, 60);
        });
      }
    });
  });

  // ==================== 8. PAGE 3 SALUTE ENGINE & TRIBUTE WALL ====================
  const SALUTE_KEY = 'mu_boran_rolex_salute_count';
  const TRIBUTE_KEY = 'mu_boran_rolex_tributes';

  const saluteCountEl = document.getElementById('salute-count');
  const saluteBtn = document.getElementById('btn-salute');
  const saluteFeedback = document.getElementById('salute-feedback');
  const sealEl = document.getElementById('vermilion-seal');
  const tributeForm = document.getElementById('tribute-form');
  const tributeInput = document.getElementById('tribute-input');
  const tributeList = document.getElementById('testimonials-list');

  let saluteCount = Number(localStorage.getItem(SALUTE_KEY) || 1888);
  if (saluteCountEl) saluteCountEl.textContent = saluteCount.toLocaleString('en-US');

  const PRAISE_ECHOES = [
    '钟山钟声鸣响！敬祝劳力士教授牟伯然风采永驻、气贯长虹！',
    '天工精准 +1！D.C ROLEX 永远是群中无可替代的定海神针！',
    '金粉礼赞已送达！愿牟公紫气东来，宏图如恒动表芯般生生不息！',
    '秦淮夜月添清辉！向金陵才俊牟伯然教授致以最高敬意！',
  ];

  saluteBtn?.addEventListener('click', () => {
    saluteCount += 1;
    localStorage.setItem(SALUTE_KEY, String(saluteCount));
    if (saluteCountEl) saluteCountEl.textContent = saluteCount.toLocaleString('en-US');

    const rect = saluteBtn.getBoundingClientRect();
    spawnGoldBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 52);

    const msg = PRAISE_ECHOES[saluteCount % PRAISE_ECHOES.length];
    if (saluteFeedback) saluteFeedback.textContent = msg;
    showToast('♛ 金陵天文台金钟已鸣响 · 尊崇 +1');
  });

  sealEl?.addEventListener('click', () => {
    sealEl.classList.remove('stamped');
    void sealEl.offsetWidth;
    sealEl.classList.add('stamped');
    const rect = sealEl.getBoundingClientRect();
    spawnGoldBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 28);
    showToast('❖ 已加盖「劳力士教授」金陵朱砂御印');
  });

  function renderStoredTributes() {
    if (!tributeList) return;
    try {
      const saved = JSON.parse(localStorage.getItem(TRIBUTE_KEY) || '[]');
      saved.forEach((item) => {
        const div = document.createElement('div');
        div.className = 'tribute-item';
        const q = document.createElement('div');
        q.className = 'tribute-quote';
        q.textContent = `“${item.text}”`;
        const a = document.createElement('div');
        a.className = 'tribute-author';
        a.textContent = `—— ${item.author}`;
        div.append(q, a);
        tributeList.prepend(div);
      });
    } catch {
      // Ignore storage errors
    }
  }
  renderStoredTributes();

  tributeForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = tributeInput?.value.trim();
    if (!val) return;

    const entry = { text: val, author: '慕贤来宾 · 实时献辞' };
    try {
      const saved = JSON.parse(localStorage.getItem(TRIBUTE_KEY) || '[]');
      saved.push(entry);
      localStorage.setItem(TRIBUTE_KEY, JSON.stringify(saved.slice(-12)));
    } catch {
      // Ignore storage errors
    }

    const div = document.createElement('div');
    div.className = 'tribute-item';
    const q = document.createElement('div');
    q.className = 'tribute-quote';
    q.textContent = `“${entry.text}”`;
    const a = document.createElement('div');
    a.className = 'tribute-author';
    a.textContent = `—— ${entry.author}`;
    div.append(q, a);
    tributeList?.prepend(div);

    tributeInput.value = '';
    const rect = tributeForm.getBoundingClientRect();
    spawnGoldBurst(rect.left + rect.width / 2, rect.top, 30);
    showToast('✦ 您的锦绣赞辞已永久铭刻于典藏墙！');
  });
})();
