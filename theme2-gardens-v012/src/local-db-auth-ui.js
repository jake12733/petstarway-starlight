// Local SQLite DB 4-provider authentication UI (Email + Google + Kakao + Apple)
// Strictly external JS/CSS (CSP compliant, no inline scripts/styles, no native form-action).

import { applyKoMapToTree } from './starlight-i18n.js?v=20261215bh1506';
import { CORE_KO_MAP } from './starlight-core-i18n.js?v=20261130bd';

const PROVIDER_META = {
  google: {
    label: 'Google',
    badgeClass: 'localdb-badge-google',
    placeholderEmail: 'guardian@gmail.com',
    placeholderName: '구글 보호자',
    cta: 'Google 계정으로 계속하기',
  },
  kakao: {
    label: '카카오',
    badgeClass: 'localdb-badge-kakao',
    placeholderEmail: 'guardian@kakao.com',
    placeholderName: '카카오 보호자',
    cta: '카카오 계정으로 계속하기',
  },
  apple: {
    label: 'Apple',
    badgeClass: 'localdb-badge-apple',
    placeholderEmail: 'guardian@icloud.com',
    placeholderName: '애플 보호자',
    cta: 'Apple 계정으로 계속하기',
  },
  email: {
    label: '이메일',
    badgeClass: 'localdb-badge-email',
    placeholderEmail: 'guardian@example.com',
    placeholderName: '별빛 보호자',
    cta: '이메일로 로그인',
  },
};

