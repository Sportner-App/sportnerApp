import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";

import { fonts, palette, themeColors } from "@/constants/theme";
import { AppText as Text } from "@/components/app-text";
import { SportnerMark } from "@/components/sportner-mark";

type AnimatedSplashScreenProps = {
  onFinish: () => void;
};

/*
 * Süreler native splash ile birlikte düşünülmeli: kullanıcı bu ekranı sıfırdan
 * görmüyor, zaten ekranda duran işaretin üstüne halkalar ve yazı solarak
 * biniyor. O yüzden bekleme payı az; toplam açılış ~2,5 saniyeyi geçmemeli.
 */
const HOLD_MS = 1100;
const EXIT_MS = 350;
// Halka döngüsü görünür pencereye sığmak zorunda: ekran HOLD_MS'te kapanmaya
// başlıyor, yani 2600 ms'lik bir tur ekranda hiç tamamlanmaz. Dış halka bu
// süreyle neredeyse tam bir tur atıyor.
const RING_MS = 1400;
// İç halka geriden başlıyor ki ikisi aynı anda patlamasın, dalga hissi oluşsun.
// Gecikme HOLD_MS'in epey altında kalmalı: üstüne çıkarsa iç halka ekran
// kapanmaya başlamadan hiç görünmez.
const RING_PHASE_MS = 450;

