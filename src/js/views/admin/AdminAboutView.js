// views/admin/AdminAboutView.js – Über KidsWallet

import './AdminAbout.css';
import { isAdminUnlocked } from '../../security.js';
import { t } from '../../i18n.js';
import { parseBlocks, render } from '../../template.js';
import { icon } from '../../icons.js';
import aboutHtml from './AdminAboutView.html?raw';

const blocks = parseBlocks(aboutHtml);

// App-Metadaten
// Diese sollten idealerweise aus einer Konfigurationsdatei oder Build-Zeit-Variablen kommen
const APP_VERSION = '1.0.0';
const APP_BUILD = import.meta.env.VITE_APP_BUILD || undefined;
const DATA_FORMAT_VERSION = '1.0';

export default class AdminAboutView {
  constructor() {
    this._handlers = [];
  }

  _guardAuth() {
    if (!isAdminUnlocked()) {
      location.hash = '#/admin';
      return false;
    }
    return true;
  }

  async render() {
    if (!this._guardAuth()) return '<div></div>';

    const installDate = this._getInstallDate();

    return render(blocks.layout, {
      icon,
      t,
      version: APP_VERSION,
      build: APP_BUILD,
      dataFormatVersion: DATA_FORMAT_VERSION,
      installDate: installDate ? this._formatDate(installDate) : null,
    });
  }

  mount() {
    // Event-Listener für Links können hier hinzugefügt werden
    // Für jetzt: Hash-Navigation ist ausreichend
  }

  _getInstallDate() {
    // Installation ist das erste Mal, wenn die App geladen wurde
    // Dafür prüfen wir, ob localStorage ein Installationsdatum speichert
    const storageKey = 'kidswallet-install-date';
    let date = localStorage.getItem(storageKey);

    if (!date) {
      // Beim ersten Laden speichern
      date = new Date().toISOString();
      try {
        localStorage.setItem(storageKey, date);
      } catch (e) {
        console.warn('Could not store install date:', e);
      }
    }

    try {
      return new Date(date);
    } catch {
      return null;
    }
  }

  _formatDate(date) {
    // Lokalisiertes Datumsformat
    return new Intl.DateTimeFormat(navigator.language || 'de-DE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  }

  unmount() {
    this._handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._handlers = [];
  }
}
