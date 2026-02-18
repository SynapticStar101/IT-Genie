// ═══════════════════════════════════════════════════════════
//  IT GENIE — Application Logic
// ═══════════════════════════════════════════════════════════

const App = (() => {

  // ── State ────────────────────────────────────────────────
  const state = {
    xp: 0,
    streak: 0,
    totalScenarios: 0,
    completedScenarios: {},  // { moduleId: count }
    completedModules: new Set(),
    earnedAchievements: new Set(),
    currentModule: null,
    currentScenario: null,
    currentStep: 0,
    selectedOption: null,
    answered: false
  };

  // ── Helpers ──────────────────────────────────────────────
  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function addXP(amount) {
    state.xp += amount;
    document.querySelectorAll('.xp-badge').forEach(el => {
      el.textContent = `⭐ ${state.xp} XP`;
      el.classList.add('xp-pop');
      setTimeout(() => el.classList.remove('xp-pop'), 500);
    });
    showToast(`+${amount} XP earned! ⭐`);
    checkAchievements();
  }

  function showToast(msg, duration = 2200) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), duration);
  }

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) { el.classList.add('active'); el.scrollTop = 0; window.scrollTo(0, 0); }
  }

  function updateProgressBar() {
    const done = state.completedModules.size;
    const pct = (done / 4) * 100;
    const fill = document.getElementById('progress-fill');
    const label = document.getElementById('progress-label');
    if (fill) fill.style.width = pct + '%';
    if (label) label.textContent = `${done} / 4 Mastered`;
  }

  function checkAchievements() {
    ACHIEVEMENTS.forEach(ach => {
      if (state.earnedAchievements.has(ach.id)) return;
      if (ach.condition(state, state.completedScenarios)) {
        state.earnedAchievements.add(ach.id);
        showToast(`🏆 Achievement Unlocked: ${ach.label}!`, 3000);
        renderAchievements();
      }
    });
  }

  function getGenieMsg(type) { return rand(GENIE_MESSAGES[type] || ['Great!']); }

  // ── Stars ─────────────────────────────────────────────────
  function createStars() {
    const container = document.getElementById('stars');
    if (!container) return;
    for (let i = 0; i < 80; i++) {
      const s = document.createElement('div');
      s.className = 'star';
      const size = Math.random() * 3 + 1;
      s.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        width: ${size}px;
        height: ${size}px;
        --dur: ${Math.random() * 4 + 2}s;
        --delay: ${Math.random() * 5}s;
      `;
      container.appendChild(s);
    }
  }

  // ── SCREEN: WELCOME ───────────────────────────────────────
  function startApp() {
    showScreen('screen-menu');
    renderMenu();
  }

  // ── SCREEN: MENU ──────────────────────────────────────────
  function renderMenu() {
    renderModuleGrid();
    renderAchievements();
    updateProgressBar();
    document.querySelectorAll('.xp-badge').forEach(el => el.textContent = `⭐ ${state.xp} XP`);
  }

  function renderModuleGrid() {
    const grid = document.getElementById('module-grid');
    if (!grid) return;
    grid.innerHTML = '';
    MODULES.forEach(mod => {
      const done = state.completedModules.has(mod.id);
      const scenDone = state.completedScenarios[mod.id] || 0;
      const card = document.createElement('div');
      card.className = `module-card ${done ? 'done' : ''}`;
      card.style.setProperty('--module-color', mod.color);
      card.style.setProperty('--module-glow', mod.glow);
      card.style.setProperty('--card-accent', mod.accent);
      card.innerHTML = `
        <span class="module-icon">${mod.icon}</span>
        <div class="module-name" style="color:${mod.color}">${mod.name}</div>
        <div class="module-desc">${mod.description}</div>
        <div class="module-count"><span>${scenDone} / ${mod.scenarios.length} completed</span></div>
      `;
      card.onclick = () => openModule(mod.id);
      grid.appendChild(card);
    });
  }

  function renderAchievements() {
    const sec = document.getElementById('achievements-section');
    if (!sec) return;
    const earned = ACHIEVEMENTS.filter(a => state.earnedAchievements.has(a.id));
    const locked = ACHIEVEMENTS.filter(a => !state.earnedAchievements.has(a.id));
    sec.innerHTML = `
      <h3>🏆 Achievements (${earned.length} / ${ACHIEVEMENTS.length})</h3>
      <div class="achievements-row">
        ${ACHIEVEMENTS.map(a => `
          <div class="achievement ${state.earnedAchievements.has(a.id) ? 'earned' : ''}" title="${a.desc}">
            <span class="achievement-icon">${a.icon}</span>
            <span>${a.label}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ── SCREEN: MODULE ────────────────────────────────────────
  function openModule(moduleId) {
    const mod = MODULES.find(m => m.id === moduleId);
    if (!mod) return;
    state.currentModule = mod;

    const body = document.getElementById('module-body');
    const scenDone = state.completedScenarios[mod.id] || 0;

    body.innerHTML = `
      <div class="module-header-banner" style="background: linear-gradient(135deg, ${mod.accent}, rgba(26,10,46,0.8)); border: 1px solid ${mod.color}40;">
        <span class="m-icon">${mod.icon}</span>
        <h2 style="color:${mod.color}">${mod.name}</h2>
        <p>${mod.description}</p>
        <p style="margin-top:0.5rem; font-size:0.82rem; opacity:0.7">${scenDone} / ${mod.scenarios.length} scenarios completed · ${mod.xpPerScenario} XP each</p>
      </div>

      <div class="genie-row" style="border-color:${mod.color}40; background: ${mod.accent}">
        <span class="genie-face">🧞</span>
        <div class="speech-bubble-mini">
          <p>${mod.tip}</p>
        </div>
      </div>

      <h2 class="section-title">🎯 Troubleshooting Scenarios</h2>
      <div class="scenario-list" id="scenario-list"></div>

      <div class="module-tip mt-2">
        <strong>🧞 Pro Tip:</strong> Complete scenarios in order — each one builds on concepts from the previous. The commands shown are real and can be used in production environments!
      </div>
    `;

    const list = document.getElementById('scenario-list');
    mod.scenarios.forEach((sc, idx) => {
      const done = isScenarioDone(mod.id, sc.id);
      const card = document.createElement('div');
      card.className = `scenario-card ${done ? 'done' : ''}`;
      card.innerHTML = `
        <div class="sc-number">${idx + 1}</div>
        <div class="sc-info">
          <div class="sc-title">${sc.title}</div>
          <div class="sc-desc">${sc.desc}</div>
          <div style="margin-top:0.4rem"><span class="sc-xp">+${mod.xpPerScenario} XP</span></div>
        </div>
        <div class="sc-status">${done ? '✅' : '→'}</div>
      `;
      card.onclick = () => openScenario(mod.id, sc.id);
      list.appendChild(card);
    });

    showScreen('screen-module');
  }

  function isScenarioDone(modId, scId) {
    if (!state._doneSc) state._doneSc = new Set();
    return state._doneSc.has(`${modId}::${scId}`);
  }

  function markScenarioDone(modId, scId) {
    if (!state._doneSc) state._doneSc = new Set();
    state._doneSc.add(`${modId}::${scId}`);
  }

  function goToMenu() {
    renderMenu();
    showScreen('screen-menu');
  }

  function backToModule() {
    openModule(state.currentModule.id);
  }

  // ── SCREEN: SCENARIO ──────────────────────────────────────
  function openScenario(moduleId, scenarioId) {
    const mod = MODULES.find(m => m.id === moduleId);
    const sc  = mod.scenarios.find(s => s.id === scenarioId);
    if (!mod || !sc) return;

    state.currentModule   = mod;
    state.currentScenario = sc;
    state.currentStep     = 0;
    state.answered        = false;
    state.selectedOption  = null;

    renderScenarioStep();
    showScreen('screen-scenario');
  }

  function renderScenarioStep() {
    const sc   = state.currentScenario;
    const mod  = state.currentModule;
    const step = sc.steps[state.currentStep];
    const total = sc.steps.length;
    const isLast = state.currentStep === total - 1;

    // Update step counter
    const counter = document.getElementById('step-counter');
    if (counter) counter.textContent = `Step ${state.currentStep + 1} of ${total}`;

    const body = document.getElementById('scenario-body');
    body.innerHTML = '';

    // Problem card (only on step 0)
    if (state.currentStep === 0) {
      body.insertAdjacentHTML('beforeend', `
        <div class="problem-card">
          <div class="prob-label">⚠️ Trouble Ticket</div>
          <h3>${sc.title}</h3>
          <p>${sc.desc}</p>
        </div>
      `);
    }

    // Genie tip
    body.insertAdjacentHTML('beforeend', `
      <div class="genie-tip-row">
        <span class="genie-mini">🧞</span>
        <p><strong>Genie says:</strong> ${step.hint}</p>
      </div>
    `);

    // Command buttons (if any)
    if (step.commands && step.commands.length > 0) {
      const cmdBtns = step.commands.map((c, i) =>
        `<button class="btn-show-cmd" onclick="App.showCommandModal(${state.currentStep}, ${i})">💻 ${c.label}</button>`
      ).join('');
      body.insertAdjacentHTML('beforeend', `<div class="step-nav mb-2">${cmdBtns}</div>`);
    }

    // Step card with question and options
    const optionsHtml = step.options.map((opt, i) => `
      <button class="option-btn" id="opt-${i}" onclick="App.selectOption(${i})">
        <span class="opt-arrow">▶</span>
        <span>${opt.text}</span>
      </button>
    `).join('');

    body.insertAdjacentHTML('beforeend', `
      <div class="step-card" id="step-card">
        <div class="step-q">${step.q}</div>
        <div class="options-list" id="options-list">
          ${optionsHtml}
        </div>
        <div id="explanation-area"></div>
        <div class="step-nav mt-1" id="step-nav" style="display:none">
          ${isLast
            ? `<button class="btn-next" onclick="App.finishScenario()">Complete Scenario ✅</button>`
            : `<button class="btn-next" onclick="App.nextStep()">Next Step →</button>`
          }
        </div>
      </div>
    `);
  }

  function selectOption(idx) {
    if (state.answered) return;
    state.answered = true;
    state.selectedOption = idx;

    const sc   = state.currentScenario;
    const step = sc.steps[state.currentStep];
    const opt  = step.options[idx];

    // Highlight selected option
    document.querySelectorAll('.option-btn').forEach((btn, i) => {
      btn.disabled = true;
      if (i === idx) btn.classList.add(opt.correct ? 'correct' : 'wrong');
    });

    // Highlight correct answer if wrong
    if (!opt.correct) {
      state.streak = 0;
      step.options.forEach((o, i) => {
        if (o.correct) document.getElementById(`opt-${i}`).classList.add('correct');
      });
    } else {
      state.streak++;
    }

    // Explanation
    const expArea = document.getElementById('explanation-area');
    const isCorrect = opt.correct;
    expArea.innerHTML = `
      <div class="explanation-panel ${isCorrect ? '' : 'wrong-panel'}">
        <div class="exp-title">${isCorrect ? '✅ ' + getGenieMsg('correct') : '❌ ' + getGenieMsg('wrong')}</div>
        <p>${opt.explain}</p>
      </div>
    `;

    // Show nav
    document.getElementById('step-nav').style.display = 'flex';
    checkAchievements();
  }

  function nextStep() {
    state.currentStep++;
    state.answered = false;
    state.selectedOption = null;
    renderScenarioStep();
    document.getElementById('screen-scenario').scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function finishScenario() {
    const sc  = state.currentScenario;
    const mod = state.currentModule;

    const alreadyDone = isScenarioDone(mod.id, sc.id);
    if (!alreadyDone) {
      markScenarioDone(mod.id, sc.id);
      state.completedScenarios[mod.id] = (state.completedScenarios[mod.id] || 0) + 1;
      state.totalScenarios++;
      addXP(mod.xpPerScenario);
      saveProgress();
    }

    // Check if entire module is done
    const allDone = state.completedScenarios[mod.id] >= mod.scenarios.length;
    if (allDone && !state.completedModules.has(mod.id)) {
      state.completedModules.add(mod.id);
      addXP(100); // bonus for module completion
      updateProgressBar();
      saveProgress();
    }

    showResolution(sc, mod, allDone);
  }

  function showResolution(sc, mod, moduleJustCompleted) {
    const body = document.getElementById('scenario-body');
    body.innerHTML = `
      <div class="resolution-card">
        <div class="res-title">🏆 SCENARIO COMPLETE!</div>
        <h3>${sc.title} — Resolved!</h3>
        <p>${sc.resolution}</p>
        <div class="xp-earned">+${mod.xpPerScenario} XP earned!</div>
      </div>

      <div class="genie-tip-row" style="margin-top:1rem">
        <span class="genie-mini">🧞</span>
        <p><strong>Genie says:</strong> ${getGenieMsg('correct')} You\'ve completed this scenario. Remember: the commands and steps you just learned are real-world techniques used by network engineers every day!</p>
      </div>

      <div class="step-nav" style="margin-top:1.5rem">
        ${moduleJustCompleted
          ? `<button class="btn-next" onclick="App.showModuleComplete()">See Module Completion 🏆</button>`
          : `<button class="btn-next" onclick="App.backToModule()">More Scenarios →</button>`
        }
        <button class="btn-show-cmd" onclick="App.goToMenu()">← Main Menu</button>
      </div>
    `;
    window.scrollTo(0, 0);
  }

  function showModuleComplete() {
    const mod  = state.currentModule;
    const body = document.getElementById('complete-body');
    const allModsDone = state.completedModules.size === MODULES.length;

    body.innerHTML = `
      <span class="complete-trophy">${mod.icon}</span>
      <h2>${mod.name} MASTERED!</h2>
      <p>${getGenieMsg('moduleComplete')}</p>
      <div class="complete-xp">+100 Bonus XP! Total: ⭐ ${state.xp} XP</div>

      <ul class="summary-list">
        ${mod.scenarios.map(s => `<li>${s.title}</li>`).join('')}
      </ul>

      <div style="display:flex;gap:0.8rem;flex-wrap:wrap;justify-content:center">
        ${allModsDone
          ? `<button class="btn-next glow-btn" onclick="App.showGrandWizard()">🧙 Claim Grand Wizard Title!</button>`
          : `<button class="btn-next" onclick="App.goToMenu()">Continue to Next Quest →</button>`
        }
      </div>
    `;

    showScreen('screen-complete');
  }

  function showGrandWizard() {
    const body = document.getElementById('grand-body');
    const allScenarios = MODULES.reduce((sum, m) => sum + m.scenarios.length, 0);

    body.innerHTML = `
      <span class="grand-genie">🧞</span>
      <h1>NETWORK WIZARD!</h1>
      <p class="grand-sub">You have mastered all four realms of networking knowledge!</p>

      <div class="final-stats">
        <div class="stat-pill"><span class="sp-val">${state.xp}</span><span class="sp-label">Total XP</span></div>
        <div class="stat-pill"><span class="sp-val">${state.totalScenarios}</span><span class="sp-label">Scenarios</span></div>
        <div class="stat-pill"><span class="sp-val">4</span><span class="sp-label">Modules</span></div>
        <div class="stat-pill"><span class="sp-val">${state.earnedAchievements.size}</span><span class="sp-label">Achievements</span></div>
      </div>

      <div class="grand-msg">
        <strong>🧞 The IT Genie speaks:</strong><br/><br/>
        ${getGenieMsg('allDone')}<br/><br/>
        You now possess the knowledge to troubleshoot <strong>Cisco AnyConnect VPNs</strong>,
        tame <strong>ASA and FTD Firewalls</strong>, manage <strong>Meraki infrastructure</strong>,
        and diagnose any <strong>WiFi issue</strong> that crosses your path.<br/><br/>
        Go forth, young wizard — the network is yours to command. ✨
      </div>

      <div style="display:flex;gap:0.8rem;flex-wrap:wrap;justify-content:center">
        <button class="btn-next glow-btn" onclick="App.goToMenu()">🧞 Return to Dashboard</button>
      </div>

      <div style="margin-top:2rem;text-align:left;max-width:500px;margin-left:auto;margin-right:auto">
        ${renderEarnedAchievements()}
      </div>
    `;

    showScreen('screen-grand');
  }

  function renderEarnedAchievements() {
    const earned = ACHIEVEMENTS.filter(a => state.earnedAchievements.has(a.id));
    if (!earned.length) return '';
    return `
      <h3 style="color:var(--gold);font-size:0.95rem;margin-bottom:0.8rem;text-transform:uppercase;letter-spacing:1px">🏆 Achievements Earned</h3>
      <div class="achievements-row">
        ${earned.map(a => `
          <div class="achievement earned">
            <span class="achievement-icon">${a.icon}</span>
            <span>${a.label}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ── MODAL: Commands ───────────────────────────────────────
  function showCommandModal(stepIdx, cmdIdx) {
    const sc   = state.currentScenario;
    const step = sc.steps[stepIdx];
    const cmd  = step.commands[cmdIdx];
    if (!cmd) return;

    const modal = document.getElementById('cmd-modal');
    const content = document.getElementById('modal-content');
    content.innerHTML = `
      <h3 style="color:var(--teal);margin-bottom:1rem;font-size:1rem">💻 ${cmd.label}</h3>
      <div class="cmd-box">
        <span class="cmd-label">Command / Reference</span>
        <button class="cmd-copy-btn" onclick="App.copyCmd(${stepIdx}, ${cmdIdx})">📋 Copy</button>
        ${escapeHtml(cmd.code)}
      </div>
      <p style="font-size:0.82rem;color:var(--text-dim);margin-top:0.8rem;line-height:1.6">
        <strong style="color:var(--gold-light)">🧞 Genie Note:</strong> These commands can be run in production.
        Always ensure you have proper authorization before running diagnostic commands on network equipment.
        Read-only show commands are safe; configuration commands require change management approval.
      </p>
    `;
    modal.classList.add('open');
  }

  function copyCmd(stepIdx, cmdIdx) {
    const sc  = state.currentScenario;
    const cmd = sc.steps[stepIdx].commands[cmdIdx];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cmd.code).then(() => showToast('📋 Copied to clipboard!'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = cmd.code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('📋 Copied!');
    }
  }

  function closeModal() {
    document.getElementById('cmd-modal').classList.remove('open');
  }

  function escapeHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // ── PERSISTENCE — localStorage ────────────────────────────
  const SAVE_KEY = 'itgenie_progress';

  function saveProgress() {
    try {
      const save = {
        xp: state.xp,
        streak: state.streak,
        totalScenarios: state.totalScenarios,
        completedScenarios: state.completedScenarios,
        completedModules: [...state.completedModules],
        earnedAchievements: [...state.earnedAchievements],
        doneSc: state._doneSc ? [...state._doneSc] : []
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (e) { /* localStorage unavailable (private mode) */ }
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const save = JSON.parse(raw);
      state.xp                  = save.xp || 0;
      state.streak              = save.streak || 0;
      state.totalScenarios      = save.totalScenarios || 0;
      state.completedScenarios  = save.completedScenarios || {};
      state.completedModules    = new Set(save.completedModules || []);
      state.earnedAchievements  = new Set(save.earnedAchievements || []);
      state._doneSc             = new Set(save.doneSc || []);
    } catch (e) { /* corrupt save — ignore */ }
  }

  // ── SERVICE WORKER REGISTRATION ───────────────────────────
  let swRegistration = null;
  let deferredInstallPrompt = null;

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;

    navigator.serviceWorker.register('/sw.js', { scope: '/' })
      .then(reg => {
        swRegistration = reg;

        // Check for updates on every page load
        reg.update();

        // New service worker waiting → show update banner
        if (reg.waiting) showUpdateBanner(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const newSW = reg.installing;
          newSW.addEventListener('statechange', () => {
            if (newSW.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateBanner(newSW);
            }
          });
        });
      })
      .catch(err => console.warn('[IT Genie] SW registration failed:', err));

    // Reload when the new SW takes control
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      window.location.reload();
    });
  }

  function showUpdateBanner(sw) {
    const existing = document.getElementById('update-banner');
    if (existing) return;
    const banner = document.createElement('div');
    banner.id = 'update-banner';
    banner.className = 'update-banner';
    banner.innerHTML = `
      <span>🧞 New version of IT Genie available!</span>
      <button onclick="document.getElementById('update-banner').remove(); arguments[0].target.dispatchEvent(new Event('swUpdate',{bubbles:true}))">Update Now</button>
    `;
    banner.addEventListener('swUpdate', () => { sw.postMessage({ type: 'SKIP_WAITING' }); });
    document.body.prepend(banner);
  }

  // ── PWA INSTALL PROMPT ────────────────────────────────────
  function setupPWAInstall() {
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const bar = document.getElementById('pwa-install-bar');
      if (bar) bar.style.display = 'block';
      const btn = document.getElementById('btn-pwa-install');
      if (btn) btn.addEventListener('click', () => {
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.then(choice => {
          if (choice.outcome === 'accepted') showToast('🧞 IT Genie installed! Find it on your home screen.');
          deferredInstallPrompt = null;
          if (bar) bar.style.display = 'none';
        });
      });
    });

    window.addEventListener('appinstalled', () => {
      showToast('✨ IT Genie is now installed!', 3000);
      const bar = document.getElementById('pwa-install-bar');
      if (bar) bar.style.display = 'none';
    });
  }

  // ── OFFLINE INDICATOR ─────────────────────────────────────
  function setupOfflineIndicator() {
    const bar = document.createElement('div');
    bar.className = 'offline-bar';
    bar.textContent = '📡 You are offline — IT Genie still works from cache!';
    document.body.appendChild(bar);

    const update = () => bar.classList.toggle('show', !navigator.onLine);
    window.addEventListener('online',  update);
    window.addEventListener('offline', update);
    update();
  }

  // ── INIT ──────────────────────────────────────────────────
  function init() {
    // Load saved progress before rendering anything
    loadProgress();
    createStars();

    // Inject XP animation keyframe
    const style = document.createElement('style');
    style.textContent = `
      @keyframes xpPop { 0% { transform: scale(1); } 50% { transform: scale(1.3); } 100% { transform: scale(1); } }
      .xp-pop { animation: xpPop 0.4s ease; }
    `;
    document.head.appendChild(style);

    // Register PWA service worker + features
    registerServiceWorker();
    setupPWAInstall();
    setupOfflineIndicator();

    // Keyboard accessibility: close modal on Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });
  }

  // Wrap addXP to also save progress
  const _addXP = addXP;
  function addXPAndSave(amount) {
    _addXP(amount);
    saveProgress();
  }

  // Run on load
  document.addEventListener('DOMContentLoaded', init);

  // ── Public API ───────────────────────────────────────────
  return {
    startApp,
    goToMenu,
    backToModule,
    openModule,
    openScenario,
    selectOption,
    nextStep,
    finishScenario,
    showModuleComplete,
    showGrandWizard,
    showCommandModal,
    copyCmd,
    closeModal
  };

})();
