import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Share, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import ViewShot, { captureRef } from "react-native-view-shot";
import { useTranslation } from "react-i18next";

import { AppText as Text, BottomSheet } from "@/components";
import { brandColors, palette, themeColors } from "@/constants/theme";
import { useToast } from "@/contexts";
import type { EventDetail } from "@/features/events/types";
import { eventShareUrl } from "@/features/events/event-links";
import { shareImage, type ImageShareTarget } from "@/lib/share/share-image";
import type { IconName } from "@/types/components";
import { EventShareArtwork } from "./event-share-artwork";

const ARTWORK_W = 360;
const ARTWORK_H = 640;
const PREVIEW_SCALE = 0.34;

export function EventShareSheet({
  visible,
  event,
  onClose,
}: {
  visible: boolean;
  event: EventDetail;
  onClose: () => void;
}) {
  const { t } = useTranslation("eventDetail");
  const artworkRef = useRef<View>(null);
  const [busy, setBusy] = useState<ImageShareTarget | "link" | null>(null);
  const { showToast } = useToast();
  const eventUrl = eventShareUrl(event.id);

  useEffect(() => {
    if (!visible) {
      setBusy(null);
    }
  }, [visible]);

  const shareArtwork = async (target: ImageShareTarget) => {
    if (busy) return;
    setBusy(target);
    try {
      const uri = await captureRef(artworkRef, {
        format: "png",
        quality: 1,
        result: "tmpfile",
        width: 1080,
        height: 1920,
      });
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      // Hedeften bağımsız: bu başlık yalnızca sistem paylaşım sayfasında
      // ("Diğer" ve yedek yol) görünüyor, Instagram'a özel olamaz.
      await shareImage(
        uri,
        target,
        t("share.imageDialogTitle"),
        t("share.shareMessage", { title: event.title, url: eventUrl }),
      );
    } catch (error) {
      showToast({
        type: "error",
        title: t("share.failedTitle"),
        description:
          error instanceof Error && error.message === "unavailable"
            ? t("share.unavailable")
            : t("share.tryAgainGeneric"),
      });
    } finally {
      setBusy(null);
    }
  };

  const shareLink = async () => {
    if (busy) return;
    setBusy("link");
    try {
      await Share.share({
        title: event.title,
        message: t("share.shareMessage", { title: event.title, url: eventUrl }),
        url: eventUrl,
      });
    } catch (error) {
      showToast({
        type: "error",
        title: t("share.linkFailedTitle"),
        description:
          error instanceof Error ? error.message : t("share.tryAgainGeneric"),
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t("share.title")}
      subtitle={t("share.subtitle")}
    >
      <View className="gap-4">
        <View
          pointerEvents="none"
          style={{
            alignSelf: "center",
            width: ARTWORK_W * PREVIEW_SCALE,
            height: ARTWORK_H * PREVIEW_SCALE,
            overflow: "hidden",
            borderRadius: 18,
          }}
        >
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              marginLeft: -(ARTWORK_W * (1 - PREVIEW_SCALE)) / 2,
              marginTop: -(ARTWORK_H * (1 - PREVIEW_SCALE)) / 2,
              transform: [{ scale: PREVIEW_SCALE }],
            }}
          >
            <EventShareArtwork event={event} eventUrl={eventUrl} />
          </View>
        </View>

        <View className="gap-2">
          <Text className="px-1 font-body-bold text-caption text-text-secondary">
            {t("share.shareTo")}
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <ShareTargetButton
              icon="instagram"
              brand="instagram"
              label={t("share.targets.instagramStory")}
              busy={busy === "instagramStory"}
              disabled={busy != null}
              onPress={() => void shareArtwork("instagramStory")}
            />
            <ShareTargetButton
              icon="whatsapp"
              brand="whatsapp"
              label={t("share.targets.whatsapp")}
              busy={busy === "whatsapp"}
              disabled={busy != null}
              onPress={() => void shareArtwork("whatsapp")}
            />
            <ShareTargetButton
              icon="arrow-up-from-bracket"
              label={t("share.targets.other")}
              busy={busy === "other"}
              disabled={busy != null}
              onPress={() => void shareArtwork("other")}
            />
          </View>
        </View>

        <ShareOption
          icon="link"
          title={t("share.linkOption")}
          description={t("share.linkOptionDescription")}
          loading={busy === "link"}
          disabled={busy != null}
          onPress={() => void shareLink()}
        />
      </View>

      <View pointerEvents="none" className="absolute -left-[5000px] top-0">
        <ViewShot ref={artworkRef} options={{ format: "png", quality: 1 }}>
          <EventShareArtwork event={event} eventUrl={eventUrl} />
        </ViewShot>
      </View>
    </BottomSheet>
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
        <LinearGradient id="event-share-ig" x1="0" y1="1" x2="1" y2="0">
          {stops.map((color, index) => (
            <Stop
              key={color}
              offset={index / (stops.length - 1)}
              stopColor={color}
            />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#event-share-ig)" />
    </Svg>
  );
}

function ShareOption({
  icon,
  title,
  description,
  loading,
  disabled,
  onPress,
}: {
  icon: "link";
  title: string;
  description: string;
  loading: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation("eventDetail");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center gap-3 rounded-[22px] border border-border-default bg-surface-primary px-4 py-3.5 ${disabled ? "opacity-50" : ""}`}
    >
      <View className="h-11 w-11 items-center justify-center rounded-full bg-brand-primary/10">
        <FontAwesome6
          name={loading ? "spinner" : icon}
          size={17}
          color={themeColors.brand.primary}
        />
      </View>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="font-body-bold text-body text-text-primary">
          {loading ? t("share.preparing") : title}
        </Text>
        <Text className="font-body text-caption text-text-tertiary">
          {description}
        </Text>
      </View>
      <FontAwesome6
        name="chevron-right"
        size={11}
        color={themeColors.text.tertiary}
      />
    </Pressable>
  );
}
