// Google services and the URL logic shared by the background scripts, popup and tests.

export const GOOGLE_DOMAINS = [
  'google.com',
  'google.co.uk', 'google.co.in', 'google.co.jp', 'google.co.kr',
  'google.co.za', 'google.co.th', 'google.co.id', 'google.co.nz',
  'google.co.il', 'google.co.ke', 'google.co.tz', 'google.co.ug',
  'google.co.cr', 'google.co.ve', 'google.co.ma', 'google.co.zm',
  'google.co.zw', 'google.co.ao', 'google.co.bw', 'google.co.mz',
  'google.co.vi', 'google.co.ls', 'google.co.uz',
  'google.com.au', 'google.com.br', 'google.com.mx', 'google.com.ar',
  'google.com.sg', 'google.com.hk', 'google.com.tw', 'google.com.ng',
  'google.com.ph', 'google.com.eg', 'google.com.pk', 'google.com.co',
  'google.com.my', 'google.com.tr', 'google.com.ua', 'google.com.pe',
  'google.com.bd', 'google.com.vn', 'google.com.sa', 'google.com.ec',
  'google.com.do', 'google.com.gt', 'google.com.uy', 'google.com.py',
  'google.com.bo', 'google.com.pr', 'google.com.cu', 'google.com.ni',
  'google.com.sv', 'google.com.pa', 'google.com.gh', 'google.com.np',
  'google.com.kh', 'google.com.jm', 'google.com.cy', 'google.com.ly',
  'google.com.qa', 'google.com.om', 'google.com.kw', 'google.com.bh',
  'google.com.lb', 'google.com.mt', 'google.com.gi', 'google.com.af',
  'google.com.et', 'google.com.fj', 'google.com.mm', 'google.com.bn',
  'google.com.na', 'google.com.pg', 'google.com.ag', 'google.com.ai',
  'google.com.bz', 'google.com.sl', 'google.com.vc', 'google.com.tj',
  'google.fr', 'google.de', 'google.es', 'google.it', 'google.ca',
  'google.nl', 'google.pl', 'google.se', 'google.no', 'google.dk',
  'google.fi', 'google.at', 'google.ch', 'google.be', 'google.pt',
  'google.gr', 'google.cz', 'google.ro', 'google.hu', 'google.ie',
  'google.ru', 'google.cl', 'google.sk', 'google.bg', 'google.hr',
  'google.lt', 'google.lv', 'google.ee', 'google.si', 'google.lu',
  'google.is', 'google.li', 'google.md', 'google.rs', 'google.ba',
  'google.me', 'google.mk', 'google.al', 'google.az', 'google.ge',
  'google.am', 'google.kz', 'google.kg', 'google.mn', 'google.lk',
  'google.ae', 'google.jo', 'google.iq', 'google.ps', 'google.tn',
  'google.dz', 'google.sn', 'google.cm', 'google.ci', 'google.mg',
  'google.cd', 'google.rw', 'google.bi', 'google.dj', 'google.ht',
  'google.tt', 'google.bs', 'google.mu', 'google.sc', 'google.gl',
  'google.gg', 'google.je', 'google.im', 'google.sh', 'google.ms',
  'google.dm', 'google.gp', 'google.vu', 'google.fm', 'google.nr',
  'google.ki', 'google.pn', 'google.ne', 'google.ml', 'google.bf',
  'google.td', 'google.tg', 'google.gm', 'google.mw', 'google.cv',
  'google.sm', 'google.ad', 'google.as', 'google.cat', 'google.nu',
  'google.tk', 'google.ws', 'google.to', 'google.la', 'google.mv',
  'google.tl', 'google.cf', 'google.gy', 'google.by', 'google.tm',
  'google.ga'
];

