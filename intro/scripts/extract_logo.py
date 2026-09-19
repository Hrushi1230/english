import numpy as np
from PIL import Image

def extract_logo_layer():
    ref = np.array(Image.open('public/assets/desk_reference_1080p.jpg').convert('RGB'), dtype=np.float32)
    clean = np.array(Image.open('public/assets/desk_clean_background.jpg').convert('RGB'), dtype=np.float32)
    
    # Calculate difference
    diff = np.abs(ref - clean)
    diff_mag = np.max(diff, axis=2)

    # Threshold and soft alpha
    # Where difference is noticeable, alpha > 0
    alpha = np.clip((diff_mag - 8.0) / 25.0, 0, 1)

    # In the logo region (x: 520..1400, y: 120..830), take ref color with computed alpha
    h, w, _ = ref.shape
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = np.clip(ref, 0, 255).astype(np.uint8)
    
    # Restrict to logo bounding box
    y_idx, x_idx = np.ogrid[:h, :w]
    in_box = (x_idx >= 540) & (x_idx <= 1380) & (y_idx >= 120) & (y_idx <= 825)
    alpha = alpha * in_box.astype(np.float32)

    rgba[:, :, 3] = (alpha * 255).astype(np.uint8)

    out = Image.fromarray(rgba, 'RGBA')
    out.save('public/assets/reference_logo_isolated.png')
    print("Isolated logo layer extracted!")

if __name__ == '__main__':
    extract_logo_layer()
