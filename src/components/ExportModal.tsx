import { Download, Film, Image as ImageIcon, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface ExportModalProps {
  isOpen: boolean;
  sceneTitle: string;
  duration: number;
  getCanvas: () => HTMLCanvasElement | null;
  onStartRecordingPlayback: () => void;
  onClose: () => void;
}

export function ExportModal({
  isOpen,
  sceneTitle,
  duration,
  getCanvas,
  onStartRecordingPlayback,
  onClose,
}: ExportModalProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const [recordSeconds, setRecordSeconds] = useState(Math.min(5, Math.round(duration)));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      if (recorderRef.current && recorderRef.current.state === 'recording') {
        recorderRef.current.stop();
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleClose = () => {
    if (isRecording) return;
    setStatusMessage(null);
    setProgress(0);
    onClose();
  };

  const slug = sceneTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'animation';

  const handleDownloadPNG = () => {
    const canvas = getCanvas();
    if (!canvas) {
      setStatusMessage('Canvas is not ready yet. Try again in a moment.');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${slug}-frame.png`;
      link.href = dataUrl;
      link.click();
      setStatusMessage('PNG frame downloaded.');
    } catch {
      setStatusMessage('Unable to capture frame from this canvas.');
    }
  };

  const handleRecordWebM = () => {
    const canvas = getCanvas();
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setStatusMessage('Video recording is not supported in this browser. Use PNG export instead.');
      return;
    }

    try {
      onStartRecordingPlayback();
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      recorderRef.current = recorder;

      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${slug}.webm`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        setIsRecording(false);
        setProgress(100);
        setStatusMessage('WebM video exported and downloaded.');
      };

      setIsRecording(true);
      setProgress(0);
      setStatusMessage('Recording live animation...');
      recorder.start();

      const startMs = performance.now();
      const totalMs = recordSeconds * 1000;

      timerRef.current = window.setInterval(() => {
        const elapsed = performance.now() - startMs;
        const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
        setProgress(pct);
        if (elapsed >= totalMs) {
          if (recorder.state === 'recording') {
            recorder.stop();
          }
        }
      }, 100);
    } catch {
      setIsRecording(false);
      setStatusMessage('Recording failed to initialize. Please try PNG export.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#13161D] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="export-dialog-title" className="text-base font-semibold text-[#F3F5F8]">
              Export Animation
            </h2>
            <p className="mt-1 text-xs text-[#9AA3B2]">
              Capture {sceneTitle} directly from the live render stage.
            </p>
          </div>
          <button
            type="button"
            disabled={isRecording}
            onClick={handleClose}
            aria-label="Close export dialog"
            className="rounded-lg p-1.5 text-[#9AA3B2] transition-colors hover:bg-white/5 hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* WebM Recording */}
          <div className="rounded-lg border border-white/10 bg-[#0B0D11] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Film className="h-4 w-4 text-indigo-400" />
                <div>
                  <div className="text-sm font-medium text-[#F3F5F8]">WebM Video Clip</div>
                  <div className="text-xs text-[#9AA3B2]">30 FPS direct canvas capture</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {[3, 5, 8].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={isRecording}
                    onClick={() => setRecordSeconds(sec)}
                    className={`font-mono-tabular rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                      recordSeconds === sec
                        ? 'bg-[#222736] text-white'
                        : 'text-[#9AA3B2] hover:text-white'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            {isRecording && (
              <div className="mt-3">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="font-mono-tabular mt-1.5 flex justify-between text-[11px] text-[#9AA3B2]">
                  <span>Capturing frames</span>
                  <span>{progress}%</span>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={isRecording}
              onClick={handleRecordWebM}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isRecording ? 'Recording...' : `Record ${recordSeconds}s WebM`}</span>
            </button>
          </div>

          {/* PNG Snapshot */}
          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0B0D11] p-4">
            <div className="flex items-center gap-2.5">
              <ImageIcon className="h-4 w-4 text-[#9AA3B2]" />
              <div>
                <div className="text-sm font-medium text-[#F3F5F8]">Current Frame PNG</div>
                <div className="text-xs text-[#9AA3B2]">Lossless still image snapshot</div>
              </div>
            </div>
            <button
              type="button"
              disabled={isRecording}
              onClick={handleDownloadPNG}
              className="shrink-0 whitespace-nowrap rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#F3F5F8] transition-colors hover:bg-white/5 disabled:opacity-40"
            >
              Save PNG
            </button>
          </div>

          {statusMessage && (
            <p className="text-center text-xs text-indigo-300" role="status">
              {statusMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
