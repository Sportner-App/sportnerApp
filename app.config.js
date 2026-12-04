const appJson = require("./app.json");
const withAndroidPackageQueries = require("./plugins/withAndroidPackageQueries");

// Harita render'ı Mapbox'ta, adres arama ise sunucudaki /api/locations
// uçlarından geçiyor — uygulamanın artık hiç Google Maps anahtarı yok.

/**
 * Config değerleri koda gömülmüyor: eksik bir değişkenle build almaktansa
 * hata verip build'i durduruyoruz. Yerelde .env, EAS'te proje ortam
 * değişkenleri doldurur.
 *
 * Hata yalnızca gerçek build sırasında (EAS_BUILD) fırlatılır. `eas env:set`,
 * `eas build:list` gibi komutlar da bu dosyayı eval ettiği için, her bağlamda
 * throw etmek değişkeni eklemeyi imkânsız hale getiriyordu.
 */
const isEasBuild = process.env.EAS_BUILD === "true";

function requiredEnv(name) {
  const value = process.env[name]?.trim();

  if (!value) {
    const message =
      `${name} tanımlı değil. Yerelde .env dosyasına, EAS build'lerinde ` +
      `proje ortam değişkenlerine ekleyin.`;

    if (isEasBuild) {
      throw new Error(message);
    }

    console.warn(`[app.config] ${message}`);
  }

  return value;
}

const googleIosClientId = requiredEnv("EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID");
const googleWebClientId = requiredEnv("EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID");
const googleIosUrlScheme = requiredEnv("GOOGLE_IOS_URL_SCHEME");

module.exports = {
  expo: {
    ...appJson.expo,
    ios: {
      ...appJson.expo?.ios,
      usesAppleSignIn: true,
      bundleIdentifier:
        appJson.expo?.ios?.bundleIdentifier || "com.yagizerdenler.sportner",
    },
    android: {
      ...appJson.expo?.android,
    },
    plugins: [
      ...(appJson.expo?.plugins || []),
      "expo-apple-authentication",
      // Plugin iosUrlScheme boş gelince config eval'i tamamen kırıyor; bu da
      // `eas env:set` gibi komutları bloklar. Değişken yoksa plugin'i hiç
      // eklemiyoruz — gerçek build'de requiredEnv zaten hata veriyor.
      ...(googleIosUrlScheme
        ? [
            [
              "@react-native-google-signin/google-signin",
              { iosUrlScheme: googleIosUrlScheme },
            ],
          ]
        : []),
      // Android 11+ paket görünürlüğü: WhatsApp'ın yüklü olup olmadığını
      // Linking.canOpenURL ile doğru tespit edebilmek için (bkz.
      // organization-invite.ts). iOS'ta bunun karşılığı zaten
      // app.json > ios.infoPlist.LSApplicationQueriesSchemes.
      [
        withAndroidPackageQueries,
        ["com.whatsapp", "com.instagram.android"],
      ],
      // Harita render'ı Mapbox'ta; adres arama Google Places'te kalıyor.
      // Secret download token artık gerekmiyor, public pk.* token yeterli.
      ["@rnmapbox/maps", { RNMapboxMapsUseV11: true }],
      // R8 (kod küçültme + karartma) release build'lerinde açık. Kurallar burada,
      // app.json'da değil: çok satırlı metin JSON'da okunaksız oluyor ve yorum
      // satırı kabul etmiyor.
      //
      // `enableShrinkResourcesInReleaseBuilds` bilerek kapalı: kullanılmayan
      // kaynakları silmek, isimle dinamik çözülen kaynaklarda ayrı bir risk sınıfı
      // açıyor. Önce minify tek başına sahada doğrulansın.
      [
        "expo-build-properties",
        {
          android: {
            enableMinifyInReleaseBuilds: true,
            extraProguardRules: `
# --- Çökme raporları okunabilir kalsın ---
# R8 satır numaralarını atarsa Play Console'daki yığın izleri anlamsızlaşır.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# --- expo-notifications ---
# Paket kendi proguard-rules.pro'sunu taşıyor ama android/build.gradle'da
# consumerProguardFiles ile bildirmiyor, bu yüzden kuralları uygulamaya
# ulaşmıyor. Elle ekliyoruz.
-keep class expo.modules.notifications.** { *; }

# --- @rnmapbox/maps + Mapbox SDK ---
# Paketin kendi kural dosyası boş şablon ve consumerProguardFiles yerine
# proguardFiles ile bildirilmiş (yalnızca kütüphanenin kendi build'i için).
# Mapbox AAR'ı uzak depodan geldiği için kendi kurallarını taşıyıp
# taşımadığı node_modules'tan görülemiyor; kural ihtiyattan.
-keep class com.rnmapbox.rnmbx.** { *; }
-keep class com.mapbox.** { *; }
-dontwarn com.mapbox.**
`,
          },
        },
      ],
    ],
    extra: {
      ...appJson.expo?.extra,
      auth: {
        googleIosClientId,
        googleWebClientId,
      },
    },
  },
};
