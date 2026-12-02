import template from './appearance-view.html?raw';
import './appearance-view.css';
import { parseBlocks, render } from '../../template.ts';
import { applyColorTokens } from '../../utils.ts';
import { Toast } from '../../components/toast/toast.ts';
import { isAdminUnlocked } from '../../security.ts';
import { getThemePreference, setThemePreferenceWithTransition, THEME_PREFERENCES } from '../../theme.ts';
import { describeError } from '../../errors.ts';
import { t, getLanguage, setLanguage, SUPPORTED_LANGUAGES } from '../../i18n.ts';
import { BRAND_COLORS } from '../../brand.ts';
import { openCustomColorPicker } from '../../components/custom-color-picker/custom-color-picker.ts';

const ACCENT_KEY = 'kidswallet-accent';
const DEFAULT_ACCENT = BRAND_COLORS.accent;

// Beschriftungen werden erst beim Rendern übersetzt; das Markenblau steht als Standard vorn
const PRESETS = [
  { hex: '#118ab2', key: 'blue' },
  { hex: '#6c63ff', key: 'purple' },
  { hex: '#9b5de5', key: 'violet' },
  { hex: '#ef476f', key: 'pink' },
  { hex: '#ff6b6b', key: 'coral' },
  { hex: '#f9a826', key: 'orange' },
  { hex: '#43aa8b', key: 'green' },
  { hex: '#60656b', key: 'grey' },
];

export default class AppearanceView {
  _current: string;
  _blocks: Record<string, string>;
  _blocked?: boolean;

  constructor() {
    this._current = (localStorage.getItem(ACCENT_KEY) || DEFAULT_ACCENT).trim();
    this._blocks = parseBlocks(template);
  }

  render(): string {
    // Nur über die entsperrte Verwaltung erreichbar
    if (!isAdminUnlocked()) {
      this._blocked = true;
      location.replace('#/admin');
      return '<div></div>';
    }
    return render(this._blocks.layout, {
      current: this._current,
      presets: PRESETS.map(p => ({ ...p, label: t(`appearance.colors.${p.key}`) })),
      themes: THEME_PREFERENCES.map(value => ({ value, label: t(`appearance.themes.${value}`) })),
      theme: getThemePreference(),
      languages: SUPPORTED_LANGUAGES,
      language: getLanguage(),
    });
  }

  mount(): void {
    if (this._blocked) return;
    const themeGroup = document.querySelector<HTMLElement>('.appearance-themes')!;
    themeGroup.addEventListener('change', async (e) => {
      const input = (e.target as HTMLElement).closest<HTMLInputElement>('input[name="app-theme"]');
      if (!input) return;
      const preference = input.value;
      themeGroup.querySelectorAll('.appearance-choice').forEach(choice => {
        choice.classList.toggle('active', choice.querySelector('input')!.value === preference);
      });
      // Das Schema wird auch dann übernommen, wenn das Speichern scheitert
      try {
        const bounds = input.getBoundingClientRect();
        await setThemePreferenceWithTransition(preference, {
          x: bounds.left + bounds.width / 2,
          y: bounds.top + bounds.height / 2,
        });
      } catch (err) {
        console.error(err);
        Toast.error(describeError(err, t('errors.saveFailed')));
      }
    });
    const swatch = document.getElementById('appearance-wheel-swatch')!;
    const previewBadge = document.getElementById('appearance-preview-badge')!;
    const view = document.querySelector<HTMLElement>('.appearance-view')!;

    const updateLive = (hex: string) => {
      this._current = hex;
      // Update CSS custom properties live on the whole app
      document.documentElement.style.setProperty('--color-primary', hex);
      document.documentElement.style.setProperty('--child-primary', hex);
      document.documentElement.style.setProperty('--child-light', `color-mix(in srgb, ${hex} 15%, transparent)`);
      applyColorTokens('accent', hex);
      applyColorTokens('child', hex);
      // Update swatch
      swatch.style.background = hex;
      // Update preset active states
      view.querySelectorAll<HTMLElement>('.appearance-preset').forEach(btn => {
        const isActive = btn.dataset.color!.toLowerCase() === hex.toLowerCase();
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
      // Update preview badge (btn-primary auto-updates via --child-primary on :root)
      previewBadge.style.background = `color-mix(in srgb, ${hex} 15%, transparent)`;
      previewBadge.style.color = 'var(--accent-text)';
      try {
        localStorage.setItem(ACCENT_KEY, hex);
      } catch (err) {
        console.error(err);
        Toast.error(describeError(err, t('errors.saveFailed')));
      }
    };

    // Preset clicks
    view.addEventListener('click', (e) => {
      const preset = (e.target as HTMLElement).closest<HTMLElement>('.appearance-preset');
      if (preset) updateLive(preset.dataset.color!);
    });

    document.getElementById('appearance-color-button')!.addEventListener('click', () => {
      openCustomColorPicker(this._current, updateLive).catch(err => {
        console.error(err);
        Toast.error(describeError(err, t('errors.actionFailed')));
      });
    });

    // Sprache: Die Ansicht wird von app.ts nach dem Sprachwechsel neu gerendert
    const languageGroup = view.querySelector('.appearance-languages');
    languageGroup?.addEventListener('change', async (e) => {
      const code = (e.target as HTMLElement).closest<HTMLInputElement>('input[name="app-language"]')?.value;
      if (!code || code === getLanguage()) return;
      try {
        await setLanguage(code);
        Toast.success(t('appearance.languageSaved'));
      } catch (err) {
        console.error(err);
        const current = document.getElementById(`appearance-language-${getLanguage()}`) as HTMLInputElement | null;
        if (current) current.checked = true;
        Toast.error(describeError(err, t('errors.saveFailed')));
      }
    });
  }
}
