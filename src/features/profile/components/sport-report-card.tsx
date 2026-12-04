import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Image, Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, {
  Defs,
  LinearGradient,
  Line,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import ViewShot, { captureRef } from "react-native-view-shot";

import { AppText as Text } from "@/components";
import { shareImage, type ImageShareTarget } from "@/lib/share/share-image";
import { brandColors, fonts, palette, themeColors } from "@/constants/theme";
import { useToast } from "@/contexts";
import {
  getSportReportCard,
  getStreak,
} from "@/features/profile/services/profile-service";
import type { IconName } from "@/types/components";
import type { SportReportCard as SportReportCardData } from "@/features/profile/types";

const LOGO = require("../../../../assets/images/icon.png");

type SportReportCardProps = {
  userId: string;
  /** Poster ve paylaşım görselinde görünen ad. */
  name: string;
  /** Kendi profilinde boş karne bir davet olarak görünüyor ve paylaşılabiliyor; başkasında gizli. */
  isOwnProfile?: boolean;
  /** Posterdeki portre. Yoksa baş harflerle yedek gösterilir. */
  photoUrl?: string | null;
};

/**
 * Yılın spor karnesi: yoklamada "geldi" işaretlenen etkinliklerden hesaplanıyor.
 * Profilin en üstünde poster olarak duruyor; kendi profilinde hikâye
 * görseli (1080×1920) olarak paylaşılabiliyor.
 */
export function SportReportCard({
  userId,
  name,
  isOwnProfile = false,
  photoUrl,
}: SportReportCardProps) {
  const { t } = useTranslation("profile");
  const { showToast } = useToast();
  const storyRef = useRef<View>(null);
  const [card, setCard] = useState<SportReportCardData | null>(null);
  const [streakWeeks, setStreakWeeks] = useState(0);
  const [sharing, setSharing] = useState<ImageShareTarget | null>(null);

  useFocusEffect(
    useCallback(() => {
      void getSportReportCard(userId)
        .then(setCard)
        .catch(() => undefined);
      void getStreak(userId)
        .then((streak) => setStreakWeeks(streak?.currentStreak ?? 0))
        .catch(() => undefined);
    }, [userId]),
  );

  if (!card || (card.eventsPlayed === 0 && !isOwnProfile)) {
    return null;
  }

  if (card.eventsPlayed === 0) {
    return (
      <View className="flex-row items-center gap-3 rounded-[22px] border border-dashed border-border-default p-4">
        <FontAwesome6
          name="chart-simple"
          size={16}
          color={themeColors.brand.primary}
        />
        <View className="flex-1 gap-0.5">
          <Text className="font-body-bold text-body-sm text-text-primary">
            {t("reportCard.title", { year: card.year })}
          </Text>
          <Text className="text-caption text-text-secondary">
            {t("reportCard.empty")}
          </Text>
        </View>
      </View>
    );
  }

  const share = async (target: ImageShareTarget) => {
    if (sharing) return;
    setSharing(target);
    try {
      const uri = await captureRef(storyRef, {
        format: "png",
        quality: 1,
        result: "tmpfile",
        width: 1080,
        height: 1920,
      });
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await shareImage(
        uri,
        target,
        t("reportCard.share"),
        t("reportCard.shareMessage", { year: card.year }),
      );
    } catch (error) {
      showToast({
        type: "error",
        title: t("reportCard.shareFailed"),
        description:
          error instanceof Error && error.message === "unavailable"
            ? t("reportCard.shareUnavailable")
            : undefined,
      });
    } finally {
      setSharing(null);
    }
  };

  return (
    <Animated.View entering={FadeInDown.duration(420)}>
      <ReportPoster
        card={card}
        name={name}
        streakWeeks={streakWeeks}
        photoUrl={photoUrl}
        animated
      />

      {isOwnProfile ? (
        <View className="mt-4 gap-2">
          <Text className="px-1 font-body-bold text-caption text-text-secondary">
            {t("reportCard.shareTo")}
          </Text>
          <View className="flex-row gap-2">
            <ShareTargetButton
              icon="instagram"
              brand="instagram"
              label={t("reportCard.targets.instagramStory")}
              busy={sharing === "instagramStory"}
              disabled={sharing != null}
              onPress={() => void share("instagramStory")}
            />
            <ShareTargetButton
              icon="whatsapp"
              brand="whatsapp"
              label={t("reportCard.targets.whatsapp")}
              busy={sharing === "whatsapp"}
              disabled={sharing != null}
              onPress={() => void share("whatsapp")}
            />
            <ShareTargetButton
              icon="arrow-up-from-bracket"
              label={t("reportCard.targets.other")}
              busy={sharing === "other"}
              disabled={sharing != null}
              onPress={() => void share("other")}
            />
          </View>
        </View>
      ) : null}

      {isOwnProfile ? (
        <View pointerEvents="none" className="absolute -left-[5000px] top-0">
          <ViewShot ref={storyRef} options={{ format: "png" }}>
            <ReportPoster
              card={card}
              name={name}
              streakWeeks={streakWeeks}
              photoUrl={photoUrl}
              story
            />
          </ViewShot>
        </View>
      ) : null}
    </Animated.View>
  );
}

function ShareTargetButton({
  icon,
  brand,
  label,
  busy,
  disabled,
  onPress,
}: {
  icon: IconName;
  /** Marka rengiyle dolu ikon rozeti; yoksa nötr. */
  brand?: "instagram" | "whatsapp";
  label: string;
  busy: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy }}
      disabled={disabled}
      onPress={onPress}
      className="flex-1 items-center gap-2 rounded-2xl border border-border-default bg-surface-primary px-2 py-3.5 active:bg-surface-secondary"
      style={{ opacity: disabled && !busy ? 0.5 : 1 }}
    >
      <View
        className="h-10 w-10 items-center justify-center overflow-hidden rounded-xl"
        style={{
          backgroundColor:
            brand === "whatsapp"
              ? brandColors.whatsapp
              : brand
                ? undefined
                : themeColors.surface.secondary,
        }}
      >
        {brand === "instagram" ? <InstagramGradient /> : null}
        {busy ? (
          <ActivityIndicator
            size="small"
            color={brand ? palette.white : themeColors.text.primary}
          />
        ) : (
          <FontAwesome6
            name={icon}
            size={20}
            color={brand ? palette.white : themeColors.text.primary}
          />
        )}
      </View>
      <Text
        numberOfLines={1}
        className="font-body-bold text-caption text-text-primary"
      >
        {label}
      </Text>
    </Pressable>
  );
}

