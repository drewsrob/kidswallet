import './custom-color-picker.css';
import pickerHtml from './custom-color-picker.html?raw';
import { cssColorToHex, hexToHsl, hslToHex } from '../../color.ts';
import { t } from '../../i18n.ts';
import { parseBlocks, render } from '../../template.ts';
import { clearFieldError, Modal, setFieldError } from '../modal/modal.ts';

const blocks = parseBlocks(pickerHtml);
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const FULL_HEX = /^#[0-9a-f]{6}$/i;

export async function openCustomColorPicker(initialColor: string, onChange: (hex: string) => void): Promise<void> {
  const color = cssColorToHex(initialColor);
  const modal = new Modal({
    title: t('appearance.colorPickerLabel'),
    subtitle: t('appearance.instantHint'),
    content: render(blocks.picker),
    actions: [{ label: t('common.close'), value: 'done', variant: 'primary' }],
    validate: (_value, ctx) => {
      const input = ctx.root.querySelector<HTMLInputElement>('#custom-color-hex')!;
      if (!HEX.test(input.value.trim())) {
        ctx.fieldError(input.id, t('appearance.hexError'));
        return false;
      }
      const normalized = cssColorToHex(input.value);
      if (input.value.trim().length === 4) applyHex(normalized);
      input.value = normalized;
      return true;
    },
  });
  const closed = modal.open();
  const root = document.getElementById('custom-color-picker')!;
  const hue = root.querySelector<HTMLInputElement>('#custom-color-hue')!;
  const saturation = root.querySelector<HTMLInputElement>('#custom-color-saturation')!;
  const lightness = root.querySelector<HTMLInputElement>('#custom-color-lightness')!;
  const hex = root.querySelector<HTMLInputElement>('#custom-color-hex')!;
  const controls = [hue, saturation, lightness];

  const syncSliders = (value: string) => {
    const [h, s, l] = hexToHsl(value);
    hue.value = String(Math.round(h * 3600) / 10);
    saturation.value = String(Math.round(s * 1000) / 10);
    lightness.value = String(Math.round(l * 1000) / 10);
  };
  const updatePreview = (value: string) => {
    root.style.setProperty('--picker-color', value);
    root.style.setProperty('--picker-hue', hue.value);
    root.style.setProperty('--picker-saturation', `${saturation.value}%`);
    root.style.setProperty('--picker-lightness', `${lightness.value}%`);
    controls.forEach((control, index) => {
      const suffix = index === 0 ? '°' : '%';
      root.querySelector<HTMLElement>(`#${control.id}-value`)!.textContent = `${control.value}${suffix}`;
      control.setAttribute('aria-valuetext', `${control.value}${suffix}`);
    });
  };
  const applyHex = (value: string) => {
    const normalized = cssColorToHex(value);
    syncSliders(normalized);
    updatePreview(normalized);
    clearFieldError(root, hex.id);
    onChange(normalized);
  };

  syncSliders(color);
  hex.value = color;
  updatePreview(color);

  controls.forEach(control => {
    control.addEventListener('input', () => {
      const value = hslToHex([Number(hue.value) / 360, Number(saturation.value) / 100, Number(lightness.value) / 100]);
      hex.value = value;
      clearFieldError(root, hex.id);
      updatePreview(value);
      onChange(value);
    });
    control.addEventListener('keydown', event => {
      if (!['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      const previous = control.value;
      if (event.key === 'ArrowUp' || event.key === 'ArrowRight') control.stepUp(10);
      else control.stepDown(10);
      if (control.value !== previous) control.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
  hex.addEventListener('input', () => {
    clearFieldError(root, hex.id);
    if (FULL_HEX.test(hex.value.trim())) applyHex(hex.value);
  });
  hex.addEventListener('change', () => {
    if (HEX.test(hex.value.trim())) {
      const normalized = cssColorToHex(hex.value);
      if (hex.value.trim().length === 4) applyHex(normalized);
      hex.value = normalized;
    } else {
      setFieldError(root, hex.id, t('appearance.hexError'), { autoClear: false });
    }
  });
  await closed;
}
