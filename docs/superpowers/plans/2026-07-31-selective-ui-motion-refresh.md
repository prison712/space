# Selective UI and Motion Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Modernize the public Nova_capsule website with the approved dark technical visual language and restrained motion while preserving the existing Express backend, multilingual content, admin workflows, routes, and assets.

**Architecture:** Keep the current static HTML/CSS/JavaScript frontend and Express server. Add a shared, reversible presentation layer in `public/css/ui-refresh.css`, a small UMD motion module in `public/js/ui-motion.js`, and a separately testable contact-form module in `public/js/contact-form.js`; extract server-side contact persistence and Supabase construction into focused CommonJS modules so the public form submits exactly once.

**Tech Stack:** Node.js, Express 4, Node built-in test runner, plain HTML/CSS/JavaScript, sql.js, `@supabase/supabase-js`, `ws`, Supabase Data API.

## Global Constraints

- Do not migrate the frontend to React or replace the existing public-site architecture.
- Preserve current URLs, anchors, product/news/admin APIs, language switching, images, videos, and admin pages.
- Do not add a Supabase `service_role` key, database password, connection string, or other privileged secret to browser code or the repository.
- Keep `public.leads` unreadable to anonymous users; the existing public insert policy remains the only anonymous leads access.
- Animate only `transform` and `opacity` for reveal and hover movement.
- Disable parallax, continuous zoom, and translated reveals under `prefers-reduced-motion: reduce`.
- Keep content visible and usable when JavaScript is unavailable.
- Treat mobile/coarse-pointer hover effects as optional enhancement, not required interaction.
- Preserve unrelated user changes in the dirty worktree and stage only files belonging to the active task.
- Every task uses red-green-refactor and ends with a focused commit.

---

## File Structure

### New files

- `lib/contact-service.js` — coordinates one local save and one cloud save, returning a distinct cloud-sync state.
- `lib/supabase-client.js` — creates the server-side Supabase client with Node-safe auth and Realtime transport options.
- `public/css/ui-refresh.css` — shared design tokens and the public-site presentation layer.
- `public/js/ui-motion.js` — shared navigation, reveal, process-progress, and reduced-motion behavior.
- `public/js/contact-form.js` — one-request form controller with testable payload and request functions.
- `test/contact-service.test.js` — server-side contact persistence tests.
- `test/supabase-client.test.js` — Supabase client option contract tests.
- `test/contact-form.test.js` — browser form request and response-state tests.
- `test/ui-motion.test.js` — motion-profile and reveal behavior tests.
- `test/ui-markup-contract.test.js` — public-page structure, accessibility, and asset-link contract tests.

### Modified files

- `package.json` — add the Node test script and declare the supported deployment runtime.
- `package-lock.json` — reflect the package metadata change without adding an unpinned dependency.
- `server.js` — use the extracted Supabase/client persistence modules and return `cloudSynced`.
- `public/index.html` — link the shared assets; update navigation, hero, product series, advantages, projects, cooperation, certificates, and contact markup; remove direct browser-side Supabase writes.
- `public/products.html` — link shared assets and add shared page hooks without changing product-fetching logic.
- `public/news.html` — link shared assets and add shared page hooks without changing news-fetching logic.
- `public/js/lang.js` — add multilingual labels for the new series presentation and cloud-sync form state.

---

### Task 1: Make Server-Side Supabase and Contact Persistence Testable

**Files:**
- Create: `lib/contact-service.js`
- Create: `lib/supabase-client.js`
- Create: `test/contact-service.test.js`
- Create: `test/supabase-client.test.js`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `server.js:9-24`
- Modify: `server.js:621-654`

**Interfaces:**
- Produces: `createSupabaseClient({ url, key, WebSocketImpl, createClientImpl }) -> SupabaseClient`
- Produces: `persistContact(contact, { saveLocal, saveCloud, onCloudError }) -> Promise<{ success: true, cloudSynced: boolean }>`
- Consumes: existing `dbRun`, `saveDB`, `boundedText`, `rateLimit`, and `supabase.from('leads').insert(...)`.

**References:**
- Supabase Node.js 20 deprecation: `https://supabase.com/changelog/45715-deprecation-notice-dropping-support-for-node-js-20`
- Supabase Realtime transport troubleshooting: `https://supabase.com/docs/guides/troubleshooting/realtime-connections-timed_out-status`
- Supabase server-side auth initialization: `https://supabase.com/docs/reference/javascript/auth`

- [ ] **Step 1: Write the failing contact persistence test**

```js
// test/contact-service.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { persistContact } = require('../lib/contact-service');

const contact = {
  name: 'Connection Test',
  email: 'connection@example.invalid',
  projectType: 'resort',
  message: 'test'
};

test('persists one local record and one cloud record', async () => {
  const localCalls = [];
  const cloudCalls = [];

  const result = await persistContact(contact, {
    saveLocal: async value => localCalls.push(value),
    saveCloud: async value => cloudCalls.push(value)
  });

  assert.equal(localCalls.length, 1);
  assert.equal(cloudCalls.length, 1);
  assert.deepEqual(result, { success: true, cloudSynced: true });
});

test('keeps the local record when cloud synchronization fails', async () => {
  const localCalls = [];
  const errors = [];

  const result = await persistContact(contact, {
    saveLocal: async value => localCalls.push(value),
    saveCloud: async () => {
      throw new Error('cloud unavailable');
    },
    onCloudError: error => errors.push(error.message)
  });

  assert.equal(localCalls.length, 1);
  assert.deepEqual(errors, ['cloud unavailable']);
  assert.deepEqual(result, { success: true, cloudSynced: false });
});

test('does not attempt cloud synchronization when local persistence fails', async () => {
  let cloudCalls = 0;

  await assert.rejects(
    persistContact(contact, {
      saveLocal: async () => {
        throw new Error('local unavailable');
      },
      saveCloud: async () => {
        cloudCalls += 1;
      }
    }),
    /local unavailable/
  );

  assert.equal(cloudCalls, 0);
});
```

- [ ] **Step 2: Run the contact persistence test and verify RED**

Run: `node --test test/contact-service.test.js`

Expected: FAIL with `Cannot find module '../lib/contact-service'`.

- [ ] **Step 3: Implement the minimal contact persistence module**

```js
// lib/contact-service.js
'use strict';

async function persistContact(contact, {
  saveLocal,
  saveCloud,
  onCloudError = () => {}
}) {
  await saveLocal(contact);

  try {
    await saveCloud(contact);
    return { success: true, cloudSynced: true };
  } catch (error) {
    onCloudError(error);
    return { success: true, cloudSynced: false };
  }
}

module.exports = { persistContact };
```

- [ ] **Step 4: Run the contact persistence test and verify GREEN**

Run: `node --test test/contact-service.test.js`

Expected: 3 tests pass, 0 fail.

- [ ] **Step 5: Write the failing Supabase client option test**

