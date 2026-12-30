// Admin page of the management server. It works with the extension's own lists and checks
// (lib/), so what can be set here is what a browser understands. The admin key stays in this
// tab (sessionStorage); changes are collected and handed out together.

import { CATALOG } from './lib/catalog.js';
import { clampRefreshMinutes } from './lib/remote.js';
import { BUILTIN_RULES, compileCustomRule, ruleName } from './lib/rules.js';
import { LANGUAGES, UNSCANNABLE, defaultSettings, effectiveServices, normalizeSettings } from './lib/settings.js';
import { TEXT } from './admin-text.js';

const KEY = 'kyraAdminKey';
const LANGUAGE_KEY = 'kyraLanguage';
const QUIET_MS = 7 * 86400000;
const ROWS = 200; // shown at once; a list can hold thousands of browsers
const SERVICE_ACTIONS = ['allow', 'alert', 'block'];
const RULE_CHOICES = ['off', 'warn', 'block'];
const PROJECT = 'https://github.com/fankh/kyra-ai-guardrail-oss';
const ICON = {
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  browsers: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01"/>',
  services: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 4v4M9 13v2M15 13v2"/>',
  rules: '<path d="M10 6h11M10 12h11M10 18h11M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>',
};

const $ = (id) => document.getElementById(id);
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
/** Every value from settings or from a browser goes through this before it becomes markup. */
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const isLoopback = () => ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

let lang = localStorage.getItem(LANGUAGE_KEY);
if (!TEXT[lang]) lang = Object.keys(TEXT).find((l) => l.slice(0, 2) === navigator.language.slice(0, 2).toLowerCase()) ?? 'en';
const tag = () => lang.replace('_', '-'); // as the browser writes it: pt-BR
const GUIDE = { en: '', ko: '.ko', zh_CN: '.zh', pt_BR: '.pt', es: '.es' };
const t = (key, ...values) => TEXT[lang][key].replace(/\$([1-9])/g, (_, n) => String(values[n - 1] ?? ''));
const category = (key) => TEXT[lang].categories[key] ?? key;

let state = null; // what the server answered last
let draft = null; // { settings, refreshMinutes }: what the page shows, handed out by save()
let browsers = [];
let ui;
const resetView = () => {
  ui = { tab: 'all', rows: ROWS, browser: '', service: '', category: '', action: '', rule: '', keyShown: false, error: '' };
};
resetView();

// ---- Talking to the server -------------------------------------------------------------