export function mountLocalDbAuth({authDialog, apiBase, authStatus, mode = 'local-db', onDisconnectedAuth = null, onAuthenticated}) {
  const actionsWrap = authDialog.querySelector('.login-sheet-actions');
  const emailBtn = authDialog.querySelector('[data-provider="email"]');
  const descEl = authDialog.querySelector('.login-sheet-description');
  const laterBtns = [...authDialog.querySelectorAll('[data-auth-cancel]')].filter(b => !b.classList.contains('login-sheet-close'));

  const panel = document.createElement('div');
  panel.className = 'localdb-panel';
  panel.hidden = true;
  panel.innerHTML = `
    <div class="localdb-head">
      <button type="button" class="localdb-back" data-ldb-back>← 다른 방식 선택</button>
      <span class="localdb-badge" data-ldb-badge></span>
    </div>
    <p class="localdb-hint" data-ldb-hint></p>
    <div class="localdb-tabs" data-ldb-tabs hidden>
      <button type="button" class="localdb-tab is-active" data-ldb-tab="login">로그인</button>
      <button type="button" class="localdb-tab" data-ldb-tab="register">회원가입</button>
    </div>
    <div class="localdb-recent" data-ldb-recent hidden>
      <p class="localdb-recent-label">저장된 로컬 DB 계정으로 바로 로그인</p>
      <div class="localdb-recent-list" data-ldb-recent-list></div>
    </div>
    <button type="button" class="localdb-social-cta" data-ldb-social-cta hidden></button>
    <p class="localdb-or-divider" data-ldb-or hidden>또는 이메일·비밀번호로 로그인</p>
    <div class="localdb-fields" data-ldb-fields>
      <label class="localdb-field" data-ldb-name-wrap>
        <span>표시 이름</span>
        <input type="text" data-ldb-name maxlength="40" autocomplete="name" placeholder="예: 보리 엄마">
      </label>
      <label class="localdb-field">
        <span>이메일</span>
        <input type="email" data-ldb-email maxlength="160" autocomplete="email" placeholder="guardian@example.com">
      </label>
      <label class="localdb-field" data-ldb-pw-wrap>
        <span>비밀번호</span>
        <input type="password" data-ldb-password maxlength="128" autocomplete="current-password" placeholder="8자 이상 입력">
      </label>
      <button type="button" class="localdb-submit" data-ldb-submit>계속하기</button>
    </div>
  `;
  authStatus.before(panel);

  const backBtn = panel.querySelector('[data-ldb-back]');
  const badgeEl = panel.querySelector('[data-ldb-badge]');
  const hintEl = panel.querySelector('[data-ldb-hint]');
  const tabsEl = panel.querySelector('[data-ldb-tabs]');
  const tabBtns = [...panel.querySelectorAll('[data-ldb-tab]')];
  const recentWrap = panel.querySelector('[data-ldb-recent]');
  const recentList = panel.querySelector('[data-ldb-recent-list]');
  const nameWrap = panel.querySelector('[data-ldb-name-wrap]');
  const nameInput = panel.querySelector('[data-ldb-name]');
  const emailInput = panel.querySelector('[data-ldb-email]');
  const pwWrap = panel.querySelector('[data-ldb-pw-wrap]');
  const pwInput = panel.querySelector('[data-ldb-password]');
  const submitBtn = panel.querySelector('[data-ldb-submit]');
  const socialCtaBtn = panel.querySelector('[data-ldb-social-cta]');
  const orDivider = panel.querySelector('[data-ldb-or]');

  let currentProvider = null;
  let emailTab = 'login';
  let busy = false;
  let cachedCatalog = null;

  function setStatus(message, isError = false) {
    authStatus.textContent = message || '';
    authStatus.hidden = !message;
    authStatus.classList.toggle('localdb-error', Boolean(message && isError));
  }

  function showPicker() {
    currentProvider = null;
    panel.hidden = true;
    actionsWrap.hidden = false;
    if (emailBtn) emailBtn.hidden = false;
    if (descEl) descEl.hidden = false;
    for (const b of laterBtns) b.hidden = false;
    setStatus('');
  }

  function syncEmailTab(nextTab) {
    emailTab = nextTab;
    for (const b of tabBtns) b.classList.toggle('is-active', b.dataset.ldbTab === nextTab);
    const isRegister = nextTab === 'register';
    nameWrap.hidden = !isRegister;
    pwInput.setAttribute('autocomplete', isRegister ? 'new-password' : 'current-password');
    submitBtn.textContent = isRegister ? '이메일로 회원가입' : '이메일로 로그인';
    setStatus('');
  }

  async function fetchCatalog() {
    const r = await fetch(`${apiBase}/auth/providers`, {cache: 'no-store', credentials: 'same-origin'});
    if (!r.ok) throw Error('로그인 서버 상태를 확인하지 못했습니다.');
    cachedCatalog = await r.json();
    return cachedCatalog;
  }

  function renderRecent(provider, accounts = []) {
    recentList.replaceChildren();
    if (!accounts.length) {
      recentWrap.hidden = true;
      return;
    }
    recentWrap.hidden = false;
    for (const acc of accounts) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'localdb-recent-chip';
      const title = document.createElement('strong');
      title.textContent = acc.displayName;
      const sub = document.createElement('small');
      sub.textContent = acc.email;
      btn.append(title, sub);
      btn.onclick = () => submitSocialDev(provider, acc.email, acc.displayName);
      recentList.append(btn);
    }
  }

  async function postAuth(endpoint, payload) {
    if (busy) return;
    busy = true;
    submitBtn.disabled = true;
    setStatus('SQLite 데이터베이스 인증 확인 중…');
    try {
      const r = await fetch(`${apiBase}/auth/${endpoint}`, {
        method: 'POST',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw Error(data.error || '로그인을 완료하지 못했습니다.');
      setStatus(`${data.user?.displayName || '보호자'}님, 환영합니다!`);
      await onAuthenticated(data.user);
      showPicker();
    } catch (e) {
      setStatus(e.message || '인증 중 오류가 발생했습니다.', true);
    } finally {
      busy = false;
      submitBtn.disabled = false;
    }
  }

  async function submitSocialDev(provider, email, displayName) {
    if (mode === 'disconnected' && onDisconnectedAuth) {
      const meta = PROVIDER_META[provider] || PROVIDER_META.email;
      const finalEmail = (email || '').trim() || meta.placeholderEmail;
      const finalName = (displayName || '').trim() || meta.placeholderName;
      await onDisconnectedAuth({provider, email: finalEmail, displayName: finalName, providerLabel: meta.label});
      showPicker();
      return;
    }
    return postAuth('social-dev', {provider, email, displayName});
  }

  async function submitForm() {
    if (!currentProvider || busy) return;
    const email = emailInput.value.trim();
    const password = pwInput.value;
    if (currentProvider === 'email') {
      if (emailTab === 'register') {
        const displayName = nameInput.value.trim();
        await postAuth('email/register', {email, password, displayName});
      } else {
        await postAuth('email/login', {email, password});
      }
      return;
    }
    if (mode === 'disconnected' && onDisconnectedAuth) {
      if (!email || password.length < 4) {
        setStatus('이메일과 비밀번호(4자 이상)를 모두 입력해주세요.', true);
        return;
      }
      const displayName = email.includes('@') ? email.split('@')[0] : email;
      await onDisconnectedAuth({provider: 'email', email, displayName, providerLabel: '이메일'});
      showPicker();
      return;
    }
    await postAuth('email/login', {email, password});
  }

  backBtn.onclick = showPicker;
  for (const b of tabBtns) b.onclick = () => syncEmailTab(b.dataset.ldbTab);
  submitBtn.onclick = submitForm;
  socialCtaBtn.onclick = async () => {
    if (!currentProvider || currentProvider === 'email' || busy) return;
    const meta = PROVIDER_META[currentProvider] || PROVIDER_META.email;
    const recent = cachedCatalog?.providers?.[currentProvider]?.recent?.[0];
    const email = emailInput.value.trim() || recent?.email || meta.placeholderEmail;
    const displayName = nameInput.value.trim() || recent?.displayName || meta.placeholderName;
    await submitSocialDev(currentProvider, email, displayName);
  };
  for (const inp of [nameInput, emailInput, pwInput]) {
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitForm();
      }
    });
  }

  async function start(provider, returnTo = '/theme2-gardens-v012/index.html') {
    const meta = PROVIDER_META[provider];
    if (!meta) throw Error('지원하지 않는 로그인 방식입니다.');

    if (provider !== 'email') {
      let info = null;
      if (mode === 'local-db') {
        const catalog = await fetchCatalog();
        info = catalog.providers?.[provider];
        if (info?.configured) {
          location.assign(`${apiBase}/auth/oauth/${provider}/start?returnTo=${encodeURIComponent(returnTo)}`);
          return true;
        }
      }
      currentProvider = provider;
      actionsWrap.hidden = true;
      if (emailBtn) emailBtn.hidden = true;
      if (descEl) descEl.hidden = true;
      for (const b of laterBtns) b.hidden = true;
      panel.hidden = false;

      badgeEl.className = `localdb-badge ${meta.badgeClass}`;
      badgeEl.textContent = `${meta.label} 계정 연동 동의`;
      hintEl.textContent = `아래 버튼을 누르면 ${meta.label} 계정으로 바로 연동되며, 이메일과 비밀번호로도 로그인할 수 있습니다.`;
      tabsEl.hidden = true;
      nameWrap.hidden = true;
      pwWrap.hidden = false;
      socialCtaBtn.hidden = false;
      socialCtaBtn.textContent = `${meta.label} 동의하고 계속하기`;
      orDivider.hidden = false;
      const recent = info?.recent?.[0];
      nameInput.value = recent?.displayName || meta.placeholderName;
      nameInput.placeholder = meta.placeholderName;
      emailInput.value = recent?.email || meta.placeholderEmail;
      emailInput.placeholder = meta.placeholderEmail;
      pwInput.value = '';
      pwInput.setAttribute('autocomplete', 'current-password');
      submitBtn.textContent = '이메일·비밀번호로 로그인';
      renderRecent(provider, info?.recent || []);
      setStatus('');
      return false;
    }

    // Real SQLite Email login / signup
    currentProvider = 'email';
    actionsWrap.hidden = true;
    if (emailBtn) emailBtn.hidden = true;
    if (descEl) descEl.hidden = true;
    for (const b of laterBtns) b.hidden = true;
    panel.hidden = false;

    badgeEl.className = `localdb-badge ${meta.badgeClass}`;
    badgeEl.textContent = '이메일 · SQLite DB';
    hintEl.textContent = '이메일과 비밀번호(scrypt 암호화)가 로컬 SQLite 데이터베이스에 저장됩니다.';
    socialCtaBtn.hidden = true;
    orDivider.hidden = true;
    tabsEl.hidden = false;
    recentWrap.hidden = true;
    pwWrap.hidden = false;
    nameInput.value = '';
    nameInput.placeholder = meta.placeholderName;
    emailInput.value = '';
    emailInput.placeholder = meta.placeholderEmail;
    pwInput.value = '';
    syncEmailTab('login');
    emailInput.focus();
    return false;
  }

  // Clean up OAuth callback query params if returning from real OAuth redirect
  const params = new URLSearchParams(location.search);
  if (params.has('authOk') || params.has('authError')) {
    const authError = params.get('authError');
    params.delete('authOk');
    params.delete('authError');
    const nextUrl = location.pathname + (params.toString() ? `?${params.toString()}` : '') + location.hash;
    history.replaceState(null, '', nextUrl);
    if (authError) {
      setTimeout(() => setStatus(`소셜 로그인을 완료하지 못했습니다. (${authError})`, true), 50);
    }
  }

  const syncAuthI18n = () => applyKoMapToTree(authDialog, CORE_KO_MAP);
  window.addEventListener('petstarway-lang-change', syncAuthI18n);
  syncAuthI18n();

  return {
    start,
    reset: showPicker,
  };
}
