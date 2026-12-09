import Svg, { Path } from "react-native-svg";

import { palette } from "@/constants/theme";

/**
 * Sportner işareti ("Kinetik S"), uygulama ikonuyla birebir aynı geometri.
 *
 * Path verisi `assets/logo-source/icon.svg` ile aynı; ikon PNG'leri de oradan
 * üretiliyor. Logo değişirse iki tarafı birlikte güncelle, yoksa ana ekrandaki
 * ikon ile uygulama içindeki işaret birbirinden ayrışır.
 *
 * viewBox 1024'lük tuval ama işaretin kendi sınırları (208..832, 168..856)
 * ortalı değil: yatayda merkezi 520. Buradaki `translate` onu tuvalin
 * ortasına çeker, böylece bileşeni kare bir kutuya koyunca gözle ortalanmış
 * görünür.
 */
export function SportnerMark({
  size = 88,
  tone = "contrast",
}: {
  size?: number;
  /**
   * "contrast": beyaz gövde + lime kama (uygulama ikonunun aynısı).
   * "lime": tek renk lime — işaretin beyaz okunamayacağı açık zeminler için.
   */
  tone?: "contrast" | "lime";
}) {
  const body = tone === "lime" ? palette.lime : palette.white;

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 1024 1024"
      accessibilityRole="image"
      accessibilityLabel="Sportner"
    >
      <Path
        transform="translate(-8 0)"
        fill={body}
        d="M620 168 L396 168 C292 168 208 252 208 356 L208 392 C208 496 292 580 396 580 L432 580 L504 428 L396 428 C374 428 356 410 356 388 L356 360 C356 338 374 320 396 320 L572 320 Z"
      />
      <Path
        transform="translate(-8 0)"
        fill={body}
        d="M404 856 L628 856 C732 856 816 772 816 668 L816 632 C816 528 732 444 628 444 L592 444 L520 596 L628 596 C650 596 668 614 668 636 L668 664 C668 686 650 704 628 704 L452 704 Z"
      />
      <Path
        transform="translate(-8 0)"
        fill={palette.lime}
        d="M684 168 L832 168 L784 320 L636 320 Z"
      />
    </Svg>
  );
}
