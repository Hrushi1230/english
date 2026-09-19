import numpy as np
from PIL import Image

def slice_layers():
    # Load 1080p reference and clean background
    ref = np.array(Image.open('public/assets/desk_reference_1080p.jpg').convert('RGB'), dtype=np.float32)
    clean = np.array(Image.open('public/assets/desk_clean_background.jpg').convert('RGB'), dtype=np.float32)
    h, w, _ = ref.shape

    # Color difference
    diff = np.abs(ref - clean)
    diff_mag = np.max(diff, axis=2)

    # Base alpha from difference
    base_alpha = np.clip((diff_mag - 6.0) / 22.0, 0, 1)

    y_idx, x_idx = np.ogrid[:h, :w]

    def save_layer(mask_cond, filename):
        rgba = np.zeros((h, w, 4), dtype=np.uint8)
        rgba[:, :, :3] = np.clip(ref, 0, 255).astype(np.uint8)
        layer_alpha = base_alpha * mask_cond.astype(np.float32)
        rgba[:, :, 3] = (layer_alpha * 255).astype(np.uint8)
        out = Image.fromarray(rgba, 'RGBA')
        out.save(f'public/assets/{filename}')
        print(f"Saved {filename}")

    # 1. Circle layer (Enso circle, sun, Fuji, bonsai, mic)
    circle_cond = (y_idx >= 100) & (y_idx <= 530) & (x_idx >= 560) & (x_idx <= 1360)
    save_layer(circle_cond, 'layer_circle.png')

    # 2. Wordmark layer (ENGLISH SPACE)
    wm_cond = (y_idx > 530) & (y_idx <= 645) & (x_idx >= 520) & (x_idx <= 1400)
    save_layer(wm_cond, 'layer_wordmark.png')

    # 3. Subtitle layer (Divider line + SIMPLE ENGLISH. REAL CONVERSATIONS.)
    sub_cond = (y_idx > 645) & (y_idx <= 725) & (x_idx >= 550) & (x_idx <= 1370)
    save_layer(sub_cond, 'layer_subtitle.png')

    # 4. Badge layer (LISTEN • SPEAK • GROW terracotta pill)
    badge_cond = (y_idx > 725) & (y_idx <= 830) & (x_idx >= 680) & (x_idx <= 1240)
    save_layer(badge_cond, 'layer_badge.png')

if __name__ == '__main__':
    slice_layers()
