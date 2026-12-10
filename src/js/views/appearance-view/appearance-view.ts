import template from './appearance-view.html?raw';
import './appearance-view.css';
import { parseBlocks, render } from '../../ui/template.ts';
import { applyColorTokens } from '../../ui/utils.ts';
import { Toast } from '../../components/toast/toast.ts';
import { isAdminUnlocked } from '../../core/security.ts';
import { getThemePreference, setThemePreferenceWithTransition, THEME_PREFERENCES } from '../../ui/theme.ts';
import { getMotionPreference, setMotionPreference, MOTION_PREFERENCES } from '../../ui/motion.ts';
import { describeError } from '../../core/errors.ts';
import { t, getLanguage, setLanguage, SUPPORTED_LANGUAGES } from '../../core/i18n.ts';
import { openCustomColorPicker } from '../../components/custom-color-picker/custom-color-picker.ts';
import { ACCENT_KEY, ACCENT_PRESETS, loadAccentSettings, saveCustomAccent } from './accent-settings.ts';

export default class AppearanceView {
  _current: string;
  _custom: string | null;
  _blocks: Record<string, string>;
  _blocked?: boolean;

  constructor() {
    const { current, custom } = loadAccentSettings();
    this._current = current;
    this._custom = custom;
    this._blocks = parseBlocks(template);
  }

  _renderPresets(): string {
    const presets = ACCENT_PRESETS.map(p => ({ hex: p.hex, label: t(`appearance.colors.${p.key}`) }));
    if (this._custom !== null) presets.push({ hex: this._custom, label: t('appearance.savedCustomColor') });
    return render(this._blocks.presets, { current: this._current, presets });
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
      presetMarkup: this._renderPresets(),
      custom: this._custom,
      themes: THEME_PREFERENCES.map(value => ({ value, label: t(`appearance.themes.${value}`) })),
      theme: getThemePreference(),
      motions: MOTION_PREFERENCES.map(value => ({ value, label: t(`appearance.motions.${value}`) })),
      motion: getMotionPreference(),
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
    const motionGroup = document.querySelector<HTMLElement>('.appearance-motion')!;
    motionGroup.addEventListener('change', (e) => {
      const input = (e.target as HTMLElement).closest<HTMLInputElement>('input[name="app-motion"]');
      if (!input) return;
      motionGroup.querySelectorAll('.appearance-choice').forEach(choice => {
        choice.classList.toggle('active', choice.querySelector('input')!.value === input.value);
      });
      // Die Einstellung wird auch dann übernommen, wenn das Speichern scheitert
      try {
        setMotionPreference(input.value);
      } catch (err) {
        console.error(err);
        Toast.error(describeError(err, t('errors.saveFailed')));
      }
    });
    const swatch = document.getElementById('appearance-wheel-swatch')!;
    const previewBadge = document.getElementById('appearance-preview-badge')!;
    const view = document.querySelector<HTMLElement>('.appearance-view')!;

    const applyAccent = (hex: string) => {
      this._current = hex;
      // Update CSS custom properties live on the whole app
      document.documentElement.style.setProperty('--color-primary', hex);
      document.documentElement.style.setProperty('--child-primary', hex);
      document.documentElement.style.setProperty('--child-light', `color-mix(in srgb, ${hex} 15%, transparent)`);
      applyColorTokens('accent', hex);
      applyColorTokens('child', hex);
      // Update swatch
      swatch.style.background = this._custom ?? hex;
      // Update preset active states
      view.querySelectorAll<HTMLElement>('.appearance-preset').forEach(btn => {
        const isActive = btn.dataset.color!.toLowerCase() === hex.toLowerCase();
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
      // Update preview badge (btn-primary auto-updates via --child-primary on :root)
      previewBadge.style.background = `color-mix(in srgb, ${hex} 15%, transparent)`;
      previewBadge.style.color = 'var(--accent-text)';
    };

    const updateLive = (hex: string) => {
      applyAccent(hex);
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
      openCustomColorPicker(this._custom ?? this._current, hex => {
        saveCustomAccent(hex);
        this._custom = hex;
        applyAccent(hex);
        view.querySelector<HTMLElement>('.appearance-presets')!.innerHTML = this._renderPresets();
      }).catch(err => {
        console.error(err);
        Toast.error(describeError(err, t('errors.actionFailed')));
      });
    });

    // Sprache: Die Ansicht wird von app.ts nach dem Sprachwechsel neu gerendert
    const languageGroup = view.querySelector('.appearance-languages');
    languageGroup?.addEventListener('change', async (e) => {
      const code = (e.target as HTMLElement).closest<HTMLInputElement>('input[name="app-language"]')?.value;
      if (!code) return;
      try {
        await setLanguage(code);
        Toast.success(t('appearance.languageSaved'));
      } catch (err) {
        console.error(err);
        const current = document.getElementById(`appearance-language-${getLanguage()}`) as HTMLInputElement | null;
        if (current) current.checked = true;
        Toast.error(describeError(err, t('errors.saveFailed')), {
          action: { label: t('common.reload'), onClick: () => location.reload() },
        });
      }
    });
  }
}
