/* Class Course Mini App — Phase 1.
   All chapter links come from content-map.json, which is generated from the
   live myclasscourse.in sitemap. No link is ever invented here. */
'use strict';

const tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
if (tg) { try { tg.ready(); tg.expand(); } catch (e) { /* plain browser */ } }

const BOT_LINK = 'https://t.me/MyClassCourseHelplineBot';
const SITE = 'https://myclasscourse.in';

let MAP = null; // content-map.json

/* ---------- helpers ---------- */
const $app = document.getElementById('app');
const $back = document.getElementById('backBtn');

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function openExternal(url) {
  if (tg && tg.openLink) { try { tg.openLink(url); return; } catch (e) { /* fall through */ } }
  window.open(url, '_blank', 'noopener');
}
function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}
function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('Link copied')).catch(() => fallbackCopy(text));
  } else fallbackCopy(text);
}
function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast('Link copied'); } catch (e) { toast(text); }
  document.body.removeChild(ta);
}
function go(hash) { location.hash = hash; }
function chapterUrl(cls, slug, ch) { return `${SITE}/assamese-medium/class-${cls}/${slug}/chapter-${ch}`; }
function subjectUrl(cls, slug) { return `${SITE}/assamese-medium/class-${cls}/${slug}`; }
function classUrl(cls) { return `${SITE}/assamese-medium/class-${cls}`; }
function classData(cls) { return MAP.mediums[0].classes.find(c => c.class === cls) || null; }
function subjectData(cls, slug) {
  const c = classData(cls); if (!c) return null;
  return c.subjects.find(s => s.slug === slug) || null;
}

const ICONS = {
  book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  note: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h6"/></svg>',
  quiz: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  coin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.2c-.6-1-1.7-1.5-3-1.5-1.8 0-3 .9-3 2.1 0 2.9 6 1.6 6 4.3 0 1.2-1.3 2.1-3 2.1-1.4 0-2.6-.6-3.2-1.7"/></svg>',
  key: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12L21 2M15 6l3 3"/></svg>',
  globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  card: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
  flag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
  chat: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z"/></svg>',
  grid: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
  chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
  ext: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14L21 3"/></svg>',
  copy: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  share: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>'
};

