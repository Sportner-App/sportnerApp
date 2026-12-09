import re, sys
from PIL import Image, ImageDraw

P1 = "M620 168 L396 168 C292 168 208 252 208 356 L208 392 C208 496 292 580 396 580 L432 580 L504 428 L396 428 C374 428 356 410 356 388 L356 360 C356 338 374 320 396 320 L572 320 Z"
P2 = "M404 856 L628 856 C732 856 816 772 816 668 L816 632 C816 528 732 444 628 444 L592 444 L520 596 L628 596 C650 596 668 614 668 636 L668 664 C668 686 650 704 628 704 L452 704 Z"
P3 = "M684 168 L832 168 L784 320 L636 320 Z"

def bez(p0, p1, p2, p3, n=48):
    out = []
    for i in range(1, n + 1):
        t = i / n; u = 1 - t
        out.append((u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0],
                    u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]))
    return out

def flatten(d):
    toks = re.findall(r"[MLCZ]|-?\d+(?:\.\d+)?", d)
    pts, cur, i = [], (0.0, 0.0), 0
    while i < len(toks):
        c = toks[i]; i += 1
        if c == "M":
            cur = (float(toks[i]), float(toks[i+1])); i += 2; pts.append(cur)
        elif c == "L":
            cur = (float(toks[i]), float(toks[i+1])); i += 2; pts.append(cur)
        elif c == "C":
            a = (float(toks[i]), float(toks[i+1]))
            b = (float(toks[i+2]), float(toks[i+3]))
            e = (float(toks[i+4]), float(toks[i+5])); i += 6
            pts.extend(bez(cur, a, b, e)); cur = e
        elif c == "Z":
            pass
    return pts

SS = 4  # supersampling
def render(size, bg, white, lime, scale, out):
    n = size * SS
    im = Image.new("RGBA", (n, n), bg if bg else (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    k = n / 1024.0
    def tx(p):
        # isareti (520,512) merkezinden olcekle, tuvalin ortasina otur
        return ((512 + (p[0] - 520) * scale) * k, (512 + (p[1] - 512) * scale) * k)
    for d, col in ((P1, white), (P2, white), (P3, lime)):
        dr.polygon([tx(p) for p in flatten(d)], fill=col)
    im = im.resize((size, size), Image.LANCZOS)
    if bg:
        Image.alpha_composite(Image.new("RGBA", (size, size), bg), im).convert("RGB").save(out, "PNG")
    else:
        im.save(out, "PNG")
    return out

DARK  = (6, 17, 26, 255)
WHITE = (255, 255, 255, 255)
LIME  = (204, 255, 0, 255)

render(1024, DARK, WHITE, LIME, 1.00, "icon.png")
render(1024, None, WHITE, LIME, 0.735, "android-icon-foreground.png")
render(1024, None, WHITE, WHITE, 0.735, "android-icon-monochrome.png")
render(1024, None, WHITE, LIME, 1.00, "splash-icon.png")
Image.new("RGB", (1024, 1024), (6, 17, 26)).save("android-icon-background.png", "PNG")
print("bitti")