/** Calls the admin API with the key of this tab; null when the call was refused. */
async function call(method, path, body) {
  // The key is never sent where anyone on the network could read it.
  if (location.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    showError('errInsecure');
    return null;
  }
  let response;
  try {
    // Relative to the page, so the server also works behind a reverse proxy under a path prefix.
    response = await fetch(new URL(path, document.baseURI), {
      method,
      headers: { Authorization: `Bearer ${sessionStorage.getItem(KEY) ?? ''}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    showError('errNetwork');
    return null;
  }
  if (response.ok) {
    ui.error = '';
    return response.json();
  }
  if (response.status === 401 || response.status === 429) signOut();
  showError({ 401: 'errUnauthorized', 409: 'errChanged', 429: 'errTooMany' }[response.status] ?? 'errServer');
  return null;
}

function take(answer) {
  state = answer;
  draft = { settings: structuredClone(answer.settings), refreshMinutes: answer.refreshMinutes };
}

async function open() {
  const answer = await call('GET', 'api/admin/state');
  if (!answer) return;
  take(answer);
  await loadBrowsers();
}

async function loadBrowsers() {
  const list = await call('GET', 'api/admin/browsers');
  if (list) browsers = list.browsers;
  render();
}

function signOut() {
  sessionStorage.removeItem(KEY);
  state = null;
  draft = null;
  browsers = [];
  resetView();
  render();
}

// ---- What changed ----------------------------------------------------------------------

function flat({ settings, refreshMinutes }) {
  const values = {
    organisation: settings.organisation, language: settings.language, defaultAction: settings.defaultAction, log: settings.log,
    prompts: settings.inspection.prompts, files: settings.inspection.files, unscannable: settings.inspection.unscannableFiles, refreshMinutes,
  };
  for (const service of CATALOG) values[`service:${service.id}`] = settings.services[service.id] ?? '';
  for (const rule of BUILTIN_RULES) values[`rule:${rule.id}`] = settings.rules[rule.id] ?? rule.action;
  for (const own of settings.customServices) values[`own-service:${own.id}`] = JSON.stringify(own);
  for (const own of settings.customRules) values[`own-rule:${own.id}`] = JSON.stringify(own);
  return values;
}

function changeCount() {
  if (!state) return 0;
  const before = flat(state);
  const after = flat(draft);
  return Object.keys({ ...before, ...after }).filter((key) => before[key] !== after[key]).length;
}

// ---- How a browser is doing ------------------------------------------------------------

function newer(a, b) {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);
  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    if ((left[i] || 0) !== (right[i] || 0)) return (left[i] || 0) > (right[i] || 0);
  }
  return false;
}

/** The newest extension among the connected browsers: stores deliver a version when they please. */
const newestVersion = () => browsers.reduce((top, b) => (newer(b.extensionVersion, top) ? b.extensionVersion : top), '0');

/** What the list says about a browser: [text key, colour]. Everything but 'ok' and 'info' needs attention. */
function statusOf(browser, newest) {
  const found = [];
  const now = Date.now();
  const current = browser.settingsVersion === state.version;
  if (now - new Date(browser.lastSeen).getTime() > QUIET_MS) found.push(['quiet', 'warn']);
  if (!current) {
    // After a change every browser is behind until its next check, which is not a problem yet.
    const due = new Date(state.updatedAt).getTime() + 2 * state.refreshMinutes * 60000;
    found.push(now < due ? ['nextCheck', 'info'] : ['behind', 'warn']);
  } else {
    const { prompts, files } = state.settings.inspection;
    if ((prompts && !browser.checks.prompts) || (files && !browser.checks.files)) found.push(['checksOff', 'bad']);
  }
  if (newer(newest, browser.extensionVersion)) found.push(['oldVersion', 'warn']);
  if (browser.pendingAccess) found.push(['needsAccess', 'warn']);
  return found.length ? found : [['ok', 'ok']];
}
const needsAttention = (statuses) => statuses.some(([, colour]) => colour === 'warn' || colour === 'bad');

// ---- Markup ----------------------------------------------------------------------------

const segments = (values, value, attribute, label) => `<span class="seg" role="group" aria-label="${esc(label)}">${values.map((v) => `<button type="button" data-v="${v}" ${attribute} aria-pressed="${v === value}">${t(v)}</button>`).join('')}</span>`;
const head = (page, actions = '') => `<div class="head"><div><h1>${icon(page)}${t(page)}</h1><p>${t(`${page}About`)}</p></div><div class="tools">${actions}</div></div>`;
const search = (key, label) => `<input class="search" type="search" data-search="${key}" value="${esc(ui[key])}" placeholder="${label}" aria-label="${label}">`;
const shown = (n, all) => `<span class="count">${t('shown', n, all)}</span>`;
const table = (id, names, rows, none) => `<div class="scroll"><table id="${id}"><thead><tr>${names.map((n) => `<th>${n ? t(n) : ''}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td class="empty" colspan="${names.length}">${none}</td></tr>`}</tbody></table></div>`;
const trash = (attribute, name) => `<button type="button" class="icon" ${attribute} aria-label="${t('remove')}: ${esc(name)}" title="${t('remove')}">${icon('trash')}</button>`;
const matches = (query, ...texts) => texts.join(' ').toLowerCase().includes(query.trim().toLowerCase());

function lastSeen(iso) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  const relative = new Intl.RelativeTimeFormat(tag(), { numeric: 'auto' });
  if (minutes < 1) return relative.format(0, 'second');
  if (minutes < 60) return relative.format(-minutes, 'minute');
  return minutes < 1440 ? relative.format(-Math.round(minutes / 60), 'hour') : relative.format(-Math.round(minutes / 1440), 'day');
}
const fullTime = (iso) => new Intl.DateTimeFormat(tag(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

const PAGES = {
  browsers() {
    const newest = newestVersion();
    const all = browsers.map((b) => ({ ...b, statuses: statusOf(b, newest) }));
    const attention = all.filter((b) => needsAttention(b.statuses));
    const list = (ui.tab === 'all' ? all : attention).filter((b) => matches(ui.browser, b.label, b.id));
    const total = (b, key) => b.days.reduce((sum, day) => sum + day[key], 0).toLocaleString(tag());
    const tab = (id, label, n) => `<button type="button" data-tab="${id}" aria-pressed="${ui.tab === id}">${t(label)} ${n.toLocaleString(tag())}</button>`;
    return `${head('browsers', `<button type="button" data-do="refresh">${icon('refresh')}${t('refresh')}</button><button type="button" class="primary" data-go="settings">${icon('plus')}${t('connect')}</button>`)}
      <section class="card">
        <div class="tabs">${tab('all', 'all', all.length)}${tab('attention', 'attention', attention.length)}</div>
        <div class="bar">${search('browser', t('searchBrowsers'))}${shown(list.length, all.length)}</div>
        ${table('browsers', ['colBrowser', 'colStatus', 'colExtension', 'colSeen', 'colBlocked', 'colWarned', 'colSent', ''], list.slice(0, ui.rows).map((b) => `<tr>
          <td title="${esc(b.id)}"><strong>${esc(b.label || t('noName'))}</strong>${b.label ? '' : `<small>${esc(b.id.slice(0, 8))}</small>`}</td>
          <td>${b.statuses.map(([key, colour]) => `<span class="pill ${colour}">${t(key)}</span>`).join('')}</td>
          <td class="keep">${esc(b.extensionVersion)}</td><td class="keep" title="${fullTime(b.lastSeen)}">${lastSeen(b.lastSeen)}</td>
          ${b.days ? ['blocked', 'warned', 'sentAfterWarning'].map((key) => `<td>${total(b, key)}</td>`).join('') : `<td colspan="3" class="muted">${t('logOff')}</td>`}
          <td class="end">${trash(`data-remove-browser="${esc(b.id)}"`, b.label || b.id.slice(0, 8))}</td></tr>`), all.length ? t('nothing') : t('noBrowsers'))}
        ${list.length > ui.rows ? `<button type="button" class="more" data-do="more">${t('more')}</button>` : ''}
      </section><p class="muted">${t('countsNote')}</p>`;
  },

  services() {
    const { settings } = draft;
    const services = effectiveServices(settings);
    const all = [...services.filter((s) => s.custom), ...services.filter((s) => !s.custom)];
    const list = all.filter((s) => matches(ui.service, s.name, s.vendor, ...s.domains) && (!ui.category || s.category === ui.category) && (!ui.action || s.action === ui.action));
    const tab = (action) => `<button type="button" data-action="${action}" aria-pressed="${ui.action === action}">${t(action || 'all')} ${action ? all.filter((s) => s.action === action).length : all.length}</button>`;
    const last = (s) => {
      if (s.custom) return trash(`data-remove-service="${esc(s.id)}"`, s.name);
      return s.id in settings.services ? `<button type="button" class="small" data-reset="${s.id}">${t('useDefault')}</button>` : '';
    };
    return `${head('services', `<button type="button" class="primary" data-do="addService">${icon('plus')}${t('addService')}</button>`)}
      <section class="card line"><div><h2>${t('defaultAction')}</h2><p class="muted">${t('defaultActionHelp')}</p></div>${segments(SERVICE_ACTIONS, settings.defaultAction, 'data-default', t('defaultAction'))}</section>
      <section class="card">
        <div class="tabs">${['', ...SERVICE_ACTIONS].map(tab).join('')}</div>
        <div class="bar">${search('service', t('searchServices'))}<select id="category" aria-label="${t('colCategory')}"><option value="">${t('allCategories')}</option>${[...new Set(all.map((s) => s.category))].map((c) => `<option value="${c}" ${ui.category === c ? 'selected' : ''}>${category(c)}</option>`).join('')}</select>${shown(list.length, all.length)}</div>
        ${table('services', ['colService', 'colVendor', 'colCategory', 'colAction', ''], list.map((s) => `<tr>
          <td title="${esc(s.domains.join(', '))}"><strong>${esc(s.name)}</strong> ${s.custom ? `<span class="pill">${t('own')}</span>` : ''}<small>${esc(s.domains[0])}${s.domains.length > 1 ? ` +${s.domains.length - 1}` : ''}</small></td>
          <td>${esc(s.vendor) || '—'}</td><td>${category(s.category)}</td><td>${segments(SERVICE_ACTIONS, s.action, `data-service="${esc(s.id)}"`, s.name)}</td><td class="end">${last(s)}</td></tr>`), t('nothing'))}
      </section>`;
  },

  rules() {
    const { settings } = draft;
    const all = [
      ...settings.customRules.map((r) => ({ ...r, own: true, category: 'CUSTOM', label: r.name })),
      ...BUILTIN_RULES.map((r) => ({ id: r.id, category: r.category, initial: r.action, action: settings.rules[r.id] ?? r.action, label: ruleName(r, lang) })),
    ];
    const list = all.filter((r) => matches(ui.rule, r.label, category(r.category)));
    const last = (r) => {
      if (r.own) return trash(`data-remove-rule="${esc(r.id)}"`, r.label);
      return r.action === r.initial ? '' : `<span class="muted">${t('defaultIs', t(r.initial))}</span>`;
    };
    return `${head('rules', `<button type="button" class="primary" data-do="addRule">${icon('plus')}${t('addRule')}</button>`)}
      <section class="card">
        <div class="bar">${search('rule', t('searchRules'))}${shown(list.length, all.length)}</div>
        ${table('rules', ['colRule', 'colCategory', 'colAction', ''], list.map((r) => `<tr>
          <td><strong>${esc(r.label)}</strong> ${r.own ? `<span class="pill">${t('own')}</span><small>${esc(r.pattern)}</small>` : ''}</td><td>${category(r.category)}</td>
          <td>${segments(RULE_CHOICES, r.action, `data-rule="${esc(r.id)}"${r.own ? ' data-own' : ''}`, r.label)}</td><td class="end">${last(r)}</td></tr>`), t('nothing'))}
      </section><p class="muted">${t('rulesHelp')}</p>`;
  },

  settings() {
    const { settings, refreshMinutes } = draft;
    const check = (id, on, label) => `<label class="check"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
    return `${head('settings')}
      <section class="card"><h2>${t('connection')}</h2><p class="muted">${t('connectionHelp')}</p><div class="form">
        <span class="top">${t('address')}</span><div><div class="with"><output id="address">${esc(new URL('.', document.baseURI).href)}</output><button type="button" data-copy="address">${t('copy')}</button></div>${isLoopback() ? `<small>${t('addressLocal')}</small>` : ''}</div>
        <span class="top">${t('enrollmentKey')}</span><div><div class="with"><output id="enrollment-key">${ui.keyShown ? esc(state.enrollmentKey) : '•'.repeat(24)}</output><button type="button" data-do="showKey">${t(ui.keyShown ? 'hide' : 'show')}</button><button type="button" data-copy="key">${t('copy')}</button></div>
          <button type="button" class="small under" data-do="rotate">${t('rotate')}</button></div></div></section>
      <section class="card"><h2>${t('general')}</h2><div class="form">
        <label class="top" for="organisation">${t('organisation')}</label><div><input id="organisation" maxlength="80" value="${esc(settings.organisation)}"><small>${t('organisationHelp')}</small></div>
        <label for="refresh">${t('every')}</label><div class="unit"><input id="refresh" type="number" min="5" max="1440" value="${refreshMinutes}"><span class="muted">${t('minutes')}</span></div>
        <span class="top">${t('checks')}</span><div>${check('prompts', settings.inspection.prompts, t('checkMessages'))}${check('files', settings.inspection.files, t('checkFiles'))}</div>
        <span class="top">${t('unscannable')}</span><div>${segments(UNSCANNABLE, settings.inspection.unscannableFiles, 'data-unscannable', t('unscannable'))}<small>${t('unscannableHelp')}</small></div>
        <span class="top">${t('log')}</span><div>${check('log', settings.log, t('logKeep'))}<small>${t('logHelp')}</small></div>
        <label class="top" for="language">${t('language')}</label><div><select id="language">${LANGUAGES.map((l) => `<option value="${l}" ${settings.language === l ? 'selected' : ''}>${t(`language_${l}`)}</option>`).join('')}</select><small>${t('languageHelp')}</small></div></div></section>
      <section class="card"><div class="line"><div><h2>${t('file')}</h2><p class="muted">${t('fileHelp')}</p></div><div class="tools"><button type="button" data-do="pick">${t('load')}</button><button type="button" data-do="download">${t('download')}</button></div></div>
        <input type="file" id="file" accept="application/json,.json" hidden>
        <details><summary>${t('raw')}</summary><textarea id="document" rows="18" readonly aria-label="${t('raw')}">${esc(JSON.stringify(settings, null, 2))}</textarea></details></section>
      <p class="muted">${t('inForce', state.version, fullTime(state.updatedAt))}</p>`;
  },
};

const signInPage = () => `<section class="card sign-in"><h1>${t('signIn')}</h1><p class="muted">${t('signInAbout')}</p>
  <form id="sign-in-form"><label for="admin-key">${t('adminKey')}</label><input type="password" id="admin-key" autocomplete="off" spellcheck="false" required><button type="submit" class="primary">${t('signIn')}</button></form>
  <p class="muted">${t('signInHelp')}</p></section>`;

const page = () => (Object.hasOwn(PAGES, location.hash.slice(1)) ? location.hash.slice(1) : 'browsers');

function renderSaveBar() {
  const n = changeCount();
  $('save-bar').hidden = !n;
  $('save-bar').innerHTML = n ? `<div class="wrap"><span>${n === 1 ? t('change') : t('changes', n)}</span><button type="button" data-do="discard">${t('discard')}</button><button type="button" class="primary" id="save" data-do="save">${t('save')}</button></div>` : '';
}

function render() {
  // The page is drawn again as a whole, so keep the place of the person using it.
  const active = document.activeElement;
  const query = active?.dataset?.search;
  const caret = query ? active.selectionStart : 0;
  const pressed = active?.tagName === 'BUTTON' && active.closest('main') ? [...document.querySelectorAll('main button')].indexOf(active) : -1;
  const scrolled = document.querySelector('.scroll')?.scrollLeft ?? 0;
  const current = page();

  document.documentElement.lang = tag();
  document.title = t('title');
  $('top').innerHTML = `<div class="brand"><span class="mark">${icon('shield')}</span><span><span class="long">KYRA AI </span>Guardrail</span><span class="free">Free</span></div>
    <div class="tools"><select id="page-language" class="small" aria-label="${t('pageLanguage')}">${Object.keys(TEXT).map((l) => `<option value="${l}" ${l === lang ? 'selected' : ''}>${t(`language_${l}`)}</option>`).join('')}</select>${state ? `<button type="button" class="small" id="sign-out" data-do="signOut">${t('signOut')}</button>` : ''}</div>`;
  $('foot').innerHTML = `<span>KYRA AI Guardrail Free${state ? ` ${esc(state.serverVersion)}` : ''}</span>
    <nav aria-label="${t('about')}"><a href="https://fankh.github.io/kyra-ai-guardrail-oss/server${GUIDE[lang]}.html" target="_blank" rel="noopener">${t('guide')}</a><a href="${PROJECT}" target="_blank" rel="noopener">${t('source')}</a><a href="${PROJECT}/blob/main/LICENSE" target="_blank" rel="noopener">Apache-2.0</a><a href="https://seekerslab.com/${lang === 'ko' ? 'ko' : 'en'}/ai/guardrail" target="_blank" rel="noopener">${t('commercial')}</a></nav>`;
  $('side').hidden = !state;
  if (state) {
    const newest = newestVersion();
    const attention = browsers.filter((b) => needsAttention(statusOf(b, newest))).length;
    $('side').innerHTML = `<p>${t('menu')}</p><nav aria-label="${t('menu')}">${Object.keys(PAGES).map((k) => `<a href="#${k}" ${k === current ? 'aria-current="page"' : ''}>${icon(k)}${t(k)}${k === 'browsers' && attention ? `<span class="n" title="${t('attention')}">${attention.toLocaleString(tag())}</span>` : ''}</a>`).join('')}</nav>`;
    const menu = $('side').querySelector('nav');
    menu.scrollLeft = menu.querySelector('[aria-current]').offsetLeft - menu.offsetLeft - 8;
  }
  $('error').textContent = ui.error ? t(ui.error) : '';
  $('error').hidden = !ui.error;
  $('main').dataset.page = state ? current : 'sign-in';
  $('main').innerHTML = state ? PAGES[current]() : signInPage();

  const box = document.querySelector('.scroll');
  if (box) box.scrollLeft = scrolled;
  if (query) {
    const input = document.querySelector(`[data-search="${query}"]`);
    input?.focus();
    input?.setSelectionRange(caret, caret);
  } else if (pressed >= 0) document.querySelectorAll('main button')[pressed]?.focus({ preventScroll: true });
  renderSaveBar();
}

function showError(key) {
  ui.error = key;
  render();
}

let toastTimer;
function toast(text) {
  $('toast').textContent = text;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 5000);
}

/** A dialog. `accept` gets the form's fields and returns the text of a problem, or nothing when done. */
function ask(title, body, confirm, accept) {
  const dialog = $('dialog');
  dialog.innerHTML = `<form><h2>${esc(title)}</h2>${body}<p class="error" role="alert" hidden></p><div class="end"><button type="button" data-cancel>${t('cancel')}</button><button type="submit" class="primary">${confirm}</button></div></form>`;
  const form = dialog.querySelector('form');
  dialog.querySelector('[data-cancel]').addEventListener('click', () => dialog.close());
  form.addEventListener('input', () => { form.querySelector('.error').hidden = true; });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const problem = await accept(form.elements);
    const line = form.querySelector('.error');
    line.textContent = problem ?? '';
    line.hidden = !problem;
    if (!problem) {
      dialog.close();
      render();
    }
  });
  dialog.showModal();
}
const field = (name, label, help) => `<div class="field"><label for="d-${name}">${label}</label><input id="d-${name}" name="${name}" required autocomplete="off">${help ? `<small>${help}</small>` : ''}</div>`;
const choice = (name, label, values, selected) => `<div class="field"><label for="d-${name}">${label}</label><select id="d-${name}" name="${name}">${values.map((v) => `<option value="${v}" ${v === selected ? 'selected' : ''}>${t(v)}</option>`).join('')}</select></div>`;

// ---- What the buttons do ---------------------------------------------------------------

const DO = {
  refresh: loadBrowsers,
  more: () => { ui.rows += ROWS; render(); },
  showKey: () => { ui.keyShown = !ui.keyShown; render(); },
  pick: () => $('file').click(),
  signOut: () => (changeCount() ? ask(t('leaveTitle'), `<p class="muted">${t('leaveHelp')}</p>`, t('signOut'), signOut) : signOut()),
  discard: () => { take(state); render(); },
  async save() {
    $('save').disabled = true;
    // The version these changes started from: the server refuses to write over someone else's.
    const answer = await call('PUT', 'api/admin/settings', { ...draft, baseVersion: state.version });
    if (!answer) return renderSaveBar();
    take(answer);
    render();
    return toast(t('saved'));
  },
  download() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(draft.settings, null, 2)], { type: 'application/json' }));
    link.download = 'kyra-guardrail-settings.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  },
  rotate: () => ask(t('rotateTitle'), `<p class="muted">${t('rotateHelp')}</p>`, t('rotate'), async () => {
    const answer = await call('POST', 'api/admin/enrollment-key');
    if (answer) state.enrollmentKey = answer.enrollmentKey;
  }),
  addService: () => ask(t('addService'), `${field('title', t('name'))}${field('domains', t('domains'), t('domainsHelp'))}${choice('action', t('colAction'), SERVICE_ACTIONS, 'alert')}`, t('add'), (fields) => {
    const { customServices } = draft.settings;
    const next = normalizeSettings({ ...draft.settings, customServices: [...customServices, { name: fields.title.value, domains: fields.domains.value, action: fields.action.value }] });
    if (next.customServices.length === customServices.length) return t('errService');
    draft.settings = next;
    return undefined;
  }),
  addRule: () => ask(t('addRule'), `${field('title', t('name'))}${choice('type', t('type'), ['keyword', 'regex'], 'keyword')}${field('pattern', t('pattern'), t('patternHelp'))}${choice('action', t('colAction'), ['warn', 'block'], 'warn')}`, t('add'), (fields) => {
    const raw = { name: fields.title.value, type: fields.type.value, pattern: fields.pattern.value, action: fields.action.value };
    const compiled = compileCustomRule(raw);
    if (!compiled.ok) return t(`errRule_${compiled.error}`);
    const { customRules } = draft.settings;
    const next = normalizeSettings({ ...draft.settings, customRules: [...customRules, raw] });
    if (next.customRules.length === customRules.length) return t('errRule_taken');
    draft.settings = next;
    return undefined;
  }),
};