// `name` and `url` are stored in users' per-service rules, so they must not change.
// `hosts` lists every subdomain the service answers on; `paths` covers www.google.<tld>/<path>.
function service(name, url, { title = name, icon = name.toLowerCase(), hosts = [url], paths = [] } = {}) {
  return { name, title, url, hosts, paths, img: `./images/logos/${icon}.png` };
}

export const SERVICES = [
  service('Calendar', 'calendar.google.com'),
  service('Drive', 'drive.google.com'),
  service('Maps', 'maps.google.com', { paths: ['maps'] }),
  service('Meet', 'meet.google.com', { hosts: ['meet.google.com', 'duo.google.com'] }),
  service('Mail', 'mail.google.com'),
  service('Docs', 'docs.google.com'),
  service('Admin', 'admin.google.com'),
  service('Photos', 'photos.google.com'),
  service('Translate', 'translate.google.com'),
  service('Keep', 'keep.google.com'),
  service('Chat', 'chat.google.com', { hosts: ['chat.google.com', 'hangouts.google.com'] }),
  service('Workspace', 'workspace.google.com', { icon: 'google' }),
  service('News', 'news.google.com'),
  service('Ads', 'ads.google.com', { hosts: ['ads.google.com', 'adwords.google.com'] }),
  service('Ediscovery', 'ediscovery.google.com', { title: 'Ediscovery (Vault)' }),
  service('Earth', 'earth.google.com'),
  service('Classroom', 'classroom.google.com'),
  service('Business', 'business.google.com'),
  service('MyAccount', 'myaccount.google.com', { icon: 'google' }),
  service('Adsense', 'adsense.google.com'),
  service('Cloud', 'console.cloud.google.com', { title: 'Cloud Console' }),
  service('Analytics', 'analytics.google.com'),
  service('Firebase', 'console.firebase.google.com', { title: 'Firebase Console' }),
  service('Play', 'play.google.com', { title: 'Google Play' }),
  service('Voice', 'voice.google.com'),
  service('TagManager', 'tagmanager.google.com', { title: 'Tag Manager' }),
  service('DataStudio', 'datastudio.google.com', {
    title: 'Data Studio',
    hosts: ['datastudio.google.com', 'lookerstudio.google.com']
  }),
  service('Merchants', 'merchants.google.com', { title: 'Merchant Center' }),
  service('Finance', 'finance.google.com', { paths: ['finance'] }),
  service('Collab', 'colab.research.google.com', { title: 'Colab Research' }),
  service('Contacts', 'contacts.google.com'),
  service('Script', 'script.google.com', { title: 'Apps Script' }),
  service('Messages', 'messages.google.com'),
  service('SearchConsole', 'search.google.com', { title: 'Search Console', icon: 'search' }),
  service('Developers', 'developers.google.com'),
  service('One', 'one.google.com', { title: 'Google One' }),
  service('ChromeWebStore', 'chrome.google.com', {
    title: 'Chrome Web Store',
    icon: 'chrome',
    hosts: ['chrome.google.com', 'chromewebstore.google.com']
  }),
  service('Sites', 'sites.google.com'),
  service('Groups', 'groups.google.com'),
  service('Gemini', 'gemini.google.com'),
  service('NotebookLM', 'notebooklm.google.com', {
    hosts: ['notebooklm.google.com', 'notebook.google.com']
  }),
  service('AIStudio', 'aistudio.google.com', { title: 'AI Studio' }),
  service('Books', 'books.google.com', { icon: 'google' }),
  service('Tasks', 'tasks.google.com', { icon: 'google' }),
  service('Passwords', 'passwords.google.com', { title: 'Password Manager', icon: 'google' }),
  service('Wallet', 'wallet.google.com', { icon: 'google' }),
  service('AdCenter', 'myadcenter.google.com', { title: 'My Ad Center', icon: 'ads' }),
  service('Store', 'store.google.com', { title: 'Google Store', icon: 'google' }),
  service('ArtsAndCulture', 'artsandculture.google.com', { title: 'Arts and Culture', icon: 'google' }),
  service('Flow', 'flow.google.com', { icon: 'google' }),
  service('Trends', 'trends.google.com', { icon: 'google' }),
  service('Takeout', 'takeout.google.com', { icon: 'google' }),
  service('Pay', 'pay.google.com', {
    title: 'Google Pay',
    icon: 'google',
    hosts: ['pay.google.com', 'payments.google.com']
  }),
  service('Alerts', 'alerts.google.com', { icon: 'google', paths: ['alerts'] }),
  service('FamilyLink', 'families.google.com', { title: 'Family Link', icon: 'google' }),
  service('Fi', 'fi.google.com', { title: 'Google Fi', icon: 'google' }),
  service('Jules', 'jules.google.com', { icon: 'google' }),
  service('FirebaseStudio', 'studio.firebase.google.com', { title: 'Firebase Studio', icon: 'firebase' }),
  service('Illuminate', 'illuminate.google.com', { icon: 'google' }),
  service('Scholar', 'scholar.google.com', { icon: 'google' }),
  service('Stitch', 'stitch.google.com', { icon: 'google' }),
  service('AdMob', 'admob.google.com', { icon: 'ads' }),
  service('MarketingPlatform', 'marketingplatform.google.com', { title: 'Marketing Platform', icon: 'google' }),
  service('Shopping', 'google.com/shopping', { icon: 'google', hosts: [], paths: ['shopping'] }),
  service('Saved', 'google.com/save', { icon: 'google', hosts: [], paths: ['save'] }),
  service('Travel', 'google.com/travel', { icon: 'google', hosts: [], paths: ['travel', 'flights'] })
];

