import { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, RotateCcw } from 'lucide-react';

const FaceCapture = ({ onCapture, captured = false }) => {
  const webcamRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      onCapture(imageSrc);
    }
  }, [onCapture]);

  const retake = () => {
    onCapture(null);
  };

  return (
    <div className="space-y-4">
      <div className="relative bg-slate-800 rounded-lg overflow-hidden">
        {!captured ? (
          <>
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              className="w-full h-64 object-cover"
              onUserMedia={() => setIsReady(true)}
            />
            {!isReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
                <div className="text-center text-slate-400">
                  <Camera className="w-12 h-12 mx-auto mb-2" />
                  <p>Initializing camera...</p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="h-64 flex items-center justify-center bg-green-900/20 border-2 border-green-500/50">
            <div className="text-center text-green-400">
              <Camera className="w-12 h-12 mx-auto mb-2" />
              <p>Face captured successfully!</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        {!captured ? (
          <button
            onClick={capture}
            disabled={!isReady}
            className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 text-white px-4 py-2 rounded-lg font-medium transition flex items-center justify-center gap-2"
          >
            <Camera className="w-4 h-4" />
            Capture Face
          </button>
        ) : (
          <button
            onClick={retake}
            className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-medium transition flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Retake Photo
          </button>
        )}
      </div>
    </div>
  );
};

export default FaceCapture;