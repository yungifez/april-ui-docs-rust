try {
    const theme = localStorage.getItem('april-docs-theme');
    document.documentElement.classList.toggle('dark', theme === 'dark' || (!theme && matchMedia('(prefers-color-scheme: dark)').matches));
} catch { /* Storage may be unavailable in private browsing. */ }
