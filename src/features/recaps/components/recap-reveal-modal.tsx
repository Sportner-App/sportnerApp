import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText as Text } from "@/components";
import { STORAGE_KEYS } from "@/constants/storage-keys";
import { fonts, palette } from "@/constants/theme";
import { useAppTour, useAuth } from "@/contexts";
import {
  PosterBackdrop,
  useCountUp,
} from "@/features/profile/components/sport-report-card";
import { useProfile } from "@/features/profile/hooks/use-profile";
import {
  currentIstanbulMonth,
  formatRecapMonth,
  formatWeekday,
  istanbulDayOfMonth,
  RECAP_READY_DAY,
  shiftMonth,
  yearlyRevealYear,
} from "@/features/recaps/format";
import {
  getMonthlyRecap,
  getYearlyRecap,
} from "@/features/recaps/services/recaps-service";
import type {
  MonthlyRecapPartner,
  MonthlyRecapSport,
} from "@/features/recaps/types";
import { PosterStatStrip } from "@/features/recaps/components/poster-parts";
import { Polaroid } from "@/features/recaps/components/recap-poster";
import { sportIconForSlug } from "@/features/sports/sports";
import { claimPromptSlot } from "@/lib/prompt-slot";

/** Modalda gösterilen özet; aylık ve yıllık aynı kalıba indiriliyor. */
type Reveal = {
  kind: "month" | "year";
  kicker: string;
  eventsPlayed: number;
  minutesPlayed: number;
  topSport: MonthlyRecapSport | undefined;
  topPartner: MonthlyRecapPartner | null | undefined;
  topDistrict: string | null;
  busiestWeekday: number | null;
  teammatesCount: number;
  open: () => void;
};

/**
 * Wrapped tarzı açılış: özet hazır olduktan sonra uygulama ilk açıldığında
 * bir kez tam ekran çıkar. Yıllık özet (15 Aralık–31 Ocak) önceliklidir; o
 * dönem dışında ya da yıllık görüldüyse geçen ayın özeti (ayın 3'ünden sonra).
 * Görülen ay/yıl cihazda tutulur; özet yoksa (2'den az etkinlik) hiç çıkmaz.
 * Uygulama turu açıkken beklenir, iki katman üst üste binmesin.
 */
