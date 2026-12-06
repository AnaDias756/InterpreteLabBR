"""Gera os ícones do PWA: degradê roxo da interface (#667eea -> #764ba2) com uma gota."""
# Uso (a partir de frontend-next/): python scripts/gerar_icones.py public/icons src/app   (requer Pillow)
import math, sys
from PIL import Image, ImageDraw

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
C1, C2 = (0x66, 0x7e, 0xea), (0x76, 0x4b, 0xa2)
RED, RED_DARK = (0xd3, 0x2f, 0x2f), (0xb0, 0x00, 0x20)

def gota(size, escala, rounded):
    S = size * 4  # supersampling para bordas suaves
    img = Image.new("RGBA", (S, S))
    px = img.load()
    for y in range(S):
        for x in range(S):
            px[x, y] = lerp(C1, C2, (x + y) / (2 * S)) + (255,)
    if rounded:  # cantos arredondados para favicon/ícone comum
        mask = Image.new("L", (S, S), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=255)
        img.putalpha(mask)
    d = ImageDraw.Draw(img)
    cx, cy = S / 2, S * (0.5 + 0.13 * escala)
    r = S * 0.22 * escala
    topo = cy - r * 2.15
    # contorno da gota: arco inferior + duas tangentes até a ponta
    ang = math.asin(r / (cy - topo))
    pts = [(cx, topo)]
    for k in range(0, 181):
        t = math.radians(-90 + math.degrees(ang) + k * (180 - 2 * math.degrees(ang)) / 180 + 0)
        pts.append((cx + r * math.cos(math.pi - t), cy + r * math.sin(math.pi - t)))
    pts = [(cx, topo)] + [(cx + r * math.cos(a), cy + r * math.sin(a))
            for a in [(-ang) + (math.pi + 2 * ang) * i / 180 for i in range(181)]]
    branco = [(cx + (x - cx) * 1.12, cy + (y - cy) * 1.12) for x, y in pts]
    d.polygon(branco, fill=(255, 255, 255, 255))
    d.polygon(pts, fill=RED + (255,))
    # brilho
    d.ellipse([cx - r * 0.6, cy - r * 0.5, cx - r * 0.3, cy - r * 0.05], fill=(255, 255, 255, 90))
    return img.resize((size, size), Image.LANCZOS)

out_public, out_app = sys.argv[1], sys.argv[2]
gota(192, 1.0, True).save(f"{out_public}/icon-192.png")
gota(512, 1.0, True).save(f"{out_public}/icon-512.png")
gota(512, 0.72, False).save(f"{out_public}/icon-maskable-512.png")   # área segura: gota menor, fundo cheio
gota(180, 0.9, False).convert("RGB").save(f"{out_app}/apple-icon.png")
gota(256, 1.0, True).save(f"{out_app}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("ícones gerados")