async function copy(what) {
  try {
    await navigator.clipboard.writeText(what === 'key' ? state.enrollmentKey : $('address').textContent);
    toast(t('copied'));
  } catch {
    toast(t('errCopy'));
  }
}

function press({ dataset: d }) {
  const { settings } = draft ?? {};
  if (d.do) return DO[d.do]();
  if (d.copy) return copy(d.copy);
  if (d.go) {
    location.hash = d.go;
    return undefined;
  }
  if (d.removeBrowser) {
    const found = browsers.find((b) => b.id === d.removeBrowser);
    return ask(t('removeTitle', found?.label || d.removeBrowser.slice(0, 8)), `<p class="muted">${t('removeHelp')}</p>`, t('remove'), async () => {
      if (await call('DELETE', `api/admin/browsers/${encodeURIComponent(d.removeBrowser)}`)) await loadBrowsers();
    });
  }
  if (d.tab) Object.assign(ui, { tab: d.tab, rows: ROWS });
  else if ('action' in d) ui.action = d.action;
  else if ('default' in d) settings.defaultAction = d.v;
  else if ('unscannable' in d) settings.inspection.unscannableFiles = d.v;
  else if (d.service) {
    const own = settings.customServices.find((s) => s.id === d.service);
    if (own) own.action = d.v; else settings.services[d.service] = d.v;
  } else if (d.reset) delete settings.services[d.reset];
  else if (d.rule) {
    if ('own' in d) settings.customRules.find((r) => r.id === d.rule).action = d.v;
    else if (BUILTIN_RULES.find((r) => r.id === d.rule).action === d.v) delete settings.rules[d.rule];
    else settings.rules[d.rule] = d.v;
  } else if (d.removeService) settings.customServices = settings.customServices.filter((s) => s.id !== d.removeService);
  else if (d.removeRule) settings.customRules = settings.customRules.filter((r) => r.id !== d.removeRule);
  else return undefined;
  return render();
}

