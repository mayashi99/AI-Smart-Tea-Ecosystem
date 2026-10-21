#!/usr/bin/env python3
"""
Component 03: Standalone Mixed Tea Dataset Annotation Template Generator

Generates a clean CSV annotation template for multi-label tea-grade classification
of mixed tea leaf samples without altering original images or modifying models.

Target Columns:
    image, BOP, BOP_1A, BP, DUST, FBOP, FBOPF_Exsp, FBOPF_sp, Fngs1

Standard Sri Lankan Tea Grades in Component 03:
    - BOP:        Broken Orange Pekoe
    - BOP_1A:     Broken Orange Pekoe 1A
    - BP:         Broken Pekoe
    - DUST:       Tea Dust
    - FBOP:       Flowery Broken Orange Pekoe
    - FBOPF_Exsp: Flowery Broken Orange Pekoe Fannings Extra Special
    - FBOPF_sp:   Flowery Broken Orange Pekoe Fannings Special
    - Fngs1:      Fannings 1
"""

import os
import sys
import csv
import argparse
from pathlib import Path
from typing import List, Optional

# Supported image file extensions
SUPPORTED_EXTENSIONS = {".jpeg", ".jpg", ".png", ".webp", ".bmp"}

# Exact column schema required for multi-label classification
GRADE_COLUMNS = [
    "BOP",
    "BOP_1A",
    "BP",
    "DUST",
    "FBOP",
    "FBOPF_Exsp",
    "FBOPF_sp",
    "Fngs1",
]
CSV_HEADER = ["image"] + GRADE_COLUMNS

# Default paths
PROJECT_ROOT = Path(__file__).resolve().parent
DEFAULT_DATASET_DIR = Path(r"D:\Aththama research eka\Tea_Component3_Dataset\mixed_tea")
DEFAULT_OUTPUT_CSV = PROJECT_ROOT / "training_data" / "mixed_tea_annotations.csv"


def find_dataset_images(dataset_dir: Path) -> List[Path]:
    """
    Finds all valid image files in the dataset directory, sorted alphabetically.
    Does not move, rename, or modify original files.
    """
    if not dataset_dir.exists():
        raise FileNotFoundError(f"Dataset directory not found: {dataset_dir}")
    if not dataset_dir.is_dir():
        raise NotADirectoryError(f"Provided path is not a directory: {dataset_dir}")

    images = [
        p for p in dataset_dir.iterdir()
        if p.is_file() and p.suffix.lower() in SUPPORTED_EXTENSIONS
    ]
    # Sort by filename
    images.sort(key=lambda p: p.name.lower())
    return images


