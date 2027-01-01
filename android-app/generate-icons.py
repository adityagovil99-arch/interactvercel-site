import os
from PIL import Image, ImageDraw

base_dir = os.getcwd()
src_any = os.path.join(base_dir, '..', 'assets', 'images', 'pwa-icon-512.png')
src_mask = os.path.join(base_dir, '..', 'assets', 'images', 'pwa-icon-maskable-512.png')
res_dir = os.path.join(base_dir, 'android', 'app', 'src', 'main', 'res')

if not os.path.exists(src_any):
    raise FileNotFoundError(f'Missing icon source: {src_any}')

img_any = Image.open(src_any).convert('RGBA')
img_fg = Image.open(src_mask if os.path.exists(src_mask) else src_any).convert('RGBA')

# Standard mipmap sizes
densities = {
    'mipmap-mdpi': (48, 108),
    'mipmap-hdpi': (72, 162),
    'mipmap-xhdpi': (96, 216),
    'mipmap-xxhdpi': (144, 324),
    'mipmap-xxxhdpi': (192, 432),
}

for folder, (std_sz, fg_sz) in densities.items():
    out_dir = os.path.join(res_dir, folder)
    os.makedirs(out_dir, exist_ok=True)

    # Square launcher icon
    sq = img_any.resize((std_sz, std_sz), Image.Resampling.LANCZOS)
    sq.save(os.path.join(out_dir, 'ic_launcher.png'), 'PNG')

    # Round launcher icon
    rnd = sq.copy()
    mask = Image.new('L', (std_sz, std_sz), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, std_sz - 1, std_sz - 1), fill=255)
    rnd.putalpha(mask)
    rnd.save(os.path.join(out_dir, 'ic_launcher_round.png'), 'PNG')

    # Adaptive icon foreground (safe-zone padded)
    fg = img_fg.resize((fg_sz, fg_sz), Image.Resampling.LANCZOS)
    fg.save(os.path.join(out_dir, 'ic_launcher_foreground.png'), 'PNG')

    print(f'✓ Generated icons for {folder} ({std_sz}px / {fg_sz}px)')