```js
// test/supabase-client.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { createSupabaseClient } = require('../lib/supabase-client');

test('creates a server client with disabled auth persistence and explicit transport', () => {
  class FakeWebSocket {}
  const calls = [];
  const client = { from() {} };

  const result = createSupabaseClient({
    url: 'https://example.supabase.co',
    key: 'public-key',
    WebSocketImpl: FakeWebSocket,
    createClientImpl: (...args) => {
      calls.push(args);
      return client;
    }
  });

  assert.equal(result, client);
  assert.deepEqual(calls[0], [
    'https://example.supabase.co',
    'public-key',
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false
      },
      realtime: { transport: FakeWebSocket }
    }
  ]);
});

test('rejects missing Supabase configuration', () => {
  assert.throws(
    () => createSupabaseClient({
      url: '',
      key: '',
      WebSocketImpl: class {},
      createClientImpl: () => ({})
    }),
    /Supabase URL and key are required/
  );
});
```

- [ ] **Step 6: Run the Supabase client test and verify RED**

Run: `node --test test/supabase-client.test.js`

Expected: FAIL with `Cannot find module '../lib/supabase-client'`.

- [ ] **Step 7: Implement the Node-safe Supabase client**

```js
// lib/supabase-client.js
'use strict';

function createSupabaseClient({
  url,
  key,
  WebSocketImpl,
  createClientImpl
}) {
  if (!url || !key) {
    throw new Error('Supabase URL and key are required');
  }

  return createClientImpl(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false
    },
    realtime: {
      transport: WebSocketImpl
    }
  });
}

module.exports = { createSupabaseClient };
```

- [ ] **Step 8: Wire the modules into the server and expose cloud sync state**

Use the Supabase-supported explicit `realtime.transport` option for Node runtimes and set the deployment engine to Node 22 or newer. The transport fallback keeps local development functional while the project is still running Node 20.

```js
// server.js imports
const WebSocket = require('ws');
const { createClient } = require('@supabase/supabase-js');
const { createSupabaseClient } = require('./lib/supabase-client');
const { persistContact } = require('./lib/contact-service');

const supabase = createSupabaseClient({
  url: SUPABASE_URL,
  key: SUPABASE_ANON_KEY,
  WebSocketImpl: WebSocket,
  createClientImpl: createClient
});
```

Replace the route's two direct persistence blocks with:

```js
const contact = {
  name: cleanName,
  email: cleanEmail,
  projectType: cleanProjectType,
  message: cleanMessage
};

const result = await persistContact(contact, {
  saveLocal: async value => {
    await dbRun(
      'INSERT INTO contacts (name, email, project_type, message) VALUES (?,?,?,?)',
      [value.name, value.email, value.projectType, value.message]
    );
    saveDB();
  },
  saveCloud: async value => {
    const { error } = await supabase.from('leads').insert([{
      name: value.name,
      email: value.email,
      interest_model: value.projectType,
      message: value.message
    }]);
    if (error) throw error;
  },
  onCloudError: error => console.error('[cloud-sync] Failed:', error.message)
});

res.json(result);
```

Add to `package.json`:

```json
{
  "scripts": {
    "start": "node server.js",
    "test": "node --test test/*.test.js"
  },
  "engines": {
    "node": ">=22"
  }
}
```

Run `npm install --package-lock-only` to update package metadata without changing dependency versions.

- [ ] **Step 9: Run server tests and a startup smoke check**

Run: `node --test test/contact-service.test.js test/supabase-client.test.js`

Expected: relevant tests pass.

Run: `node -e "require('./server'); setTimeout(() => process.exit(0), 1500)"`

Expected: exit 0 without the native WebSocket error.

- [ ] **Step 10: Commit the server-side compatibility and persistence work**

```bash
git add package.json package-lock.json lib/contact-service.js lib/supabase-client.js test/contact-service.test.js test/supabase-client.test.js server.js
git commit -m "fix: make inquiry cloud sync reliable"
```

---

### Task 2: Replace Duplicate Browser Submission with One Testable Request

**Files:**
- Create: `public/js/contact-form.js`
- Create: `test/contact-form.test.js`
- Modify: `public/index.html:1077-1082`
- Modify: `public/index.html:2235-2291`
- Modify: `public/js/lang.js:166-187`

**Interfaces:**
- Produces: `buildContactPayload(form) -> { name, email, projectType, message }`
- Produces: `submitInquiry(fetchImpl, payload) -> Promise<{ success: true, cloudSynced: boolean }>`
- Produces: `mountContactForm({ documentRef, fetchImpl, i18n })`
- Consumes: `POST /api/contact` from Task 1.

- [ ] **Step 1: Write the failing one-request tests**

```js
// test/contact-form.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  submitInquiry,
  messageKeyForResult
} = require('../public/js/contact-form');

const payload = {
  name: 'Test User',
  email: 'test@example.invalid',
  projectType: 'resort',
  message: 'Need ten units'
};

test('submits exactly one request to the existing contact API', async () => {
  const calls = [];
  const result = await submitInquiry(async (...args) => {
    calls.push(args);
    return {
      ok: true,
      json: async () => ({ success: true, cloudSynced: true })
    };
  }, payload);

  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], '/api/contact');
  assert.deepEqual(JSON.parse(calls[0][1].body), payload);
  assert.deepEqual(result, { success: true, cloudSynced: true });
});

test('uses the locally saved message when cloud sync is delayed', () => {
  assert.equal(
    messageKeyForResult({ success: true, cloudSynced: false }),
    'form.savedCloudPending'
  );
});

test('throws the server error without sending a second request', async () => {
  await assert.rejects(
    submitInquiry(async () => ({
      ok: false,
      json: async () => ({ success: false, error: 'Invalid email' })
    }), payload),
    /Invalid email/
  );
});

test('normalizes a non-JSON server response', async () => {
  await assert.rejects(
    submitInquiry(async () => ({
      ok: false,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      }
    }), payload),
    /Invalid server response/
  );
});
```

- [ ] **Step 2: Run the form tests and verify RED**

Run: `node --test test/contact-form.test.js`

Expected: FAIL with `Cannot find module '../public/js/contact-form'`.

- [ ] **Step 3: Implement the UMD request and form controller**

```js
// public/js/contact-form.js
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.VLEGIContactForm = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  async function submitInquiry(fetchImpl, payload) {
    const response = await fetchImpl('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error('Invalid server response');
    }
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Submission failed');
    }
    return data;
  }

  function messageKeyForResult(result) {
    return result.cloudSynced === false
      ? 'form.savedCloudPending'
      : 'form.success';
  }

  function buildContactPayload(form) {
    return {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      projectType: form.elements.projectType.value,
      message: form.elements.message.value.trim()
    };
  }

  function mountContactForm({ documentRef, fetchImpl, i18n }) {
    const form = documentRef.getElementById('contactForm');
    if (!form || form.dataset.controllerMounted === 'true') return;
    form.dataset.controllerMounted = 'true';

    const button = form.querySelector('button[type="submit"]');
    const status = documentRef.getElementById('formStatus');

    form.addEventListener('submit', async event => {
      event.preventDefault();
      button.disabled = true;
      status.dataset.state = 'loading';
      status.textContent = i18n('form.sending');

      try {
        const result = await submitInquiry(fetchImpl, buildContactPayload(form));
        status.dataset.state = result.cloudSynced === false ? 'pending' : 'success';
        status.textContent = i18n(messageKeyForResult(result));
        form.reset();
      } catch (error) {
        status.dataset.state = 'error';
        status.textContent = error.message || i18n('form.networkError');
      } finally {
        button.disabled = false;
        button.textContent = i18n('form.send');
      }
    });
  }

  return {
    buildContactPayload,
    submitInquiry,
    messageKeyForResult,
    mountContactForm
  };
});
```

