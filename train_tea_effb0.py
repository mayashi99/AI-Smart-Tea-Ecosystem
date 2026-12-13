#!/usr/bin/env python3
"""
EfficientNet-B0 Tea Grade Classification Training Script
Component 03: AI-Powered Tea Grade, Purity, Mixed Composition & Defect Analysis

Features:
- Uses torchvision EfficientNet-B0 with pretrained ImageNet weights.
- Loads dataset using torchvision.datasets.ImageFolder.
- Deterministic stratified 80% Train / 10% Validation / 10% Test split by class.
- Standard ImageNet normalization and data augmentations.
- CrossEntropyLoss and AdamW optimizer.
- CPU & GPU execution support (defaults to CPU if CUDA is unavailable).
- Tracks and reports Training Loss, Validation Loss, and Validation Accuracy per epoch.
- Saves the best checkpoint with model configuration and class names.
- Held-out test evaluation post-training with per-class Precision, Recall, F1, and Macro F1.
- Exports metrics to CSV.
"""

import os
import sys
import time
import math
import random
import argparse
from pathlib import Path
from collections import defaultdict

import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
import torchvision
from torchvision import transforms, datasets
from torchvision.models import efficientnet_b0, EfficientNet_B0_Weights


# =============================================================================
# 1. Deterministic Random Seed Setup
# =============================================================================
def set_seed(seed: int = 42):
    """Ensures complete determinism across Python, NumPy, and PyTorch."""
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed(seed)
        torch.cuda.manual_seed_all(seed)
        torch.backends.cudnn.deterministic = True
        torch.backends.cudnn.benchmark = False


# =============================================================================
# 2. Dataset Wrapper for Separate Split Transforms
# =============================================================================
class TransformedSubset(Dataset):
    """
    Subsets an ImageFolder dataset with dedicated per-split transformation pipelines.
    Guarantees that train augmentations are not applied to validation or test splits.
    """
    def __init__(self, base_dataset: datasets.ImageFolder, indices: list, transform=None):
        self.base_dataset = base_dataset
        self.indices = indices
        self.transform = transform

    def __getitem__(self, idx: int):
        real_idx = self.indices[idx]
        image_path, target = self.base_dataset.samples[real_idx]
        # Use ImageFolder's internal loader (PIL.Image.open)
        sample = self.base_dataset.loader(image_path)
        if self.transform is not None:
            sample = self.transform(sample)
        return sample, target

    def __len__(self) -> int:
        return len(self.indices)


# =============================================================================
# 3. Stratified Split Generator
# =============================================================================
def create_stratified_splits(base_dataset: datasets.ImageFolder, seed: int = 42,
                             train_ratio: float = 0.80, val_ratio: float = 0.10, test_ratio: float = 0.10):
    """
    Splits dataset indices into train, validation, and test subsets stratified by class.
    """
    assert math.isclose(train_ratio + val_ratio + test_ratio, 1.0, rel_tol=1e-5), "Split ratios must sum to 1.0"

    class_indices = defaultdict(list)
    for idx, (_, class_idx) in enumerate(base_dataset.samples):
        class_indices[class_idx].append(idx)

    rng = random.Random(seed)
    train_indices, val_indices, test_indices = [], [], []

    print("\n" + "=" * 78)
    print("STRATIFIED DATASET SPLIT BREAKDOWN (80% Train / 10% Val / 10% Test)")
    print("=" * 78)
    print(f"{'Class Name':<16} {'Total':>8} {'Train':>8} {'Val':>8} {'Test':>8}")
    print("-" * 78)

    for class_idx in sorted(class_indices.keys()):
        class_name = base_dataset.classes[class_idx]
        indices = list(class_indices[class_idx])
        rng.shuffle(indices)

        n_total = len(indices)
        n_val = max(1, int(round(n_total * val_ratio)))
        n_test = max(1, int(round(n_total * test_ratio)))
        n_train = n_total - n_val - n_test

        c_train = indices[:n_train]
        c_val = indices[n_train:n_train + n_val]
        c_test = indices[n_train + n_val:]

        train_indices.extend(c_train)
        val_indices.extend(c_val)
        test_indices.extend(c_test)

        print(f"{class_name:<16} {n_total:>8} {len(c_train):>8} {len(c_val):>8} {len(c_test):>8}")

    print("-" * 78)
    print(f"{'TOTAL SAMPLES':<16} {len(base_dataset):>8} {len(train_indices):>8} {len(val_indices):>8} {len(test_indices):>8}")
    print("=" * 78 + "\n")

    return train_indices, val_indices, test_indices


