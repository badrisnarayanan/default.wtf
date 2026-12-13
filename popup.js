import { accountIdForService, loadSettings, refreshAccounts } from './accounts.js';
import { api } from './api.js';
import { switchCurrentTab } from './commands.js';
import { findService, SERVICES } from './services.js';

const byId = id => document.getElementById(id);
const fromTemplate = id => byId(id).content.firstElementChild.cloneNode(true);

function createCell({ image, title, description }) {
  const cell = fromTemplate('cell_template');
  cell.querySelector('.cell-image').src = image;
  cell.querySelector('.cell-title').textContent = title;
  cell.querySelector('.cell-description').textContent = description;
  return cell;
}

async function chooseDefault(account) {
  await api.storage.sync.set({ defaultAccount: account.index, defaultAccountEmail: account.email });
  await switchCurrentTab(account.index);
  window.close();
}

// Sends the user to Google's sign-in, returning to the page they were on.
async function signIn(email) {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  const returnTo = new URL(findService(tab?.url ?? '') ? tab.url : 'https://www.google.com/webhp');
  returnTo.searchParams.delete('authuser');

  const chooser = new URL('https://accounts.google.com/AccountChooser');
  chooser.search = new URLSearchParams({ source: 'ogb', continue: returnTo.toString(), Email: email });
  await api.tabs.create({ url: chooser.toString() });
  window.close();
}

function renderAccounts(settings) {
  const selected = accountIdForService(settings, null);
  byId('accounts_button').textContent = `Default account (${settings.accounts.length})`;

  byId('accounts_body').replaceChildren(...settings.accounts.map(account => {
    const cell = createCell({
      image: account.profileUrl,
      title: account.isLoggedIn ? `${account.index + 1}) ${account.name}` : account.name,
      description: account.email
    });
    const corner = cell.querySelector('.cell-corner');
    if (!account.isLoggedIn) {
      corner.textContent = 'Signed out';
      cell.addEventListener('click', () => signIn(account.email));
      return cell;
    }
    if (account.index === selected) {
      const checked = document.createElement('img');
      checked.src = 'images/checked.svg';
      corner.append(checked);
    }
    cell.addEventListener('click', () => chooseDefault(account));
    return cell;
  }));
}

function renderRulePickers({ accounts, rules }) {
  const taken = new Set(rules.map(r => r.serviceUrl));
  byId('service-picker').replaceChildren(...SERVICES
    .filter(s => !taken.has(s.url))
    .sort((a, b) => a.title.localeCompare(b.title))
    .map(s => new Option(s.title, s.url)));

  byId('account-picker').replaceChildren(...accounts
    .filter(a => a.isLoggedIn)
    .map(a => new Option(`${a.index + 1}) ${a.email}`, a.email)));
}

function renderRulesList({ accounts, rules }) {
  byId('rules-body').replaceChildren(...rules.map(rule => {
    const signedIn = accounts.some(a => a.email === rule.accountEmail && a.isLoggedIn);
    const cell = createCell({
      image: rule.serviceImg ?? './images/logos/google.png',
      title: rule.serviceUrl,
      description: signedIn ? rule.accountEmail : `${rule.accountEmail} (signed out, not applied)`
    });
    const remove = fromTemplate('delete_template');
    remove.addEventListener('click', () => deleteRule(rule.serviceUrl));
    cell.querySelector('.cell-corner').append(remove);
    return cell;
  }));
}

async function addRule() {
  const { accounts, rules } = await loadSettings();
  const service = SERVICES.find(s => s.url === byId('service-picker').value);
  const account = accounts.find(a => a.email === byId('account-picker').value);
  if (!service || !account) return;

  const rule = {
    serviceName: service.name,
    serviceTitle: service.title,
    serviceUrl: service.url,
    serviceImg: service.img,
    accountEmail: account.email,
    accountId: account.index
  };
  await api.storage.sync.set({ rules: [...rules, rule] });
}

async function deleteRule(serviceUrl) {
  const { rules } = await loadSettings();
  await api.storage.sync.set({ rules: rules.filter(r => r.serviceUrl !== serviceUrl) });
}

async function render() {
  const settings = await loadSettings();
  renderAccounts(settings);
  renderRulePickers(settings);
  renderRulesList(settings);
}

function showTab(button) {
  for (const tab of document.querySelectorAll('.tablinks')) {
    const active = tab === button;
    tab.classList.toggle('active', active);
    byId(tab.dataset.panel).style.display = active ? 'block' : 'none';
  }
}

for (const tab of document.querySelectorAll('.tablinks')) {
  tab.addEventListener('click', () => showTab(tab));
}
byId('add-rule').addEventListener('click', addRule);
api.storage.onChanged.addListener(render);

showTab(byId('accounts_button'));
await render();
refreshAccounts().catch(error => console.error('Failed to refresh accounts:', error));
