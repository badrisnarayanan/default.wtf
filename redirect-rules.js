// Builds the declarativeNetRequest rules that send Google pages to the chosen account.

import { accountIdForService } from './accounts.js';
import { GOOGLE_DOMAINS, isSwitchedOnce, SERVICES } from './services.js';

const RULE_ID_BASE = 1000;

// www.google.com, google.fr, google.co.in, google.com.au
const GOOGLE_HOME = '^https?://(www\\.)?google\\.(com?\\.)?[a-z]{2,3}';

// A URL that already names an account is left alone. Google turns ?authuser=N into /u/N/
// on many services, so redirecting those again would loop forever.
const NAMES_ACCOUNT = [
  '^https?://[^?#]*/u/\\d+([/?#]|$)',
  '^https?://[^#]*[?&]authuser='
];

const escapeRegex = text => text.replace(/\./g, '\\.');

function serviceFilters({ hosts, paths }) {
  return [
    ...hosts.map(host => `^https?://([^/]*\\.)?${escapeRegex(host)}/.*`),
    ...paths.map(path => `${GOOGLE_HOME}/${path}([/?#].*)?$`)
  ];
}

function redirectRule(regexFilter, redirect) {
  return {
    priority: 1,
    action: { type: 'redirect', redirect },
    condition: {
      regexFilter,
      // Links clicked inside Google already carry the account the user is working in
      excludedInitiatorDomains: GOOGLE_DOMAINS,
      resourceTypes: ['main_frame']
    }
  };
}

const addAuthuser = accountId => ({
  transform: {
    queryTransform: { addOrReplaceParams: [{ key: 'authuser', value: String(accountId) }] }
  }
});

export function buildRedirectRules(settings) {
  const redirects = [];

  for (const service of SERVICES) {
    const accountId = accountIdForService(settings, service);
    if (accountId === 0 || isSwitchedOnce(service)) continue;

    for (const regexFilter of serviceFilters(service)) {
      redirects.push(redirectRule(regexFilter, addAuthuser(accountId)));
    }

    if (service.name === 'Mail') {
      redirects.push(redirectRule('^https?://(www\\.)?gmail\\.com([/?#].*)?$', {
        url: `https://mail.google.com/mail/?authuser=${accountId}`
      }));
    }
  }

  if (redirects.length === 0) return [];

  const allows = NAMES_ACCOUNT.map(regexFilter => ({
    priority: 2,
    action: { type: 'allow' },
    condition: { regexFilter, resourceTypes: ['main_frame'] }
  }));

  return [...allows, ...redirects].map((rule, i) => ({ id: RULE_ID_BASE + i, ...rule }));
}
