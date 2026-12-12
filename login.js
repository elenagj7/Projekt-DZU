/*log in js*/

const AFTER_LOGIN = 'index.html';       // page to open after a successful login
const SESSION_KEY = 'nova-payment-v1';
const USERS_KEY   = 'nova-users';

const $ = s => document.querySelector(s);
const showError = msg => void ($('#err').textContent = msg);

// Saved accounts, and the tiny demo password hash
const users = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { return []; } };
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return String(h); };

// Start a session: save who is logged in
function startSession(account) {
  let data = {};
  try { data = JSON.parse(localStorage.getItem(SESSION_KEY)) || {}; } catch {}
  data.user = {name: account.name, email: account.email};
  localStorage.setItem(SESSION_KEY, JSON.stringify(data));
}

// Go to the next page
function goNext() {
  const next = new URLSearchParams(location.search).get('next');
  const allowed = ['index.html', 'portofoli.html', 'paguaj.html'];
  location.href = allowed.includes(next) ? next : AFTER_LOGIN;
}

const form = $('#loginForm');

// "Show / Hide" password button
document.querySelectorAll('[data-toggle]').forEach(btn => btn.addEventListener('click', () => {
  const input = $('#' + btn.dataset.toggle);
  input.type = input.type === 'password' ? 'text' : 'password';
  btn.textContent = input.type === 'password' ? 'Show' : 'Hide';
}));

// "Remember me": pre-fill the email saved last time
const remembered = localStorage.getItem('nova-remember');
if (remembered) { $('#email').value = remembered; $('#remember').checked = true; }

form.addEventListener('submit', e => {
  e.preventDefault();
  const email = $('#email').value.trim().toLowerCase();
  const pass = $('#pass').value;

  if (!/^\S+@\S+\.\S+$/.test(email)) return showError('Enter a valid email address.');
  if (!pass) return showError('Enter your password.');

  // Look for a saved account with this email AND this (hashed) password
  const account = users().find(u => u.email === email && u.pass === hash(pass));
  if (!account) return showError('Wrong email or password. No account yet? Sign up first.');

  if ($('#remember').checked) localStorage.setItem('nova-remember', email);
  else localStorage.removeItem('nova-remember');

  startSession(account);   // start the session
  goNext();                // go to the next page
});