/* ---------- support & FAQ content (honest, no invented offers) ---------- */
const HELP = {
  login: {
    title: 'Student Login Help',
    problems: [
      { key: 'cannot-login', q: 'I cannot log in', steps: [
        'Open the login page and enter the same email or mobile number you used while registering.',
        'Check Caps Lock and extra spaces in your password.',
        'If it still fails, use "Forgot password" on the login page to set a new password.',
        'Never share your password or OTP with anyone — Class Course will never ask for it in chat.'
      ], link: SITE + '/login', linkLabel: 'Open Login Page' },
      { key: 'forgot-password', q: 'I forgot my password', steps: [
        'Open the login page and tap "Forgot password".',
        'Enter your registered email or mobile number and follow the steps shown.',
        'Set a new password and log in again.'
      ], link: SITE + '/login', linkLabel: 'Open Login Page' },
      { key: 'otp', q: 'OTP is not coming', steps: [
        'Wait 1–2 minutes — OTPs can be delayed.',
        'Check that the mobile number / email you entered is correct.',
        'Check your spam or promotions folder for email OTPs.',
        'Do not request OTP again and again; wait a few minutes between tries.'
      ] },
      { key: 'register', q: 'How do I register?', steps: [
        'Open the website and tap Login / Register.',
        'Fill in your details and create your free account.',
        'After registering, log in to save your progress and coins.'
      ], link: SITE + '/login', linkLabel: 'Open Login / Register' },
      { key: 'profile', q: 'Profile or account problem', steps: [
        'Log in on the website and open your profile section.',
        'Check that your name, class and details are correct.',
        'If something cannot be changed, report it to support with a screenshot.'
      ], link: SITE + '/login', linkLabel: 'Open Login Page' }
    ]
  },
  website: {
    title: 'Website Problems',
    problems: [
      { key: 'not-opening', q: 'Website is not opening', steps: [
        'Check your internet connection and try again.',
        'Close and reopen the browser, then open myclasscourse.in.',
        'If it still does not open, wait a few minutes — the site may be updating.'
      ], link: SITE + '/', linkLabel: 'Open Website' },
      { key: '404', q: '404 Page Not Found', steps: [
        'The page may have moved. Open the home page and find the chapter again.',
        'Use the Question & Answer finder in this app to get the correct link.'
      ], link: SITE + '/', linkLabel: 'Open Home Page' },
      { key: 'slow', q: 'Website is loading slowly', steps: [
        'Check your network speed and try on Wi-Fi if possible.',
        'Close other heavy apps and refresh the page.',
        'Chapter pages have many questions, so give them a few seconds to load.'
      ] },
      { key: 'missing-chapter', q: 'A chapter or question is missing', steps: [
        'New chapters are added regularly. Check the subject page once more.',
        'If it is still missing, report it to support — tell us the class, subject and chapter name.'
      ] },
      { key: 'wrong-answer', q: 'An answer looks incorrect', steps: [
        'Please report it to support with the class, subject, chapter and question number.',
        'We will check it and fix it if needed.'
      ] },
      { key: 'pdf', q: 'PDF / notes download problem', steps: [
        'Open the Notes page and try the download again on a stable connection.',
        'If the file does not open, update your PDF reader app and retry.'
      ], link: SITE + '/notes', linkLabel: 'Open Notes Page' },
      { key: 'mobile', q: 'Page does not look right on mobile', steps: [
        'Refresh the page and rotate the phone once.',
        'Update your browser app to the latest version.',
        'If it still looks wrong, send support a screenshot.'
      ] }
    ]
  },
  payment: {
    title: 'Payment & Refund Help',
    problems: [
      { key: 'paid-no-access', q: 'Payment done but content not available', steps: [
        'Wait a few minutes and refresh the page — access can take a little time.',
        'Make sure you are logged in with the same account used for payment.',
        'If it is still locked, contact support with your payment date and amount. Never share card details or OTP.'
      ] },
      { key: 'failed', q: 'Payment failed', steps: [
        'If money was deducted but payment failed, it is usually auto-refunded by your bank within a few working days.',
        'Try the payment again only after checking your bank statement.'
      ] },
      { key: 'pending', q: 'Payment is pending', steps: [
        'Pending payments usually clear within a few hours.',
        'Do not pay again while the first payment is pending.'
      ] },
      { key: 'duplicate', q: 'I paid twice by mistake', steps: [
        'Contact support with both payment dates and amounts.',
        'We will check and guide you about the extra payment as per the refund policy.'
      ], link: SITE + '/refund-policy', linkLabel: 'Read Refund Policy' },
      { key: 'refund', q: 'I want a refund', steps: [
        'Please read the refund policy first — it explains what is eligible.',
        'Then contact support with your payment details to raise a request.'
      ], link: SITE + '/refund-policy', linkLabel: 'Read Refund Policy' }
    ]
  }
};

const FAQS = [
  { q: 'Is Class Course free?', a: 'Yes. Chapter question-answers, MCQs and quizzes on myclasscourse.in are free to read and practice. Some premium notes may be paid — details are always shown on the website before you pay.' },
  { q: 'Which classes are available?', a: 'Classes 1 to 12. Use the Question & Answer finder to see the subjects and chapters available for your class.' },
  { q: 'Which mediums are available?', a: 'Assamese Medium chapters are available now. English Medium content is being prepared and will be available soon.' },
  { q: 'How do quizzes work?', a: 'Open any chapter on the website and go to its Quiz section. Each quiz has 10 questions with a timer. You need 7 correct answers to pass.' },
  { q: 'How do I earn coins?', a: 'You earn coins by passing quizzes on the website. Your coin balance is saved in your website account — log in on the website to see it.' },
  { q: 'Do I need an account to read chapters?', a: 'No, you can read chapter Q&A without an account. An account is needed to save quiz progress and coins.' },
  { q: 'I found a wrong answer. What should I do?', a: 'Use Report a Problem and tell us the class, subject, chapter and question number. We will check and fix it.' },
  { q: 'How do I contact support?', a: 'Use Report a Problem in this app or in the Telegram bot. You will get a ticket ID, and our team will reply in the bot chat.' }
];