function InstagramGradient() {
  const stops = brandColors.instagramGradient;
  return (
    <Svg style={{ position: "absolute", inset: 0 }} width="100%" height="100%">
      <Defs>
        <LinearGradient id="ig" x1="0" y1="1" x2="1" y2="0">
          {stops.map((color, index) => (
            <Stop
              key={color}
              offset={index / (stops.length - 1)}
              stopColor={color}
            />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#ig)" />
    </Svg>
  );
}

/** Sayıyı 0'dan hedefe ease-out ile saydırır. */
export function useCountUp(target: number, enabled: boolean, decimals = 0) {
  const [value, setValue] = useState(enabled ? 0 : target);

  useEffect(() => {
    if (!enabled) {
      setValue(target);
      return;
    }
    const duration = 1100;
    const start = Date.now();
    let frame = 0;
    const tick = () => {
      const progress = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, enabled]);

  const factor = Math.pow(10, decimals);
  return String(Math.round(value * factor) / factor);
}

/**
 * Hem profildeki kartın hem de paylaşılan hikâye görselinin tasarımı ("kolaj").
 * Sabit 360×640 çizilir; kart varyantı profil genişliğine ölçeklenir.
 * Paylaşılan görsel temadan bağımsız olmalı, bu yüzden sabit palet tonları.
 */
const POSTER_W = 360;
const POSTER_H = 640;

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = Array.from(parts[0])[0] ?? "";
  const last =
    parts.length > 1 ? (Array.from(parts[parts.length - 1])[0] ?? "") : "";
  return `${first}${last}`.toLocaleUpperCase().slice(0, 2);
}

function ReportPoster({
  card,
  name,
  streakWeeks,
  photoUrl,
  animated = false,
  story = false,
}: {
  card: SportReportCardData;
  name: string;
  streakWeeks: number;
  photoUrl?: string | null;
  animated?: boolean;
  story?: boolean;
}) {
  const { t } = useTranslation("profile");
  const [width, setWidth] = useState<number | null>(null);
  const hours = Math.round((card.minutesPlayed / 60) * 10) / 10;
  const events = useCountUp(card.eventsPlayed, animated);
  const hoursText = useCountUp(hours, animated, 1);
  const teammates = useCountUp(card.teammatesCount, animated);
  const sports = useCountUp(card.sportsCount, animated);

  const safeTop = story ? 26 : 0;
  const safeBottom = story ? 44 : 0;

  const badgeShadow = {
    shadowColor: palette.canvas,
    shadowOpacity: 0.45,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  } as const;

  const tilts = ["-3deg", "2deg", "-2deg"];
  const stats = [
    { value: teammates, label: t("reportCard.teammates") },
    { value: sports, label: t("reportCard.sports") },
    {
      value: card.totalReviews > 0 ? card.averageRating.toFixed(1) : "—",
      label: t("reportCard.rating"),
    },
  ];

  const poster = (
    <View
      style={{
        width: POSTER_W,
        height: POSTER_H,
        overflow: "hidden",
        position: "relative",
        backgroundColor: palette.surface,
        borderRadius: story ? 0 : 26,
      }}
    >
      <Svg
        width="100%"
        height="100%"
        pointerEvents="none"
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <Polygon points="0,0 360,0 360,250 0,365" fill={palette.lime} />
      </Svg>

      {/* Alt yarının zemini: yıl filigranı. Diğer katmanlardan önce çizilir. */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: 20,
          right: 20,
          bottom: 168 + safeBottom,
          opacity: 0.11,
        }}
      >
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: 76,
            lineHeight: 76,
            letterSpacing: 14,
            color: palette.lime,
          }}
        >
          {card.year}
        </Text>
      </View>

      {/*
        Üst blok (bu başlık, yıl, fotoğraf, isim, hero rozeti, saat kartı ve
        spor rozetleri) 20 piksel yukarı alındı. Başlığın üstünde kullanılmayan
        bir bant vardı; istatistik kartı ve imza satırı yerinde kaldığı için
        bu kayma doğrudan rozet satırına açıklık olarak geçiyor ve iki sıralık
        rozet artık kartın arkasına girmiyor. Instagram'ın üst düğmeleriyle
        çakışmamak için safeTop payı korunuyor.
      */}
      <View style={{ position: "absolute", left: 22, top: 54 + safeTop }}>
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: 10,
            letterSpacing: 2.6,
            color: palette.canvas,
          }}
        >
          {t("reportCard.kickerShort")}
        </Text>
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: 30,
            lineHeight: 34,
            letterSpacing: -1.2,
            color: palette.canvas,
            marginTop: 3,
          }}
        >
          {card.year}
        </Text>
      </View>

      <View
        style={[
          {
            position: "absolute",
            left: 22,
            top: 108 + safeTop,
            width: 156,
            height: 196,
            transform: [{ rotate: "-5deg" }],
            backgroundColor: palette.canvas,
            borderWidth: 6,
            borderColor: palette.ink,
            overflow: "hidden",
          },
          badgeShadow,
        ]}
      >
        {photoUrl ? (
          <Image
            source={{ uri: photoUrl }}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: palette.surfaceRaised,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.display,
                fontSize: 54,
                color: palette.lime,
              }}
            >
              {initialsOf(name)}
            </Text>
          </View>
        )}
      </View>

      <View
        style={{
          position: "absolute",
          left: 31,
          top: 280 + safeTop,
          // Sınır olmadan uzun ad üç nokta almaz, posterin kenarından kesilir.
          maxWidth: 200,
          transform: [{ rotate: "-5deg" }],
          backgroundColor: palette.canvas,
          borderRadius: 999,
          paddingVertical: 6,
          paddingHorizontal: 12,
        }}
      >
        <Text
          numberOfLines={1}
          style={{
            fontFamily: fonts.display,
            fontSize: 12,
            color: palette.ink,
          }}
        >
          {name}
        </Text>
      </View>

      <View
        style={[
          {
            position: "absolute",
            right: 19,
            top: 128 + safeTop,
            width: 127,
            backgroundColor: palette.canvas,
            borderRadius: 19,
            paddingTop: 11,
            paddingHorizontal: 14,
            paddingBottom: 13,
          },
          badgeShadow,
        ]}
      >
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: 62,
            // Punto'dan küçük lineHeight rakamın üstünü kırpıyordu.
            lineHeight: 66,
            letterSpacing: -3.4,
            color: palette.lime,
          }}
        >
          {events}
        </Text>
        <Text
          style={{
            fontFamily: fonts.displaySemiBold,
            fontSize: 12,
            color: palette.ink,
            marginTop: 7,
          }}
        >
          {t("reportCard.heroShort")}
        </Text>
      </View>

      <View
        style={{
          position: "absolute",
          right: 26,
          top: 275 + safeTop,
          transform: [{ rotate: "-7deg" }],
          backgroundColor: palette.ink,
          borderRadius: 12,
          paddingVertical: 9,
          paddingHorizontal: 13,
        }}
      >
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: 22,
            lineHeight: 26,
            letterSpacing: -0.9,
            color: palette.canvas,
          }}
        >
          {hoursText}
        </Text>
        <Text
          style={{
            fontFamily: fonts.body,
            fontSize: 10,
            color: palette.canvas,
            opacity: 0.62,
            marginTop: 2,
          }}
        >
          {t("reportCard.hoursOnField")}
        </Text>
      </View>

      <View
        style={{
          position: "absolute",
          left: 20,
          right: 20,
          top: 342 + safeTop,
          flexDirection: "row",
          // İki sıraya izin veriliyor ve rozetler DARALMIYOR: daraltmak spor
          // adını "Runni…" diye kesiyordu. En fazla 4 rozet var (3 spor + seri)
          // ve en geniş adlarda bile sıraya ikişer tanesi sığdığı için blok
          // hiçbir koşulda 2 sırayı aşmıyor.
          //
          // Bu blok da altındaki istatistik kartı da mutlak konumlu, yani
          // itişmiyorlar: taşan sıra doğrudan kartın arkasına girer. O yüzden
          // iki sıralık yer burada açılıyor — dikey dolgu ve sıra arası boşluk
          // kısıldı, istatistik kartı da biraz aşağı alındı (bkz. `bottom`).
          // Rozetler yıl filigranının üstüne oturuyor; filigran arka plan
          // katmanı olduğu için bu kasıtlı, boş duran bandı da dolduruyor.
          flexWrap: "wrap",
          columnGap: 8,
          rowGap: 6,
          alignItems: "flex-start",
        }}
      >
        {card.topSports.slice(0, 3).map((sport, index) => (
          <View
            key={sport.slug}
            style={{
              flexShrink: 0,
              borderRadius: 999,
              paddingVertical: 6,
              paddingHorizontal: 12,
              backgroundColor:
                index === 0 ? palette.lime : palette.surfaceRaised,
              transform: [{ rotate: tilts[index] ?? "0deg" }],
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.display,
                fontSize: 12,
                color: index === 0 ? palette.canvas : palette.ink,
              }}
            >
              {`${sport.name} · ${sport.eventsPlayed}`}
            </Text>
          </View>
        ))}
        {streakWeeks > 0 ? (
          <View
            style={{
              flexShrink: 0,
              borderRadius: 999,
              paddingVertical: 6,
              paddingHorizontal: 12,
              backgroundColor: palette.ink,
              transform: [{ rotate: "3deg" }],
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.display,
                fontSize: 12,
                color: palette.canvas,
              }}
            >
              {t("streak.badge", { count: streakWeeks })}
            </Text>
          </View>
        ) : null}
      </View>

      <View
        style={{
          position: "absolute",
          left: 20,
          right: 20,
          // Rozet satırı iki sıraya çıkabildiği için kart 6 piksel aşağıda:
          // yukarısı mutlak konumlu ve itişmediğinden yer burada açılıyor.
          bottom: 60 + safeBottom,
          backgroundColor: palette.canvas,
          borderWidth: 1,
          borderColor: palette.line,
          borderRadius: 17,
          paddingVertical: 15,
          paddingHorizontal: 17,
          flexDirection: "row",
          gap: 8,
        }}
      >
        {stats.map((stat) => (
          <View key={stat.label} style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: fonts.display,
                fontSize: 22,
                lineHeight: 26,
                letterSpacing: -0.85,
                color: palette.ink,
              }}
            >
              {stat.value}
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.body,
                fontSize: 10,
                color: palette.inkMuted,
                marginTop: 3,
              }}
            >
              {stat.label}
            </Text>
          </View>
        ))}
      </View>

      <View
        style={{
          position: "absolute",
          left: 20,
          right: 20,
          bottom: 22 + safeBottom,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
          <Image
            source={LOGO}
            style={{ width: 19, height: 19, borderRadius: 5 }}
          />
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 12,
              letterSpacing: 1.3,
              color: palette.lime,
            }}
          >
            SPORTNER
          </Text>
        </View>
        <Text
          style={{
            fontFamily: fonts.displaySemiBold,
            fontSize: 11,
            color: palette.inkMuted,
          }}
        >
          {t("reportCard.attendanceShort", {
            rate: Math.round(card.attendanceRate),
          })}
        </Text>
      </View>
    </View>
  );

  if (story) return poster;

  const scale = width != null ? width / POSTER_W : 1;
  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{
        width: "100%",
        height: width != null ? POSTER_H * scale : undefined,
        overflow: "hidden",
        borderRadius: 26,
      }}
    >
      {width != null ? (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            marginLeft: -(POSTER_W * (1 - scale)) / 2,
            marginTop: -(POSTER_H * (1 - scale)) / 2,
            transform: [{ scale }],
          }}
        >
          {poster}
        </View>
      ) : null}
    </View>
  );
}

/** Köşede lime parıltı ve çapraz çizgiler: posterin "hareketli" dokusu. */
export function PosterBackdrop() {
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="report-glow" cx="100%" cy="0%" r="75%">
            <Stop offset="0" stopColor={palette.lime} stopOpacity={0.32} />
            <Stop offset="1" stopColor={palette.lime} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#report-glow)" />
        {[0, 1, 2, 3].map((i) => (
          <Line
            key={i}
            x1={`${62 + i * 10}%`}
            y1="0%"
            x2={`${102 + i * 10}%`}
            y2="38%"
            stroke={palette.lime}
            strokeOpacity={0.12}
            strokeWidth={10}
          />
        ))}
      </Svg>
    </View>
  );
}
