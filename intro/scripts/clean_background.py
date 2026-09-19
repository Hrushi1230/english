import numpy as np
from PIL import Image

def generate_spotless_wall():
    img = Image.open('public/assets/desk_reference_1080p.jpg').convert('RGB')
    arr = np.array(img, dtype=np.float32)
    h, w, _ = arr.shape

    clean_samples = []
    # Top perimeter
    for x in range(480, 1420, 10):
        for y in range(30, 95, 10):
            clean_samples.append((x, y, arr[y, x]))
    # Left perimeter
    for x in range(420, 480, 8):
        for y in range(95, 840, 15):
            clean_samples.append((x, y, arr[y, x]))
    # Right perimeter
    for x in range(1420, 1480, 8):
        for y in range(95, 840, 15):
            clean_samples.append((x, y, arr[y, x]))

    pts = np.array([[s[0], s[1]] for s in clean_samples], dtype=np.float64)
    colors = np.array([s[2] for s in clean_samples], dtype=np.float64)

    X_mat = np.column_stack([
        np.ones(len(pts)),
        pts[:, 0],
        pts[:, 1],
        pts[:, 0]**2,
        pts[:, 1]**2,
        pts[:, 0] * pts[:, 1]
    ])
    coeffs, _, _, _ = np.linalg.lstsq(X_mat, colors, rcond=None)

    # Wall span reaches desk top
    grid_y, grid_x = np.mgrid[50:870, 410:1491]
    eval_mat = np.column_stack([
        np.ones(grid_x.size),
        grid_x.ravel(),
        grid_y.ravel(),
        grid_x.ravel()**2,
        grid_y.ravel()**2,
        grid_x.ravel() * grid_y.ravel()
    ])
    wall_synth = (eval_mat @ coeffs).reshape(grid_x.shape[0], grid_x.shape[1], 3)
    wall_synth = np.clip(wall_synth, 0, 255).astype(np.float32)

    np.random.seed(77)
    grain = np.random.randn(*wall_synth.shape) * 2.0
    wall_synth = np.clip(wall_synth + grain, 0, 255)

    y_wall = grid_y[:, 0]
    x_wall = grid_x[0, :]

    w_top = np.clip((y_wall - 50) / 45.0, 0, 1)
    w_bot = np.clip((868 - y_wall) / 6.0, 0, 1)
    mask_y = (w_top * w_bot)[:, None]

    w_left = np.clip((x_wall - 410) / 70.0, 0, 1)
    w_right = np.clip((1490 - x_wall) / 70.0, 0, 1)
    mask_x = (w_left * w_right)[None, :]

    wall_mask = (mask_y * mask_x)[:, :, None]

    arr[50:870, 410:1491] = arr[50:870, 410:1491] * (1 - wall_mask) + wall_synth * wall_mask

    # Clone the clean wood table edge across the boundary at y: 855..875
    clean_wood_left = arr[855:875, 450:580]
    clean_wood_right = arr[855:875, 1340:1460]
    left_sample = np.median(clean_wood_left, axis=1, keepdims=True)
    right_sample = np.median(clean_wood_right, axis=1, keepdims=True)
    w_span = 1340 - 580
    wood_weights = np.linspace(0, 1, w_span).reshape(1, w_span, 1)
    wood_fill = (1 - wood_weights) * left_sample + wood_weights * right_sample
    
    # Smooth blend for the wood desk lip
    desk_lip_mask = np.clip((arr[855:875, 580:1340, 0] > 180).astype(np.float32)[:, :, None], 0, 1)
    arr[855:875, 580:1340] = arr[855:875, 580:1340] * (1 - desk_lip_mask) + wood_fill * desk_lip_mask

    out_img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    out_img.save('public/assets/desk_clean_background.jpg', quality=95)
    print("100% spotless wall and desk generated!")

if __name__ == '__main__':
    generate_spotless_wall()
