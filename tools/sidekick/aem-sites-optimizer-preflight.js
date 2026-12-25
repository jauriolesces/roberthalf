/*
 * AEM Sites Optimizer Preflight for Sidekick (preview pages only).
 * Setup from Adobe's Sites Optimizer Preflight guide: the Sidekick "Preflight" button
 * (tools/sidekick/config.json, event "preflight") loads Adobe's Preflight app on first click.
 * Users need the Adobe Experience Manager Sites Optimizer product to run audits.
 */
const PREFLIGHT_APP_URL = 'https://experience.adobe.com/solutions/OneAdobe-aem-sites-optimizer-preflight-mfe/static-assets/resources/sidekick/client.js?source=plugin';

let loaded = false;

function loadPreflightApp() {
  if (loaded) return;
  loaded = true;
  const script = document.createElement('script');
  script.src = PREFLIGHT_APP_URL;
  script.onerror = () => {
    loaded = false;
    // eslint-disable-next-line no-console
    console.error('Error loading AEM Sites Optimizer Preflight.');
  };
  document.head.appendChild(script);
}

// Sidekick v1 (helix-sidekick) and v2 (aem-sidekick)
function listen() {
  document.querySelectorAll('helix-sidekick, aem-sidekick').forEach((sidekick) => {
    if (sidekick.dataset.preflightReady) return;
    sidekick.dataset.preflightReady = 'true';
    sidekick.addEventListener('custom:preflight', loadPreflightApp);
  });
}

listen();
document.addEventListener('sidekick-ready', listen);
