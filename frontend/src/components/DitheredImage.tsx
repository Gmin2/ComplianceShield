import { useRef, useEffect, useState } from 'react';

interface DitheredImageProps {
  src: string;
  alt: string;
  className?: string;
  pixelSize?: number;
}

export function DitheredImage({
  src,
  alt,
  className = '',
  pixelSize = 2,
}: DitheredImageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.floor(rect.width);
      const h = Math.floor(rect.height);

      canvas.width = w;
      canvas.height = h;

      // Draw image scaled to contain (show full image, letterbox if needed)
      const imgRatio = img.width / img.height;
      const canvasRatio = w / h;
      // Scale down to 75% to zoom out, centered
      const scale = 1.25;
      let dx = 0, dy = 0, dw = w, dh = h;
      if (imgRatio > canvasRatio) {
        dh = w / imgRatio;
        dy = (h - dh) / 2;
      } else {
        dw = h * imgRatio;
        dx = (w - dw) / 2;
      }
      // Apply zoom-out scale
      const sdw = dw * scale;
      const sdh = dh * scale;
      const sdx = dx + (dw - sdw) / 2;
      const sdy = dy + (dh - sdh) / 2;
      ctx.drawImage(img, 0, 0, img.width, img.height, sdx, sdy, sdw, sdh);

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Bayer 4x4 ordered dither matrix (normalized 0-1)
      const bayer = [
        [0 / 16, 8 / 16, 2 / 16, 10 / 16],
        [12 / 16, 4 / 16, 14 / 16, 6 / 16],
        [3 / 16, 11 / 16, 1 / 16, 9 / 16],
        [15 / 16, 7 / 16, 13 / 16, 5 / 16],
      ];

      // Create output imageData (start black)
      const out = ctx.createImageData(w, h);
      const od = out.data;

      const ps = pixelSize;
      const darken = 0.7;

      for (let y = 0; y < h; y += ps) {
        for (let x = 0; x < w; x += ps) {
          // Sample average color in block
          let rSum = 0, gSum = 0, bSum = 0, count = 0;
          for (let by = 0; by < ps && y + by < h; by++) {
            for (let bx = 0; bx < ps && x + bx < w; bx++) {
              const idx = ((y + by) * w + (x + bx)) * 4;
              rSum += data[idx];
              gSum += data[idx + 1];
              bSum += data[idx + 2];
              count++;
            }
          }

          const r = (rSum / count) * darken;
          const g = (gSum / count) * darken;
          const b = (bSum / count) * darken;

          const threshold = bayer[(y / ps | 0) % 4][(x / ps | 0) % 4];

          // Dither each channel independently — scattered dots
          const rOn = (r / 255) > threshold;
          const gOn = (g / 255) > threshold;
          const bOn = (b / 255) > threshold;

          if (rOn || gOn || bOn) {
            // Only draw a single dot (1px) at center of block for scatter effect
            const cx = x + Math.floor(ps / 2);
            const cy = y + Math.floor(ps / 2);
            if (cx < w && cy < h) {
              const oi = (cy * w + cx) * 4;
              od[oi] = rOn ? Math.min(255, Math.round(r * 1.6)) : 0;
              od[oi + 1] = gOn ? Math.min(255, Math.round(g * 1.6)) : 0;
              od[oi + 2] = bOn ? Math.min(255, Math.round(b * 1.6)) : 0;
              od[oi + 3] = 255;
            }
          }
        }
      }

      // Apply dithered blue vignette into the output data
      const vignetteDepth = 0.4;
      for (let y = 0; y < h; y += ps) {
        for (let x = 0; x < w; x += ps) {
          const edgeX = Math.min(x / w, 1 - x / w) / vignetteDepth;
          const edgeY = Math.min(y / h, 1 - y / h) / (vignetteDepth * 1.5);
          const edge = Math.min(edgeX, edgeY);
          const vigStrength = Math.max(0, 1 - edge);

          if (vigStrength > 0) {
            const cx = x + Math.floor(ps / 2);
            const cy = y + Math.floor(ps / 2);
            if (cx < w && cy < h) {
              const oi = (cy * w + cx) * 4;
              const thresh = bayer[(y / ps | 0) % 4][(x / ps | 0) % 4];

              // Scatter blue dots — more dots closer to edges
              if (vigStrength > thresh * 0.6) {
                const intensity = vigStrength * vigStrength;
                od[oi] = Math.min(255, od[oi] + Math.round(intensity * 15));
                od[oi + 1] = Math.min(255, od[oi + 1] + Math.round(intensity * 25));
                od[oi + 2] = Math.min(255, od[oi + 2] + Math.round(intensity * 120));
                od[oi + 3] = 255;
              }
            }
          }
        }
      }

      ctx.putImageData(out, 0, 0);

      // Subtle scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      for (let sy = 0; sy < h; sy += 4) {
        ctx.fillRect(0, sy, w, 1);
      }

      setLoaded(true);
    };

    img.src = src;
  }, [src, pixelSize]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className={`w-full h-full transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        aria-label={alt}
        role="img"
      />
    </div>
  );
}
