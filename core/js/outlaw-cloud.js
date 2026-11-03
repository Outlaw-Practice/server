/** Outlaw Cloud dashboard download and About/onboarding source offer. */
(() => {
    const attach = () => {
        const dashboard = document.getElementById('app-dashboard');
        const greeting = dashboard?.querySelector(':scope > h2');
        if (greeting && !dashboard.querySelector('.outlaw-client-download')) {
            const card = document.createElement('section');
            card.className = 'outlaw-client-download';
            card.setAttribute('aria-labelledby', 'outlaw-client-title');
            const copy = document.createElement('div');
            const title = document.createElement('h3');
            title.id = 'outlaw-client-title';
            title.textContent = 'Outlaw Cloud for Mac';
            const details = document.createElement('p');
            details.textContent = 'Preview 35.0.0.18 · Apple silicon · macOS 14 or later';
            copy.append(title, details);
            const download = document.createElement('a');
            download.href = '/source/outlaw-cloud-mac-35.0.0.18/Outlaw-Cloud-35.0.0.18-arm64.dmg';
            download.setAttribute('download', '');
            download.className = 'outlaw-client-download__button';
            download.textContent = 'Download for Mac';
            card.append(copy, download);
            greeting.after(card);
        }
        const offer = document.getElementById('outlaw-source-offer');
        const content = document.querySelector('#firstrunwizard .modal-container__content > div:has(h2)');
        if (!offer || !content || content.querySelector('.outlaw-source-offer')) {
            return;
        }
        const link = document.createElement('a');
        link.className = 'outlaw-source-offer';
        link.href = offer.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Source code';
        const footer = document.createElement('footer');
        footer.className = 'outlaw-source-footer';
        footer.append(link);
        content.append(footer);
    };
    const start = () => {
        new MutationObserver(attach).observe(document.body, { childList: true, subtree: true });
        attach();
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();
