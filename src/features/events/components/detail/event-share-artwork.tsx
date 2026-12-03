import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { Image, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { useTranslation } from "react-i18next";

import { AppText as Text } from "@/components";
import { fonts, palette } from "@/constants/theme";
import type { EventDetail } from "@/features/events/types";
import { getCurrentLocale } from "@/i18n";

const LOGO = require("../../../../../assets/images/icon.png");

/**
 * Paylaşılan etkinlik görseli ("deste"), sabit 360×640.
 *
 * Dikey bütçe birbirine bağlı, oynatma: üst imza top: 74, alt blok
 * bottom: 76. Instagram hikâyede üstteki araç çubuğu ile alttaki "Açıklama
 * ekle" ve paylaşım çubuğu bu şeritlerin üzerine biniyor, QR kod görünmez
 * oluyordu. Aradaki yerleşim (deste top 112 / height 214, başlık top 344,
 * kutucuklar top 416) bu iki sınıra sığacak şekilde hesaplandı.
 */
export function EventShareArtwork({
  event,
  eventUrl,
}: {
  event: EventDetail;
  eventUrl: string;
}) {
  const { t } = useTranslation("eventDetail");
  const locale = getCurrentLocale();
  // Paylasilan gorsel markanin kendisi: vurgu her zaman lime. Sporun kendi
  // rengi kullanilirsa her etkinlik baska renkte cikiyor ve kimlik dagiliyor;
  // cesitliligi zaten kapak fotografi veriyor.
  const accent = palette.lime;
  const eventDate = new Date(event.eventDate);
  const dayMonth = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
  }).format(eventDate);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(
    eventDate,
  );
  const time = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(eventDate);
  const capacity = event.maxParticipants
    ? `${event.participantCount} / ${event.maxParticipants}`
    : String(event.participantCount);
  // `formatAgeRange` birimi metnin içinde taşıyor ("18–35 yaş", "Tüm yaşlar").
  // Kutucukta birim zaten alt satırdaki etiket, bu yüzden burada yalnızca
  // aralığın kendisi yazılıyor.
  const minAge = event.minParticipantAge;
  const maxAge = event.maxParticipantAge;
  const ageRange =
    minAge != null && maxAge != null
      ? `${minAge}–${maxAge}`
      : minAge != null
        ? `${minAge}+`
        : maxAge != null
          ? `≤${maxAge}`
          : t("share.tileAgeAll");

  const tiles: { key: string; value: string; color: string; label: string }[] =
    [
      {
        key: "location",
        value: event.location,
        color: palette.ink,
        label: t("share.tileLocation"),
      },
      {
        key: "capacity",
        value: capacity,
        color: accent,
        label: t("share.tileParticipants"),
      },
      {
        key: "age",
        value: ageRange,
        color: palette.ink,
        label: t("share.tileAge"),
      },
    ];

  return (
    <View
      collapsable={false}
      style={{
        width: 360,
        height: 640,
        overflow: "hidden",
        position: "relative",
        backgroundColor: palette.canvas,
      }}
    >
      <Svg
        width="100%"
        height="100%"
        pointerEvents="none"
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <Defs>
          <RadialGradient id="event-glow" cx="50%" cy="31%" rx="64%" ry="26%">
            <Stop offset="0" stopColor={accent} stopOpacity={0.14} />
            <Stop offset="1" stopColor={accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#event-glow)" />
      </Svg>

      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 74,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 9,
        }}
      >
        <Image
          source={LOGO}
          style={{ width: 22, height: 22, borderRadius: 6 }}
          resizeMode="cover"
        />
        <Text
          style={{
            fontFamily: fonts.display,
            fontSize: 12,
            letterSpacing: 1.8,
            color: accent,
          }}
        >
          SPORTNER
        </Text>
      </View>

      <View
        style={{ position: "absolute", left: 0, right: 0, top: 112, height: 214 }}
      >
        <View
          style={{
            position: "absolute",
            top: 14,
            left: "50%",
            marginLeft: -84,
            width: 168,
            height: 198,
            transform: [{ translateX: 62 }, { rotate: "8deg" }],
            backgroundColor: palette.surfaceRaised,
            borderWidth: 1,
            borderColor: palette.line,
            borderRadius: 19,
          }}
        />
        <View
          style={{
            position: "absolute",
            top: 8,
            left: "50%",
            marginLeft: -84,
            width: 168,
            height: 198,
            transform: [{ translateX: -62 }, { rotate: "-8deg" }],
            backgroundColor: palette.surface,
            borderWidth: 1,
            borderColor: palette.line,
            borderRadius: 19,
          }}
        />
        <View
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            marginLeft: -91,
            width: 183,
            height: 214,
            backgroundColor: accent,
            borderRadius: 21,
            overflow: "hidden",
            flexDirection: "column",
            shadowColor: palette.canvas,
            shadowOpacity: 0.55,
            shadowRadius: 26,
            shadowOffset: { width: 0, height: 18 },
            elevation: 14,
          }}
        >
          <View
            style={{
              height: 134,
              position: "relative",
              backgroundColor: palette.surface,
              overflow: "hidden",
            }}
          >
            {event.sportCoverImageUrl ? (
              <Image
                source={{ uri: event.sportCoverImageUrl }}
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
                <FontAwesome6 name={event.sportIcon} size={46} color={accent} />
              </View>
            )}
            <View
              style={{
                position: "absolute",
                top: 10,
                left: 10,
                backgroundColor: palette.canvas,
                borderRadius: 999,
                paddingVertical: 5,
                paddingHorizontal: 9,
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: fonts.display,
                  fontSize: 10,
                  letterSpacing: 1.4,
                  color: accent,
                }}
              >
                {event.sportName.toLocaleUpperCase(locale)}
              </Text>
            </View>
          </View>
          <View
            style={{
              flex: 1,
              paddingHorizontal: 13,
              paddingTop: 10,
              paddingBottom: 12,
              justifyContent: "center",
            }}
          >
            <Text
              numberOfLines={1}
              // Ay adının uzunluğu dile göre değişiyor; sığmazsa kesilmek
              // yerine küçülsün.
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={{
                fontFamily: fonts.display,
                fontSize: 25,
                lineHeight: 27,
                letterSpacing: -1.1,
                color: palette.canvas,
              }}
            >
              {dayMonth}
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.bodyBold,
                fontSize: 11,
                color: palette.canvas,
                opacity: 0.72,
                marginTop: 3,
              }}
            >
              {`${weekday} · ${time}`}
            </Text>
          </View>
        </View>
      </View>

      <View style={{ position: "absolute", left: 22, right: 22, top: 344 }}>
        <Text
          numberOfLines={2}
          style={{
            fontFamily: fonts.display,
            fontSize: 28,
            lineHeight: 30,
            letterSpacing: -1.2,
            color: palette.ink,
            textAlign: "center",
          }}
        >
          {event.title}
        </Text>
      </View>

      <View
        style={{
          position: "absolute",
          left: 20,
          right: 20,
          top: 416,
          flexDirection: "row",
          gap: 8,
        }}
      >
        {tiles.map((tile) => (
          <View
            key={tile.key}
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: palette.line,
              borderRadius: 13,
              backgroundColor: palette.surface,
              paddingVertical: 10,
              paddingHorizontal: 9,
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.display,
                fontSize: 15,
                lineHeight: 17,
                letterSpacing: -0.4,
                color: tile.color,
              }}
            >
              {tile.value}
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.body,
                fontSize: 10,
                lineHeight: 13,
                color: palette.inkMuted,
                marginTop: 4,
              }}
            >
              {tile.label}
            </Text>
          </View>
        ))}
      </View>

      <View
        style={{
          position: "absolute",
          left: 20,
          right: 20,
          bottom: 76,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 19,
              lineHeight: 21,
              letterSpacing: -0.7,
              color: accent,
            }}
          >
            {t("share.artworkJoin")}
          </Text>
          <Text
            style={{
              fontFamily: fonts.body,
              fontSize: 11,
              lineHeight: 15,
              color: palette.inkMuted,
            }}
          >
            {t("share.artworkScanHint")}
          </Text>
        </View>
        <View
          style={{
            flexShrink: 0,
            backgroundColor: palette.ink,
            borderRadius: 13,
            padding: 8,
          }}
        >
          <QRCode
            value={eventUrl}
            size={64}
            color={palette.canvas}
            backgroundColor={palette.ink}
          />
        </View>
      </View>
    </View>
  );
}