- [ ] **Step 4: Remove direct browser Supabase use and mount the controller**

Delete the Supabase CDN script, `window._supabaseUrl`, `window._supabaseKey`, `window.supabase`, and the old inline contact submit listener.

Add before `</body>`:

```html
<script src="/js/contact-form.js"></script>
<script>
window.VLEGIContactForm.mountContactForm({
  documentRef: document,
  fetchImpl: window.fetch.bind(window),
  i18n: window.i18nText
});
</script>
```

Add to the English base text:

```js
'form.savedCloudPending': 'Your inquiry has been received. Cloud synchronization is temporarily delayed.',
```

Add the Simplified Chinese translation:

```js
'form.savedCloudPending': '您的询盘已收到，云端同步暂时延迟，请勿重复提交。',
```

Other languages inherit the English base fallback through the existing language-pack behavior.

- [ ] **Step 5: Run form tests and the full test suite**

Run: `node --test test/contact-form.test.js`

Expected: 4 tests pass, 0 fail.

Run: `npm test`

Expected: all tests pass.

- [ ] **Step 6: Commit the single-submit browser flow**

```bash
git add public/js/contact-form.js public/index.html public/js/lang.js test/contact-form.test.js
git commit -m "fix: submit inquiries once from the browser"
```

---

### Task 3: Add the Shared Design and Motion Foundation

**Files:**
- Create: `public/css/ui-refresh.css`
- Create: `public/js/ui-motion.js`
- Create: `test/ui-motion.test.js`
- Create: `test/ui-markup-contract.test.js`
- Modify: `public/index.html`
- Modify: `public/products.html`
- Modify: `public/news.html`

**Interfaces:**
- Produces: `motionProfile({ reducedMotion, finePointer }) -> { reveal, parallax, hoverLift }`
- Produces: `initPublicUI({ documentRef, windowRef, IntersectionObserverImpl })`
- Produces CSS hooks: `.ui-page`, `.ui-section`, `.ui-reveal`, `.ui-reveal-group`, `.is-visible`, `.is-scrolled`.
- Consumes existing `#nav`, `[data-aos]`, section IDs, and page-local business scripts.

- [ ] **Step 1: Write the failing motion profile tests**

```js
// test/ui-motion.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  motionProfile,
  revealElements
} = require('../public/js/ui-motion');

test('enables full motion for fine pointers without reduced motion', () => {
  assert.deepEqual(
    motionProfile({ reducedMotion: false, finePointer: true }),
    { reveal: true, parallax: true, hoverLift: true }
  );
});

test('disables nonessential motion when reduced motion is requested', () => {
  assert.deepEqual(
    motionProfile({ reducedMotion: true, finePointer: true }),
    { reveal: false, parallax: false, hoverLift: false }
  );
});

test('reveals all elements immediately when observers are unavailable', () => {
  const elements = [
    { classList: { add(value) { this.value = value; } } },
    { classList: { add(value) { this.value = value; } } }
  ];

  revealElements(elements, null, false);

  assert.equal(elements[0].classList.value, 'is-visible');
  assert.equal(elements[1].classList.value, 'is-visible');
});
```

- [ ] **Step 2: Run the motion tests and verify RED**

Run: `node --test test/ui-motion.test.js`

Expected: FAIL with `Cannot find module '../public/js/ui-motion'`.

- [ ] **Step 3: Implement the shared motion module**

```js
// public/js/ui-motion.js
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.VLEGIUI = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  function motionProfile({ reducedMotion, finePointer }) {
    if (reducedMotion) {
      return { reveal: false, parallax: false, hoverLift: false };
    }
    return {
      reveal: true,
      parallax: finePointer,
      hoverLift: finePointer
    };
  }

  function revealElements(elements, IntersectionObserverImpl, shouldAnimate) {
    if (!shouldAnimate || !IntersectionObserverImpl) {
      elements.forEach(element => element.classList.add('is-visible'));
      return null;
    }
    const observer = new IntersectionObserverImpl(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    elements.forEach(element => observer.observe(element));
    return observer;
  }

  function initPublicUI({ documentRef, windowRef, IntersectionObserverImpl }) {
    const reducedMotion = windowRef.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = windowRef.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const profile = motionProfile({ reducedMotion, finePointer });
    const nav = documentRef.getElementById('nav');

    const updateNav = () => nav && nav.classList.toggle('is-scrolled', windowRef.scrollY > 24);
    updateNav();
    windowRef.addEventListener('scroll', updateNav, { passive: true });

    const revealTargets = Array.from(documentRef.querySelectorAll('[data-ui-reveal]'));
    revealElements(revealTargets, IntersectionObserverImpl, profile.reveal);
    documentRef.documentElement.classList.add(profile.hoverLift ? 'has-hover-motion' : 'no-hover-motion');
  }

  return { initPublicUI, motionProfile, revealElements };
});
```

- [ ] **Step 4: Write the failing shared-asset contract test**

```js
// test/ui-markup-contract.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function read(file) {
  return fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
}

test('all public pages load the shared UI layer', () => {
  for (const file of ['public/index.html', 'public/products.html', 'public/news.html']) {
    const html = read(file);
    assert.match(html, /href="\/css\/ui-refresh\.css"/);
    assert.match(html, /src="\/js\/ui-motion\.js"/);
    assert.match(html, /class="[^"]*ui-page/);
  }
});

test('the shared CSS contains reduced-motion and mobile rules', () => {
  const css = read('public/css/ui-refresh.css');
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /@media\s*\(max-width:\s*768px\)/);
  assert.match(css, /\.ui-reveal/);
});
```

- [ ] **Step 5: Run the contract test and verify RED**

Run: `node --test test/ui-markup-contract.test.js`

Expected: FAIL because the shared stylesheet, script, and `.ui-page` hooks are absent.

- [ ] **Step 6: Create the design token and base motion stylesheet**

Create `public/css/ui-refresh.css` with these exact foundational tokens and hooks:

