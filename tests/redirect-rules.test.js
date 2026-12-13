import { describe, it, expect } from 'vitest';
import { buildRedirectRules } from '../redirect-rules.js';
import { SERVICES, SWITCH_ONCE_HOSTS, isSwitchedOnce } from '../services.js';

const account = (index, isLoggedIn = true) => ({ index, email: `user${index}@example.com`, isLoggedIn });

const settings = (overrides = {}) => ({
  defaultAccount: 1,
  accounts: [account(0), account(1), account(2)],
  rules: [],
  ...overrides
});

// Chrome applies the highest-priority rule whose pattern matches
function match(rules, url) {
  return rules
    .filter(r => new RegExp(r.condition.regexFilter, 'i').test(url))
    .sort((a, b) => b.priority - a.priority)[0];
}

// The account a typed URL is sent to, or null when the browser leaves it alone
function redirectedTo(url, rules) {
  const rule = match(rules, url);
  if (rule?.action.type !== 'redirect') return null;
  const { url: fixed, transform } = rule.action.redirect;
  return fixed
    ? Number(new URL(fixed).searchParams.get('authuser'))
    : Number(transform.queryTransform.addOrReplaceParams[0].value);
}

const defaultRules = buildRedirectRules(settings());
const redirectable = SERVICES.filter(s => !isSwitchedOnce(s)).flatMap(s => s.hosts);

describe('every service opens with the chosen account without looping', () => {
  it.each(redirectable)('%s', (host) => {
    expect(redirectedTo(`https://${host}/`, defaultRules)).toBe(1);
    // Google answers ?authuser=1 with these forms; redirecting them again loops forever
    expect(redirectedTo(`https://${host}/u/1/`, defaultRules)).toBeNull();
    expect(redirectedTo(`https://${host}/u/1?pli=1`, defaultRules)).toBeNull();
    expect(redirectedTo(`https://${host}/?authuser=1`, defaultRules)).toBeNull();
  });
});

describe('URLs that already name an account', () => {
  it.each([
    'https://calendar.google.com/calendar/u/2/r',
    'https://mail.google.com/mail/?tab=cm&authuser=0',
    'https://docs.google.com/document/u/1/?usp=direct_url&authuser=2'
  ])('leaves %s alone', (url) => {
    expect(redirectedTo(url, defaultRules)).toBeNull();
  });
});

describe('addresses outside the service hosts', () => {
  it.each([
    'https://gmail.com',
    'https://www.gmail.com/',
    'https://www.google.com/maps',
    'https://google.co.in/maps/place/x',
    'https://www.google.com.au/finance?hl=en',
    'https://google.fr/travel/flights'
  ])('redirects %s', (url) => {
    expect(redirectedTo(url, defaultRules)).toBe(1);
  });

  it.each([
    'https://www.google.com/',
    'https://www.google.com/search?q=maps',
    'https://www.google.com/mapsomething',
    'https://google.evil.com/maps',
    'https://gmail.com.evil.com/',
    'https://mail.google.com.evil.com/',
    'https://www.youtube.com/'
  ])('ignores %s', (url) => {
    expect(redirectedTo(url, defaultRules)).toBeNull();
  });

  it.each(SWITCH_ONCE_HOSTS)('never redirects %s, which would loop or be refused', (host) => {
    expect(redirectedTo(`https://${host}/`, defaultRules)).toBeNull();
  });
});

describe('choosing the account', () => {
  const rule = (serviceUrl, accountId) => ({ serviceUrl, accountId, accountEmail: account(accountId).email });

  it('adds nothing when the default is Google\'s own first account', () => {
    expect(buildRedirectRules(settings({ defaultAccount: 0 }))).toEqual([]);
  });

  it('adds nothing when the chosen account is signed out', () => {
    const rules = buildRedirectRules(settings({ accounts: [account(0), account(1, false)] }));
    expect(rules).toEqual([]);
  });

  it('lets a per-service rule override the default', () => {
    const rules = buildRedirectRules(settings({ rules: [rule('mail.google.com', 2)] }));
    expect(redirectedTo('https://mail.google.com/', rules)).toBe(2);
    expect(redirectedTo('https://gmail.com/', rules)).toBe(2);
    expect(redirectedTo('https://drive.google.com/', rules)).toBe(1);
  });

  it('leaves one service on the first account when its rule says so', () => {
    const rules = buildRedirectRules(settings({ rules: [rule('drive.google.com', 0)] }));
    expect(redirectedTo('https://drive.google.com/', rules)).toBeNull();
    expect(redirectedTo('https://docs.google.com/', rules)).toBe(1);
  });

  it('follows the email when signing in again reorders the accounts', () => {
    const reordered = [
      { ...account(0), email: 'user2@example.com' },
      { ...account(1), email: 'user0@example.com' },
      { ...account(2), email: 'user1@example.com' }
    ];
    const rules = buildRedirectRules(settings({
      accounts: reordered,
      defaultAccountEmail: 'user1@example.com',
      rules: [rule('mail.google.com', 2)]
    }));
    expect(redirectedTo('https://drive.google.com/', rules)).toBe(2);
    // The rule was for user2, who is now the first account
    expect(redirectedTo('https://mail.google.com/', rules)).toBeNull();
  });

  it('applies a rule saved for a retired address to its replacement', () => {
    const rules = buildRedirectRules(settings({ rules: [rule('hangouts.google.com', 2)] }));
    expect(redirectedTo('https://chat.google.com/', rules)).toBe(2);
  });
});
