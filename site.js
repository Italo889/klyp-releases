(async () => {
  const repo = window.KLYP_RELEASE_REPO;
  const status = document.getElementById('release-status');
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    status.textContent = 'Release público em preparação.';
    return;
  }

  const notesLink = document.getElementById('notes-link');
  notesLink.href = `https://github.com/${repo}/releases`;
  notesLink.hidden = false;

  try {
    const response = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (response.status === 404) {
      status.textContent = 'Primeiro release em preparação.';
      return;
    }
    if (!response.ok) throw new Error('Release indisponível');

    const release = await response.json();
    const apk = release.assets.find(asset => asset.name === 'Klyp-universal.apk');
    const source = release.assets.find(asset => asset.name === 'Klyp-source.zip');
    if (!apk || !source) {
      status.textContent = 'Release aguardando APK e código-fonte correspondente.';
      return;
    }

    const apkLink = document.getElementById('apk-link');
    apkLink.href = apk.browser_download_url;
    apkLink.classList.remove('disabled');
    apkLink.removeAttribute('aria-disabled');
    document.getElementById('hero-download-link').href = apk.browser_download_url;

    const sourceLink = document.getElementById('source-link');
    sourceLink.href = source.browser_download_url;
    sourceLink.hidden = false;
    notesLink.href = release.html_url;
    notesLink.textContent = 'Notas da versão ↗';
    status.textContent = `Versão ${release.tag_name} disponível para Android.`;
  } catch {
    status.textContent = 'Não foi possível consultar o release agora. Tente novamente mais tarde.';
  }
})();