/* ---------- screens ---------- */
function setBackVisible(v) {
  $back.hidden = !v;
  if (tg && tg.BackButton) { try { v ? tg.BackButton.show() : tg.BackButton.hide(); } catch (e) {} }
}
$back.addEventListener('click', () => history.back());
if (tg && tg.BackButton) { try { tg.BackButton.onClick(() => history.back()); } catch (e) {} }

function screenHome() {
  setBackVisible(false);
  const items = [
    { icon: 'book', t: 'Question & Answer', d: 'Find any chapter Q&A', hash: '#/finder' },
    { icon: 'note', t: 'Study Materials & Notes', d: 'Notes, videos, blog & news', hash: '#/notes' },
    { icon: 'quiz', t: 'Quiz & MCQ', d: 'Practice chapter quizzes', hash: '#/quizcoins' },
    { icon: 'coin', t: 'Coins & Rewards', d: 'Earn coins by passing quizzes', hash: '#/quizcoins' },
    { icon: 'key', t: 'Student Login Help', d: 'Login, password & OTP help', hash: '#/support/login' },
    { icon: 'globe', t: 'Website Problems', d: 'Page, link & loading issues', hash: '#/support/website' },
    { icon: 'card', t: 'Payment & Refund Help', d: 'Payment & refund guidance', hash: '#/support/payment' },
    { icon: 'flag', t: 'Report a Problem', d: 'Create a support ticket', hash: '#/report' },
    { icon: 'chat', t: 'Contact Support', d: 'Ticket status & replies', hash: '#/contact' },
    { icon: 'quiz', t: 'FAQs', d: 'Common questions answered', hash: '#/faqs' }
  ];
  $app.innerHTML = `
    <h1 class="screen-title">Welcome to Class Course!</h1>
    <p class="screen-sub">Your Learning &amp; Student Support Assistant — Classes 1 to 12, Assam.</p>
    <div class="menu-grid">
      ${items.map(i => `<button class="menu-card" data-go="${i.hash}"><span class="ic">${ICONS[i.icon]}</span><span class="t">${esc(i.t)}</span><span class="d">${esc(i.d)}</span></button>`).join('')}
      <button class="menu-card wide" data-ext="${SITE}/"><span class="ic">${ICONS.grid}</span><span><span class="t">Open Website</span><br><span class="d">myclasscourse.in — full learning platform</span></span></button>
    </div>`;
  bindNav();
}

function screenFinderClass() {
  setBackVisible(true);
  const classes = MAP.mediums[0].classes;
  $app.innerHTML = `
    <div class="crumb">Question &amp; Answer</div>
    <h1 class="screen-title">Choose your class</h1>
    <p class="screen-sub">Then choose medium, subject and chapter.</p>
    <div class="pick-grid">
      ${classes.map(c => `<button class="pick-btn" data-go="#/finder/${c.class}">Class ${c.class}<small>${c.subjects.length} subjects</small></button>`).join('')}
    </div>`;
  bindNav();
}

function screenFinderMedium(cls) {
  setBackVisible(true);
  $app.innerHTML = `
    <div class="crumb">Class ${cls}</div>
    <h1 class="screen-title">Choose medium</h1>
    <div class="list">
      <button class="list-item" data-go="#/finder/${cls}/assamese-medium"><span class="grow"><span class="t">Assamese Medium</span><span class="d" style="display:block">Chapters available now</span></span><span class="chev">${ICONS.chev}</span></button>
      <button class="list-item" data-go="#/finder/${cls}/english-medium"><span class="grow"><span class="t">English Medium</span><span class="d" style="display:block">Coming soon</span></span><span class="chev">${ICONS.chev}</span></button>
    </div>`;
  bindNav();
}

function screenEnglishSoon(cls) {
  setBackVisible(true);
  $app.innerHTML = `
    <div class="crumb">Class ${cls} · English Medium</div>
    <div class="empty">
      <div class="t">Coming soon</div>
      English Medium content for Class ${cls} is being prepared and will be available soon.<br>
      Assamese Medium chapters are available now.
      <div class="btn-row"><button class="btn btn-primary" data-go="#/finder/${cls}/assamese-medium">See Assamese Medium</button></div>
    </div>`;
  bindNav();
}

