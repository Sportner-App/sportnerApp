/**
 * Açılışta çıkabilen kartların (katılım onayı, güncelleme, özet, kampanya izni)
 * üst üste binmemesi için paylaşılan kilit. Kart görünürken `claimPromptSlot()`
 * ile alır, kapanınca dönen fonksiyonla bırakır. Bu modül hiçbir feature'ı
 * import etmez; ortak katmanda durur.
 */
let holders = 0;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of [...listeners]) {
    listener();
  }
}

export function claimPromptSlot(): () => void {
  holders += 1;
  notify();

  let released = false;
  return () => {
    if (released) return;
    released = true;
    holders -= 1;
    notify();
  };
}

export function isPromptSlotBusy(): boolean {
  return holders > 0;
}

export function subscribeToPromptSlot(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
