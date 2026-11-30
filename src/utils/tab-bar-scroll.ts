import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import { makeMutable, withTiming } from "react-native-reanimated";

/**
 * Tab bar ile ekranların scroll'u ayrı ağaçlarda yaşıyor (bar'ı Tabs navigator
 * render ediyor). Aynı anda tek bir tab bar olduğu için köprüyü modül seviyesinde
 * tek bir paylaşımlı değerle kuruyoruz: 0 = tam boy, 1 = küçük.
 */
export const tabBarShrink = makeMutable(0);

let shrunk = false;

export function shrinkTabBar() {
  if (shrunk) return;
  shrunk = true;
  tabBarShrink.value = withTiming(1, { duration: 160 });
}

export function restoreTabBar() {
  if (!shrunk) return;
  shrunk = false;
  tabBarShrink.value = withTiming(0, { duration: 220 });
}

/** Yön değişikliğinin sayılması için gereken birikmiş kaydırma (pt). */
const DIRECTION_THRESHOLD = 12;
/** Bu kadar üstteyken bar hep tam boy kalır. */
const TOP_ZONE = 24;

/**
 * Instagram'daki gibi: aşağı kaydırınca bar küçülür, ancak kullanıcı yukarı
 * kaydırmaya başlayınca büyür. Kaydırma durunca kendiliğinden büyümez.
 * Her scroll görünümü kendi izleyicisini kullanır (son konum ona özel).
 */
export function createTabBarScrollTracker() {
  let lastY = 0;
  let travel = 0;

  return (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const y = contentOffset.y;
    const maxY = Math.max(0, contentSize.height - layoutMeasurement.height);

    if (y <= TOP_ZONE) {
      lastY = y;
      travel = 0;
      restoreTabBar();
      return;
    }

    // Alt kenardaki esneme (bounce) geri dönüşü yukarı kaydırma sayılmaz.
    if (y >= maxY) {
      lastY = Math.min(y, maxY);
      travel = 0;
      return;
    }

    const delta = y - lastY;
    lastY = y;
    if (delta === 0) return;

    // Yön değişince birikimi sıfırla; küçük titreşimler bar'ı oynatmasın.
    travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;

    if (travel > DIRECTION_THRESHOLD) {
      shrinkTabBar();
    } else if (travel < -DIRECTION_THRESHOLD) {
      restoreTabBar();
    }
  };
}