function screenFinderSubject(cls) {
  setBackVisible(true);
  const c = classData(cls);
  if (!c) return screenNotAvailable();
  $app.innerHTML = `
    <div class="crumb">Class ${cls} · Assamese Medium</div>
    <h1 class="screen-title">Choose subject</h1>
    <div class="list">
      ${c.subjects.map(s => `<button class="list-item" data-go="#/finder/${cls}/assamese-medium/${s.slug}"><span class="grow"><span class="t">${esc(s.name)}</span><span class="d" style="display:block">${s.chapters.length} chapters</span></span><span class="chev">${ICONS.chev}</span></button>`).join('')}
    </div>`;
  bindNav();
}

function screenFinderChapter(cls, slug) {
  setBackVisible(true);
  const s = subjectData(cls, slug);
  if (!s) return screenNotAvailable();
  const many = s.chapters.length > 24;
  $app.innerHTML = `
    <div class="crumb">Class ${cls} · ${esc(s.name)}</div>
    <h1 class="screen-title">Choose chapter</h1>
    ${many ? '<input class="search-box" id="chSearch" type="search" inputmode="numeric" placeholder="Type chapter number…">' : ''}
    <div class="chapter-grid" id="chGrid">
      ${s.chapters.map(ch => `<button class="chapter-btn" data-ch="${ch}" data-go="#/finder/${cls}/assamese-medium/${slug}/${ch}">Ch ${ch}</button>`).join('')}
    </div>
    <div class="btn-row"><button class="btn btn-ghost" data-ext="${subjectUrl(cls, slug)}">Open subject page on website ${ICONS.ext}</button></div>`;
  bindNav();
  const search = document.getElementById('chSearch');
  if (search) search.addEventListener('input', () => {
    const v = search.value.trim();
    document.querySelectorAll('#chGrid .chapter-btn').forEach(b => {
      b.style.display = (!v || b.dataset.ch.startsWith(v)) ? '' : 'none';
    });
  });
}

function screenFinderType(cls, slug, ch) {
  setBackVisible(true);
  const s = subjectData(cls, slug);
  if (!s || !s.chapters.includes(ch)) return screenNotAvailable();
  $app.innerHTML = `
    <div class="crumb">Class ${cls} · ${esc(s.name)} · Chapter ${ch}</div>
    <h1 class="screen-title">What do you want?</h1>
    <div class="list">
      <button class="list-item" data-go="#/finder/${cls}/assamese-medium/${slug}/${ch}/qa"><span class="grow"><span class="t">Question &amp; Answer</span><span class="d" style="display:block">Read chapter Q&amp;A</span></span><span class="chev">${ICONS.chev}</span></button>
      <button class="list-item" data-go="#/finder/${cls}/assamese-medium/${slug}/${ch}/mcq"><span class="grow"><span class="t">MCQ Practice</span><span class="d" style="display:block">Multiple-choice questions</span></span><span class="chev">${ICONS.chev}</span></button>
      <button class="list-item" data-go="#/finder/${cls}/assamese-medium/${slug}/${ch}/quiz"><span class="grow"><span class="t">Quiz</span><span class="d" style="display:block">10 questions · pass with 7 · earn coins</span></span><span class="chev">${ICONS.chev}</span></button>
    </div>`;
  bindNav();
}

function screenChapterCard(cls, slug, ch, type) {
  setBackVisible(true);
  const s = subjectData(cls, slug);
  if (!s || !s.chapters.includes(ch)) return screenNotAvailable();
  const typeName = type === 'quiz' ? 'Quiz' : (type === 'mcq' ? 'MCQ Practice' : 'Question & Answer');
  const url = chapterUrl(cls, slug, ch) + (type === 'quiz' ? '#quiz' : '');
  const shareUrl = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(`Class ${cls} ${s.name} Chapter ${ch} — Class Course`);
  $app.innerHTML = `
    <div class="crumb">Class ${cls} · ${esc(s.name)}</div>
    <div class="card">
      <h3>${esc(s.name)} — Chapter ${ch}</h3>
      <div class="chip-row">
        <span class="chip">Class ${cls}</span><span class="chip">Assamese Medium</span>
        <span class="chip">Chapter ${ch}</span><span class="chip">${esc(typeName)}</span>
      </div>
      <p class="note" style="margin-top:8px">Opens on myclasscourse.in — free to read and practice.</p>
      <div class="btn-row">
        <button class="btn btn-primary" data-ext="${url}">${type === 'quiz' ? 'Open Quiz' : 'Read Now'} ${ICONS.ext}</button>
        <button class="btn" id="copyBtn">${ICONS.copy} Copy Link</button>
        <button class="btn" data-ext="${shareUrl}">${ICONS.share} Share Link</button>
        <button class="btn btn-ghost" data-ext="${subjectUrl(cls, slug)}">All chapters of ${esc(s.name)}</button>
      </div>
    </div>`;
  bindNav();
  document.getElementById('copyBtn').addEventListener('click', () => copyText(url));
}

