import {
  edgeBackStackOptions,
  fullScreenBackStackOptions,
} from "@/constants/navigation";
import { AppProviders } from "@/contexts";
import { LanguagePreferenceProvider } from "@/contexts/language-preference-provider";
import {
  ThemePreferenceProvider,
  useThemePreference,
} from "@/contexts/theme-preference-provider";
import {
  DARK_THEME_COLORS,
  LIGHT_THEME_COLORS,
} from "@/constants/theme-palettes";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useKeyboardToolbarVisible } from "@/hooks/use-keyboard-toolbar-visible";
import {
  KeyboardProvider,
  KeyboardToolbar,
  type KeyboardToolbarProps,
  useKeyboardState,
} from "react-native-keyboard-controller";
import "react-native-reanimated";
import "../global.css";
import { configureForegroundNotifications } from "@/features/notifications/services/push-notifications-service";
import { configureMapbox } from "@/lib/mapbox";
import { AnimatedSplashScreen } from "@/components";
import { UpdateRequiredGate } from "@/features/app-release/components/update-required-gate";

export { ErrorBoundary } from "expo-router";

export const unstable_settings = {
  // Auth gate önce çalışsın; (tabs) erken mount → çift fetch'i önler.
  initialRouteName: "index",
};

SplashScreen.preventAutoHideAsync();
configureForegroundNotifications();
configureMapbox();

export default function RootLayout() {
  const [splashDone, setSplashDone] = useState(false);
  const [loaded, error] = useFonts({
    ArchivoExpanded_700Bold: require("../assets/fonts/archivo/ArchivoExpanded-Bold.ttf"),
    ArchivoExpanded_800ExtraBold: require("../assets/fonts/archivo/ArchivoExpanded-ExtraBold.ttf"),
    Archivo_500Medium: require("@expo-google-fonts/archivo/500Medium/Archivo_500Medium.ttf"),
    Archivo_700Bold: require("@expo-google-fonts/archivo/700Bold/Archivo_700Bold.ttf"),
  });

  const handleSplashFinish = useCallback(() => {
    setSplashDone(true);
  }, []);

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (!loaded) {
      return;
    }

    // Native splash bir kare GEÇ kapanıyor: JS açılış ekranı native'inkiyle
    // birebir aynı kutucuğu aynı yerde çiziyor, ama hideAsync'i hemen
    // çağırırsak JS daha boyanmadan native perde kalkabiliyor ve arada bir
    // karelik boş ekran görünüyor. Bir frame beklemek geçişi görünmez yapıyor.
    const frame = requestAnimationFrame(() => {
      void SplashScreen.hideAsync();
    });

    return () => cancelAnimationFrame(frame);
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  if (!splashDone) {
    return <AnimatedSplashScreen onFinish={handleSplashFinish} />;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  return (
    <LanguagePreferenceProvider>
      <ThemePreferenceProvider>
        <ThemedRootLayoutNav />
      </ThemePreferenceProvider>
    </LanguagePreferenceProvider>
  );
}

function ThemedRootLayoutNav() {
  const { t } = useTranslation("common");
  const keyboardToolbarVisible = useKeyboardToolbarMounted();
  const { resolvedScheme: colorScheme } = useThemePreference();
  const appColors =
    colorScheme === "dark" ? DARK_THEME_COLORS : LIGHT_THEME_COLORS;
  const navigationTheme = colorScheme === "dark" ? DarkTheme : DefaultTheme;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <AppProviders>
          {/* Sürüm kapısı en dışta: eşiğin altındaki istemci hiçbir ekrana
              girmeden "Güncelle"yi görür. */}
          <UpdateRequiredGate>
            <ThemeProvider
              value={{
                ...navigationTheme,
                colors: {
                  ...navigationTheme.colors,
                  background: appColors.background.primary,
                  card: appColors.surface.primary,
                  border: appColors.border.default,
                  notification: appColors.brand.primary,
                  primary: appColors.brand.primary,
                  text: appColors.text.primary,
                },
              }}
            >
              <Stack screenOptions={fullScreenBackStackOptions}>
                <Stack.Screen name="index" />
                <Stack.Screen name="(first-launch)" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(verify-email)" />
                <Stack.Screen name="(onboarding)" />
                <Stack.Screen name="events" options={edgeBackStackOptions} />
                <Stack.Screen name="users/[id]" />
                <Stack.Screen name="albums" />
                <Stack.Screen name="report" />
                <Stack.Screen name="help" />
              </Stack>
              {keyboardToolbarVisible ? (
                <KeyboardToolbar
                  doneText={t("close")}
                  theme={keyboardToolbarTheme}
                />
              ) : null}
            </ThemeProvider>
          </UpdateRequiredGate>
        </AppProviders>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Sohbetten geri dönülürken klavye hâlâ kapanıyor olur. Araç çubuğu tam o anda
 * mount edilirse klavye animasyonunu kaçırıp açık-klavye konumunda ekranın
 * ortasında asılı kalıyor. Bu yüzden izinli bir ekrana geçince klavye
 * kapanmadan mount etmiyoruz; bir kez mount olduktan sonra da açık kalıyor.
 */
function useKeyboardToolbarMounted() {
  const allowed = useKeyboardToolbarVisible();
  const keyboardVisible = useKeyboardState((state) => state.isVisible);
  const [mounted, setMounted] = useState(allowed && !keyboardVisible);

  useEffect(() => {
    if (!allowed) {
      setMounted(false);
    } else if (!keyboardVisible) {
      setMounted(true);
    }
  }, [allowed, keyboardVisible]);

  return allowed && mounted;
}

const keyboardToolbarTheme: KeyboardToolbarProps["theme"] = {
  light: {
    primary: LIGHT_THEME_COLORS.text.primary,
    disabled: LIGHT_THEME_COLORS.text.tertiary,
    background: LIGHT_THEME_COLORS.background.secondary,
    ripple: LIGHT_THEME_COLORS.border.strong,
  },
  dark: {
    primary: DARK_THEME_COLORS.text.primary,
    disabled: DARK_THEME_COLORS.text.tertiary,
    background: DARK_THEME_COLORS.surface.secondary,
    ripple: DARK_THEME_COLORS.border.strong,
  },
};
