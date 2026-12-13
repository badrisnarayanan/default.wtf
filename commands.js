import { loadSettings } from './accounts.js';
import { api } from './api.js';
import { findService, switchAccountUrl } from './services.js';

export async function switchCurrentTab(accountId) {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url || !findService(tab.url)) return;
  const url = switchAccountUrl(tab.url, accountId);
  if (url) await api.tabs.update(tab.id, { url });
}

// "switch_to_ga_1" is the first Google account, which Google numbers 0.
export async function handleShortcut(command) {
  const number = command.match(/^switch_to_ga_(\d+)$/)?.[1];
  if (!number) return;
  const accountId = Number(number) - 1;
  const { accounts } = await loadSettings();
  if (accounts.some(a => a.index === accountId && a.isLoggedIn)) {
    await switchCurrentTab(accountId);
  }
}
