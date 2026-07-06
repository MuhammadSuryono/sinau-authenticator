import { Html5Qrcode } from "html5-qrcode";
import { Camera, Upload } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

interface QrScannerProps {
  onScan: (uri: string) => void;
  onError: (message: string) => void;
}

export function QrScanner({ onScan, onError }: QrScannerProps) {
  const scannerId = useId().replace(/:/g, "");
  const containerId = `qr-reader-${scannerId}`;
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;

    const startScanner = async () => {
      try {
        const scanner = new Html5Qrcode(containerId);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            if (decodedText.startsWith("otpauth://")) {
              scanner.stop().catch(() => {});
              onScan(decodedText);
            }
          },
          () => {},
        );

        if (!cancelled) {
          setScanning(true);
          setCameraError(null);
        }
      } catch (e) {
        if (!cancelled) {
          const message =
            e instanceof Error ? e.message : "Failed to access camera";
          setCameraError(message);
          onError(message);
        }
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
      scannerRef.current = null;
    };
  }, [containerId, onScan, onError]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const scanner = scannerRef.current ?? new Html5Qrcode(containerId);
      const result = await scanner.scanFile(file, false);
      if (result.startsWith("otpauth://")) {
        onScan(result);
      } else {
        onError("QR code does not contain a valid authenticator URI");
      }
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to read QR from image",
      );
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
        <div id={containerId} className="min-h-[240px] w-full" />
        {!scanning && !cameraError && (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-400">
            <Camera className="h-4 w-4 animate-pulse" />
            Starting camera...
          </div>
        )}
        {cameraError && (
          <div className="px-4 py-6 text-center text-sm text-amber-200">
            {cameraError}
          </div>
        )}
      </div>

      <div className="text-center text-xs text-slate-500">
        Point your camera at the QR code from your service provider
      </div>

      <div className="relative">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          <Upload className="h-4 w-4" />
          Upload QR Image
        </button>
      </div>
    </div>
  );
}
