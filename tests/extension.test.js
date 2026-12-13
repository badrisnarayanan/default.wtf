import { existsSync, readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { parseListAccounts } from '../accounts.js';
import { findService, GOOGLE_DOMAINS, SERVICES, switchAccountUrl } from '../services.js';

const projectFile = path => new URL(`../${path}`, import.meta.url);

describe('parseListAccounts', () => {
  // Same escaping Google uses: brackets and quotes as \xNN, slashes as \/
  const respond = data => {
    const escaped = JSON.stringify(data)
      .replace(/["[\]]/g, c => `\\x${c.charCodeAt(0).toString(16)}`)
      .replace(/\//g, '\\/');
    return `<!DOCTYPE html><html><body><script type="text/javascript" nonce="abc">window.parent.postMessage('${escaped}', 'https:\\/\\/accounts.google.com');</script></body></html>`;
  };
  const entry = (length, index) => {
    const info = Array(length).fill(1);
    info.splice(2, 3, 'Ada', 'ada@example.com', 'https://example.com/ada.png');
    info[7] = index;
    return info;
  };

  it('reads each account and whether it is signed in', () => {
    const accounts = parseListAccounts(respond(['gaia.l.a.r', [entry(17, 0), entry(10, 1)]]));
    expect(accounts[0]).toEqual({
      index: 0,
      name: 'Ada',
      email: 'ada@example.com',
      profileUrl: 'https://example.com/ada.png',
      isLoggedIn: true
    });
    expect(accounts[1].isLoggedIn).toBe(false);
  });

  it('returns an empty list when nobody is signed in', () => {
    expect(parseListAccounts(respond(['gaia.l.a.r', []]))).toEqual([]);
  });

  it('rejects a response it does not recognise', () => {
    expect(() => parseListAccounts('<html>Sign in</html>')).toThrow('Unrecognised');
  });
});

describe('switching the account of an open page', () => {
  it('keeps the rest of the address', () => {
    expect(switchAccountUrl('https://docs.google.com/document/d/abc/edit?tab=t.0#heading=h.1', 2))
      .toBe('https://docs.google.com/document/d/abc/edit?tab=t.0&authuser=2#heading=h.1');
  });

  it('switches away from a /u/N/ address', () => {
    expect(switchAccountUrl('https://mail.google.com/mail/u/1/#inbox', 0))
      .toBe('https://mail.google.com/mail/u/1/?authuser=0#inbox');
  });

  it('does nothing when the page already uses that account', () => {
    expect(switchAccountUrl('https://mail.google.com/mail/u/1/#inbox', 1)).toBeNull();
    expect(switchAccountUrl('https://drive.google.com/?authuser=2', 2)).toBeNull();
  });
});

describe('findService', () => {
  it.each([
    ['https://notebook.google.com/', 'NotebookLM'],
    ['https://lookerstudio.google.com/reporting/1', 'DataStudio'],
    ['https://www.google.com/flights', 'Travel'],
    ['https://colab.research.google.com/drive/1', 'Collab']
  ])('%s is %s', (url, name) => {
    expect(findService(url).name).toBe(name);
  });

  it.each([
    'https://mail.google.com.evil.com/',
    'https://example.com/?next=https://mail.google.com/',
    'chrome://extensions'
  ])('%s is not a Google service', (url) => {
    expect(findService(url)).toBeNull();
  });
});

describe('packaging', () => {
  it('ships an icon for every service', () => {
    const missing = SERVICES.filter(s => !existsSync(projectFile(s.img))).map(s => s.name);
    expect(missing).toEqual([]);
  });

  // Chrome silently ignores redirects on sites the extension has no permission for
  it('has host permission for every Google domain it redirects', () => {
    const { host_permissions: hosts } = JSON.parse(readFileSync(projectFile('manifest.json')));
    const missing = GOOGLE_DOMAINS.filter(d => !hosts.includes(`*://*.${d}/*`));
    expect(missing).toEqual([]);
  });
});
