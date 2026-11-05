// SPDX-FileCopyrightText: 2026 Outlaw Practice LLC
// SPDX-License-Identifier: AGPL-3.0-or-later
// Offline DOM tests: no browser session, production request, or external API.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require(process.argv[2] || 'jsdom');
const script = fs.readFileSync(process.argv[3] || path.join(__dirname, '../core/js/outlaw-cloud-35-0-0-19.js'), 'utf8');
const downloadPath = '/source/outlaw-cloud-mac-35.0.0.19/Outlaw-Cloud-35.0.0.19-arm64.dmg';
const tick = () => new Promise(resolve => setImmediate(resolve));
async function close(dom) {
    dom.window.document.body.replaceChildren();
    await tick();
    dom.window.close();
}

async function main() {
    const dom = new JSDOM('<body><main id="app-dashboard"><h2>Welcome</h2><div class="panels"></div></main></body>',
        { url: 'https://cloud.outlaw.app/apps/dashboard/', runScripts: 'outside-only' });
    dom.window.eval(script);
    await tick();
    const document = dom.window.document;
    let card = document.querySelector('.outlaw-client-download');
    assert.ok(card, 'The signed-in dashboard offers the Mac download.');
    assert.equal(document.querySelector('#app-dashboard > h2').nextElementSibling, card);
    assert.equal(card.querySelector('a').getAttribute('href'), downloadPath);
    assert.equal(card.querySelector('a').textContent, 'Download for Mac');
    assert.match(card.textContent, /Preview 35\.0\.0\.19/);
    assert.match(card.textContent, /Apple silicon/);
    assert.match(card.textContent, /macOS 14 or later/);
    assert.equal(document.getElementById(card.getAttribute('aria-labelledby')).textContent, 'Outlaw Cloud for Mac');
    document.body.append(document.createElement('div'));
    await tick();
    assert.equal(document.querySelectorAll('.outlaw-client-download').length, 1, 'DOM updates do not duplicate the card.');
    card.remove();
    await tick();
    assert.equal(document.querySelectorAll('.outlaw-client-download').length, 1, 'A dashboard remount restores the card.');
    document.getElementById('app-dashboard').outerHTML = '<main id="app-dashboard"><h2>Welcome again</h2></main>';
    await tick();
    assert.equal(document.querySelectorAll('.outlaw-client-download').length, 1, 'Replacing the Vue root restores one card.');
    await close(dom);

    const guest = new JSDOM('<body><main id="content"><h2>Sign in</h2></main></body>',
        { url: 'https://cloud.outlaw.app/login', runScripts: 'outside-only' });
    guest.window.eval(script);
    await tick();
    assert.equal(guest.window.document.querySelector('.outlaw-client-download'), null);
    await close(guest);

    const about = new JSDOM('<body><link id="outlaw-source-offer" href="/source/server-release/">'
        + '<div id="firstrunwizard"><div class="modal-container__content"><div><h2>About</h2></div></div></div></body>',
        { url: 'https://cloud.outlaw.app/', runScripts: 'outside-only' });
    about.window.eval(script);
    await tick();
    assert.equal(about.window.document.querySelector('.outlaw-source-offer').getAttribute('href'),
        'https://cloud.outlaw.app/source/server-release/');
    assert.equal(about.window.document.querySelector('.outlaw-client-download'), null);
    await close(about);
    console.log('PASS: dashboard download, placement, version/architecture, accessible label, remount, guest exclusion, existing source link.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
