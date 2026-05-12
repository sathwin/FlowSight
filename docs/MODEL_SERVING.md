# Model Serving Architecture

## Overview

FlowSight demonstrates a production-grade ML model serving architecture for real-time computer vision inference. While the current implementation uses simulated YOLOv8 detections, the architecture is designed to support actual deep learning models with minimal changes.

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Camera    │────▶│   Ingestion  │────▶│   Inference │
│   Streams   │     │    Worker    │     │   Service   │
└─────────────┘     └──────────────┘     └─────────────┘
                            │                     │
                            ▼                     ▼
                    ┌──────────────┐     ┌─────────────┐
                    │    Kafka     │     │    Model    │
                    │    Events    │     │    Cache    │
                    └──────────────┘     └─────────────┘
```

## Components

### 1. Inference Service

**Location**: `inference/inference_service.py`

**Responsibilities**:
- Load and manage ML models (ONNX, PyTorch, TensorFlow)
- Batch processing for optimal GPU utilization
- Model warmup and health checks
- Inference result caching
- Metrics collection (latency, throughput, accuracy)

**Key Features**:
```python
class InferenceService:
    def __init__(self, model_path: str, use_gpu: bool = False):
        """
        Initialize inference service

        Args:
            model_path: Path to ONNX model
            use_gpu: Enable GPU acceleration
        """
        self.model = self._load_model(model_path)
        self.device = "cuda" if use_gpu else "cpu"

    async def detect_vehicles(
        self,
        image: np.ndarray,
        confidence_threshold: float = 0.75
    ) -> Dict[str, Any]:
        """Run vehicle detection on image"""
        # Preprocessing
        # Model inference
        # Postprocessing (NMS, filtering)
        # Return structured results
```

### 2. Model Loading Strategy

**Supported Formats**:
- **ONNX**: Primary format for production (best performance)
- **PyTorch**: For research and experimentation
- **TensorFlow**: Legacy model support

**Loading Example**:
```python
import onnxruntime as ort

# Create inference session
session = ort.InferenceSession(
    model_path,
    providers=['CUDAExecutionProvider', 'CPUExecutionProvider']
)

# Run inference
outputs = session.run(
    None,
    {"images": preprocessed_image}
)
```

### 3. Preprocessing Pipeline

**Image Preprocessing**:
1. Resize to model input size (640x640 for YOLOv8)
2. Normalize pixel values (0-1 or -1 to 1)
3. Convert to NCHW format (batch, channels, height, width)
4. Create batches for efficient processing

**Code Example**:
```python
def preprocess_image(image: np.ndarray, input_size: Tuple[int, int]) -> np.ndarray:
    """
    Preprocess image for YOLO inference

    Args:
        image: Input image (H, W, C)
        input_size: Model input size (height, width)

    Returns:
        Preprocessed image tensor (1, 3, H, W)
    """
    # Resize while maintaining aspect ratio
    resized = letterbox(image, input_size)

    # Normalize
    normalized = resized.astype(np.float32) / 255.0

    # Transpose to (C, H, W)
    transposed = np.transpose(normalized, (2, 0, 1))

    # Add batch dimension
    batched = np.expand_dims(transposed, 0)

    return batched
```

### 4. Postprocessing Pipeline

**Output Processing**:
1. Parse model outputs (bounding boxes, scores, classes)
2. Apply Non-Maximum Suppression (NMS)
3. Filter by confidence threshold
4. Scale boxes to original image dimensions
5. Assign tracking IDs

**NMS Implementation**:
```python
def non_max_suppression(
    boxes: np.ndarray,
    scores: np.ndarray,
    iou_threshold: float = 0.45
) -> List[int]:
    """
    Apply Non-Maximum Suppression

    Args:
        boxes: Bounding boxes (N, 4)
        scores: Confidence scores (N,)
        iou_threshold: IoU threshold for suppression

    Returns:
        Indices of boxes to keep
    """
    # Sort by score
    sorted_indices = np.argsort(scores)[::-1]

    keep = []
    while len(sorted_indices) > 0:
        # Keep highest scoring box
        idx = sorted_indices[0]
        keep.append(idx)

        # Calculate IoU with remaining boxes
        ious = calculate_iou(boxes[idx], boxes[sorted_indices[1:]])

        # Filter boxes with high IoU
        sorted_indices = sorted_indices[1:][ious < iou_threshold]

    return keep
```

### 5. Batch Processing

**Why Batching?**
- Improved GPU utilization
- Higher throughput
- Reduced inference cost
- Better amortization of model loading overhead

**Implementation**:
```python
class BatchProcessor:
    def __init__(self, batch_size: int = 8, max_wait_time: float = 0.1):
        self.batch_size = batch_size
        self.max_wait_time = max_wait_time
        self.queue = asyncio.Queue()

    async def process_batch(self):
        """Process batched requests"""
        while True:
            batch = []
            timeout = time.time() + self.max_wait_time

            # Collect requests until batch is full or timeout
            while len(batch) < self.batch_size and time.time() < timeout:
                try:
                    request = await asyncio.wait_for(
                        self.queue.get(),
                        timeout=timeout - time.time()
                    )
                    batch.append(request)
                except asyncio.TimeoutError:
                    break

            if batch:
                # Run inference on batch
                results = await self.model.infer_batch([r.image for r in batch])

                # Send results back
                for request, result in zip(batch, results):
                    request.future.set_result(result)
```

## Performance Optimization

### 1. Model Optimization

**ONNX Quantization**:
```python
from onnxruntime.quantization import quantize_dynamic