// Redirect rules cannot be used on these: Play and Store drop ?authuser after using it, which
// would loop forever, and Chrome does not let extensions redirect the Web Store. They are
// switched once, when a link opens a new tab or a shortcut is pressed.
export const SWITCH_ONCE_HOSTS = ['play.google.com', 'store.google.com', 'chromewebstore.google.com'];

export const isSwitchedOnce = service => service.hosts.some(host => SWITCH_ONCE_HOSTS.includes(host));

const ACCOUNT_PATH = /\/u\/(\d+)(?=\/|$)/;

function parseUrl(url) {
  try {
    const parsed = new URL(url);
    return /^https?:$/.test(parsed.protocol) ? parsed : null;
  } catch {
    return null;
  }
}

export function isGoogleUrl(url) {
  const host = parseUrl(url)?.hostname;
  return Boolean(host) && GOOGLE_DOMAINS.some(domain => host === domain || host.endsWith(`.${domain}`));
}

export function findService(url) {
  const parsed = parseUrl(url);
  if (!parsed) return null;
  const { hostname, pathname } = parsed;
  const byHost = SERVICES.find(s => s.hosts.some(h => hostname === h || hostname.endsWith(`.${h}`)));
  if (byHost) return byHost;
  if (!GOOGLE_DOMAINS.includes(hostname.replace(/^www\./, ''))) return null;
  const segment = pathname.split('/')[1];
  return SERVICES.find(s => s.paths.includes(segment)) ?? null;
}

// True when the URL already says which account to use, as ?authuser= or /u/N/.
export function namesAccount(url) {
  const parsed = parseUrl(url);
  return Boolean(parsed) && (parsed.searchParams.has('authuser') || ACCOUNT_PATH.test(parsed.pathname));
}

// The URL that shows the same page with another account, or null if it already does.
export function switchAccountUrl(url, accountId) {
  const parsed = parseUrl(url);
  if (!parsed) return null;
  // Google gives ?authuser precedence over /u/N/.
  const current = parsed.searchParams.get('authuser') ?? parsed.pathname.match(ACCOUNT_PATH)?.[1];
  if (current === String(accountId)) return null;
  parsed.searchParams.set('authuser', accountId);
  return parsed.toString();
}
