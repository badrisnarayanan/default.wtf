// Signed-in Google accounts and the user's choices about them.

import { api } from './api.js';

const LIST_ACCOUNTS_URL =
  'https://accounts.google.com/ListAccounts?gpsia=1&source=ogb&mo=1&origin=https://accounts.google.com';

// ListAccounts answers with a script that posts a hex-escaped JSON string to its parent window.
export function parseListAccounts(body) {
  const escaped = body.match(/postMessage\('((?:\\.|[^'\\])*)'/)?.[1];
  if (!escaped) throw new Error('Unrecognised ListAccounts response');

  const json = escaped
    .replace(/\\x([0-9a-fA-F]{2})/g, (match, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\\//g, '/')
    .replace(/\\n/g, '');

  return JSON.parse(json)[1].map(info => ({
    index: info[7],
    name: info[2],
    email: info[3],
    profileUrl: info[4],
    // Signed-out accounts come back as shorter entries
    isLoggedIn: info.length >= 16
  }));
}

// Account numbers differ between devices, so the list is kept in local storage.
export async function loadSettings() {
  const [synced, local] = await Promise.all([
    api.storage.sync.get(['defaultAccount', 'defaultAccountEmail', 'rules', 'accounts']),
    api.storage.local.get('accounts')
  ]);
  return {
    defaultAccount: synced.defaultAccount ?? 0,
    defaultAccountEmail: synced.defaultAccountEmail,
    rules: synced.rules ?? [],
    // Versions up to 2.1.1 kept the list in sync storage
    accounts: local.accounts ?? synced.accounts ?? []
  };
}

export async function refreshAccounts() {
  const response = await fetch(LIST_ACCOUNTS_URL, { credentials: 'include' });
  if (!response.ok) throw new Error(`ListAccounts failed with status ${response.status}`);
  const accounts = parseListAccounts(await response.text());
  await api.storage.local.set({ accounts });
  await rememberDefaultEmail(accounts);
  return accounts;
}

// Settings saved by older versions only hold the account number.
async function rememberDefaultEmail(accounts) {
  const { defaultAccount, defaultAccountEmail } = await api.storage.sync.get([
    'defaultAccount',
    'defaultAccountEmail'
  ]);
  if (defaultAccountEmail || !defaultAccount) return;
  const chosen = accounts.find(a => a.isLoggedIn && a.index === defaultAccount);
  if (chosen) await api.storage.sync.set({ defaultAccountEmail: chosen.email });
}

// The account's current number, found by email because signing in and out reorders accounts.
// 0 (Google's own default, meaning "do nothing") when the chosen account is not signed in.
function resolveAccountId(accounts, email, savedIndex) {
  const match = email
    ? accounts.find(a => a.email === email)
    : accounts.find(a => a.index === savedIndex);
  return match?.isLoggedIn ? match.index : 0;
}

export function accountIdForService(settings, service) {
  const { accounts, rules, defaultAccount, defaultAccountEmail } = settings;
  // A rule saved for the service itself wins over one saved for a retired alias host
  const rule = service && (
    rules.find(r => r.serviceUrl === service.url) ??
    rules.find(r => service.hosts.includes(r.serviceUrl))
  );
  return rule
    ? resolveAccountId(accounts, rule.accountEmail, rule.accountId)
    : resolveAccountId(accounts, defaultAccountEmail, defaultAccount);
}