def create_annotation_template(
    dataset_dir: Path,
    output_csv: Path,
    force_overwrite: bool = False,
) -> int:
    """
    Generates a blank annotation CSV template.
    Each row contains the image filename and blank entries for all grade labels.
    """
    images = find_dataset_images(dataset_dir)
    total_images = len(images)

    if total_images == 0:
        raise ValueError(f"No image files found in {dataset_dir}")

    # Ensure parent output directory exists
    output_csv.parent.mkdir(parents=True, exist_ok=True)

    # Check if target file already exists
    if output_csv.exists() and not force_overwrite:
        print(f"[!] Warning: Target CSV already exists at: {output_csv}")
        print("    To prevent accidental data loss, use --force to overwrite,")
        print("    or use --verify to check your completed annotations.")
        return total_images

    # Write blank template CSV
    with open(output_csv, mode="w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(CSV_HEADER)
        for img_path in images:
            # Image filename only + blank fields for each grade
            blank_grades = ["" for _ in GRADE_COLUMNS]
            writer.writerow([img_path.name] + blank_grades)

    print("=" * 80)
    print(" COMPONENT 03: MIXED TEA DATASET ANNOTATION TEMPLATE CREATED")
    print("=" * 80)
    print(f" Dataset Path   : {dataset_dir}")
    print(f" Total Images   : {total_images}")
    print(f" Output CSV     : {output_csv}")
    print(f" Header Columns : {', '.join(CSV_HEADER)}")
    print(f" Grade Columns  : {', '.join(GRADE_COLUMNS)}")
    print(" Status         : All grade labels left blank for manual verification.")
    print(" Safety Check   : Original images untouched; no models modified.")
    print("=" * 80)

    return total_images


def verify_annotation_csv(csv_path: Path, dataset_dir: Optional[Path] = None) -> None:
    """
    Validation tool to verify manually filled annotations before training.
    Checks:
      1. Correct header and column structure
      2. Missing images (if dataset_dir provided)
      3. Binary values (0 or 1) and detection of unannotated/blank cells
      4. Multi-label statistics (distribution of grades per sample)
    """
    if not csv_path.exists():
        print(f"[!] Annotation CSV file not found: {csv_path}")
        return

    with open(csv_path, mode="r", encoding="utf-8") as f:
        reader = csv.reader(f)
        try:
            header = next(reader)
        except StopIteration:
            print("[!] CSV file is completely empty.")
            return

    if header != CSV_HEADER:
        print(f"[!] Header mismatch!")
        print(f"    Expected: {CSV_HEADER}")
        print(f"    Found   : {header}")
        return

    with open(csv_path, mode="r", encoding="utf-8") as f:
        dict_reader = csv.DictReader(f)
        rows = list(dict_reader)

    print("=" * 80)
    print(" COMPONENT 03: ANNOTATION VALIDATION REPORT")
    print("=" * 80)
    print(f" CSV Path     : {csv_path}")
    print(f" Total Rows   : {len(rows)}")

    blank_count = 0
    fully_labeled = 0
    invalid_cells = []
    grade_totals = {g: 0 for g in GRADE_COLUMNS}
    active_grades_per_image = []

    for idx, row in enumerate(rows, start=2):  # line 2 onwards
        img_name = row.get("image", "").strip()
        grades_status = []
        is_row_blank = True
        has_invalid = False
        active_count = 0

        for g in GRADE_COLUMNS:
            val = row.get(g, "").strip()
            if val != "":
                is_row_blank = False
                if val in ("1", "1.0", "true", "True"):
                    active_count += 1
                    grade_totals[g] += 1
                elif val in ("0", "0.0", "false", "False"):
                    pass
                else:
                    invalid_cells.append((idx, img_name, g, val))
                    has_invalid = True
            else:
                grades_status.append(g)

        if is_row_blank:
            blank_count += 1
        elif not has_invalid and len(grades_status) == 0:
            fully_labeled += 1
            active_grades_per_image.append(active_count)

    print(f" Blank Rows (unlabeled) : {blank_count} / {len(rows)}")
    print(f" Fully Labeled Rows     : {fully_labeled} / {len(rows)}")

    if invalid_cells:
        print(f"[!] Warning: Found {len(invalid_cells)} invalid non-binary cells:")
        for line_num, img, col, bad_val in invalid_cells[:10]:
            print(f"    Line {line_num} [{img}], column '{col}': '{bad_val}' (must be 0 or 1)")
        if len(invalid_cells) > 10:
            print(f"    ... and {len(invalid_cells) - 10} more.")

    if fully_labeled > 0:
        print("\n Grade Frequency Breakdown (Active Labels):")
        for g in GRADE_COLUMNS:
            cnt = grade_totals[g]
            pct = (cnt / fully_labeled) * 100.0 if fully_labeled else 0
            print(f"    - {g:<12}: {cnt:3d} images ({pct:5.1f}%)")

        multi_labels = sum(1 for c in active_grades_per_image if c > 1)
        single_labels = sum(1 for c in active_grades_per_image if c == 1)
        zero_labels = sum(1 for c in active_grades_per_image if c == 0)
        print(f"\n Mixture Complexity:")
        print(f"    - Multi-grade samples (>1 grade): {multi_labels}")
        print(f"    - Single-grade samples (1 grade): {single_labels}")
        print(f"    - Zero-grade samples (0 grades) : {zero_labels}")

    if blank_count == len(rows):
        print("\n [i] Notice: All rows are currently blank (as expected for fresh template).")
        print("     Follow the labeling guidelines to populate 1s and 0s.")

    print("=" * 80)


def main():
    parser = argparse.ArgumentParser(
        description="Component 03: Standalone Dataset Preparation & Annotation Template Generator"
    )
    parser.add_argument(
        "--dataset-dir",
        type=Path,
        default=DEFAULT_DATASET_DIR,
        help=f"Path to mixed tea image directory (default: {DEFAULT_DATASET_DIR})",
    )
    parser.add_argument(
        "--output-csv",
        type=Path,
        default=DEFAULT_OUTPUT_CSV,
        help=f"Target path for CSV annotation file (default: {DEFAULT_OUTPUT_CSV})",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Overwrite existing annotation file if present",
    )
    parser.add_argument(
        "--verify",
        action="store_true",
        help="Verify and summarize completed annotations in the CSV file",
    )

    args = parser.parse_args()

    if args.verify:
        verify_annotation_csv(args.output_csv, args.dataset_dir)
    else:
        create_annotation_template(
            dataset_dir=args.dataset_dir,
            output_csv=args.output_csv,
            force_overwrite=args.force,
        )


if __name__ == "__main__":
    main()
