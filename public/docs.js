const themeButton = document.querySelector('[data-theme-toggle]');
function reflectTheme() { themeButton?.setAttribute('aria-pressed', String(document.documentElement.classList.contains('dark'))); }
reflectTheme();
themeButton?.addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('april-docs-theme', dark ? 'dark' : 'light'); } catch {}
    reflectTheme();
});
const search = document.querySelector('#component-search');
const links = [...document.querySelectorAll('[data-component-link]')];
search?.addEventListener('input', () => {
    const query = search.value.toLowerCase().trim().replaceAll('-', ' ');
    for (const link of links) link.hidden = !link.textContent.toLowerCase().includes(query);
    document.querySelector('[data-search-empty]').hidden = links.some(link => !link.hidden);
});
document.querySelector('[data-menu-toggle]')?.addEventListener('click', event => {
    const expanded = event.currentTarget.getAttribute('aria-expanded') !== 'true';
    event.currentTarget.setAttribute('aria-expanded', String(expanded));
    document.body.classList.toggle('navigation-open', expanded);
});
document.querySelector('[data-reset]')?.addEventListener('click', () => location.reload());
document.querySelector('[data-copy-code]')?.addEventListener('click', async event => {
    const status = document.querySelector('[data-copy-status]');
    const button = event.currentTarget;
    try {
        await navigator.clipboard.writeText(document.querySelector('#example-code').textContent);
        button.textContent = 'Copied';
        status.textContent = 'Example code copied.';
    } catch { status.textContent = 'Select the code to copy it.'; }
});
