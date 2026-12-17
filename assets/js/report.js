// "Report a problem": the reader picks what the problem is about, describes it,
// and the report is emailed to the maintainer through FormSubmit.
// If sending fails, the reader is offered a ready-made email instead.
import { CONFIG } from './config.js';
import { getLang, t } from './i18n.js';
import { layoutMode } from './layout.js';

const TYPE_NAMES = {
  chapter: 'Chapter',
  claim: 'Fact or claim',
  story: 'Story',
  map: 'Map',
  date: 'Date',
  translation: 'Translation',
  other: 'Something else'
};

const $ = (id) => document.getElementById(id);
let contextFn = () => '';
let sending = false;
let lastOpener = null;

export function initReport(getContext) {
  contextFn = getContext;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-report]');
    if (!btn || btn.closest('#report-dialog')) return;
    e.preventDefault();
    lastOpener = btn;
    openReport(btn.dataset.report, btn.dataset.where);
  });
  $('report-close').addEventListener('click', closeReport);
  $('report-cancel').addEventListener('click', closeReport);
  $('report-form').addEventListener('submit', onSubmit);
  const dialog = $('report-dialog');
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeReport(); });
  dialog.addEventListener('close', () => { if (lastOpener && document.contains(lastOpener)) lastOpener.focus(); });
}

export function openReport(type, where) {
  const dialog = $('report-dialog');
  const form = $('report-form');
  form.querySelectorAll('input[name="type"]').forEach((r) => { r.checked = r.value === type; });
  $('report-where').value = where || contextFn();
  setStatus('', '');
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
  const checked = form.querySelector('input[name="type"]:checked');
  (checked ? $('report-message') : form.querySelector('input[name="type"]')).focus();
}

function closeReport() {
  const dialog = $('report-dialog');
  if (typeof dialog.close === 'function' && dialog.open) dialog.close();
  else dialog.removeAttribute('open');
}

function setStatus(kind, text, mailto) {
  const el = $('report-status');
  el.className = `report-status${kind ? ` ${kind}` : ''}`;
  el.textContent = text;
  if (mailto) {
    el.append(' ');
    const a = document.createElement('a');
    a.href = mailto;
    a.textContent = t('ui.report.mailFallback');
    el.append(a);
  }
}

function mailtoLink(fields) {
  const body = [
    `Type: ${TYPE_NAMES[fields.type] || fields.type}`,
    `Where: ${fields.where}`,
    '',
    fields.message,
    '',
    fields.correction ? `Correct information or source: ${fields.correction}` : '',
    `Page: ${location.href}`
  ].join('\n').slice(0, 1800);
  return `mailto:${CONFIG.reportEmail}?subject=${encodeURIComponent(`[Itihasa] ${TYPE_NAMES[fields.type] || 'Report'}: ${fields.where}`.slice(0, 120))}&body=${encodeURIComponent(body)}`;
}

async function onSubmit(e) {
  e.preventDefault();
  if (sending) return;
  const form = $('report-form');
  const data = new FormData(form);
  const fields = {
    type: data.get('type') || '',
    where: String(data.get('where') || '').trim(),
    message: String(data.get('message') || '').trim(),
    correction: String(data.get('correction') || '').trim(),
    email: String(data.get('email') || '').trim()
  };
  if (!fields.type) {
    setStatus('err', t('ui.report.chooseType'));
    form.querySelector('input[name="type"]').focus();
    return;
  }
  if (fields.message.length < 5) {
    setStatus('err', t('ui.report.needMessage'));
    $('report-message').focus();
    return;
  }
  if (fields.email && !$('report-email').checkValidity()) {
    setStatus('err', t('ui.report.badEmail'));
    $('report-email').focus();
    return;
  }
  if (data.get('_honey')) { // filled in only by bots
    setStatus('ok', t('ui.report.sent'));
    return;
  }

  const payload = {
    _subject: `[Itihasa] ${TYPE_NAMES[fields.type]}: ${fields.where || 'no location given'}`.slice(0, 150),
    _template: 'table',
    _captcha: 'false',
    type: TYPE_NAMES[fields.type],
    where: fields.where,
    message: fields.message,
    correction: fields.correction || '-',
    page: location.href,
    language: getLang(),
    layout: layoutMode(),
    app_version: CONFIG.version,
    sent_at: new Date().toISOString()
  };
  if (fields.email) payload.email = fields.email; // FormSubmit uses this as the reply-to address

  sending = true;
  $('report-send').disabled = true;
  setStatus('', t('ui.report.sending'));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(CONFIG.reportEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    let json = {};
    try { json = await res.json(); } catch (err) { /* not JSON */ }
    const ok = res.ok && (json.success === true || json.success === 'true');
    if (ok) {
      setStatus('ok', t('ui.report.sent'));
      $('report-message').value = '';
      $('report-correction').value = '';
    } else if (/activat/i.test(json.message || '')) {
      setStatus('err', t('ui.report.notActive'), mailtoLink(fields));
    } else {
      setStatus('err', t('ui.report.failed'), mailtoLink(fields));
    }
  } catch (err) {
    setStatus('err', t('ui.report.failed'), mailtoLink(fields));
  } finally {
    clearTimeout(timer);
    sending = false;
    $('report-send').disabled = false;
  }
}
