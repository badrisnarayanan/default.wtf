// Tab handling shared by the Chrome and Firefox background scripts.

import { accountIdForService, loadSettings, refreshAccounts } from './accounts.js';
import { api } from './api.js';
import { findService, isGoogleUrl, isSwitchedOnce, namesAccount, switchAccountUrl } from './services.js';

const REFRESH_INTERVAL_MS = 60_000;
let lastRefresh = 0;

export function refreshInBackground() {
  lastRefresh = Date.now();
  refreshAccounts().catch(error => console.error('Failed to refresh accounts:', error));
}

// Signing in or out renumbers the accounts, and always ends on a Google page.
function refreshAfterGooglePage(tabId, changes, tab) {
  if (changes.status !== 'complete' || !tab.url || !isGoogleUrl(tab.url)) return;
  if (Date.now() - lastRefresh >= REFRESH_INTERVAL_MS) refreshInBackground();
}

// Tabs opened by a link have no address yet when they are created.
const awaitingUrl = new Set();

// Some services cannot use redirect rules, so switch their new tabs once.
async function switchNewTab(tab, url) {
  const service = findService(url);
  if (!service || !isSwitchedOnce(service) || namesAccount(url)) return;

  const accountId = accountIdForService(await loadSettings(), service);
  if (accountId === 0) return;

  if (tab.openerTabId) {
    // The opener may already be closed, in which case the tab is treated as opened from outside
    const opener = await api.tabs.get(tab.openerTabId).catch(() => null);
    if (opener && isGoogleUrl(opener.url)) return;
  }

  await api.tabs.update(tab.id, { url: switchAccountUrl(url, accountId) });
}

const logSwitchError = error => console.error('Failed to switch new tab:', error);

export function listenToTabs() {
  api.tabs.onCreated.addListener(tab => {
    // Firefox reports about:blank until the link's address is known
    const url = tab.pendingUrl || (tab.url === 'about:blank' ? '' : tab.url);
    if (url) switchNewTab(tab, url).catch(logSwitchError);
    else awaitingUrl.add(tab.id);
  });
  api.tabs.onUpdated.addListener((tabId, changes, tab) => {
    if (changes.url && changes.url !== 'about:blank' && awaitingUrl.delete(tabId)) switchNewTab(tab, changes.url).catch(logSwitchError);
    refreshAfterGooglePage(tabId, changes, tab);
  });
  api.tabs.onRemoved.addListener(tabId => awaitingUrl.delete(tabId));
}