```css
:root {
  --ui-bg: #03070f;
  --ui-bg-soft: #07101b;
  --ui-panel: rgba(10, 18, 30, 0.76);
  --ui-panel-strong: rgba(4, 10, 18, 0.92);
  --ui-text: #f7fbff;
  --ui-muted: #94a7b8;
  --ui-accent: #7cc7ff;
  --ui-accent-strong: #45aef7;
  --ui-line: rgba(180, 220, 245, 0.14);
  --ui-shadow: 0 28px 80px rgba(0, 0, 0, 0.38);
  --ui-ease: cubic-bezier(.22, 1, .36, 1);
  --ui-fast: 220ms;
  --ui-slow: 720ms;
}

.ui-page {
  background: var(--ui-bg);
  color: var(--ui-text);
}

.ui-section {
  position: relative;
  isolation: isolate;
  overflow: clip;
}

.ui-reveal,
[data-ui-reveal] {
  opacity: 1;
  transform: none;
}

.js .ui-reveal:not(.is-visible),
.js [data-ui-reveal]:not(.is-visible) {
  opacity: 0;
  transform: translate3d(0, 28px, 0);
}

.ui-reveal,
[data-ui-reveal] {
  transition:
    opacity var(--ui-slow) var(--ui-ease),
    transform var(--ui-slow) var(--ui-ease);
}

@media (max-width: 768px) {
  .ui-section {
    overflow: hidden;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }

  .ui-reveal,
  [data-ui-reveal] {
    opacity: 1 !important;
    transform: none !important;
  }
}
```

- [ ] **Step 7: Link and initialize the shared assets**

Add this feature-detection script before the shared stylesheet so content remains visible when JavaScript is disabled:

```html
<script>document.documentElement.classList.add('js');</script>
<link rel="stylesheet" href="/css/ui-refresh.css">
```

Add `class="ui-page"` to `<body>` on all three public pages.

Add before each public page's closing `</body>`:

```html
<script src="/js/ui-motion.js"></script>
<script>
window.VLEGIUI.initPublicUI({
  documentRef: document,
  windowRef: window,
  IntersectionObserverImpl: window.IntersectionObserver
});
</script>
```

- [ ] **Step 8: Run the motion and contract tests**

Run: `node --test test/ui-motion.test.js test/ui-markup-contract.test.js`

Expected: all tests pass.

- [ ] **Step 9: Commit the shared UI foundation**

```bash
git add public/css/ui-refresh.css public/js/ui-motion.js public/index.html public/products.html public/news.html test/ui-motion.test.js test/ui-markup-contract.test.js
git commit -m "feat: add shared public UI motion system"
```

---

### Task 4: Refresh Navigation and Hero Without Replacing Existing Content

**Files:**
- Modify: `public/index.html:1132-1213`
- Modify: `public/products.html:513-531`
- Modify: `public/news.html:132-149`
- Modify: `public/css/ui-refresh.css`
- Modify: `test/ui-markup-contract.test.js`

**Interfaces:**
- Produces markup hooks: `.ui-nav`, `.ui-hero`, `.ui-hero__content`, `[data-ui-reveal]`.
- Consumes existing hero carousel IDs `#heroPrev`, `#heroNext`, `#heroDots`, and `.hero-slide`.
- Consumes Task 3 `.is-scrolled` and reveal behavior.

- [ ] **Step 1: Extend the failing markup contract**

```js
test('home navigation and hero expose the refreshed interaction hooks', () => {
  const html = read('public/index.html');
  assert.match(html, /id="nav" class="nav ui-nav"/);
  assert.match(html, /class="hero ui-hero"/);
  assert.match(html, /class="hero-content ui-hero__content"/);
  assert.match(html, /aria-current="page"/);
  assert.match(html, /aria-live="polite"/);
});
```

- [ ] **Step 2: Run the contract test and verify RED**

Run: `node --test --test-name-pattern="navigation and hero" test/ui-markup-contract.test.js`

Expected: FAIL because the new hooks are absent.

- [ ] **Step 3: Add semantic hooks without changing slider logic**

Update the home navigation and hero:

```html
<nav class="nav ui-nav" id="nav" aria-label="Primary navigation">
  <div class="nav-logo">Nova_capsule<span>.</span></div>
  <ul class="nav-links" id="navLinks">
    <li><a href="#home" aria-current="page" data-i18n="nav.home">Home</a></li>
    <li><a href="#about" data-i18n="nav.about">About</a></li>
    <li><a href="#products" data-i18n="nav.products">Products</a></li>
    <li><a href="#advantages" data-i18n="nav.advantages">Advantages</a></li>
    <li><a href="#certifications" data-i18n="nav.certifications">Certifications</a></li>
    <li><a href="#projects" data-i18n="nav.projects">Projects</a></li>
    <li><a href="#cooperation" data-i18n="nav.cooperation">Cooperation</a></li>
    <li><a href="news.html" data-i18n="nav.news">News</a></li>
    <li><a href="#contact" class="nav-cta" data-i18n="nav.getQuote">Get Quote</a></li>
  </ul>
  <button class="nav-toggle" id="navToggle" aria-label="Menu" aria-controls="navLinks" aria-expanded="false">
    <span></span><span></span><span></span>
  </button>
</nav>

<section class="hero ui-hero ui-section" id="home" aria-live="polite">
  <!-- preserve all existing hero slides and media -->
  <div class="hero-content ui-hero__content" data-ui-reveal>
    <!-- preserve current translated hero text and buttons -->
  </div>
</section>
```

Apply `.ui-nav` to the products and news navigations and add the appropriate page's `aria-current="page"` link.

- [ ] **Step 4: Complete mobile-menu keyboard and state handling**

Extend the existing `openMobileMenu` and `closeMobileMenu` functions:

```js
function openMobileMenu() {
  navLinks.classList.add('open');
  navToggle.innerHTML = hamburgerX;
  navToggle.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMobileMenu({ restoreFocus = false } = {}) {
  navLinks.classList.remove('open');
  navToggle.innerHTML = hamburgerBase;
  navToggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  if (restoreFocus) navToggle.focus();
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navLinks.classList.contains('open')) {
    closeMobileMenu({ restoreFocus: true });
  }
});
```

- [ ] **Step 5: Add the navigation and hero presentation rules**

Append focused styles to `public/css/ui-refresh.css`:

```css
.ui-nav {
  border-bottom: 1px solid transparent;
  background: linear-gradient(180deg, rgba(2, 7, 14, .58), transparent);
  transition:
    background var(--ui-fast) ease,
    border-color var(--ui-fast) ease,
    backdrop-filter var(--ui-fast) ease;
}

.ui-nav.is-scrolled {
  background: rgba(3, 8, 15, .84);
  border-color: var(--ui-line);
  backdrop-filter: blur(18px) saturate(140%);
}

.ui-nav a {
  position: relative;
}

.ui-nav a::after {
  content: "";
  position: absolute;
  left: 0;
  right: 100%;
  bottom: -8px;
  height: 1px;
  background: var(--ui-accent);
  transition: right var(--ui-fast) var(--ui-ease);
}

.ui-nav a:hover::after,
.ui-nav a:focus-visible::after,
.ui-nav a[aria-current="page"]::after {
  right: 0;
}

.ui-hero::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(90deg, rgba(2, 6, 12, .82) 0%, rgba(2, 6, 12, .22) 58%, rgba(2, 6, 12, .5) 100%),
    linear-gradient(0deg, var(--ui-bg) 0%, transparent 24%);
}

.ui-hero .hero-slide img,
.ui-hero .hero-slide video {
  transition: transform 8s ease-out, opacity .8s ease;
}

.ui-hero .hero-slide.active img,
.ui-hero .hero-slide.active video {
  transform: scale(1.035);
}

.ui-hero__content {
  z-index: 2;
  max-width: 780px;
}
```