# Quantize model to INT8
quantize_dynamic(
    model_input='yolov8n.onnx',
    model_output='yolov8n_int8.onnx',
    weight_type=QuantType.QInt8
)
```

**TensorRT Optimization** (NVIDIA GPUs):
```python
import tensorrt as trt

# Build optimized engine
builder = trt.Builder(logger)
network = builder.create_network()
parser = trt.OnnxParser(network, logger)

# Parse ONNX model
with open('yolov8n.onnx', 'rb') as model:
    parser.parse(model.read())

# Build engine with FP16 precision
config = builder.create_builder_config()
config.set_flag(trt.BuilderFlag.FP16)

engine = builder.build_engine(network, config)
```

### 2. Caching Strategy

**Model Caching**:
- Cache model weights in memory
- Lazy loading for multiple models
- LRU eviction policy

**Result Caching**:
```python
from functools import lru_cache

@lru_cache(maxsize=1000)
def get_cached_detection(image_hash: str) -> DetectionResult:
    """Cache detection results by image hash"""
    pass
```

### 3. GPU Optimization

**Multi-GPU Support**:
```python
import torch.nn as nn
from torch.nn.parallel import DataParallel

# Wrap model for multi-GPU
model = DataParallel(model, device_ids=[0, 1, 2, 3])
```

**Mixed Precision**:
```python
from torch.cuda.amp import autocast, GradScaler

with autocast():
    output = model(input)
```

## Monitoring & Metrics

### Key Metrics

1. **Latency Metrics**:
   - P50, P95, P99 inference latency
   - End-to-end latency
   - Preprocessing/postprocessing time

2. **Throughput Metrics**:
   - Frames per second (FPS)
   - Requests per second
   - Batch utilization

3. **Accuracy Metrics**:
   - Average confidence
   - Detection rate
   - False positive rate

4. **Resource Metrics**:
   - GPU utilization
   - Memory usage
   - CPU usage

### Prometheus Metrics

```python
from prometheus_client import Histogram, Counter, Gauge

# Latency histogram
inference_duration = Histogram(
    'model_inference_duration_seconds',
    'Model inference duration',
    buckets=[0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1.0]
)

# Throughput counter
frames_processed = Counter(
    'frames_processed_total',
    'Total frames processed',
    ['model', 'camera_id']
)

# GPU metrics
gpu_utilization = Gauge(
    'gpu_utilization_percent',
    'GPU utilization percentage',
    ['gpu_id']
)
```

## Deployment

### Docker Container

```dockerfile
FROM nvcr.io/nvidia/pytorch:23.10-py3

# Install dependencies
RUN pip install onnxruntime-gpu opencv-python

# Copy model and code
COPY models/yolov8n.onnx /models/
COPY inference/ /app/inference/

# Set environment
ENV MODEL_PATH=/models/yolov8n.onnx
ENV USE_GPU=true

CMD ["python", "-m", "inference.inference_service"]
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: inference-worker
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: inference
        image: flowsight/inference:latest
        resources:
          limits:
            nvidia.com/gpu: 1
          requests:
            nvidia.com/gpu: 1
        env:
        - name: MODEL_PATH
          value: /models/yolov8n.onnx
```

## Model Updates

### Blue-Green Deployment

1. Deploy new model version alongside old
2. Route small percentage of traffic to new model
3. Monitor metrics (accuracy, latency)
4. Gradually increase traffic to new model
5. Deprecate old model

### A/B Testing

```python
class ModelRouter:
    def __init__(self):
        self.model_a = load_model("yolov8n.onnx")
        self.model_b = load_model("yolov8s.onnx")

    async def route_request(self, image: np.ndarray) -> DetectionResult:
        # Route 10% to model B
        if random.random() < 0.1:
            return await self.model_b.infer(image)
        else:
            return await self.model_a.infer(image)
```

## Best Practices

1. **Model Versioning**: Use semantic versioning for models
2. **Warm-up**: Run dummy inferences on startup
3. **Health Checks**: Implement model health endpoints
4. **Graceful Degradation**: Fall back to simpler models under load
5. **Circuit Breaker**: Protect against cascading failures
6. **Load Shedding**: Drop requests when overloaded
7. **Request Queuing**: Buffer requests during spikes
8. **Monitoring**: Track all key metrics
9. **Logging**: Log inference results for debugging
10. **Testing**: Test with various input sizes and edge cases

## Troubleshooting

### High Latency

- Check GPU utilization
- Verify batch size configuration
- Profile preprocessing/postprocessing
- Consider model quantization

### Low Throughput

- Increase batch size
- Add more replicas
- Use multi-GPU setup
- Optimize preprocessing pipeline

### Memory Issues

- Reduce batch size
- Use model quantization
- Clear cache periodically
- Monitor memory leaks

## Future Enhancements

1. **Model Ensemble**: Combine multiple models for better accuracy
2. **Dynamic Batching**: Adjust batch size based on load
3. **Model Compression**: Use pruning and distillation
4. **Edge Deployment**: Deploy models on edge devices
5. **Federated Learning**: Train on distributed data
6. **AutoML**: Automatically select best model configuration
7. **Model Monitoring**: Detect model drift and degradation
8. **Feature Store**: Cache and reuse extracted features

## Resources

- [YOLOv8 Documentation](https://docs.ultralytics.com/)
- [ONNX Runtime](https://onnxruntime.ai/)
- [TensorRT](https://developer.nvidia.com/tensorrt)
- [Model Optimization Guide](https://github.com/onnx/onnx-tensorrt)