# =============================================================================
# 4. Metric Calculations (Pure Standard Library / NumPy)
# =============================================================================
def compute_metrics(true_labels: list, pred_labels: list, class_names: list):
    """
    Computes confusion matrix, per-class Precision/Recall/F1, and Macro F1 score.
    """
    num_classes = len(class_names)
    matrix = np.zeros((num_classes, num_classes), dtype=int)

    for t, p in zip(true_labels, pred_labels):
        matrix[t, p] += 1

    per_class_metrics = []
    precisions, recalls, f1s = [], [], []

    for i in range(num_classes):
        tp = matrix[i, i]
        fp = np.sum(matrix[:, i]) - tp
        fn = np.sum(matrix[i, :]) - tp
        support = np.sum(matrix[i, :])

        precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        f1 = (2 * precision * recall) / (precision + recall) if (precision + recall) > 0 else 0.0

        precisions.append(precision)
        recalls.append(recall)
        f1s.append(f1)

        per_class_metrics.append({
            "class_name": class_names[i],
            "precision": precision,
            "recall": recall,
            "f1_score": f1,
            "support": int(support),
        })

    overall_accuracy = np.trace(matrix) / np.sum(matrix) if np.sum(matrix) > 0 else 0.0
    macro_precision = float(np.mean(precisions))
    macro_recall = float(np.mean(recalls))
    macro_f1 = float(np.mean(f1s))

    return {
        "accuracy": overall_accuracy,
        "macro_precision": macro_precision,
        "macro_recall": macro_recall,
        "macro_f1": macro_f1,
        "per_class": per_class_metrics,
        "confusion_matrix": matrix,
    }


# =============================================================================
# 5. Training and Evaluation Loops
# =============================================================================
def train_one_epoch(model, dataloader, criterion, optimizer, device):
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0

    for images, targets in dataloader:
        images = images.to(device)
        targets = targets.to(device)

        optimizer.zero_grad()
        outputs = model(images)
        loss = criterion(outputs, targets)
        loss.backward()
        optimizer.step()

        running_loss += loss.item() * images.size(0)
        _, preds = torch.max(outputs, 1)
        correct += (preds == targets).sum().item()
        total += targets.size(0)

    epoch_loss = running_loss / total if total > 0 else 0.0
    epoch_acc = correct / total if total > 0 else 0.0
    return epoch_loss, epoch_acc


@torch.no_grad()
def evaluate_model(model, dataloader, criterion, device):
    model.eval()
    running_loss = 0.0
    correct = 0
    total = 0
    all_preds = []
    all_targets = []

    for images, targets in dataloader:
        images = images.to(device)
        targets = targets.to(device)

        outputs = model(images)
        loss = criterion(outputs, targets)

        running_loss += loss.item() * images.size(0)
        _, preds = torch.max(outputs, 1)
        correct += (preds == targets).sum().item()
        total += targets.size(0)

        all_preds.extend(preds.cpu().numpy().tolist())
        all_targets.extend(targets.cpu().numpy().tolist())

    eval_loss = running_loss / total if total > 0 else 0.0
    eval_acc = correct / total if total > 0 else 0.0
    return eval_loss, eval_acc, all_targets, all_preds


