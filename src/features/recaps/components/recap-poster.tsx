import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Image, View } from "react-native";

import { AppText as Text, Avatar } from "@/components";
import { fonts, palette } from "@/constants/theme";
import { useCountUp } from "@/features/profile/components/sport-report-card";
import {
  PosterBrand,
  PosterGlow,
  PosterStatStrip,
} from "@/features/recaps/components/poster-parts";
import { formatRecapMonth, formatWeekday } from "@/features/recaps/format";
import type { MonthlyRecap } from "@/features/recaps/types";
import { sportIconForSlug } from "@/features/sports/sports";
import { resolveMediaUrl } from "@/utils/media-url";

/**
 * Aylık özet posteri: ekranda ve paylaşılan hikâye görselinde (360×640 → 1080×1920)
 * aynı tasarım. Paylaşılan görsel temadan bağımsız, bu yüzden sabit palet tonları.
 */
export function RecapPoster({
  recap,
  name,
  photoUrl,
  animated = false,
  story = false,
}: {
  recap: MonthlyRecap;
  name: string;
  photoUrl: string | null;
  animated?: boolean;
  story?: boolean;
}) {
  const { t } = useTranslation("recap");
  const hours = Math.round((recap.minutesPlayed / 60) * 10) / 10;
  const events = useCountUp(recap.eventsPlayed, animated);
  const hoursText = useCountUp(hours, animated, 1);
  const sports = useCountUp(recap.sportsCount, animated);
  const teammates = useCountUp(recap.teammatesCount, animated);
  const delta = recap.eventsPlayed - recap.previousMonthEventsPlayed;
  const lead = recap.topSports[0];

  // Hikâyede en fazla iki rozet sığıyor (taç varsa taç + bir madalya).
  const visibleMedals = story
    ? recap.medals.slice(0, recap.crownDistrict ? 1 : 2)
    : recap.medals;
  // Uzun spor adı dev puntoda kartı bozar; karakter sayısına göre kademeli küçülür.
  // adjustsFontSizeToFit KULLANILMIYOR: iOS'ta lineHeight ile birlikte verilince
  // metni satır kutusuna sığdırmaya çalışıp okunamayacak kadar küçültüyor.
  // Kademeler tek başına yeterli olacak şekilde seçildi.
  const leadLength = lead?.name.length ?? 0;
  const sportFontSize =
    leadLength <= 8
      ? story
        ? 46
        : 40
      : leadLength <= 12
        ? story
          ? 36
          : 31
        : leadLength <= 17
          ? story
            ? 27
            : 24
          : story
            ? 21
            : 19;
  const gridBoxStyle = {
    flex: 1,
    gap: 6,
    borderRadius: 14,
    padding: 12,
    backgroundColor: palette.surfaceRaised,
  } as const;
  const gridKickerStyle = {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: palette.lime,
  } as const;
  const gridValueStyle = {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: palette.ink,
  } as const;

  const stats = [
    { value: hoursText, label: t("stats.hours") },
    { value: sports, label: t("stats.sports") },
    { value: teammates, label: t("stats.teammates") },
  ];

  const partnerName = recap.topPartner
    ? recap.topPartner.fullName || recap.topPartner.username
    : "";
  const hasWeekday = recap.busiestWeekday !== null;

  return (
    <View
      style={[
        {
          overflow: "hidden",
          borderRadius: story ? 0 : 26,
          backgroundColor: palette.canvas,
          padding: story ? 28 : 20,
          // Hikâyede 12pt boşluk toplamda 72pt yiyor ve sabit 640pt kutuda
          // pay bırakmıyordu; taşan blok sessizce kırpılıyor.
          gap: story ? 10 : 16,
        },
        story ? { width: 360, height: 640, justifyContent: "space-between" } : null,
      ]}
    >
      <PosterGlow />

      <View style={{ position: "absolute", top: story ? 28 : 20, right: story ? 28 : 20 }}>
        <PosterBrand />
      </View>

      <Text
        style={{
          paddingRight: 90,
          fontFamily: fonts.bodyBold,
          fontSize: 11,
          letterSpacing: 2.4,
          color: palette.lime,
        }}
      >
        {t("kicker", { month: formatRecapMonth(recap.month) }).toLocaleUpperCase()}
      </Text>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <Polaroid uri={photoUrl} name={name} width={story ? 86 : 78} rotate="-5deg" />
        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={{ fontFamily: fonts.displaySemiBold, fontSize: story ? 17 : 15, color: palette.ink }}
          >
            {name}
          </Text>
          {/*
            Delta rozeti sayının ALTINDA değil YANINDA: alta konunca bu satır
            32pt uzuyor ve hikâyenin sabit 640pt kutusunda pay kalmıyordu.
            Yanında, sayının taban çizgisine hizalı dururken satır yüksekliğini
            sayının kendisi belirliyor ve bilgi de kaybolmuyor.
          */}
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
            <Text
              style={{
                fontFamily: fonts.display,
                fontSize: story ? 64 : 58,
                lineHeight: story ? 70 : 64,
                color: palette.lime,
                letterSpacing: -3,
              }}
            >
              {events}
            </Text>
            {delta !== 0 && recap.previousMonthEventsPlayed > 0 ? (
              <View
                style={{
                  flexShrink: 1,
                  marginBottom: 10,
                  borderRadius: 999,
                  paddingVertical: 4,
                  paddingHorizontal: 10,
                  backgroundColor: palette.surfaceRaised,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: delta > 0 ? palette.lime : palette.inkMuted }}
                >
                  {t(delta > 0 ? "deltaUp" : "deltaDown", { count: Math.abs(delta) })}
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: story ? 15 : 14, color: palette.ink }}>
            {t("heroLabel", { count: recap.eventsPlayed })}
          </Text>
        </View>
      </View>

      <PosterStatStrip stats={stats} />

      {lead ? (
        <View style={{ gap: 2 }}>
          {/*
            Etkinlik sayısı kendi satırında değil kicker'ın sağında: alt alta
            üç satır kartı gereksiz uzatıyordu, hikâyenin sabit kutusunda da
            en pahalı yer burasıydı.
          */}
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
            <Text
              numberOfLines={1}
              style={{
                flex: 1,
                fontFamily: fonts.bodyBold,
                fontSize: 10,
                letterSpacing: 1.5,
                color: palette.lime,
              }}
            >
              {t("highlights.sport").toLocaleUpperCase()}
            </Text>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 11, color: palette.inkMuted }}>
              {t("highlights.sportCount", { count: lead.eventsPlayed })}
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Text
              numberOfLines={1}
              style={{
                flex: 1,
                marginLeft: -2,
                fontFamily: fonts.display,
                fontSize: sportFontSize,
                // Kutu harften kısa kalınca ad üstten ve alttan kırpılıyordu.
                lineHeight: Math.round(sportFontSize * 1.2),
                // Kartın kahramanı: semt dolu lime şeritte tam kontrastla
                // duruyor, spor adı da ona yakın ağırlıkta okunmalı. %20
                // opaklıkta filigrana dönüşüyor ve asıl bilgi siliniyordu.
                color: `${palette.lime}99`,
              }}
            >
              {lead.name}
            </Text>
            <FontAwesome6
              name={sportIconForSlug(lead.slug)}
              size={story ? 42 : 36}
              color={`${palette.lime}66`}
            />
          </View>
        </View>
      ) : null}

      {recap.topDistrict ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            borderRadius: 16,
            paddingVertical: 10,
            paddingHorizontal: 14,
            backgroundColor: palette.lime,
          }}
        >
          <FontAwesome6 name="location-dot" size={20} color={palette.canvas} />
          <View style={{ flex: 1 }}>
            <Text
              numberOfLines={1}
              style={{ fontFamily: fonts.body, fontSize: 11, color: `${palette.canvas}B3` }}
            >
              {t("highlights.district")}
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.display,
                fontSize: story ? 21 : 19,
                // Display fontunda lineHeight verilmezse harf kutusu kırpılıyor.
                lineHeight: story ? 26 : 24,
                color: palette.canvas,
              }}
            >
              {recap.topDistrict}
            </Text>
          </View>
        </View>
      ) : null}

      {recap.topPartner || hasWeekday ? (
        <View style={{ flexDirection: "row", gap: 10 }}>
          {recap.topPartner ? (
            <View style={gridBoxStyle}>
              <Text numberOfLines={1} style={gridKickerStyle}>
                {t("highlights.partnerShort")}
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                {/* Poster temadan bağımsız: Avatar'ın varsayılan renkleri temaya göre
                    değişir, açık temada paylaşılan PNG'de koyu posterin üstünde açık
                    renkli bir yama çıkardı. Bu yüzden sabit palet tonları açıkça verilir. */}
                <Avatar
                  uri={recap.topPartner.profileImageUrl}
                  // Gösterilen ad `fullName || username`; avatara yalnızca
                  // fullName verilince adı boş olan kullanıcıda baş harf de
                  // boş çıkıyordu.
                  name={partnerName}
                  size={28}
                  // Bu bir paylaşım posteri, galeri değil: dokununca fotoğraf
                  // önizleme modalı açılması istenmeyen bir etkileşim.
                  previewable={false}
                  backgroundColor={palette.surfaceRaised}
                  textColor={palette.lime}
                  borderColor={`${palette.lime}66`}
                />
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={gridValueStyle}>
                    {partnerName}
                  </Text>
                  <Text numberOfLines={1} style={{ fontFamily: fonts.body, fontSize: 11, color: palette.inkMuted }}>
                    {t("highlights.partnerCount", { count: recap.topPartner.eventsTogether })}
                  </Text>
                </View>
              </View>
            </View>
          ) : null}
          {recap.busiestWeekday !== null ? (
            <View style={gridBoxStyle}>
              <Text numberOfLines={1} style={gridKickerStyle}>
                {t("highlights.weekday")}
              </Text>
              <Text numberOfLines={1} style={gridValueStyle}>
                {formatWeekday(recap.busiestWeekday)}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/*
        Hikâye modunda rozet sayısı sınırlı: kutu sabit 640pt ve `overflow:
        hidden`, rozet satırı ise sarıyor. Üç rozet ikinci satıra düştüğünde
        kart taşıyor ve paylaşılan görselde rozetler yarıdan kırpılmış çıkıyor.
        Ekranda böyle bir sınır yok, orada kart uzayabilir.
      */}
      {visibleMedals.length > 0 || recap.crownDistrict ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {recap.crownDistrict ? (
            <Chip icon="crown" text={t("crown", { district: recap.crownDistrict })} highlight />
          ) : null}
          {visibleMedals.map((medal) => (
            <Chip key={medal.title} icon={medal.icon} text={medal.title} />
          ))}
        </View>
      ) : null}

    </View>
  );
}

