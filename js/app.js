import { analyze } from './strength.js';
import { passphrase, passphraseBits } from './generator.js';
import { breachCount } from './breach.js';
import { STRINGS, formatDuration } from './i18n.js';

const $ = (sel) => document.querySelector(sel);
const el = {
  checker: $('.checker'), input: $('#password'), toggle: $('#toggle'), verdict: $('#verdict'),
  length: $('#stat-length'), charset: $('#stat-charset'), bits: $('#stat-bits'),
  times: $('#times'), weak: $('#weak'),
  breachBtn: $('#breach-btn'), breachResult: $('#breach-result'),
  phrase: $('#phrase'), genBits: $('#gen-bits'), words: $('#words'), wordsValue: $('#words-value'),
  separator: $('#separator'), capitalize: $('#capitalize'), number: $('#number'),
  generate: $('#generate'), copy: $('#copy'), use: $('#use'),
};

const saved = localStorage.getItem('passcheck-lang');
let lang = STRINGS[saved] ? saved : (navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en';
let breachRequest = 0;
const t = () => STRINGS[lang];

function li(html, className) {
  const item = document.createElement('li');
  if (className) item.className = className;
  item.append(...html);
  return item;
}

function renderStrength() {
  const pw = el.input.value;
  const r = analyze(pw);
  el.checker.dataset.score = pw ? r.score : 'empty';
  el.verdict.textContent = pw ? t().verdicts[r.score] : t().empty;
  el.length.textContent = r.length;
  el.charset.textContent = r.charset;
  el.bits.textContent = Math.round(r.bits);

  el.times.replaceChildren(...r.times.map(({ id, seconds }) => {
    const [title, rate] = t().scenarios[id];
    const label = document.createElement('span');
    const small = document.createElement('small');
    small.textContent = rate;
    label.append(title, small);
    const value = document.createElement('strong');
    value.textContent = pw ? formatDuration(seconds, lang) : '–';
    return li([label, value]);
  }));

  el.weak.replaceChildren(...(pw && r.patterns.length
    ? r.patterns.map((id) => li([t().patterns[id]]))
    : [li([pw ? t().noWeak : '–'], pw ? 'ok' : '')]));

  el.breachBtn.disabled = !pw;
}

function resetBreach() {
  breachRequest++;
  el.breachResult.textContent = '';
  el.breachResult.className = 'breach-result';
}

async function checkBreach() {
  const pw = el.input.value;
  if (!pw) return;
  const id = ++breachRequest;
  el.breachBtn.disabled = true;
  el.breachResult.className = 'breach-result';
  el.breachResult.textContent = t().breachWorking;
  try {
    const count = await breachCount(pw);
    if (id !== breachRequest) return;
    el.breachResult.textContent = count ? t().breachFound(count) : t().breachNone;
    el.breachResult.classList.add(count ? 'bad' : 'good');
  } catch {
    if (id !== breachRequest) return;
    el.breachResult.textContent = t().breachError;
  } finally {
    el.breachBtn.disabled = !el.input.value;
  }
}

function genOptions() {
  return {
    words: Number(el.words.value), separator: el.separator.value,
    capitalize: el.capitalize.checked, addNumber: el.number.checked,
  };
}

function regenerate() {
  const opts = genOptions();
  el.wordsValue.textContent = opts.words;
  el.phrase.textContent = passphrase(opts);
  el.genBits.textContent = t().genBits(Math.floor(passphraseBits(opts)));
  el.copy.textContent = t().copy;
}

function setToggleLabel() {
  const shown = el.input.type === 'text';
  el.toggle.textContent = shown ? t().hide : t().show;
  el.toggle.setAttribute('aria-pressed', String(shown));
}

function applyLanguage(next) {
  lang = next;
  document.documentElement.lang = lang;
  localStorage.setItem('passcheck-lang', lang);
  for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t()[node.dataset.i18n];
  for (const node of document.querySelectorAll('[data-i18n-placeholder]')) node.placeholder = t()[node.dataset.i18nPlaceholder];
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  setToggleLabel();
  renderStrength();
  el.genBits.textContent = t().genBits(Math.floor(passphraseBits(genOptions())));
  el.copy.textContent = t().copy;
  if (el.breachResult.textContent) resetBreach();
}

el.input.addEventListener('input', () => { resetBreach(); renderStrength(); });
el.toggle.addEventListener('click', () => {
  el.input.type = el.input.type === 'password' ? 'text' : 'password';
  setToggleLabel();
  el.input.focus();
});
el.breachBtn.addEventListener('click', checkBreach);
for (const control of [el.words, el.separator, el.capitalize, el.number]) control.addEventListener('input', regenerate);
el.generate.addEventListener('click', regenerate);
el.copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(el.phrase.textContent);
    el.copy.textContent = t().copied;
    setTimeout(() => { el.copy.textContent = t().copy; }, 1500);
  } catch { /* clipboard blocked: the text stays selectable */ }
});
el.use.addEventListener('click', () => {
  el.input.value = el.phrase.textContent;
  resetBreach();
  renderStrength();
  el.input.focus();
  el.input.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => applyLanguage(b.dataset.lang));

applyLanguage(lang);
regenerate();