- [ ] **Step 6: Run tests and browser-smoke the carousel**

Run: `npm test`

Expected: all tests pass.

Browser checks:

- Hero next/previous controls still change the active slide.
- Hero buttons still navigate to existing anchors.
- Navigation becomes opaque after scrolling.
- Mobile menu updates `aria-expanded`, locks background scroll, closes with Escape, and returns focus to the menu button.
- Keyboard focus is visible on navigation links and hero buttons.

- [ ] **Step 7: Commit navigation and hero refresh**

```bash
git add public/index.html public/products.html public/news.html public/css/ui-refresh.css test/ui-markup-contract.test.js
git commit -m "feat: refresh public navigation and hero"
```

---

### Task 5: Build the Immersive Series Cards and Technical Metrics

**Files:**
- Modify: `public/index.html:1237-1296`
- Modify: `public/css/ui-refresh.css`
- Modify: `public/js/lang.js`
- Modify: `test/ui-markup-contract.test.js`

**Interfaces:**
- Produces: `.series-showcase`, `.series-card`, `.series-card__media`, `.series-card__content`, `.series-card__arrow`, `.metrics-matrix`.
- Consumes existing product grid `#productsGrid`, product filter `#productFilter`, `navigateToProduct(name)`, and current product API population.
- Consumes existing images under `/images/scenes/`, `/images/new product/`, and `/images/products/`.

- [ ] **Step 1: Add failing contracts for the reference-inspired section**

```js
test('home includes three accessible immersive series cards', () => {
  const html = read('public/index.html');
  const cardMatches = html.match(/class="series-card/g) || [];
  assert.equal(cardMatches.length, 3);
  assert.match(html, /class="series-showcase"/);
  assert.match(html, /aria-label="[^"]+"/);
  assert.match(html, /class="series-card__arrow"/);
  assert.match(html, /class="metrics-matrix"/);
});
```

- [ ] **Step 2: Run the new contract and verify RED**

Run: `node --test --test-name-pattern="immersive series" test/ui-markup-contract.test.js`

Expected: FAIL because the series showcase does not exist.

- [ ] **Step 3: Add the three-card series showcase before the existing product grid**

Insert inside `#products`, after the section header and before `#productFilter`:

```html
<div class="series-showcase" data-ui-reveal>
  <a class="series-card" href="#productsGrid" aria-label="Explore luxury living models">
    <img class="series-card__media" src="/images/scenes/市区.png" alt="Luxury modular living environment">
    <span class="series-card__scrim" aria-hidden="true"></span>
    <span class="series-card__content">
      <span class="series-card__eyebrow" data-i18n="series.luxury.tag">CATEGORY // LUXURY</span>
      <strong data-i18n="series.luxury.title">Luxury Living</strong>
      <span data-i18n="series.luxury.desc">Premium modular residences for resorts and private retreats.</span>
    </span>
    <span class="series-card__arrow" aria-hidden="true">↗</span>
  </a>
  <a class="series-card" href="#productsGrid" aria-label="Explore compact suite models">
    <img class="series-card__media" src="/images/scenes/海边太空舱.png" alt="Compact capsule suite by the coast">
    <span class="series-card__scrim" aria-hidden="true"></span>
    <span class="series-card__content">
      <span class="series-card__eyebrow" data-i18n="series.compact.tag">CATEGORY // COMPACT</span>
      <strong data-i18n="series.compact.title">Compact Suite</strong>
      <span data-i18n="series.compact.desc">Efficient layouts for camps, scenic sites, and boutique stays.</span>
    </span>
    <span class="series-card__arrow" aria-hidden="true">↗</span>
  </a>
  <a class="series-card" href="#productsGrid" aria-label="Explore eco-friendly models">
    <img class="series-card__media" src="/images/scenes/风景.png" alt="Eco-friendly capsule in a natural landscape">
    <span class="series-card__scrim" aria-hidden="true"></span>
    <span class="series-card__content">
      <span class="series-card__eyebrow" data-i18n="series.eco.tag">CATEGORY // ECO</span>
      <strong data-i18n="series.eco.title">Eco-Friendly</strong>
      <span data-i18n="series.eco.desc">Low-impact modular solutions tailored to sensitive environments.</span>
    </span>
    <span class="series-card__arrow" aria-hidden="true">↗</span>
  </a>
</div>
```

Do not remove `#productFilter` or `#productsGrid`; the new showcase introduces the catalog while the existing grid keeps full model access.

- [ ] **Step 4: Add English and Simplified Chinese copy**

Add the following keys to `BASE_TEXT` and the Simplified Chinese pack:

```js
'series.subtitle': 'Series Categories',
'series.title': 'Designed for Every Environment',
'series.luxury.tag': 'CATEGORY // LUXURY',
'series.luxury.title': 'Luxury Living',
'series.luxury.desc': 'Premium modular residences for resorts and private retreats.',
'series.compact.tag': 'CATEGORY // COMPACT',
'series.compact.title': 'Compact Suite',
'series.compact.desc': 'Efficient layouts for camps, scenic sites, and boutique stays.',
'series.eco.tag': 'CATEGORY // ECO',
'series.eco.title': 'Eco-Friendly',
'series.eco.desc': 'Low-impact modular solutions tailored to sensitive environments.',
```

```js
'series.subtitle': '系列分类',
'series.title': '为每一种环境而设计',
'series.luxury.tag': '类别 // 奢华',
'series.luxury.title': '奢华居住',
'series.luxury.desc': '面向度假村与私人旅居项目的高端模块化住宅。',
'series.compact.tag': '类别 // 紧凑',
'series.compact.title': '紧凑套房',
'series.compact.desc': '适用于营地、景区与精品住宿的高效空间。',
'series.eco.tag': '类别 // 环保',
'series.eco.title': '绿色环保',
'series.eco.desc': '为敏感自然环境定制的低影响模块化解决方案。',
```

- [ ] **Step 5: Restyle the existing advantage cards as a metric matrix**

Add `class="advantages-grid metrics-matrix"` and `data-metric-index="01"` through `"06"` to the existing advantage cards. Preserve all `data-i18n`, `data-target`, and count-up markup.

Add the card and metric CSS:

```css
.series-showcase {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(16px, 2vw, 30px);
  margin: 48px 0 56px;
}

.series-card {
  position: relative;
  min-height: clamp(360px, 36vw, 520px);
  overflow: hidden;
  color: #fff;
  border: 1px solid var(--ui-line);
  background: var(--ui-panel);
  box-shadow: var(--ui-shadow);
}

.series-card__media,
.series-card__scrim {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.series-card__media {
  object-fit: cover;
  transition: transform 900ms var(--ui-ease), filter 500ms ease;
}

.series-card__scrim {
  background: linear-gradient(180deg, transparent 26%, rgba(2, 6, 12, .16) 48%, rgba(2, 6, 12, .92) 100%);
  transition: opacity 500ms ease;
}

.series-card__content {
  position: absolute;
  left: 28px;
  right: 28px;
  bottom: 72px;
  display: grid;
  gap: 9px;
  transition: transform 500ms var(--ui-ease);
}

.series-card__content strong {
  font-size: clamp(1.45rem, 2vw, 2rem);
}

.series-card__eyebrow {
  color: var(--ui-accent);
  font: 600 .68rem/1.2 monospace;
  letter-spacing: .18em;
}

.series-card__arrow {
  position: absolute;
  left: 28px;
  bottom: 24px;
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, .34);
  border-radius: 50%;
  transition: transform 420ms var(--ui-ease), background 420ms ease;
}

.has-hover-motion .series-card:hover .series-card__media,
.series-card:focus-visible .series-card__media {
  transform: scale(1.065);
  filter: saturate(1.08);
}

.has-hover-motion .series-card:hover .series-card__content,
.series-card:focus-visible .series-card__content {
  transform: translateY(-8px);
}

.has-hover-motion .series-card:hover .series-card__arrow,
.series-card:focus-visible .series-card__arrow {
  transform: translate(5px, -5px) rotate(45deg);
  background: var(--ui-accent);
  color: var(--ui-bg);
}

.metrics-matrix {
  counter-reset: metric;
}

.metrics-matrix .advantage-card {
  position: relative;
  border: 1px solid var(--ui-line);
  background: linear-gradient(145deg, rgba(11, 22, 35, .92), rgba(4, 10, 18, .72));
}

.metrics-matrix .advantage-card::before {
  content: attr(data-metric-index);
  color: var(--ui-accent);
  font: 600 .68rem/1 monospace;
  letter-spacing: .16em;
}

@media (max-width: 768px) {
  .series-showcase {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(82%, 1fr);
    grid-template-columns: none;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding-bottom: 14px;
  }

  .series-card {
    scroll-snap-align: start;
    min-height: 430px;
  }
}
```

- [ ] **Step 6: Run tests and perform focused visual verification**

Run: `npm test`

Expected: all tests pass.

Browser checks:

- Three cards are visible on desktop.
- Cards horizontally scroll and snap on a 390px viewport.
- Hover and keyboard focus produce equivalent content/arrow feedback.
- Existing product filters and model cards still work below the showcase.
- Advantage count-up values still animate once.

- [ ] **Step 7: Commit the reference-inspired product presentation**

```bash
git add public/index.html public/css/ui-refresh.css public/js/lang.js test/ui-markup-contract.test.js
git commit -m "feat: add immersive product series showcase"
```

---

### Task 6: Refresh Projects, Cooperation, Certificates, and Content Density

**Files:**
- Modify: `public/index.html:1298-1524`
- Modify: `public/css/ui-refresh.css`
- Modify: `public/js/ui-motion.js`
- Modify: `test/ui-motion.test.js`
- Modify: `test/ui-markup-contract.test.js`

**Interfaces:**
- Produces: `.editorial-projects`, `.ui-process`, `.ui-process__step`, `.ui-process__progress`, `.certificate-rail`.
- Consumes existing project card copy/assets, certificate modal attributes, count-up behavior, and Task 3 initialization.

- [ ] **Step 1: Add failing contracts for editorial projects and process progress**

```js
test('projects and cooperation expose editorial and progress hooks', () => {
  const html = read('public/index.html');
  assert.match(html, /class="projects-grid editorial-projects"/);
  assert.match(html, /class="steps ui-process"/);
  assert.match(html, /class="ui-process__progress"/);
  assert.match(html, /class="cert-grid certificate-rail"/);
});
```

Add to `test/ui-motion.test.js`:

```js
const { processProgress } = require('../public/js/ui-motion');

test('clamps cooperation progress between zero and one', () => {
  assert.equal(processProgress(-10, 100, 400), 0);
  assert.equal(processProgress(250, 100, 400), 0.5);
  assert.equal(processProgress(900, 100, 400), 1);
});
```

- [ ] **Step 2: Run focused tests and verify RED**

Run: `node --test --test-name-pattern="cooperation|projects" test/ui-motion.test.js test/ui-markup-contract.test.js`

Expected: FAIL because the hooks and `processProgress` are missing.

- [ ] **Step 3: Add progress calculation and DOM updates**

Add to `public/js/ui-motion.js`:

```js
function processProgress(scrollY, sectionTop, sectionHeight) {
  if (sectionHeight <= 0) return 0;
  return Math.max(0, Math.min(1, (scrollY - sectionTop) / sectionHeight));
}
```

Inside `initPublicUI`:

```js
const process = documentRef.querySelector('.ui-process');
const updateProcess = () => {
  if (!process || reducedMotion) return;
  const rect = process.getBoundingClientRect();
  const viewportCenter = windowRef.innerHeight * 0.58;
  const value = processProgress(viewportCenter - rect.top, 0, rect.height);
  process.style.setProperty('--process-progress', String(value));
};
updateProcess();
windowRef.addEventListener('scroll', updateProcess, { passive: true });
```

Export `processProgress`.

- [ ] **Step 4: Add layout hooks while preserving existing data**

- Change `.projects-grid` to `.projects-grid editorial-projects`.
- Add `data-project-size="wide"` to project cards 1 and 4; add `data-project-size="standard"` to the others.
- Change `.steps` to `.steps ui-process`.
- Insert `<span class="ui-process__track" aria-hidden="true"><span class="ui-process__progress"></span></span>` as the first child of `.ui-process`.
- Add `.ui-process__step` to every existing `.step`.
- Change `.cert-grid` to `.cert-grid certificate-rail`.
- Add `data-ui-reveal` to section headers and major content groups; remove no existing `data-i18n` or certificate modal attributes.

- [ ] **Step 5: Add editorial, progress, and certificate styles**

```css
.editorial-projects {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 18px;
}

.editorial-projects .project-card {
  grid-column: span 4;
  min-height: 390px;
  border: 1px solid var(--ui-line);
  overflow: hidden;
}

.editorial-projects .project-card[data-project-size="wide"] {
  grid-column: span 8;
}

.editorial-projects .project-card img {
  transition: transform 800ms var(--ui-ease);
}

.has-hover-motion .editorial-projects .project-card:hover img,
.editorial-projects .project-card:focus-within img {
  transform: scale(1.05);
}

.ui-process {
  --process-progress: 0;
  position: relative;
}

.ui-process__track {
  position: absolute;
  left: 0;
  right: 0;
  top: 34px;
  height: 1px;
  background: var(--ui-line);
}

.ui-process__progress {
  display: block;
  width: calc(var(--process-progress) * 100%);
  height: 100%;
  background: var(--ui-accent);
  transition: width 120ms linear;
}

.ui-process__step {
  position: relative;
  z-index: 1;
}

.certificate-rail .cert-item {
  border: 1px solid var(--ui-line);
  background: var(--ui-panel);
}

@media (max-width: 768px) {
  .editorial-projects .project-card,
  .editorial-projects .project-card[data-project-size="wide"] {
    grid-column: 1 / -1;
  }

  .ui-process__track {
    left: 24px;
    right: auto;
    top: 0;
    bottom: 0;
    width: 1px;
    height: auto;
  }

  .ui-process__progress {
    width: 100%;
    height: calc(var(--process-progress) * 100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ui-process {
    --process-progress: 1;
  }
}
```

