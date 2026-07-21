/* Arts - local demo authentication shared by the storefront and admin area. */
(() => {
  'use strict';

  const USERS_KEY = 'arts-users-v1';
  const SESSION_KEY = 'arts-session-v1';
  const SAFE_PAGES = new Set(['index.html', 'shop.html', 'product.html', 'cart.html', 'contact.html', 'checkout.html', 'portal.html', 'admin.html', 'admin-login.html']);
  const read = (key, fallback) => { try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const text = (value) => String(value || '').trim();
  const email = (value) => text(value).toLowerCase();
  const escapeHTML = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[character]));

  const getUsers = () => { const users = read(USERS_KEY, []); return Array.isArray(users) ? users : []; };
  const salt = () => { const bytes = new Uint8Array(16); crypto.getRandomValues(bytes); return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(''); };
  async function hash(password, value) {
    if (!crypto?.subtle || !window.TextEncoder) throw new Error('Secure password storage is unavailable in this browser.');
    const result = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${value}:${password}`));
    return Array.from(new Uint8Array(result), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  async function ensureSystemUsers() {
    const users = getUsers();
    const seeds = [
      { id: 'admin_arts', username: 'admin', name: 'Arts Administrator', email: 'admin@arts.pk', role: 'admin', password: 'admin' },
      { id: 'employee_arts', username: 'dispatch', name: 'Arts Dispatch', email: 'dispatch@arts.pk', role: 'employee', password: 'Dispatch123!' }
    ];
    let changed = false;
    for (const seed of seeds) {
      if (users.some((user) => user.id === seed.id || user.email === seed.email || user.username === seed.username)) continue;
      const userSalt = salt();
      users.push({ ...seed, salt: userSalt, passwordHash: await hash(seed.password, userSalt), createdAt: new Date().toISOString(), systemAccount: true });
      delete users[users.length - 1].password;
      changed = true;
    }
    if (changed) write(USERS_KEY, users);
    return users;
  }

  function getSession() {
    const saved = read(SESSION_KEY, null);
    if (!saved?.id || !saved.email) return null;
    const user = getUsers().find((entry) => entry.id === saved.id && entry.email === saved.email);
    if (!user) { try { localStorage.removeItem(SESSION_KEY); } catch {} return null; }
    return { id: user.id, username: user.username || '', name: user.name, email: user.email, role: user.role || 'customer', signedInAt: saved.signedInAt };
  }

  function startSession(user) { write(SESSION_KEY, { id: user.id, email: user.email, signedInAt: new Date().toISOString() }); return getSession(); }
  function logout() { try { localStorage.removeItem(SESSION_KEY); } catch {} }
  function validRedirect(value) {
    if (!value) return 'index.html';
    try { const url = new URL(value, window.location.href); const page = url.pathname.split('/').pop() || 'index.html'; return url.origin === window.location.origin && SAFE_PAGES.has(page) ? `${page}${url.search}` : 'index.html'; } catch { return 'index.html'; }
  }
  const redirectTarget = () => validRedirect(new URLSearchParams(window.location.search).get('redirect'));
  function message(form, value, state = 'error') { const target = form.querySelector('[data-auth-message]'); if (target) { target.textContent = value; target.dataset.state = state; } }
  function busy(form, isBusy, label) { const button = form.querySelector('button[type="submit"]'); if (!button) return; button.dataset.label ||= button.textContent; button.disabled = isBusy; button.textContent = isBusy ? label : button.dataset.label; }
  function passwordError(value) { return value.length < 8 ? 'Use at least 8 characters for your password.' : !/[A-Za-z]/.test(value) || !/\d/.test(value) ? 'Use at least one letter and one number in your password.' : ''; }

  async function loginCustomer(form) {
    const formData = new FormData(form); const identity = text(formData.get('email')); const password = String(formData.get('password') || '');
    if (!identity || !password) return message(form, 'Enter your email address and password.');
    const users = await ensureSystemUsers();
    const user = users.find((entry) => entry.email === email(identity));
    if (!user) return message(form, 'We could not find an account with those details.');
    busy(form, true, 'Signing in...');
    try {
      if (await hash(password, user.salt) !== user.passwordHash) return message(form, 'That password is not correct. Please try again.');
      startSession(user); message(form, 'Welcome back. Taking you to your account...', 'success');
      window.setTimeout(() => { window.location.href = user.role === 'admin' ? 'admin.html' : redirectTarget(); }, 260);
    } catch (error) { message(form, error.message || 'We could not sign you in.'); }
    finally { busy(form, false); }
  }

  async function register(form) {
    const formData = new FormData(form); const name = text(formData.get('name')); const address = email(formData.get('email')); const password = String(formData.get('password') || ''); const confirmation = String(formData.get('confirmPassword') || '');
    if (name.length < 2) return message(form, 'Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return message(form, 'Enter a valid email address.');
    const validation = passwordError(password); if (validation) return message(form, validation);
    if (password !== confirmation) return message(form, 'Your passwords do not match.');
    const users = await ensureSystemUsers(); if (users.some((user) => user.email === address)) return message(form, 'An account with this email already exists.');
    busy(form, true, 'Creating account...');
    try {
      const userSalt = salt(); const user = { id: `customer_${Date.now()}_${userSalt.slice(0, 6)}`, name, email: address, role: 'customer', salt: userSalt, passwordHash: await hash(password, userSalt), createdAt: new Date().toISOString() };
      users.push(user); if (!write(USERS_KEY, users)) throw new Error('Your browser could not save this account.');
      startSession(user); message(form, 'Account created. Taking you to checkout...', 'success'); window.setTimeout(() => { window.location.href = redirectTarget(); }, 300);
    } catch (error) { message(form, error.message || 'We could not create your account.'); }
    finally { busy(form, false); }
  }

  async function loginAdmin(username, password) {
    const users = await ensureSystemUsers(); const user = users.find((entry) => entry.username === text(username).toLowerCase() && entry.role === 'admin');
    if (!user || await hash(String(password || ''), user.salt) !== user.passwordHash) throw new Error('Invalid administrator username or password.');
    return startSession(user);
  }

  function requireAdmin() { const session = getSession(); if (!session || session.role !== 'admin') { window.location.replace('admin-login.html'); return null; } return session; }
  function showLoginRequired() {
    document.querySelector('.auth-required-modal')?.remove();
    const modal = document.createElement('div'); modal.className = 'auth-required-modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `<div class="auth-modal-backdrop" data-auth-modal-close></div><div class="auth-modal-card"><button class="auth-modal-close" type="button" aria-label="Close" data-auth-modal-close>&times;</button><p class="eyebrow">One more step</p><h2>Please log in first.</h2><p>Create an account or sign in to place your order and view delivery updates.</p><div class="auth-modal-actions"><a class="btn btn-primary" href="login.html?redirect=checkout.html">Log in</a><a class="btn btn-secondary" href="register.html?redirect=checkout.html">Create account</a></div></div>`;
    document.body.append(modal); modal.querySelector('.auth-modal-close')?.focus();
  }

  async function changePassword(currentPassword, nextPassword) {
    const session = getSession(); if (!session) throw new Error('Please log in again to change your password.');
    const validation = passwordError(String(nextPassword || '')); if (validation) throw new Error(validation);
    const users = getUsers(); const index = users.findIndex((user) => user.id === session.id); if (index < 0) throw new Error('Your account could not be found.');
    if (await hash(String(currentPassword || ''), users[index].salt) !== users[index].passwordHash) throw new Error('Your current password is not correct.');
    const userSalt = salt(); users[index] = { ...users[index], salt: userSalt, passwordHash: await hash(String(nextPassword), userSalt), passwordChangedAt: new Date().toISOString() }; write(USERS_KEY, users);
  }
  async function updateProfile({ name }) { const session = getSession(); if (!session) throw new Error('Please log in again.'); const value = text(name); if (value.length < 2) throw new Error('Enter a full display name.'); const users = getUsers(); const index = users.findIndex((user) => user.id === session.id); users[index] = { ...users[index], name: value }; write(USERS_KEY, users); return getSession(); }
  async function createEmployee({ name, email: address, password }) {
    const session = getSession(); if (!session || session.role !== 'admin') throw new Error('Only an administrator can create employee profiles.');
    const displayName = text(name); const emailAddress = email(address); const validation = passwordError(String(password || ''));
    if (displayName.length < 2) throw new Error('Enter the employee name.'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress)) throw new Error('Enter a valid employee email address.'); if (validation) throw new Error(validation);
    const users = getUsers(); if (users.some((user) => user.email === emailAddress)) throw new Error('An account already uses that email address.'); const userSalt = salt();
    users.push({ id: `employee_${Date.now()}`, username: emailAddress.split('@')[0], name: displayName, email: emailAddress, role: 'employee', salt: userSalt, passwordHash: await hash(String(password), userSalt), createdAt: new Date().toISOString() }); write(USERS_KEY, users);
  }

  function initialiseForms() {
    document.querySelectorAll('[data-auth-alternate]').forEach((link) => { link.href = `${link.dataset.authAlternate}.html?redirect=${encodeURIComponent(redirectTarget())}`; });
    document.querySelector('[data-login-form]')?.addEventListener('submit', (event) => { event.preventDefault(); loginCustomer(event.currentTarget); });
    document.querySelector('[data-register-form]')?.addEventListener('submit', (event) => { event.preventDefault(); register(event.currentTarget); });
    document.querySelector('[data-admin-login]')?.addEventListener('submit', async (event) => { event.preventDefault(); const form = event.currentTarget; busy(form, true, 'Unlocking...'); try { await loginAdmin(new FormData(form).get('username'), new FormData(form).get('password')); window.location.href = 'admin.html'; } catch (error) { message(form, error.message || 'Unable to sign in.'); } finally { busy(form, false); } });
    ensureSystemUsers().catch(() => {});
  }

  document.addEventListener('click', (event) => { if (event.target.closest('[data-logout]')) { event.preventDefault(); logout(); window.location.href = 'index.html'; } if (event.target.closest('[data-auth-modal-close]')) document.querySelector('.auth-required-modal')?.remove(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') document.querySelector('.auth-required-modal')?.remove(); });
  window.ArtsAuth = { getSession, isAuthenticated: () => Boolean(getSession()), loginAdmin, requireAdmin, logout, showLoginRequired, changePassword, updateProfile, createEmployee, listUsers: () => getUsers().map(({ passwordHash, salt, ...user }) => user), listEmployees: () => getUsers().filter((user) => user.role === 'employee').map(({ passwordHash, salt, ...user }) => user), escapeHTML };
  window.BloomAuth = window.ArtsAuth; // Compatibility with existing storefront event hooks.
  document.addEventListener('DOMContentLoaded', initialiseForms);
})();
