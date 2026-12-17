// The About page: what this is, how to read history here, sources, licences, how to help.
import { CONFIG } from './config.js';
import { t } from './i18n.js';
import { esc } from './util.js';

function list(key) {
  const items = t(key);
  return Array.isArray(items) ? items : [];
}

export function renderAbout(el) {
  const tips = list('ui.about.tips').map((tip) => `<li><strong>${esc(tip.title)}</strong> ${esc(tip.text)}</li>`).join('');
  const repo = `<a href="${CONFIG.repoUrl}" target="_blank" rel="noopener">github.com/shyamun/Indian_History</a>`;
  el.innerHTML = `
    <div class="page prose">
      <h1 class="page-title">${esc(t('ui.about.title'))}</h1>
      <p>${esc(t('ui.about.intro'))}</p>
      <div class="notice">${esc(t('ui.about.draft'))}</div>

      <h2>${esc(t('ui.about.howTitle'))}</h2>
      <ol>${tips}</ol>

      <h2>${esc(t('ui.about.mapTitle'))}</h2>
      <p>${esc(t('ui.about.mapText'))}</p>
      <ul>
        <li><a href="https://github.com/Seshat-Global-History-Databank/cliopatria" target="_blank" rel="noopener">Cliopatria</a> · Seshat Global History Databank · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></li>
        <li><a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> · public domain</li>
        <li><a href="https://maplibre.org/" target="_blank" rel="noopener">MapLibre GL JS</a> · BSD-3-Clause</li>
      </ul>
      <p>${esc(t('ui.about.mapLaw'))}</p>

      <h2>${esc(t('ui.about.langTitle'))}</h2>
      <p>${esc(t('ui.about.langText'))}</p>

      <h2>${esc(t('ui.about.reportTitle'))}</h2>
      <p>${esc(t('ui.about.reportText'))}</p>
      <p><button type="button" class="primary-btn" data-report="general">${esc(t('ui.report.button'))}</button></p>

      <h2>${esc(t('ui.about.openTitle'))}</h2>
      <p>${esc(t('ui.about.openText'))} ${repo}</p>
      <p class="hint">${esc(t('ui.about.version', { v: CONFIG.version }))}</p>
    </div>`;
}
