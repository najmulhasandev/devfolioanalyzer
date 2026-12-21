const AD_UNIT = process.env.REACT_APP_REWARDED_AD_UNIT;
const LOAD_TIMEOUT_MS = 8000;

let gptPromise;

function loadGpt() {
  if (!gptPromise) {
    gptPromise = new Promise((resolve, reject) => {
      window.googletag = window.googletag || { cmd: [] };
      const script = document.createElement('script');
      script.src = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js';
      script.async = true;
      script.onload = () => window.googletag.cmd.push(resolve);
      script.onerror = () => {
        gptPromise = undefined;
        script.remove();
        reject(new Error('Ad could not load. Turn off your ad blocker and try again.'));
      };
      document.head.appendChild(script);
    });
  }
  return gptPromise;
}

/** Resolves true if the reward was earned, false if the user closed early. */
export async function showRewardedAd() {
  if (!AD_UNIT) throw new Error('Ads are not configured.');
  await loadGpt();
  const { googletag } = window;
  const slot = googletag.defineOutOfPageSlot(AD_UNIT, googletag.enums.OutOfPageFormat.REWARDED);
  if (!slot) throw new Error('Ads are not supported on this device.');

  return new Promise((resolve, reject) => {
    const pubads = googletag.pubads();
    const listeners = [];
    let granted = false;
    let timer;

    const finish = (settle, value) => {
      clearTimeout(timer);
      listeners.forEach(([name, fn]) => pubads.removeEventListener(name, fn));
      googletag.destroySlots([slot]);
      settle(value);
    };
    const on = (name, handler) => {
      const fn = (event) => event.slot === slot && handler(event);
      listeners.push([name, fn]);
      pubads.addEventListener(name, fn);
    };
    const noAd = () => finish(reject, new Error('No ad available right now. Try again later.'));

    on('rewardedSlotReady', (event) => {
      clearTimeout(timer);
      event.makeRewardedVisible(); // the button click was the opt-in
    });
    on('rewardedSlotGranted', () => { granted = true; });
    on('rewardedSlotClosed', () => finish(resolve, granted));
    on('slotRenderEnded', (event) => event.isEmpty && noAd());

    slot.addService(pubads);
    googletag.enableServices();
    timer = setTimeout(noAd, LOAD_TIMEOUT_MS);
    googletag.display(slot);
  });
}