function Chip({ icon, text, highlight = false }: { icon: string; text: string; highlight?: boolean }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        borderRadius: 999,
        paddingVertical: 6,
        paddingHorizontal: 11,
        backgroundColor: highlight ? palette.lime : palette.surfaceRaised,
      }}
    >
      <FontAwesome6 name={icon} size={11} color={highlight ? palette.canvas : palette.lime} />
      {/* Uzun madalya adı ikinci satıra düşüp çipi ve kartı uzatmasın. */}
      <Text
        numberOfLines={1}
        style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: highlight ? palette.canvas : palette.ink }}
      >
        {text}
      </Text>
    </View>
  );
}

/**
 * Kalın çerçeveli, döndürülmüş polaroid. Fotoğraf yoksa ya da inmezse baş harf
 * gösterilir. "Yüklenemedi" durumu URI'ye bağlı tutulur: liste/yeniden kullanımda
 * bir görselin hatası bir sonrakine sızmasın.
 */
export function Polaroid({
  uri,
  name,
  width,
  rotate,
}: {
  uri: string | null | undefined;
  name: string;
  width: number;
  rotate: string;
}) {
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const resolved = uri ? resolveMediaUrl(uri) : null;
  const showImage = Boolean(resolved) && failedUri !== resolved;

  return (
    <View
      style={{
        width,
        height: Math.round(width * 1.2),
        transform: [{ rotate }],
        backgroundColor: palette.canvas,
        borderWidth: 6,
        borderColor: palette.ink,
        overflow: "hidden",
        // Koyu zeminde gölge ancak canvas tonuyla okunur; karne kartıyla aynı.
        shadowColor: palette.canvas,
        shadowOpacity: 0.45,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 14 },
        elevation: 10,
      }}
    >
      {showImage && resolved ? (
        <Image
          source={{ uri: resolved }}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
          onError={() => setFailedUri(resolved)}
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
          {/*
            lineHeight şart: display fontunun harf kutusu varsayılan satır
            yüksekliğinden uzun, verilmeyince baş harf üstten ve alttan
            kırpılıyor. Aynı sebeple spor adında da açıkça veriliyor.
          */}
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: Math.round(width * 0.4),
              lineHeight: Math.round(width * 0.4 * 1.2),
              textAlign: "center",
              color: palette.lime,
            }}
          >
            {name.trim().charAt(0).toLocaleUpperCase()}
          </Text>
        </View>
      )}
    </View>
  );
}