async function loadFile(input) {
  const [file] = input.files;
  if (!file) return;
  let raw = null;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    // Handled below, like any file that is not a settings file.
  }
  input.value = '';
  const known = Object.keys(defaultSettings());
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !known.some((key) => key in raw)) {
    showError('errFile');
    return;
  }
  const settings = normalizeSettings(raw);
  const left = (key) => (Array.isArray(raw[key]) ? raw[key].length : 0) - settings[key].length;
  draft.settings = settings;
  ui.error = '';
  render();
  const services = left('customServices');
  const rules = left('customRules');
  toast(services || rules ? t('loadedPart', services, rules) : t('loaded'));
}

const FIELDS = {
  organisation: (el) => { draft.settings.organisation = el.value.trim(); },
  prompts: (el) => { draft.settings.inspection.prompts = el.checked; },
  files: (el) => { draft.settings.inspection.files = el.checked; },
  log: (el) => { draft.settings.log = el.checked; },
  language: (el) => { draft.settings.language = el.value; },
  refresh: (el) => { draft.refreshMinutes = clampRefreshMinutes(el.value); },
};

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button?.type === 'button' && !button.closest('dialog')) press(button);
});
document.addEventListener('submit', (event) => {
  if (event.target.id !== 'sign-in-form') return;
  event.preventDefault();
  sessionStorage.setItem(KEY, $('admin-key').value.trim());
  open();
});
function find(input) {
  ui[input.dataset.search] = input.value;
  ui.rows = ROWS;
  render();
}
document.addEventListener('input', (event) => {
  const { target } = event;
  if (target.dataset.search) {
    if (!event.isComposing) find(target); // a Korean syllable being typed is not finished yet
  } else if (target.id === 'category') {
    ui.category = target.value;
    render();
  } else if (Object.hasOwn(FIELDS, target.id)) {
    FIELDS[target.id](target);
    renderSaveBar();
  }
});
document.addEventListener('compositionend', ({ target }) => {
  if (target.dataset?.search) find(target);
});
document.addEventListener('change', ({ target }) => {
  if (target.id === 'file') loadFile(target);
  if (target.id === 'page-language') {
    lang = target.value;
    localStorage.setItem(LANGUAGE_KEY, lang);
    render();
    $('page-language').focus();
  }
  if (target.id === 'refresh') target.value = draft.refreshMinutes; // shows the value within the limits
});
window.addEventListener('hashchange', () => {
  render();
  window.scrollTo(0, 0);
});
window.addEventListener('beforeunload', (event) => {
  if (changeCount()) event.preventDefault();
});

render();
if (sessionStorage.getItem(KEY)) await open();