function screenNotes() {
  setBackVisible(true);
  const pages = MAP.pages;
  const items = [
    { t: 'Notes', d: 'Study notes and materials', url: pages.notes },
    { t: 'Videos', d: 'Chapter video lessons', url: pages.videos },
    { t: 'Blog', d: 'Education updates, exams & scholarships', url: pages.blog },
    { t: 'News', d: 'Latest education news', url: pages.news }
  ];
  $app.innerHTML = `
    <h1 class="screen-title">Study Materials &amp; Notes</h1>
    <p class="screen-sub">Everything opens on the Class Course website.</p>
    <div class="list">
      ${items.map(i => `<button class="list-item" data-ext="${i.url}"><span class="grow"><span class="t">${esc(i.t)}</span><span class="d" style="display:block">${esc(i.d)}</span></span><span class="chev">${ICONS.ext}</span></button>`).join('')}
    </div>`;
  bindNav();
}

function screenQuizCoins() {
  setBackVisible(true);
  $app.innerHTML = `
    <h1 class="screen-title">Quiz, MCQ &amp; Coins</h1>
    <p class="screen-sub">Quizzes and coins live on the website, in your account.</p>
    <div class="card">
      <h3>How quizzes work</h3>
      <p>Every chapter has a quiz of 10 questions with a timer. Score 7 or more to pass and earn coins. MCQs for practice are inside each chapter page.</p>
      <div class="btn-row"><button class="btn btn-primary" data-go="#/finder">Find a chapter quiz</button></div>
    </div>
    <div class="card">
      <h3>Coins &amp; Rewards</h3>
      <p>Coins are earned by passing quizzes and are saved in your website account. Log in on the website to see your balance and rewards.</p>
      <div class="btn-row"><button class="btn btn-ghost" data-ext="${MAP.pages.login}">Log in on website ${ICONS.ext}</button></div>
    </div>`;
  bindNav();
}

function screenSupportTopic(topic) {
  setBackVisible(true);
  const h = HELP[topic];
  if (!h) return screenNotAvailable();
  $app.innerHTML = `
    <h1 class="screen-title">${esc(h.title)}</h1>
    <p class="screen-sub">Choose your problem — we will guide you step by step.</p>
    <div class="list">
      ${h.problems.map(p => `<button class="list-item" data-go="#/support/${topic}/${p.key}"><span class="grow"><span class="t">${esc(p.q)}</span></span><span class="chev">${ICONS.chev}</span></button>`).join('')}
    </div>`;
  bindNav();
}

function screenSupportAnswer(topic, key) {
  setBackVisible(true);
  const h = HELP[topic]; if (!h) return screenNotAvailable();
  const p = h.problems.find(x => x.key === key); if (!p) return screenNotAvailable();
  $app.innerHTML = `
    <div class="crumb">${esc(h.title)}</div>
    <div class="card">
      <h3>${esc(p.q)}</h3>
      <ol>${p.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      ${p.link ? `<div class="btn-row"><button class="btn btn-primary" data-ext="${p.link}">${esc(p.linkLabel || 'Open')} ${ICONS.ext}</button></div>` : ''}
    </div>
    <div class="card">
      <h3>Still not solved?</h3>
      <p>Create a support ticket and our team will help you in the bot chat.</p>
      <div class="btn-row"><button class="btn btn-ghost" data-go="#/report">Report a Problem</button></div>
    </div>`;
  bindNav();
}

