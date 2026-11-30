import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Pressable, View, type View as ViewType } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TAB_ITEMS } from "@/constants/tabs";
import { palette, themeColors } from "@/constants/theme";
import { useAppTour, useSession } from "@/contexts";
import { useRequireAuth } from "@/features/auth/hooks/use-require-auth";
import { getMyProfile } from "@/features/profile/services/profile-service";
import type { UserProfile } from "@/features/profile/types";
import { restoreTabBar, tabBarShrink } from "@/utils/tab-bar-scroll";
import { Avatar } from "@/components/avatar";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type HomeListViewListener = () => void;
const homeListViewListeners = new Set<HomeListViewListener>();

export function subscribeToHomeListView(listener: HomeListViewListener) {
  homeListViewListeners.add(listener);
  return () => {
    homeListViewListeners.delete(listener);
  };
}

function requestHomeListView() {
  homeListViewListeners.forEach((listener) => listener());
}

function TabButton({
  label,
  icon,
  focused,
  isAction,
  isProfile,
  avatarUrl,
  avatarName,
  onPress,
  tourTargetRef,
}: {
  label: string;
  icon: (typeof TAB_ITEMS)[number]["icon"];
  focused: boolean;
  isAction?: boolean;
  isProfile: boolean;
  avatarUrl?: string | null;
  avatarName?: string | null;
  onPress: () => void;
  tourTargetRef?: (node: ViewType | null) => void;
}) {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: (1 - glow.value) * 0.34,
    transform: [{ scale: 0.6 + glow.value * 0.65 }],
  }));

  const pressIn = () => {
    scale.value = withTiming(0.94, { duration: 90 });
    glow.value = 0;
    glow.value = withTiming(1, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
  };

  const pressOut = () => {
    scale.value = withTiming(1, { duration: 150 });
  };

  if (isAction) {
    return (
      <View
        ref={tourTargetRef}
        collapsable={false}
        className="z-10 h-full flex-1 items-center justify-center"
        style={{ overflow: "visible" }}
      >
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={onPress}
          onPressIn={pressIn}
          onPressOut={pressOut}
          style={animatedStyle}
          hitSlop={6}
          className="h-[72px] w-[72px] items-center justify-center rounded-full border border-white/30 bg-background-primary/80"
        >
          <View
            className="h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-full bg-brand-primary"
            style={{
              shadowColor: themeColors.brand.primary,
              shadowOpacity: 0.4,
              shadowRadius: 18,
              shadowOffset: { width: 0, height: 7 },
              elevation: 14,
            }}
          >
            <Animated.View
              pointerEvents="none"
              style={glowStyle}
              className="absolute h-[60px] w-[60px] rounded-full bg-white"
            />
            <FontAwesome6
              name={icon}
              size={20}
              color={themeColors.text.onPrimary}
            />
          </View>
        </AnimatedPressable>
      </View>
    );
  }

  return (
    <View ref={tourTargetRef} collapsable={false} className="h-full flex-1">
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={label}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={animatedStyle}
        className="h-full items-center justify-center px-0.5"
      >
        <View
          className={`h-11 w-11 items-center justify-center rounded-full border ${
            focused
              ? "border-white/20 bg-white/10"
              : "border-transparent bg-transparent"
          }`}
        >
          {isProfile ? (
            <Avatar
              uri={avatarUrl}
              name={avatarName}
              size={32}
              borderWidth={focused ? 2 : 1}
              borderColor={
                focused ? themeColors.brand.primary : themeColors.text.secondary
              }
              previewable={false}
            />
          ) : (
            <FontAwesome6
              name={icon}
              size={20}
              color={
                focused ? themeColors.brand.primary : themeColors.text.secondary
              }
            />
          )}
        </View>
      </AnimatedPressable>
    </View>
  );
}

