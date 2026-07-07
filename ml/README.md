# FlowSight ML

Machine learning models and sample data for FlowSight traffic intelligence.

## Directory Structure

```
ml/
├── sample_data/          # Sample detection data and images
│   └── detections_sample.json
└── models/              # Placeholder for ONNX/PyTorch models
    └── yolov8n.onnx     # (would contain YOLOv8 ONNX model)
```

## Sample Data

The `sample_data/` directory contains example detection results in JSON format that simulate YOLOv8 object detection outputs.

### Detection Format

Each detection includes:
- **Bounding box**: x, y, width, height (in pixels)
- **Class**: vehicle type (car, truck, bus, motorcycle, van)
- **Confidence**: detection confidence score (0-1)
- **Speed**: estimated speed in km/h (optional)
- **Direction**: direction of travel (optional)
- **Tracking ID**: persistent object tracking ID

## Model Integration

In a production system, this would contain:

1. **YOLOv8 ONNX Model**: Pre-trained object detection model optimized for vehicle detection
2. **Custom Vehicle Classifier**: Fine-tuned model for vehicle type classification
3. **Speed Estimation Model**: Optical flow or tracking-based speed estimation
4. **Congestion Detection**: Custom model for traffic density analysis

## Simulated CV Pipeline

The current implementation simulates the CV pipeline with:
- Random vehicle detections with realistic bounding boxes
- Confidence scores between 0.75-0.99
- Vehicle types: car, truck, bus, motorcycle, van
- Speed estimates (20-80 km/h)
- Object tracking IDs

## Adding Real CV

To integrate real computer vision:

1. Place your ONNX model in `models/`
2. Update `inference/` service to load and run the model
3. Replace simulated detections with actual model predictions
4. Implement object tracking (e.g., SORT, DeepSORT)
5. Add speed estimation using optical flow or homography

## Example Model Export

```python
# Export YOLOv8 to ONNX
from ultralytics import YOLO

model = YOLO('yolov8n.pt')
model.export(format='onnx', dynamic=True)
```

## Performance Targets

- **Inference Time**: < 30ms per frame
- **Throughput**: 30+ FPS per camera
- **Accuracy**: mAP@0.5 > 0.85
- **Detection Confidence**: > 0.75 threshold