function screenFaqs() {
  setBackVisible(true);
  $app.innerHTML = `
    <h1 class="screen-title">FAQs</h1>
    <p class="screen-sub">Common questions about Class Course.</p>
    ${FAQS.map((f, i) => `<div class="faq-item"><button class="faq-q" data-faq="${i}"><span>${esc(f.q)}</span><span class="plus">+</span></button><div class="faq-a">${esc(f.a)}</div></div>`).join('')}`;
  document.querySelectorAll('[data-faq]').forEach(btn => btn.addEventListener('click', () => {
    btn.parentElement.classList.toggle('open');
    btn.querySelector('.plus').textContent = btn.parentElement.classList.contains('open') ? '–' : '+';
  }));
}

function screenReport() {
  setBackVisible(true);
  $app.innerHTML = `
    <h1 class="screen-title">Report a Problem</h1>
    <p class="screen-sub">Support tickets are created in the Telegram bot chat, so our team can reply to you there.</p>
    <div class="card">
      <h3>How it works</h3>
      <ol>
        <li>Open the bot chat and tap <b>Report a Problem</b>.</li>
        <li>Choose a category and describe your problem. You can also send a screenshot.</li>
        <li>You will get a <b>ticket ID</b>. Keep it safe to check your ticket status.</li>
      </ol>
      <div class="btn-row"><button class="btn btn-primary" data-ext="${BOT_LINK}">Open Bot Chat ${ICONS.ext}</button></div>
    </div>`;
  bindNav();
}

function screenContact() {
  setBackVisible(true);
  $app.innerHTML = `
    <h1 class="screen-title">Contact Support</h1>
    <p class="screen-sub">Our support team replies inside the Telegram bot chat.</p>
    <div class="card">
      <h3>Ticket status</h3>
      <p>Already created a ticket? Open the bot chat, tap <b>Contact Support → My Ticket Status</b> and enter your ticket ID to see the latest update.</p>
      <div class="btn-row">
        <button class="btn btn-primary" data-ext="${BOT_LINK}">Open Bot Chat ${ICONS.ext}</button>
        <button class="btn btn-ghost" data-go="#/report">Create a new ticket</button>
      </div>
    </div>`;
  bindNav();
}

function screenNotAvailable() {
  setBackVisible(true);
  $app.innerHTML = `
    <div class="empty">
      <div class="t">Not available yet</div>
      This content is not available yet. Please choose from the available classes and chapters.
      <div class="btn-row"><button class="btn btn-primary" data-go="#/finder">Open Question &amp; Answer</button></div>
    </div>`;
  bindNav();
}

function bindNav() {
  document.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => go(el.dataset.go)));
  document.querySelectorAll('[data-ext]').forEach(el => el.addEventListener('click', () => openExternal(el.dataset.ext)));
  window.scrollTo(0, 0);
}

/* ---------- router ---------- */
function route() {
  if (!MAP) return;
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [a, b, c, d, e, f] = parts;
  if (!a) return screenHome();
  if (a === 'finder') {
    if (!b) return screenFinderClass();
    const cls = parseInt(b, 10);
    if (!classData(cls)) return screenNotAvailable();
    if (!c) return screenFinderMedium(cls);
    if (c === 'english-medium') return screenEnglishSoon(cls);
    if (c !== 'assamese-medium') return screenNotAvailable();
    if (!d) return screenFinderSubject(cls);
    if (!subjectData(cls, d)) return screenNotAvailable();
    if (!e) return screenFinderChapter(cls, d);
    const ch = parseInt(e, 10);
    if (!f) return screenFinderType(cls, d, ch);
    if (['qa', 'mcq', 'quiz'].includes(f)) return screenChapterCard(cls, d, ch, f);
    return screenNotAvailable();
  }
  if (a === 'notes') return screenNotes();
  if (a === 'quizcoins') return screenQuizCoins();
  if (a === 'support') { if (!c) return screenSupportTopic(b); return screenSupportAnswer(b, c); }
  if (a === 'faqs') return screenFaqs();
  if (a === 'report') return screenReport();
  if (a === 'contact') return screenContact();
  return screenHome();
}

window.addEventListener('hashchange', route);

fetch('content-map.json')
  .then(r => { if (!r.ok) throw new Error('map'); return r.json(); })
  .then(data => { MAP = data; route(); })
  .catch(() => {
    $app.innerHTML = '<div class="empty"><div class="t">Could not load</div>Please check your internet connection and reopen the app.</div>';
  });