- [ ] **Step 6: Run tests and verify existing interactions**

Run: `npm test`

Expected: all tests pass.

Browser checks:

- Project layout forms an 8/4 editorial rhythm on desktop and one column on mobile.
- Project links, certificate modal, and translated copy still work.
- Cooperation progress advances once through the section.
- Reduced-motion mode shows a complete progress track without animation.

- [ ] **Step 7: Commit the supporting-section refresh**

```bash
git add public/index.html public/css/ui-refresh.css public/js/ui-motion.js test/ui-motion.test.js test/ui-markup-contract.test.js
git commit -m "feat: refresh public supporting sections"
```

---

### Task 7: Finish Contact UI States and Responsive Accessibility

**Files:**
- Modify: `public/index.html:1529-1579`
- Modify: `public/css/ui-refresh.css`
- Modify: `public/js/contact-form.js`
- Modify: `test/contact-form.test.js`
- Modify: `test/ui-markup-contract.test.js`

**Interfaces:**
- Produces form states: `[data-state="loading"]`, `[data-state="success"]`, `[data-state="pending"]`, `[data-state="error"]`.
- Consumes Task 2 `mountContactForm`, existing `#contactForm`, and `#formStatus`.

- [ ] **Step 1: Add failing form accessibility and state contracts**

```js
test('contact form exposes accessible state feedback', () => {
  const html = read('public/index.html');
  assert.match(html, /id="formStatus"[^>]*role="status"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /aria-describedby="formStatus"/);
});
```

Add to `test/contact-form.test.js`:

```js
test('maps all successful server states to a visible UI state', () => {
  assert.equal(
    messageKeyForResult({ success: true, cloudSynced: true }),
    'form.success'
  );
  assert.equal(
    messageKeyForResult({ success: true, cloudSynced: false }),
    'form.savedCloudPending'
  );
});
```

- [ ] **Step 2: Run focused tests and verify RED**

Run: `node --test --test-name-pattern="contact form|server states" test/contact-form.test.js test/ui-markup-contract.test.js`

Expected: markup contract FAIL until the live-region attributes are added.

- [ ] **Step 3: Add semantic feedback and prevent accidental resubmission**

Update the form and status markup:

```html
<form id="contactForm" aria-describedby="formStatus">
  <!-- preserve existing fields and translations -->
  <button type="submit" class="btn btn-primary">
    <span data-i18n="form.send">Send Inquiry →</span>
  </button>
  <div id="formStatus" role="status" aria-live="polite" data-state="idle"></div>
</form>
```

In `mountContactForm`, ignore submit events while `button.disabled` is already true and restore the translated button label through the button's inner span rather than replacing the whole button DOM.

```js
if (button.disabled) return;
const buttonLabel = button.querySelector('[data-i18n="form.send"]') || button;
buttonLabel.textContent = i18n('form.sending');
```

In `finally`:

```js
button.disabled = false;
buttonLabel.textContent = i18n('form.send');
```

- [ ] **Step 4: Add distinct visual states and mobile-safe fixed controls**

```css
#formStatus {
  min-height: 24px;
  margin-top: 16px;
  font-size: .86rem;
}

#formStatus[data-state="loading"] {
  color: var(--ui-accent);
}

#formStatus[data-state="success"] {
  color: #7ee0ae;
}

#formStatus[data-state="pending"] {
  color: #ffd27c;
}

#formStatus[data-state="error"] {
  color: #ff8f9a;
}

.contact-form input,
.contact-form select,
.contact-form textarea {
  border: 1px solid var(--ui-line);
  background: rgba(255, 255, 255, .035);
  transition: border-color var(--ui-fast) ease, box-shadow var(--ui-fast) ease;
}

.contact-form input:focus-visible,
.contact-form select:focus-visible,
.contact-form textarea:focus-visible {
  border-color: var(--ui-accent);
  box-shadow: 0 0 0 3px rgba(124, 199, 255, .13);
  outline: none;
}

@media (max-width: 768px) {
  body {
    padding-bottom: max(58px, env(safe-area-inset-bottom));
  }

  .side-contact {
    bottom: env(safe-area-inset-bottom);
  }
}
```

- [ ] **Step 5: Run tests and test the browser form without production data**

Run: `npm test`

Expected: all tests pass.

Browser checks with network request interception or a local test server:

- Submit button disables immediately.
- One HTTP request is sent.
- Success, cloud-pending, and error states are legible.
- Error preserves entered data.
- Mobile fixed contact controls do not cover the submit button.

- [ ] **Step 6: Commit the contact experience**

```bash
git add public/index.html public/css/ui-refresh.css public/js/contact-form.js test/contact-form.test.js test/ui-markup-contract.test.js
git commit -m "feat: polish accessible inquiry states"
```

---

### Task 8: Apply the Shared Visual Language to Product and News Pages

**Files:**
- Modify: `public/products.html`
- Modify: `public/news.html`
- Modify: `public/css/ui-refresh.css`
- Modify: `test/ui-markup-contract.test.js`

**Interfaces:**
- Produces page hooks: `.ui-page-hero`, `.ui-detail-panel`, `.ui-news-grid`, `.ui-news-card`.
- Consumes existing product query parameters, product API rendering, image gallery, scenario tags, news API rendering, pagination/filter behavior, side contact bar, and footer.

- [ ] **Step 1: Add failing page-consistency contracts**

```js
test('product and news pages expose shared visual hooks without losing API roots', () => {
  const product = read('public/products.html');
  const news = read('public/news.html');

  assert.match(product, /class="product-hero ui-page-hero"/);
  assert.match(product, /id="specsGrid"/);
  assert.match(product, /id="scenariosSection"/);
  assert.match(news, /class="[^"]*ui-page-hero/);
  assert.match(news, /class="[^"]*ui-news-grid/);
  assert.match(news, /\/api\/front\/news/);
});
```

- [ ] **Step 2: Run the consistency contract and verify RED**

Run: `node --test --test-name-pattern="product and news" test/ui-markup-contract.test.js`

Expected: FAIL because the shared page hooks are absent.

- [ ] **Step 3: Add hooks without restructuring business scripts**

- Add `.ui-page-hero` to the product hero and news intro.
- Add `.ui-detail-panel` to product specification, description, interior, feature, and application containers.
- Add `.ui-news-grid` to the existing news list root.
- Add `.ui-news-card` when the existing news renderer creates a news card.
- Add `data-ui-reveal` to top-level panels after dynamic rendering, then add `.is-visible` immediately to dynamically created content so it cannot remain hidden.
- Do not rename any existing IDs consumed by page scripts.

- [ ] **Step 4: Add shared detail and news styles**

