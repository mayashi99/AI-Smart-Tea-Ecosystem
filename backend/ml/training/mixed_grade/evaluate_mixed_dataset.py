"""
Component 03: Mixed Tea Grade Evaluation & Batch Analysis Script
Evaluates all images in the mixed_tea dataset using the dual-grade vision pipeline:
combining physical particle granulometry (Sri Lanka Tea Board standard cuts)
with deep probabilistic model inference.
"""

import sys
from pathlib import Path
from collections import Counter
from PIL import Image

# Ensure backend root is in sys.path
backend_dir = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(backend_dir))

from app.components.component3.mixed_composition import analyze_mixed_composition

def evaluate_mixed_dataset():
    mixed_folder = Path(r"D:\Aththama research eka\Tea_Component3_Dataset\mixed_tea")
    reports_dir = backend_dir.parent / "reports" / "component03_detection"
    reports_dir.mkdir(parents=True, exist_ok=True)

    if not mixed_folder.exists():
        print(f"Error: Dataset folder not found at {mixed_folder}")
        return

    images = sorted(list(mixed_folder.glob("*.jpeg")) + list(mixed_folder.glob("*.jpg")))
    print(f"Found {len(images)} images in {mixed_folder.name}")

    report_lines = [
        "=" * 105,
        "COMPONENT 03: DUAL-GRADE MIXED TEA COMPOSITION EVALUATION REPORT",
        "=" * 105,
        f"Total Images Evaluated: {len(images)}",
        f"Dataset Path: {mixed_folder}",
        "",
        f"{'Idx':<4} {'Filename':<35} {'Primary Grade':<15} {'Pri %':<8} {'Secondary':<15} {'Sec %':<8} {'Status':<25}",
        "-" * 105,
    ]

    detected_pairs = []
    mix_statuses = []

    for i, img_path in enumerate(images):
        with open(img_path, "rb") as f:
            bytes_data = f.read()
        try:
            res = analyze_mixed_composition(bytes_data, filename=img_path.name)
            pri = res.get("primary_grade", {}).get("grade", "N/A")
            pri_pct = res.get("primary_grade", {}).get("percentage", 0.0)
            sec_obj = res.get("secondary_grade")
            sec = sec_obj.get("grade", "None") if sec_obj else "None"
            sec_pct = sec_obj.get("percentage", 0.0) if sec_obj else 0.0
            status = res.get("mix_status", "N/A")

            detected_pairs.append((pri, sec))
            mix_statuses.append(status)

            line = f"{i+1:<4} {img_path.name[:35]:<35} {pri:<15} {pri_pct:<8.1f} {sec:<15} {sec_pct:<8.1f} {status:<25}"
            report_lines.append(line)
            print(line)
        except Exception as e:
            err_line = f"{i+1:<4} {img_path.name[:35]:<35} ERROR: {e}"
            report_lines.append(err_line)
            print(err_line)

    report_lines.append("")
    report_lines.append("=" * 105)
    report_lines.append("SUMMARY OF DETECTED GRADE MIXTURES")
    report_lines.append("=" * 105)

    pair_counts = Counter(detected_pairs)
    for (g1, g2), cnt in pair_counts.most_common():
        pct = (cnt / len(images)) * 100.0
        report_lines.append(f"  {g1} + {g2}: {cnt} images ({pct:.1f}%)")

    report_lines.append("")
    report_lines.append("MIX STATUS BREAKDOWN:")
    status_counts = Counter(mix_statuses)
    for st, cnt in status_counts.most_common():
        pct = (cnt / len(images)) * 100.0
        report_lines.append(f"  {st}: {cnt} images ({pct:.1f}%)")

    report_text = "\n".join(report_lines)
    report_file = reports_dir / "mixed_grade_analysis_report.txt"
    report_file.write_text(report_text, encoding="utf-8")
    print(f"\nReport successfully saved to: {report_file}")

if __name__ == "__main__":
    evaluate_mixed_dataset()