export function RecapRevealModal() {
  const { t } = useTranslation("recap");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const { isVisible: isTourVisible } = useAppTour();
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || isTourVisible) {
      return;
    }
    let cancelled = false;
    const show = (value: Reveal) => {
      if (cancelled) return;
      setReveal(value);
      setVisible(true);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    void (async () => {
      try {
        const year = yearlyRevealYear();
        if (year !== null) {
          const seenYear = await AsyncStorage.getItem(STORAGE_KEYS.seenYearlyRecapReveal);
          if (seenYear !== String(year)) {
            const recap = await getYearlyRecap(year);
            if (recap?.isReady) {
              await AsyncStorage.setItem(STORAGE_KEYS.seenYearlyRecapReveal, String(year));
              show({
                kind: "year",
                kicker: String(year),
                eventsPlayed: recap.eventsPlayed,
                minutesPlayed: recap.minutesPlayed,
                topSport: recap.topSports[0],
                topPartner: recap.topPartners[0],
                topDistrict: recap.topDistrict,
                busiestWeekday: recap.busiestWeekday,
                teammatesCount: recap.teammatesCount,
                open: () => router.push({ pathname: "/recap/year", params: { year: String(year) } }),
              });
              return;
            }
          }
        }

        if (istanbulDayOfMonth() < RECAP_READY_DAY) return;
        const month = shiftMonth(currentIstanbulMonth(), -1);
        const seen = await AsyncStorage.getItem(STORAGE_KEYS.seenRecapReveal);
        if (seen === month) return;
        const recap = await getMonthlyRecap(month);
        if (!recap?.isReady) return;
        await AsyncStorage.setItem(STORAGE_KEYS.seenRecapReveal, month);
        show({
          kind: "month",
          kicker: formatRecapMonth(recap.month),
          eventsPlayed: recap.eventsPlayed,
          minutesPlayed: recap.minutesPlayed,
          topSport: recap.topSports[0],
          topPartner: recap.topPartner,
          topDistrict: recap.topDistrict,
          busiestWeekday: recap.busiestWeekday,
          teammatesCount: recap.teammatesCount,
          open: () => router.push({ pathname: "/recap", params: { month: recap.month } }),
        });
      } catch {
        // Özet gelmezse sessizce geç; bir sonraki açılışta yeniden denenir.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isTourVisible, router]);

  useEffect(() => {
    if (!visible) return;
    return claimPromptSlot();
  }, [visible]);

  if (!reveal) {
    return null;
  }

  const close = () => setVisible(false);
  const open = () => {
    setVisible(false);
    reveal.open();
  };

  return (
    <Modal visible={visible} animationType="fade" statusBarTranslucent onRequestClose={close}>
      <RevealContent
        reveal={reveal}
        topInset={insets.top}
        bottomInset={insets.bottom}
        onOpen={open}
        onClose={close}
        t={t}
      />
    </Modal>
  );
}

function RevealContent({
  reveal,
  topInset,
  bottomInset,
  onOpen,
  onClose,
  t,
}: {
  reveal: Reveal;
  topInset: number;
  bottomInset: number;
  onOpen: () => void;
  onClose: () => void;
  t: ReturnType<typeof useTranslation<"recap">>["t"];
}) {
  const { height: windowHeight } = useWindowDimensions();
  const events = useCountUp(reveal.eventsPlayed, true);
  const hours =
    reveal.kind === "year"
      ? Math.round(reveal.minutesPlayed / 60)
      : Math.round((reveal.minutesPlayed / 60) * 10) / 10;
  const lead = reveal.topSport;

  const { user } = useAuth();
  const { profile } = useProfile();
  const userName = user?.fullName || user?.username || "";
  // Oturumdaki avatar güvenilir değil, profil asıl kaynak (bkz. glass-tab-bar).
  const userPhoto = profile?.avatarUrl ?? user?.avatarUrl ?? null;
  const partnerPhoto = reveal.topPartner?.profileImageUrl ?? null;
  const hasPartnerPhoto = Boolean(reveal.topPartner && partnerPhoto);
  const hasPhotos = Boolean(userPhoto) || hasPartnerPhoto;
  const partnerName = reveal.topPartner?.fullName || reveal.topPartner?.username || "";

  const badge = (
    <View
      style={{
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: palette.lime,
      }}
    >
      <Text style={{ fontFamily: fonts.display, fontSize: 26, color: palette.canvas }}>{events}</Text>
    </View>
  );

  // Modal kaydırılmıyor: iPhone SE gibi 667pt ekranda sabit 210pt'lik
  // fotoğraf alanı bloklarla birlikte ekranı aşıyor ve alttaki buton
  // kırpılıyordu. Alan ekran yüksekliğine göre kısılır, büyük ekranda 210.
  const photoAreaHeight = Math.min(210, Math.round(windowHeight * 0.26));

  const pills: { icon: string; text: string }[] = [];
  if (lead) pills.push({ icon: sportIconForSlug(lead.slug), text: lead.name });
  if (reveal.topDistrict) pills.push({ icon: "location-dot", text: reveal.topDistrict });

  const stripStats = [
    { value: String(hours), label: t("stats.hours") },
    { value: String(reveal.teammatesCount), label: t("year.stats.teammates") },
    {
      value: reveal.busiestWeekday !== null ? formatWeekday(reveal.busiestWeekday) : "—",
      label: t("highlights.weekday"),
    },
  ];

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.canvas,
        paddingTop: topInset + 16,
        paddingBottom: bottomInset + 20,
        paddingHorizontal: 28,
        justifyContent: "space-between",
      }}
    >
      <PosterBackdrop />

      <View style={{ alignItems: "flex-end" }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("reveal.later")}
          hitSlop={12}
          onPress={onClose}
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: palette.surfaceRaised,
          }}
        >
          <FontAwesome6 name="xmark" size={14} color={palette.ink} />
        </Pressable>
      </View>

      <View style={{ gap: 18 }}>
        <Animated.Text
          entering={FadeInDown.duration(500).delay(150)}
          style={{
            fontFamily: fonts.bodyBold,
            fontSize: 12,
            letterSpacing: 3,
            color: palette.lime,
          }}
        >
          {reveal.kicker.toLocaleUpperCase()}
        </Animated.Text>
        <Animated.Text
          entering={FadeInDown.duration(500).delay(300)}
          style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 36, color: palette.ink }}
        >
          {t(reveal.kind === "year" ? "year.reveal.title" : "reveal.title")}
        </Animated.Text>

        <Animated.View entering={ZoomIn.springify().delay(550)} style={{ gap: 10 }}>
          {hasPhotos ? (
            <View style={{ height: photoAreaHeight, alignItems: "center", justifyContent: "center" }}>
              {hasPartnerPhoto ? (
                <View style={{ width: "100%", height: "100%" }}>
                  <View style={{ position: "absolute", left: 14, top: 0 }}>
                    <Polaroid uri={userPhoto} name={userName} width={136} rotate="-6deg" />
                  </View>
                  <View style={{ position: "absolute", right: 14, bottom: 0 }}>
                    <Polaroid uri={partnerPhoto} name={partnerName} width={116} rotate="5deg" />
                  </View>
                  <View style={{ position: "absolute", left: "50%", top: 78, marginLeft: -32 }}>
                    {badge}
                  </View>
                </View>
              ) : (
                <View>
                  <Polaroid
                    uri={userPhoto}
                    name={userName}
                    width={150}
                    rotate="-5deg"
                  />
                  <View style={{ position: "absolute", right: -28, bottom: -10 }}>{badge}</View>
                </View>
              )}
            </View>
          ) : (
            <Text
              style={{
                fontFamily: fonts.display,
                fontSize: 128,
                lineHeight: 134,
                letterSpacing: -4,
                color: palette.lime,
              }}
            >
              {events}
            </Text>
          )}
          <Text
            style={{
              fontFamily: fonts.bodyBold,
              fontSize: 18,
              color: palette.ink,
              textAlign: hasPhotos ? "center" : "left",
            }}
          >
            {t("heroLabel", { count: reveal.eventsPlayed })}
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(450).delay(900)} style={{ gap: 12 }}>
          {pills.length > 0 ? (
            <View style={{ flexDirection: "row", gap: 10 }}>
              {pills.map((pill) => (
                <View
                  key={pill.icon}
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    borderRadius: 999,
                    paddingVertical: 10,
                    paddingHorizontal: 14,
                    backgroundColor: palette.lime,
                  }}
                >
                  <FontAwesome6 name={pill.icon} size={13} color={palette.canvas} />
                  <Text
                    numberOfLines={1}
                    style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: 14, color: palette.canvas }}
                  >
                    {pill.text}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          <PosterStatStrip stats={stripStats} compact />
        </Animated.View>
      </View>

      <Animated.View entering={FadeInDown.duration(450).delay(1500)} style={{ gap: 12 }}>
        <Pressable accessibilityRole="button" onPress={onOpen} className="active:opacity-85">
          <View
            style={{
              minHeight: 56,
              borderRadius: 999,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: palette.lime,
            }}
          >
            <Text style={{ fontFamily: fonts.display, fontSize: 16, color: palette.canvas }}>
              {t(reveal.kind === "year" ? "year.reveal.cta" : "reveal.cta")}
            </Text>
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onClose} hitSlop={8}>
          <Text
            style={{
              textAlign: "center",
              fontFamily: fonts.bodyBold,
              fontSize: 14,
              color: palette.inkMuted,
            }}
          >
            {t("reveal.later")}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
