import AsyncStorage from "@react-native-async-storage/async-storage";
import { type PropsWithChildren, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

// Barrel yerine dogrudan dosyalar: contexts -> components -> contexts cycle'i.
import { AppText as Text } from "@/components/app-text";
import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { STORAGE_KEYS } from "@/constants/storage-keys";
import { useToast } from "@/contexts/toast-provider";
import { useAuth } from "@/features/auth/session/auth-context";
import { useFirstLaunch } from "@/features/first-launch/first-launch-context";
import {
  getNotificationSettings,
  updateNotificationSetting,
} from "@/features/notifications/services/notifications-service";
import { registerCurrentDeviceForPush } from "@/features/notifications/services/push-notifications-service";
import { NOTIFICATION_TYPE } from "@/features/notifications/types";
import { claimPromptSlot, isPromptSlotBusy } from "@/lib/prompt-slot";

const SHOW_DELAY_MS = 3000;

/**
 * Kampanya (tanıtım) bildirimi için tek seferlik açık izin kartı (Apple App
 * Store 4.5.4: tanıtım push'u için arayüzde gösterilen metne açık onay). Kartın
 * kendisi onay metnidir; "Şimdi değil" kabul düğmesiyle aynı boyutta durur.
 *
 * Hangi cevap verilirse verilsin anahtar yazılır ve bir daha sorulmaz; ayarlar
 * ekranındaki anahtar zaten duruyor.
 *
 * En düşük öncelikli karttır: katılım onayı, güncelleme ve yıllık özet
 * kullanıcının o an yapmak istediği işle ilgili, bu ise pazarlama. Kilit
 * meşgulse sırasını beklemez, o açılışta pas geçer ve anahtarı yazmaz; bir
 * sonraki açılışta tekrar denenir.
 */
export function CampaignOptInPrompt({ children }: PropsWithChildren) {
  const { t } = useTranslation("notifications");
  const { isAuthenticated } = useAuth();
  const { isReady, hasSeenOnboarding } = useFirstLaunch();
  const { showToast } = useToast();
  const [visible, setVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Bir açılışta yalnızca bir kez denenir (oturum/ilk açılış durumu değişse de).
  const attemptedRef = useRef(false);

  const eligible = isAuthenticated && isReady && hasSeenOnboarding;

  useEffect(() => {
    if (!eligible || attemptedRef.current) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      attemptedRef.current = true;
      void (async () => {
        try {
          if (isPromptSlotBusy()) return;

          const asked = await AsyncStorage.getItem(
            STORAGE_KEYS.campaignOptInAsked,
          );
          if (asked != null) return;

          const settings = await getNotificationSettings();
          const campaign = settings.find(
            (s) => s.notificationType === NOTIFICATION_TYPE.campaign,
          );
          if (campaign?.pushEnabled) return;

          // Ağ çağrıları sırasında başka bir kart açılmış olabilir.
          if (cancelled || isPromptSlotBusy()) return;
          setVisible(true);
        } catch {
          // Sessizce geç; bir sonraki açılışta yeniden denenir.
        }
      })();
    }, SHOW_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [eligible]);

  useEffect(() => {
    if (!visible) return;
    return claimPromptSlot();
  }, [visible]);

  const markAsked = () =>
    AsyncStorage.setItem(STORAGE_KEYS.campaignOptInAsked, "true").catch(
      () => undefined,
    );

  const handleDecline = () => {
    if (isSubmitting) return;
    void markAsked();
    setVisible(false);
  };

  const handleAccept = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    // Hata olsa da tekrar tekrar sormayalım.
    void markAsked();
    try {
      await updateNotificationSetting(NOTIFICATION_TYPE.campaign, {
        inAppEnabled: true,
        pushEnabled: true,
        emailEnabled: false,
      });
      // Uygulama içi tercih cihazın işletim sistemi izniyle aynı şey değil;
      // izin yoksa burada istenir ve cihaz push için kaydedilir.
      await registerCurrentDeviceForPush();
    } catch {
      showToast({ type: "error", title: t("campaignOptIn.failed") });
    } finally {
      setIsSubmitting(false);
      setVisible(false);
    }
  };

  return (
    <>
      {children}

      <BottomSheet
        visible={visible}
        onClose={handleDecline}
        showCancel={false}
        title={t("campaignOptIn.title")}
      >
        <View className="gap-4">
          <Text className="font-body text-body-sm text-text-secondary">
            {t("campaignOptIn.body")}
          </Text>
          <View className="gap-3">
            <Button
              label={t("campaignOptIn.accept")}
              isLoading={isSubmitting}
              disabled={isSubmitting}
              onPress={() => void handleAccept()}
            />
            <Button
              variant="secondary"
              label={t("campaignOptIn.decline")}
              disabled={isSubmitting}
              onPress={handleDecline}
            />
          </View>
        </View>
      </BottomSheet>
    </>
  );
}
