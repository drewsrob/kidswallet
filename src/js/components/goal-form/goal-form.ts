// components/goal-form/goal-form.ts – Modal zum Erstellen und Bearbeiten eines Sparziels

import { api } from '../../data/api.ts';
import { getState } from '../../core/state.ts';
import { escapeHtml } from '../../ui/utils.ts';
import { Modal } from '../modal/modal.ts';
import { Toast } from '../toast/toast.ts';
import { renderSymbolPicker, mountSymbolPicker } from '../symbol-picker/symbol-picker.ts';
import { t } from '../../core/i18n.ts';
import { describeError } from '../../core/errors.ts';
import { amountRule, requiredRule, parseAmount } from '../../domain/validation.ts';
import { getGoalSymbol, DEFAULT_GOAL_SYMBOL } from '../../ui/goalSymbols.ts';
import { parseBlocks, render } from '../../ui/template.ts';
import goalFormHtml from './goal-form.html?raw';
import type { Goal } from '../../domain/types.ts';
import type { GoalInput } from '../../data/api-local.ts';

const blocks = parseBlocks(goalFormHtml);

const MAX_TARGET = 99999;

export interface GoalFormOptions {
  /** erreichtes Ziel an die Realität anpassen (z. B. geänderter Preis) */
  adjust?: boolean;
  /** vorbelegter Zielbetrag statt des gespeicherten */
  targetAmount?: number;
}

/**
 * Formular zum Erstellen (ohne existing) oder Bearbeiten eines Sparziels öffnen.
 * @param existing – zu bearbeitendes Sparziel
 * @returns true, wenn gespeichert wurde
 */
export async function openGoalForm(childId: string, existing: Goal | null = null, { adjust = false, targetAmount }: GoalFormOptions = {}): Promise<boolean> {
  const isEdit = !!existing;
  if (isEdit && targetAmount !== undefined) existing = { ...existing!, targetAmount };
  const { settings, children } = getState();
  const currency = settings.currency ?? '€';
  const child = children.find(c => c.id === childId);
  let selectedIcon = getGoalSymbol(existing?.icon as string) ? existing!.icon : DEFAULT_GOAL_SYMBOL;

  const read = (root: ParentNode): GoalInput => ({
    name: root.querySelector<HTMLInputElement>('#goal-name-input')?.value?.trim(),
    targetAmount: parseAmount(root.querySelector<HTMLInputElement>('#goal-target-input')?.value).value,
  });

  const modal = new Modal({
    title: adjust ? t('goal.titleAdjust') : isEdit ? t('goal.titleEdit') : t('goal.titleCreate'),
    subtitle: isEdit ? t('goal.subtitleEdit') : (child ? t('goal.subtitleCreate', { name: escapeHtml(child.name) }) : ''),
    icon: 'target',
    tone: 'goal',
    help: 'goals',
    sheet: true,
    content: render(blocks.goalForm, {
      currency, existing,
      symbolPicker: renderSymbolPicker({ id: 'goal-symbol-picker', selected: selectedIcon }),
    }),
    actions: [
      { label: t('common.cancel'), value: 'cancel', variant: 'secondary' },
      { label: isEdit ? t('common.save') : t('common.create'), value: 'submit', variant: 'primary' },
    ],
    fields: {
      'goal-name-input': requiredRule(),
      'goal-target-input': amountRule({ max: MAX_TARGET, currency }),
    },
    submit: async (_value, ctx) => {
      const payload: GoalInput = { ...read(ctx.root), icon: selectedIcon };
      if (isEdit) await api.updateGoal(existing!.id, payload);
      else await api.createGoal(childId, payload);
    },
    errorMessage: (e) => describeError(e, t('goal.saveFailed')),
  });

  const resultPromise = modal.open();

  // Das Modal-DOM existiert nach open() bereits – Listener direkt verbinden
  mountSymbolPicker(document.getElementById('goal-symbol-picker'), (id) => { selectedIcon = id; });

  if (await resultPromise !== 'submit') return false;

  Toast.success(isEdit ? t('goal.updated') : t('goal.createdToast'));
  return true;
}