export function GlassTabBar({ state, navigation }: BottomTabBarProps) {
  // Sekme hangi yolla değişirse değişsin (dokunma, deep link, bildirim)
  // yeni sekmeye küçük bar'la girilmesin.
  useEffect(() => {
    restoreTabBar();
  }, [state.index]);

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const { registerTarget } = useAppTour();
  const { isAuthenticated, requireAuth } = useRequireAuth();
  const { t } = useTranslation("tabs");

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      setProfile(null);
      return;
    }
    void getMyProfile()
      .then((next) => {
        if (active) setProfile(next);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isAuthenticated, state.index]);

  const avatarUrl = profile?.avatarUrl ?? user?.avatarUrl;
  const avatarName = profile?.fullName ?? user?.fullName ?? user?.username;

  // Scroll sırasında küçül, durunca eski boyuta dön. Ölçeği alt kenara
  // sabitliyoruz ki bar aşağıda kalsın, ortadan büzülmesin.
  const shrinkStyle = useAnimatedStyle(() => ({
    opacity: 1 - tabBarShrink.value * 0.2,
    transform: [
      { scale: 1 - tabBarShrink.value * 0.14 },
      { translateY: tabBarShrink.value * 8 },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="box-none"
      className="absolute bottom-0 left-0 right-0 px-7"
      style={[{ paddingBottom: Math.max(insets.bottom, 9) }, shrinkStyle]}
    >
      <View
        className="h-16 rounded-[30px] border border-white/30"
        style={{
          backgroundColor: "rgba(6, 17, 26, 0)",
          overflow: "visible",
          shadowColor: palette.black,
          shadowOpacity: 0.3,
          shadowRadius: 24,
          shadowOffset: { width: 0, height: 10 },
          elevation: 12,
        }}
      >
        <View
          pointerEvents="none"
          className="absolute inset-0 overflow-hidden rounded-[29px]"
        >
          <BlurView
            intensity={Platform.OS === "ios" ? 26 : 18}
            tint={
              Platform.OS === "ios" ? "systemUltraThinMaterialDark" : "dark"
            }
            experimentalBlurMethod={
              Platform.OS === "android" ? "dimezisBlurView" : undefined
            }
            style={{ flex: 1 }}
          >
            <View className="absolute inset-0 bg-background-primary/5" />
            <View className="absolute inset-x-5 top-0 h-px bg-white/50" />
            <View className="absolute inset-x-8 bottom-0 h-px bg-white/10" />
          </BlurView>
        </View>

        <View className="h-16 flex-row items-center px-1.5">
          {TAB_ITEMS.map((item) => {
            const routeIndex = state.routes.findIndex(
              (route) => route.name === item.key,
            );
            const focused = !item.isAction && routeIndex === state.index;

            return (
              <TabButton
                key={item.key}
                label={t(item.labelKey)}
                icon={item.icon}
                focused={focused}
                isAction={item.isAction}
                isProfile={item.key === "profile"}
                avatarUrl={item.key === "profile" ? avatarUrl : undefined}
                avatarName={item.key === "profile" ? avatarName : undefined}
                tourTargetRef={
                  item.isAction
                    ? registerTarget("create")
                    : item.key === "discover"
                      ? registerTarget("discover")
                      : undefined
                }
                onPress={() => {
                  if (item.isAction) {
                    if (!requireAuth(t("requireAuth.create"))) return;
                    router.push("/events/create");
                    return;
                  }

                  if (
                    (item.key === "activity" || item.key === "profile") &&
                    !requireAuth(
                      t(
                        item.key === "activity"
                          ? "requireAuth.activity"
                          : "requireAuth.profile",
                      ),
                    )
                  )
                    return;

                  if (item.key === "index") {
                    requestHomeListView();
                  }

                  const route = state.routes[routeIndex];
                  if (!route) {
                    return;
                  }

                  const event = navigation.emit({
                    type: "tabPress",
                    target: route.key,
                    canPreventDefault: true,
                  });

                  if (!focused && !event.defaultPrevented) {
                    navigation.navigate(route.name, route.params);
                  }
                }}
              />
            );
          })}
        </View>
      </View>
    </Animated.View>
  );
}
