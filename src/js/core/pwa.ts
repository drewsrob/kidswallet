// Die App bleibt offline nutzbar; Updates ersetzen nur den App-Cache, nie Nutzerdaten.
export async function registerPwa(base: string): Promise<void> {
  if (!('serviceWorker' in navigator)) return;

  const serviceWorker = navigator.serviceWorker;
  let controlled = Boolean(serviceWorker.controller);
  let reloading = false;
  serviceWorker.addEventListener('controllerchange', () => {
    if (controlled && !reloading) {
      reloading = true;
      window.location.reload();
    }
    controlled = true;
  });

  try {
    const registration = await serviceWorker.register(`${base}sw.js`, {
      scope: base,
      updateViaCache: 'none',
    });
    let checking = false;
    const checkForUpdate = async (): Promise<void> => {
      if (checking || !navigator.onLine || document.visibilityState !== 'visible') return;
      checking = true;
      try {
        await registration.update();
      } catch (error) {
        console.error('PWA-Update-Prüfung fehlgeschlagen:', error);
      } finally {
        checking = false;
      }
    };

    window.addEventListener('online', checkForUpdate);
    window.addEventListener('focus', checkForUpdate);
    document.addEventListener('visibilitychange', checkForUpdate);
    window.setInterval(checkForUpdate, 60 * 60 * 1000);
    await checkForUpdate();
  } catch (error) {
    console.error('PWA-Registrierung fehlgeschlagen:', error);
  }
}
