/** Keeps the game on this device for the next visit. Only on the published page, never while developing. */
export async function keepOffline(): Promise<void> {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  try {
    // The worker looks for new versions of the game by itself (see offline/sw.js).
    if (!(await navigator.serviceWorker.getRegistration('./'))) await navigator.serviceWorker.register('./sw.js');
  } catch (err) {
    console.warn('The game cannot be kept for playing offline', err);
  }
}
