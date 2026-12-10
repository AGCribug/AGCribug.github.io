// Classic worker because the bundled MediaPipe WASM loader uses importScripts.
self.exports = {};
let model;
self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'start') {
      importScripts('./wasm/vision-bundle.js');
      const { FilesetResolver, HandLandmarker } = self.exports;
      const files = await FilesetResolver.forVisionTasks(
        new URL('./wasm/', self.location.href).href.replace(/\/$/, ''),
      );
      if (data.reportRuntime) self.postMessage({ type: 'runtime' });
      model = await HandLandmarker.createFromOptions(files, {
        baseOptions: {
          modelAssetPath: new URL('./models/hand_landmarker.task', self.location.href).href,
          delegate: data.delegate === 'GPU' ? 'GPU' : 'CPU',
        },
        runningMode: 'VIDEO',
        ...data.options,
      });
      self.postMessage({ type: 'ready' });
    } else if (data.type === 'frame') {
      try {
        const result = model.detectForVideo(data.frame, data.time);
        self.postMessage({
          type: 'result',
          ...(data.frameInfo
            ? { hands: result.landmarks, frameInfo: data.frameInfo }
            : { points: result.landmarks[0] || [] }),
          time: data.time,
        });
      } finally {
        data.frame.close();
      }
    }
  } catch (error) {
    self.postMessage({ type: 'error', message: String(error) });
  }
};
