# Component 03: YOLO11 Tea Grade Classification Suite

This folder contains the training and evaluation pipelines for Component 03's **Ultralytics YOLO11** tea grade classification model.

## Folder Structure

- `backend/app/components/component3/yolo11/`:
  - `predict.py`: Model loader, candidate resolution, global caching, and whole-image inference.
  - `train.py`: Whole-image classification training pipeline.
  - `evaluate.py`: Test dataset evaluation with confusion matrix, precision, recall, and F1 calculations.
  - `__init__.py`: Subpackage entrypoint exporting all inference, training, and evaluation functions.

- `backend/ml/training/yolo11/`:
  - `train_yolo11.py`: Standalone CLI training runner.
  - `evaluate_yolo11.py`: Standalone CLI evaluation runner.

## Usage

### 1. Training YOLO11
```bash
python backend/ml/training/yolo11/train_yolo11.py --data "D:\Aththama research eka\Tea_YOLO_Dataset_JPG" --epochs 50 --batch 32
```

### 2. Evaluating YOLO11
```bash
python backend/ml/training/yolo11/evaluate_yolo11.py --test-dir "D:\Aththama research eka\Tea_YOLO_Dataset_JPG\test"
```
