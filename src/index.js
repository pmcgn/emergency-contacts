const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Emergency Contacts</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #f5f5f5;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 1rem;
    }

    .card {
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
      padding: 2rem;
      width: 100%;
      max-width: 480px;
    }

    h1 { font-size: 1.4rem; margin-bottom: 1.5rem; color: #111; }

    label { display: block; font-size: 0.875rem; color: #555; margin-bottom: 0.4rem; }

    input[type="password"] {
      width: 100%;
      padding: 0.6rem 0.8rem;
      border: 1px solid #ccc;
      border-radius: 8px;
      font-size: 1rem;
      margin-bottom: 1rem;
      outline: none;
      transition: border-color 0.2s;
    }

    input[type="password"]:focus { border-color: #4f6ef7; }

    button {
      width: 100%;
      padding: 0.65rem;
      background: #4f6ef7;
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      transition: background 0.2s;
    }

    button:hover { background: #3a57d6; }
    button:disabled { background: #a0aec0; cursor: not-allowed; }

    #error {
      margin-top: 0.75rem;
      color: #c0392b;
      font-size: 0.875rem;
      display: none;
    }

    #contacts { margin-top: 1.5rem; display: none; }

    #contacts h2 { font-size: 1.1rem; margin-bottom: 1rem; color: #111; }

    .contact-item {
      border: 1px solid #e8e8e8;
      border-radius: 8px;
      padding: 0.75rem 1rem;
      margin-bottom: 0.75rem;
    }

    .contact-name { font-weight: 600; color: #111; margin-bottom: 0.25rem; }

    .contact-detail { font-size: 0.875rem; color: #555; }

    .contact-detail a { color: #4f6ef7; text-decoration: none; }
    .contact-detail a:hover { text-decoration: underline; }

    .phone-row { display: flex; align-items: center; gap: 0.5rem; }

    .call-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.25rem 0.6rem;
      background: #22c55e;
      color: #fff;
      border: none;
      border-radius: 6px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .call-btn:hover { background: #16a34a; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Emergency Contacts</h1>

    <div id="auth-form">
      <label for="password">Password</label>
      <input type="password" id="password" placeholder="Enter password" autocomplete="current-password" />
      <button id="submit-btn" type="button">View Contacts</button>
      <p id="error"></p>
    </div>

    <div id="contacts">
      <h2>Contacts</h2>
      <div id="contacts-list"></div>
    </div>
  </div>

  <script>
    const btn = document.getElementById('submit-btn');
    const passwordInput = document.getElementById('password');
    const errorEl = document.getElementById('error');
    const contactsEl = document.getElementById('contacts');
    const contactsList = document.getElementById('contacts-list');

    async function verify() {
      const password = passwordInput.value;
      if (!password) return;

      btn.disabled = true;
      btn.textContent = 'Verifying\u2026';
      errorEl.style.display = 'none';

      try {
        const res = await fetch('/api/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });

        const data = await res.json();

        if (!res.ok || data.error) {
          errorEl.textContent = res.status === 401
            ? 'Incorrect password. Please try again.'
            : (data.error ?? 'Unexpected error. Please try again.');
          errorEl.style.display = 'block';
          if (res.status === 401) {
            passwordInput.value = '';
            passwordInput.focus();
          }
          return;
        }

        document.getElementById('auth-form').style.display = 'none';
        contactsEl.style.display = 'block';
        renderContacts(data.contacts);
      } catch (err) {
        errorEl.textContent = 'Network error. Please try again.';
        errorEl.style.display = 'block';
      } finally {
        btn.disabled = false;
        btn.textContent = 'View Contacts';
      }
    }

    function renderContacts(contacts) {
      if (!Array.isArray(contacts) || contacts.length === 0) {
        contactsList.innerHTML = '<p style="color:#555;font-size:0.875rem">No contacts found.</p>';
        return;
      }

      contactsList.innerHTML = contacts.map(c => {
        const phone = c.phone
          ? \`<div class="contact-detail phone-row"><a href="tel:\${c.phone}">\${c.phone}</a><a class="call-btn" href="tel:\${c.phone}">&#9990; Call</a></div>\`
          : '';
        const email = c.email
          ? \`<div class="contact-detail"><a href="mailto:\${c.email}">\${c.email}</a></div>\`
          : '';
        const note = c.note
          ? \`<div class="contact-detail" style="margin-top:0.25rem;color:#777">\${c.note}</div>\`
          : '';

        return \`
          <div class="contact-item">
            <div class="contact-name">\${c.name ?? 'Unnamed'}</div>
            \${phone}\${email}\${note}
          </div>\`;
      }).join('');
    }

    btn.addEventListener('click', verify);
    passwordInput.addEventListener('keydown', e => { if (e.key === 'Enter') verify(); });
  </script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/') {
      return new Response(HTML, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    if (request.method === 'POST' && url.pathname === '/api/verify') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'Invalid JSON' }, 400);
      }

      const { password } = body;

      if (!password || typeof password !== 'string') {
        return jsonResponse({ error: 'Password required' }, 400);
      }

      if (!env.APP_PASSWORD || password !== env.APP_PASSWORD) {
        return jsonResponse({ error: 'Unauthorized' }, 401);
      }

      let contacts;
      try {
        contacts = JSON.parse(env.EMERGENCY_CONTACTS);
      } catch {
        return jsonResponse({ error: 'Contacts misconfigured on server' }, 500);
      }

      return jsonResponse({ contacts });
    }

    return new Response('Not found', { status: 404 });
  },
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