```css
.ui-page-hero {
  position: relative;
  border-bottom: 1px solid var(--ui-line);
  background:
    radial-gradient(circle at 75% 20%, rgba(69, 174, 247, .14), transparent 34%),
    var(--ui-bg);
}

.ui-detail-panel {
  border: 1px solid var(--ui-line);
  background: linear-gradient(145deg, rgba(11, 22, 35, .82), rgba(4, 10, 18, .68));
  box-shadow: 0 24px 64px rgba(0, 0, 0, .24);
}

.ui-news-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 18px;
}

.ui-news-card {
  grid-column: span 4;
  border: 1px solid var(--ui-line);
  background: var(--ui-panel);
  transition: transform var(--ui-fast) var(--ui-ease), border-color var(--ui-fast) ease;
}

.has-hover-motion .ui-news-card:hover,
.ui-news-card:focus-within {
  transform: translateY(-6px);
  border-color: rgba(124, 199, 255, .48);
}

@media (max-width: 960px) {
  .ui-news-card {
    grid-column: span 6;
  }
}

@media (max-width: 640px) {
  .ui-news-card {
    grid-column: 1 / -1;
  }
}
```

- [ ] **Step 5: Run tests and verify product/news behavior**

Run: `npm test`

Expected: all tests pass.

Browser checks:

- A direct product URL with its existing query parameter renders the same model.
- Interior/exterior images and scenario tags still work.
- News list loads from `/api/front/news`.
- News cards, empty state, and navigation remain usable at desktop and mobile widths.

- [ ] **Step 6: Commit the secondary-page consistency work**

```bash
git add public/products.html public/news.html public/css/ui-refresh.css test/ui-markup-contract.test.js
git commit -m "feat: unify product and news presentation"
```

---

### Task 9: Run Full Browser, API, Supabase, and Regression Verification

**Files:**
- Modify only if a verified defect is found: files from Tasks 1-8
- Update: `docs/superpowers/plans/2026-07-31-selective-ui-motion-refresh.md` checkboxes

**Interfaces:**
- Consumes all tasks.
- Produces fresh test, API, database, desktop, mobile, keyboard, reduced-motion, and console evidence.

- [ ] **Step 1: Run the complete automated suite**

Run: `npm test`

Expected: all tests pass, 0 fail.

- [ ] **Step 2: Run a clean server startup check**

Run: `node server.js`

Expected:

- Server listens on the configured port.
- No native WebSocket error.
- No unhandled Supabase initialization exception.

Keep the server running for the remaining checks.

- [ ] **Step 3: Verify public and protected API regressions**

Run:

```powershell
Invoke-WebRequest http://localhost:3000/ -UseBasicParsing
Invoke-WebRequest http://localhost:3000/products.html -UseBasicParsing
Invoke-WebRequest http://localhost:3000/news.html -UseBasicParsing
Invoke-WebRequest http://localhost:3000/api/front/products -UseBasicParsing
Invoke-WebRequest http://localhost:3000/api/front/news -UseBasicParsing
```

Expected: all public requests return HTTP 200.

Run:

```powershell
try {
  Invoke-WebRequest http://localhost:3000/api/contacts -UseBasicParsing
} catch {
  $_.Exception.Response.StatusCode.value__
}
```

Expected: HTTP 401 or the existing protected-route status when not logged in.

- [ ] **Step 4: Perform one marked inquiry round trip**

Submit:

```powershell
$payload = @{
  name = '__codex_ui_refresh_test__'
  email = 'ui-refresh-test@example.invalid'
  projectType = 'connection-check'
  message = 'Synthetic verification record; safe to delete.'
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri http://localhost:3000/api/contact `
  -Method Post `
  -ContentType 'application/json' `
  -Body $payload
```

Expected:

```json
{
  "success": true,
  "cloudSynced": true
}
```

Use the connected Supabase query tool to confirm exactly one matching row:

```sql
select count(*)::int as matching_rows
from public.leads
where name = '__codex_ui_refresh_test__'
  and email = 'ui-refresh-test@example.invalid'
  and interest_model = 'connection-check';
```

Expected: `matching_rows = 1`.

Delete only the synthetic record:

```sql
delete from public.leads
where name = '__codex_ui_refresh_test__'
  and email = 'ui-refresh-test@example.invalid'
  and interest_model = 'connection-check';
```

Stop the local server, then delete only the matching local synthetic row:

```powershell
@'
const fs = require('node:fs');
const initSqlJs = require('sql.js');

(async () => {
  const SQL = await initSqlJs({
    locateFile: file => require.resolve(`sql.js/dist/${file}`)
  });
  const db = new SQL.Database(fs.readFileSync('contacts.db'));
  db.run(
    'DELETE FROM contacts WHERE name = ? AND email = ? AND project_type = ?',
    ['__codex_ui_refresh_test__', 'ui-refresh-test@example.invalid', 'connection-check']
  );
  fs.writeFileSync('contacts.db', Buffer.from(db.export()));
  db.close();
})();
'@ | node
```

Do not delete any row that does not match all three synthetic markers.

- [ ] **Step 5: Verify the desktop experience in the browser**

At approximately 1280×720:

- Navigation is transparent on top and becomes a dark glass surface after scrolling.
- Hero carousel, buttons, video/image fallback, and translated copy work.
- Series cards match the approved reference direction: three large cards, gradient text protection, image zoom, content lift, and arrow motion.
- Existing product filters and catalog remain available below the showcase.
- Advantage metrics, editorial projects, certificates, cooperation progress, news, and contact form render correctly.
- Product and news pages inherit the shared visual language.
- Browser console contains no errors.
- Network panel contains no failed same-origin CSS, JS, image, or API requests caused by this change.

- [ ] **Step 6: Verify mobile, keyboard, and reduced motion**

At 390×844:

- Mobile menu opens, closes, and does not leave the body locked.
- Series cards scroll horizontally and snap without trapping vertical scrolling.
- Project cards become one column.
- Cooperation timeline becomes vertical.
- Fixed contact controls do not cover form fields or the submit button.

Keyboard:

- Tab order reaches navigation, hero actions, series cards, project links, form controls, and footer links.
- Focus is visibly styled.
- Hover-only information is also available through focus or static mobile content.

Reduced motion:

- Emulate `prefers-reduced-motion: reduce`.
- Content is visible immediately.
- Hero parallax/continuous zoom and translated reveal movement are disabled.
- Cooperation progress is shown without animated advancement.

- [ ] **Step 7: Run final diff and quality checks**

Run:

```bash
git diff --check
git status --short
npm test
```

Expected:

- `git diff --check` reports no whitespace errors.
- Only intended files are changed.
- All tests pass in the fresh final run.

- [ ] **Step 8: Commit any verification-driven fixes**

If verification required fixes:

```bash
git add package.json package-lock.json server.js lib/contact-service.js lib/supabase-client.js public/index.html public/products.html public/news.html public/css/ui-refresh.css public/js/ui-motion.js public/js/contact-form.js public/js/lang.js test/contact-service.test.js test/supabase-client.test.js test/contact-form.test.js test/ui-motion.test.js test/ui-markup-contract.test.js
git commit -m "fix: address UI refresh verification findings"
```

If no fixes were required, do not create an empty commit.