export function AnimatedSplashScreen({ onFinish }: AnimatedSplashScreenProps) {
  const { t } = useTranslation("components");
  const reducedMotion = useReducedMotion();
  const exit = useSharedValue(0);
  // 0 → 1 ilerleme; ölçek ve opaklık stilde buradan türetiliyor. İç halka 1'de
  // (görünmez) başlar ki gecikme süresince tam opaklıkta sabit durmasın.
  const outerWave = useSharedValue(0);
  const innerWave = useSharedValue(1);
  /**
   * Opaklığı useAnimatedStyle ile sürülen katmanların giriş solması. `entering`
   * kullanılamaz: layout animasyonu biterken opaklığı 1'de bırakıp stili ezer.
   */
  const intro = useSharedValue(0);

  const hasFinishedRef = useRef(false);
  const finish = useCallback(() => {
    if (hasFinishedRef.current) {
      return;
    }
    hasFinishedRef.current = true;
    onFinish();
  }, [onFinish]);

  useEffect(() => {
    intro.value = withTiming(1, {
      duration: 500,
      reduceMotion: ReduceMotion.Never,
    });

    if (!reducedMotion) {
      const loop = withRepeat(
        withTiming(1, { duration: RING_MS, easing: Easing.out(Easing.quad) }),
        -1,
        false,
      );
      outerWave.value = loop;
      innerWave.value = withDelay(
        RING_PHASE_MS,
        withSequence(withTiming(0, { duration: 0 }), loop),
      );
    }

    const timer = setTimeout(() => {
      exit.value = withTiming(
        1,
        {
          duration: EXIT_MS,
          easing: Easing.inOut(Easing.quad),
          // Çapraz geçiş reduce motion'da da güvenli; açılışın kilitlenmemesi
          // için bu animasyonun her koşulda tamamlanması gerekiyor.
          reduceMotion: ReduceMotion.Never,
        },
        (completed) => {
          if (completed) {
            runOnJS(finish)();
          }
        },
      );
    }, HOLD_MS);

    // Animasyon herhangi bir nedenle ilerlemezse kullanıcı splash'te kalmasın.
    const failsafe = setTimeout(finish, HOLD_MS + EXIT_MS + 1500);

    return () => {
      clearTimeout(timer);
      clearTimeout(failsafe);
    };
  }, [
    exit,
    finish,
    innerWave,
    intro,
    outerWave,
    reducedMotion,
  ]);

  // Solma her koşulda çalışsın; reduce motion'da yalnızca kaydırma/ölçek düşer.
  const enterFade = (duration: number, delay = 0) =>
    FadeIn.duration(duration).delay(delay).reduceMotion(ReduceMotion.Never);

  const screenStyle = useAnimatedStyle(() => ({
    opacity: 1 - exit.value,
    transform: [{ scale: reducedMotion ? 1 : 1 + exit.value * 0.035 }],
  }));

  /** Native splash'in düz zemini üstüne solarak gelen süs katmanları. */
  const glowLayerStyle = useAnimatedStyle(() => ({ opacity: intro.value }));

  // Reduce motion'da halkalar sabit ölçekte ve tam opaklıkta durur.
  const outerRingStyle = useAnimatedStyle(() =>
    reducedMotion
      ? { opacity: intro.value, transform: [{ scale: 1 }] }
      : {
          opacity: intro.value * (1 - outerWave.value),
          transform: [{ scale: 0.86 + outerWave.value * 0.24 }],
        },
  );

  const innerRingStyle = useAnimatedStyle(() =>
    reducedMotion
      ? { opacity: intro.value, transform: [{ scale: 1 }] }
      : {
          opacity: intro.value * (1 - innerWave.value),
          transform: [{ scale: 0.86 + innerWave.value * 0.24 }],
        },
  );

  return (
    <Animated.View
      style={[styles.root, screenStyle]}
      accessibilityRole="progressbar"
      accessibilityLabel={t("splash.accessibilityLabel")}
    >
      <StatusBar style="light" />

      {/*
        Işıma da solarak giriyor: native splash düz zemin gösterdiği için,
        lime hüzme bir anda belirirse arka plan "zıplar" ve geçiş ele verir.
      */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, glowLayerStyle]}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient
              id="splash-glow"
              cx="50%"
              cy="42%"
              rx="58%"
              ry="48%"
            >
              <Stop offset="0" stopColor={palette.lime} stopOpacity="0.12" />
              <Stop offset="0.55" stopColor={palette.lime} stopOpacity="0.03" />
              <Stop offset="1" stopColor={palette.canvas} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={palette.canvas} />
          <Rect width="100%" height="100%" fill="url(#splash-glow)" />
        </Svg>
      </Animated.View>

      <View style={styles.stage}>
        <Animated.View style={[styles.outerRing, outerRingStyle]} />
        <Animated.View style={[styles.innerRing, innerRingStyle]} />

        {/*
          İşaret hareketsiz ve giriş animasyonsuz, bilerek. Native splash
          (`splash-icon.png`) aynı işareti aynı ölçüde (100pt) ve aynı konumda
          zaten gösteriyor. Buraya giriş animasyonu ya da transform koyarsak
          işaret bir kez kaybolup yeniden belirir; kullanıcı iki ayrı ekran
          görür. Hareketsiz bırakınca native'den JS'e geçiş görünmez olur.

          Ölçüyü değiştirirsen splash görselini de yeniden üret (bkz.
          assets/logo-source/render.py), yoksa geçiş sıçrar.
        */}
        <SportnerMark size={100} />

        <Animated.View style={[styles.brandRow, glowLayerStyle]}>
          <Text style={styles.brandWord}>SPORTNER</Text>
        </Animated.View>
      </View>

      {/*
        Gecikme HOLD_MS'e bağlı: slogan 180+480 = 660 ms'de tam görünür olur,
        çıkış 1100 ms'de başlar. Gecikmeyi büyütürsen slogan daha belirirken
        ekran kapanmaya başlar.
      */}
      <Animated.View entering={enterFade(480, 180)} style={styles.footer}>
        <Text style={styles.tagline}>{t("splash.tagline")}</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: themeColors.background.primary,
  },
  // Merkez ekranın üstten %40'ında; stage kare olduğu için yarısı kadar
  // negatif marj merkezi o çizgiye oturtur.
  // İşaretin merkezi ekranın TAM ORTASINDA olmak zorunda: expo-splash-screen
  // native görseli ekran merkezine koyuyor, JS burada başka bir yere koyarsa
  // perde kalkarken işaret zıplar ve "tek ekran" izlenimi bozulur.
  // stage kare olduğu için yarısı kadar negatif marj merkezi o çizgiye oturtur.
  stage: {
    position: "absolute",
    top: "50%",
    marginTop: -132,
    alignSelf: "center",
    width: 264,
    height: 264,
    alignItems: "center",
    justifyContent: "center",
  },
  outerRing: {
    position: "absolute",
    width: 264,
    height: 264,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: `${themeColors.brand.primary}12`,
  },
  innerRing: {
    position: "absolute",
    width: 192,
    height: 192,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: `${themeColors.brand.primary}21`,
  },
  // Merkezden 160pt aşağıda: 132 (stage yarısı) + 160 - 14 (satır yarısı).
  brandRow: {
    position: "absolute",
    top: 278,
    height: 28,
    justifyContent: "center",
  },
  brandWord: {
    fontFamily: fonts.display,
    fontSize: 16,
    // Kelime artık büyük harf: negatif aralıkla harfler birbirine giriyordu.
    // Geniş aralık hem okunurluğu hem işaretin altındaki duruşu toparlıyor.
    letterSpacing: 7,
    // letterSpacing son harfin de arkasına boşluk koyuyor, bu yüzden ortalanmış
    // kelime 3,5pt sola kayık görünüyor. Soldan eşit boşluk dengeyi geri veriyor.
    paddingLeft: 7,
    color: `${themeColors.text.primary}E0`,
  },
  footer: {
    position: "absolute",
    bottom: 56,
    alignSelf: "center",
  },
  tagline: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    color: themeColors.text.primary,
    letterSpacing: 0.2,
  },
});
