"""
Component 03: Tea Leaf Sample Validator & Out-Of-Distribution (OOD) Detector.
Verifies whether an uploaded image is a genuine dry tea leaf sample
before executing classification inference or purity analysis.
Rejects non-tea images such as human portraits, faces, animals, vehicles,
indoor rooms, landscapes, and blank/text documents, while reliably accepting
genuine tea samples (including single grades, tippy grades, and mixed blends).
"""

import logging
from typing import Tuple, Optional, Any
import cv2
import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)


def validate_tea_sample_image(
    image: Image.Image,
    probs: Optional[Any] = None,
    min_confidence_threshold: float = 0.28,
    min_margin_threshold: float = 0.03,
    mixed_mode: bool = False,
) -> Tuple[bool, Optional[str]]:
    """
    Validates whether the given image contains genuine dry tea leaf particles.

    Performs multi-criteria checks:
    1. Tea particle presence & granular edge texture (Canny edge density).
    2. Human portrait / face detection (large smooth skin patches lacking tea particles).
    3. Unnatural non-tea colors (saturated sky/clothing blue, fresh outdoor foliage green).
    4. Blank / non-sample surface rejection.
    5. Model out-of-distribution (OOD) confidence checks (when probs provided).

    Args:
        image: PIL Image in RGB format.
        probs: Optional YOLO probs object from classification inference.
        min_confidence_threshold: Minimum top-1 confidence required (default 0.28 for 8 classes).
        min_margin_threshold: Minimum difference between top-1 and top-2 confidence when confidence is very low.
        mixed_mode: If True, relaxes single-class margin constraints for multi-grade blends.

    Returns:
        (is_valid: bool, error_message: Optional[str])
    """
    try:
        rgb_img = image.convert("RGB")
    except Exception as e:
        return False, f"Invalid or unreadable image format: {str(e)}"

    # Standard analysis resolution (224x224)
    sample_img = rgb_img.resize((224, 224))
    arr = np.array(sample_img, dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    total_pixels = 224 * 224

    # -------------------------------------------------------------
    # 1. Texture & High-Frequency Granularity Analysis
    # -------------------------------------------------------------
    # Real dry tea leaves feature dense, high-frequency particle boundaries.
    gray = cv2.cvtColor(np.array(sample_img), cv2.COLOR_RGB2GRAY)
    edges = cv2.Canny(gray, 40, 130)
    edge_ratio = float(np.sum(edges > 0)) / total_pixels

    # -------------------------------------------------------------
    # 2. Tea Leaf Particle & Chroma Detection
    # -------------------------------------------------------------
    # Black tea: dark black/brown particles + amber/copper/golden tips
    dark_tea = (r < 155) & (g < 155) & (b < 155)
    amber_tea = (r < 205) & (g < 165) & (b < 135) & (r >= g - 10) & (g >= b - 20)
    tea_particles_mask = dark_tea | amber_tea
    tea_ratio = float(np.sum(tea_particles_mask)) / total_pixels

    # -------------------------------------------------------------
    # Check 1: Human Skin / Face / Portrait Detection
    # -------------------------------------------------------------
    # In genuine tea leaf images, brown tea and wooden tables can have warm YCbCr hues.
    # However, genuine human skin is SMOOTH (lacks tea particle edges),
    # whereas dry tea leaves have dense micro-edges and high texture.
    y = 0.299 * r + 0.587 * g + 0.114 * b
    cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b
    cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b
    skin_color_mask = (y > 75) & (cb >= 77) & (cb <= 127) & (cr >= 133) & (cr <= 173)

    # Smooth skin: flesh-colored regions that lack high-frequency edges
    smooth_skin = skin_color_mask & (edges == 0)
    smooth_skin_ratio = float(np.sum(smooth_skin)) / total_pixels

    # Reject as human portrait ONLY when smooth flesh is prominent AND tea particles are absent
    if smooth_skin_ratio > 0.30 and tea_ratio < 0.15 and edge_ratio < 0.12:
        logger.warning(
            f"[Validator] Rejected image: Human portrait detected (smooth_skin={smooth_skin_ratio*100:.1f}%, tea={tea_ratio*100:.1f}%)"
        )
        return (
            False,
            "Invalid image: Human portrait, face, or person detected. Please upload a genuine tea leaf sample image.",
        )

    # -------------------------------------------------------------
    # Check 2: Unnatural Non-Tea Colors (Sky/Clothing Blue)
    # -------------------------------------------------------------
    bright_blue = (b > 115) & (b > r + 30) & (b > g + 20)
    blue_ratio = float(np.sum(bright_blue)) / total_pixels
    if blue_ratio > 0.16 and tea_ratio < 0.15:
        logger.warning(f"[Validator] Rejected image: Vivid blue detected ({blue_ratio*100:.1f}%)")
        return (
            False,
            "Invalid image: Unnatural colors (e.g. blue sky, clothing, or synthetic background) detected. Please upload an image of dry tea leaves.",
        )

    # -------------------------------------------------------------
    # Check 3: Outdoor Green Foliage / Lawn Grass
    # -------------------------------------------------------------
    # Fresh raw garden grass or tree foliage (distinct from processed black tea)
    bright_green = (g > 115) & (g > r + 30) & (g > b + 20)
    green_ratio = float(np.sum(bright_green)) / total_pixels
    if green_ratio > 0.20 and tea_ratio < 0.15:
        logger.warning(f"[Validator] Rejected image: Outdoor greenery detected ({green_ratio*100:.1f}%)")
        return (
            False,
            "Invalid image: Fresh outdoor greenery or foliage detected. Please upload an image of dry processed tea leaves.",
        )

    # -------------------------------------------------------------
    # Check 4: Blank Document / Absence of Tea Particles
    # -------------------------------------------------------------
    if tea_ratio < 0.03 and edge_ratio < 0.04:
        logger.warning(
            f"[Validator] Rejected image: No tea particles detected (tea={tea_ratio*100:.2f}%, edge={edge_ratio*100:.2f}%)"
        )
        return (
            False,
            "Invalid image: No tea leaf particles detected in the sample. Please ensure dry tea leaves are clearly visible.",
        )

    # -------------------------------------------------------------
    # Check 5: Model Out-Of-Distribution (OOD) Confidence & Margin
    # -------------------------------------------------------------
    if probs is not None and not mixed_mode:
        top1_conf = float(probs.top1conf)
        # In an 8-class tea grade model, 12.5% is random chance.
        # Blended/mixed samples or low-contrast photos can score ~35-50%.
        # Only reject if model confidence is near-random and tea edge texture is low.
        if top1_conf < min_confidence_threshold and edge_ratio < 0.15:
            logger.warning(
                f"[Validator] Rejected image: Low model confidence ({top1_conf*100:.1f}% < {min_confidence_threshold*100:.1f}%)"
            )
            return (
                False,
                f"Invalid image: The uploaded sample does not match any recognized tea grade (Model confidence: {top1_conf*100:.1f}%). Please upload a valid tea grade image.",
            )

        if hasattr(probs, "top5") and len(probs.top5) >= 2:
            c1 = float(probs.top5conf[0])
            c2 = float(probs.top5conf[1])
            # Only flag as ambiguous if top-1 is very weak (<0.25) and margin is virtually zero
            if c1 < 0.25 and (c1 - c2 < min_margin_threshold):
                logger.warning(
                    f"[Validator] Rejected image: Ambiguous classification margin ({c1*100:.1f}% vs {c2*100:.1f}%)"
                )
                return (
                    False,
                    f"Invalid image: Classification is highly uncertain ({c1*100:.1f}% vs {c2*100:.1f}%). The image does not appear to be a standard tea grade sample.",
                )

    return True, None
