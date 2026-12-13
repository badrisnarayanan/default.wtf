// Service worker for Default Account+ for Google (Manifest V3)

import { loadSettings } from './accounts.js';
import { api } from './api.js';
import { handleShortcut } from './commands.js';
import { buildRedirectRules } from './redirect-rules.js';
import { listenToTabs, refreshInBackground } from './tab-events.js';

const logError = message => error => console.error(message, error);

async function applyRedirectRules() {
  const addRules = buildRedirectRules(await loadSettings());
  const existing = await api.declarativeNetRequest.getDynamicRules();
  await api.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existing.map(rule => rule.id),
    addRules
  });
}

let ruleUpdateQueue = Promise.resolve();

// Run updates one after another so a change made during an update is never dropped.
function updateRedirectRules() {
  ruleUpdateQueue = ruleUpdateQueue
    .then(applyRedirectRules)
    .catch(logError('Failed to update redirect rules:'));
}

api.runtime.onInstalled.addListener(() => {
  updateRedirectRules();
  refreshInBackground();
});
api.runtime.onStartup.addListener(refreshInBackground);
api.storage.onChanged.addListener(updateRedirectRules);
listenToTabs();
api.commands.onCommand.addListener(command => handleShortcut(command).catch(logError('Shortcut failed:')));

updateRedirectRules();
