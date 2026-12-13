// Background script for Firefox (Manifest V2), which can redirect with a blocking webRequest listener.

import { accountIdForService, loadSettings } from './accounts.js';
import { api } from './api.js';
import { handleShortcut } from './commands.js';
import { findService, isGoogleUrl, isSwitchedOnce, namesAccount, switchAccountUrl } from './services.js';
import { listenToTabs, refreshInBackground } from './tab-events.js';

const logError = message => error => console.error(message, error);

// The blocking listener has to answer synchronously, so settings are cached.
let settings = { defaultAccount: 0, rules: [], accounts: [] };

async function reloadSettings() {
  settings = await loadSettings();
}

function redirectRequest({ url, method, originUrl }) {
  if (method !== 'GET' || namesAccount(url) || (originUrl && isGoogleUrl(originUrl))) return {};

  const isGmailShortcut = /^(www\.)?gmail\.com$/.test(new URL(url).hostname);
  const target = isGmailShortcut ? 'https://mail.google.com/mail/' : url;
  const service = findService(target);
  if (!service || isSwitchedOnce(service)) return {};

  const accountId = accountIdForService(settings, service);
  return accountId === 0 ? {} : { redirectUrl: switchAccountUrl(target, accountId) };
}

api.webRequest.onBeforeRequest.addListener(
  redirectRequest,
  { types: ['main_frame'], urls: ['<all_urls>'] },
  ['blocking']
);

api.storage.onChanged.addListener(() => reloadSettings().catch(logError('Failed to read settings:')));
api.commands.onCommand.addListener(command => handleShortcut(command).catch(logError('Shortcut failed:')));

listenToTabs();
reloadSettings().then(refreshInBackground).catch(logError('Failed to read settings:'));