# =============================================================================
# 6. Main Orchestration
# =============================================================================
def main():
    parser = argparse.ArgumentParser(description="Train EfficientNet-B0 on Tea Grade Dataset (Component 03)")
    parser.add_argument("--data-dir", type=str,
                        default=r"D:\Aththama research eka\Tea_Component3_Dataset\Tea_JPG_Dataset",
                        help="Path to folder containing the 8 tea grade subdirectories")
    parser.add_argument("--output-dir", type=str, default="training_outputs/tea_effb0",
                        help="Directory to save checkpoints and evaluation reports")
    parser.add_argument("--epochs", type=int, default=20, help="Number of training epochs (default: 20)")
    parser.add_argument("--batch-size", type=int, default=8, help="Batch size (default: 8 for CPU)")
    parser.add_argument("--lr", type=float, default=1e-4, help="Learning rate for AdamW (default: 1e-4)")
    parser.add_argument("--weight-decay", type=float, default=1e-2, help="Weight decay for AdamW (default: 1e-2)")
    parser.add_argument("--seed", type=int, default=42, help="Random seed for reproducibility (default: 42)")
    parser.add_argument("--device", type=str, default="auto", choices=["auto", "cpu", "cuda"],
                        help="Compute device (default: auto)")
    parser.add_argument("--num-workers", type=int, default=0,
                        help="DataLoader worker processes (default: 0 for reliable Windows execution)")

    args = parser.parse_args()

    # 1. Device selection
    if args.device == "auto":
        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    else:
        device = torch.device(args.device)

    print("\n" + "=" * 78)
    print("EFFICIENTNET-B0 TEA GRADE CLASSIFIER TRAINING")
    print("=" * 78)
    print(f"Dataset Location : {args.data_dir}")
    print(f"Output Directory : {args.output_dir}")
    print(f"Compute Device   : {device} ({'GPU Acceleration' if device.type == 'cuda' else 'CPU Mode'})")
    print(f"Total Epochs     : {args.epochs}")
    print(f"Batch Size       : {args.batch_size}")
    print(f"Learning Rate    : {args.lr}")
    print(f"Weight Decay     : {args.weight_decay}")
    print(f"Random Seed      : {args.seed}")
    print("=" * 78)

    # 2. Seed initialization
    set_seed(args.seed)

    # 3. Path verification
    data_path = Path(args.data_dir)
    if not data_path.exists() or not data_path.is_dir():
        print(f"\n[ERROR] Dataset directory not found: '{data_path}'", file=sys.stderr)
        print("Please verify that the folder path exists and contains the tea grade subfolders.", file=sys.stderr)
        sys.exit(1)

    output_path = Path(args.output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    # 4. Load base dataset via ImageFolder
    try:
        base_dataset = datasets.ImageFolder(root=str(data_path))
    except Exception as e:
        print(f"\n[ERROR] Failed to load dataset using ImageFolder: {e}", file=sys.stderr)
        sys.exit(1)

    class_names = base_dataset.classes
    num_classes = len(class_names)
    print(f"Loaded {len(base_dataset)} images across {num_classes} classes:")
    for idx, cname in enumerate(class_names):
        count = sum(1 for _, target in base_dataset.samples if target == idx)
        print(f"  [{idx}] {cname:<14}: {count:>5} images")

    if num_classes < 2:
        print(f"\n[ERROR] Need at least 2 classes for classification. Found {num_classes}.", file=sys.stderr)
        sys.exit(1)

    # 5. Stratified split (80/10/10)
    train_idx, val_idx, test_idx = create_stratified_splits(
        base_dataset=base_dataset,
        seed=args.seed,
        train_ratio=0.80,
        val_ratio=0.10,
        test_ratio=0.10
    )

    # 6. Transformations (ImageNet normalization and training augmentation)
    train_transform = transforms.Compose([
        transforms.RandomResizedCrop(224, scale=(0.8, 1.0)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomVerticalFlip(p=0.5),
        transforms.RandomRotation(degrees=15),
        transforms.ColorJitter(brightness=0.1, contrast=0.1, saturation=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    eval_transform = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    train_set = TransformedSubset(base_dataset, train_idx, transform=train_transform)
    val_set = TransformedSubset(base_dataset, val_idx, transform=eval_transform)
    test_set = TransformedSubset(base_dataset, test_idx, transform=eval_transform)

    train_loader = DataLoader(train_set, batch_size=args.batch_size, shuffle=True,
                              num_workers=args.num_workers, pin_memory=(device.type == "cuda"))
    val_loader = DataLoader(val_set, batch_size=args.batch_size, shuffle=False,
                            num_workers=args.num_workers, pin_memory=(device.type == "cuda"))
    test_loader = DataLoader(test_set, batch_size=args.batch_size, shuffle=False,
                             num_workers=args.num_workers, pin_memory=(device.type == "cuda"))

    # 7. Model instantiation
    print("\nInitializing torchvision EfficientNet-B0 with ImageNet pretrained weights...")
    try:
        model = efficientnet_b0(weights=EfficientNet_B0_Weights.DEFAULT)
    except Exception as e:
        print(f"[WARNING] Could not load online pretrained weights: {e}")
        print("Falling back to unweighted / cached architecture.")
        model = efficientnet_b0(weights=None)

    # Replace classification head
    in_features = model.classifier[1].in_features
    model.classifier[1] = nn.Linear(in_features, num_classes)
    model = model.to(device)

    # 8. Loss and Optimizer
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.AdamW(model.parameters(), lr=args.lr, weight_decay=args.weight_decay)

    # 9. Training Loop
    best_val_acc = 0.0
    best_val_loss = float("inf")
    best_epoch = 0
    checkpoint_path = output_path / "best_model.pth"

    print("\n" + "=" * 78)
    print("STARTING TRAINING LOOP")
    print("=" * 78)
    print(f"{'Epoch':<10} {'Train Loss':<14} {'Train Acc':<14} {'Val Loss':<14} {'Val Acc':<14} {'Status'}")
    print("-" * 78)

    start_time = time.time()

    for epoch in range(1, args.epochs + 1):
        epoch_start = time.time()

        train_loss, train_acc = train_one_epoch(model, train_loader, criterion, optimizer, device)
        val_loss, val_acc, _, _ = evaluate_model(model, val_loader, criterion, device)

        is_best = val_acc > best_val_acc or (val_acc == best_val_acc and val_loss < best_val_loss)
        status_tag = ""

        if is_best:
            best_val_acc = val_acc
            best_val_loss = val_loss
            best_epoch = epoch
            status_tag = "[BEST - SAVED]"

            checkpoint = {
                "epoch": epoch,
                "model_state_dict": model.state_dict(),
                "optimizer_state_dict": optimizer.state_dict(),
                "best_val_acc": best_val_acc,
                "best_val_loss": best_val_loss,
                "class_names": class_names,
                "class_to_idx": base_dataset.class_to_idx,
                "num_classes": num_classes,
                "architecture": "efficientnet_b0",
                "input_resolution": 224,
                "normalization": {
                    "mean": [0.485, 0.456, 0.406],
                    "std": [0.229, 0.224, 0.225]
                },
                "seed": args.seed,
                "train_samples": len(train_set),
                "val_samples": len(val_set),
                "test_samples": len(test_set),
            }
            torch.save(checkpoint, checkpoint_path)

        epoch_duration = time.time() - epoch_start
        print(f"[{epoch:>2}/{args.epochs:>2}]     "
              f"{train_loss:<14.4f} "
              f"{train_acc * 100:>6.2f}%       "
              f"{val_loss:<14.4f} "
              f"{val_acc * 100:>6.2f}%       "
              f"{status_tag} ({epoch_duration:.1f}s)")

    total_training_time = time.time() - start_time
    print("-" * 78)
    print(f"Training completed in {total_training_time / 60:.2f} minutes.")
    print(f"Best Validation Accuracy: {best_val_acc * 100:.2f}% (Epoch {best_epoch})")
    print(f"Checkpoint saved to: {checkpoint_path}")
    print("=" * 78 + "\n")

    # 10. Post-Training Test Set Evaluation
    print("=" * 78)
    print("EVALUATING HELD-OUT TEST SET (BEST CHECKPOINT)")
    print("=" * 78)

    if not checkpoint_path.exists():
        print(f"[ERROR] Checkpoint file '{checkpoint_path}' not found.", file=sys.stderr)
        sys.exit(1)

    print(f"Loading weights from: {checkpoint_path}")
    saved_cp = torch.load(checkpoint_path, map_location=device)
    model.load_state_dict(saved_cp["model_state_dict"])

    test_loss, test_acc, true_targets, pred_targets = evaluate_model(model, test_loader, criterion, device)
    metrics = compute_metrics(true_targets, pred_targets, class_names)

    print(f"\nTest Loss     : {test_loss:.4f}")
    print(f"Test Accuracy : {metrics['accuracy'] * 100:.2f}%")
    print(f"Macro Prec    : {metrics['macro_precision'] * 100:.2f}%")
    print(f"Macro Recall  : {metrics['macro_recall'] * 100:.2f}%")
    print(f"Macro F1      : {metrics['macro_f1'] * 100:.2f}%")

    print("\n" + "-" * 78)
    print(f"{'Class Name':<16} {'Precision':>12} {'Recall':>12} {'F1-Score':>12} {'Support':>12}")
    print("-" * 78)
    for c in metrics["per_class"]:
        print(f"{c['class_name']:<16} "
              f"{c['precision'] * 100:>11.2f}% "
              f"{c['recall'] * 100:>11.2f}% "
              f"{c['f1_score'] * 100:>11.2f}% "
              f"{c['support']:>12}")
    print("-" * 78)
    print(f"{'OVERALL (MACRO)':<16} "
              f"{metrics['macro_precision'] * 100:>11.2f}% "
              f"{metrics['macro_recall'] * 100:>11.2f}% "
              f"{metrics['macro_f1'] * 100:>11.2f}% "
              f"{len(test_set):>12}")
    print("=" * 78)

    # 11. Save Metrics to CSV
    metrics_csv_path = output_path / "test_metrics.csv"
    with open(metrics_csv_path, "w", encoding="utf-8") as f:
        f.write("Class,Precision,Recall,F1_Score,Support\n")
        for c in metrics["per_class"]:
            f.write(f"{c['class_name']},{c['precision']:.6f},{c['recall']:.6f},{c['f1_score']:.6f},{c['support']}\n")
        f.write("\nSummary Metric,Value\n")
        f.write(f"Test Loss,{test_loss:.6f}\n")
        f.write(f"Overall Accuracy,{metrics['accuracy']:.6f}\n")
        f.write(f"Macro Precision,{metrics['macro_precision']:.6f}\n")
        f.write(f"Macro Recall,{metrics['macro_recall']:.6f}\n")
        f.write(f"Macro F1,{metrics['macro_f1']:.6f}\n")

    print(f"\n[OK] Test metrics successfully saved to: {metrics_csv_path}")

    # 12. Save Confusion Matrix to CSV
    cm_csv_path = output_path / "test_confusion_matrix.csv"
    with open(cm_csv_path, "w", encoding="utf-8") as f:
        header = ["True/Pred"] + class_names
        f.write(",".join(header) + "\n")
        cm = metrics["confusion_matrix"]
        for row_idx, cname in enumerate(class_names):
            row_str = [cname] + [str(cm[row_idx, col_idx]) for col_idx in range(num_classes)]
            f.write(",".join(row_str) + "\n")

    print(f"[OK] Confusion matrix successfully saved to: {cm_csv_path}\n")


if __name__ == "__main__":
    main()
