import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { DraggableEmoji, BrushColor, ToolType, ImageMode } from '../types';
import { X, Scaling } from 'lucide-react';

interface ReceiptPaperProps {
  image: string | null;
  brushColor: BrushColor;
  activeTool: ToolType;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  brushSize: number;
  brushOpacity: number;
  isPrinting: boolean;
  imageMode: ImageMode;
}

export interface ReceiptPaperHandle {
  save: () => void;
}

const ReceiptPaper = forwardRef<ReceiptPaperHandle, ReceiptPaperProps>(({
  image,
  brushColor,
  activeTool,
  canvasRef,
  brushSize,
  brushOpacity,
  isPrinting,
  imageMode
}, ref) => {
  const [emojis, setEmojis] = useState<DraggableEmoji[]>([]);
  const [draggedEmoji, setDraggedEmoji] = useState<string | null>(null);
  const [selectedEmojiId, setSelectedEmojiId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const processedCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);

  // Apply filters to image whenever image or mode changes
  useEffect(() => {
    if (image && imageRef.current && processedCanvasRef.current) {
      const img = imageRef.current;
      const canvas = processedCanvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        if (imageMode === 'retro' || imageMode === 'thermal') {
          // Grayscale conversion
          for (let i = 0; i < data.length; i += 4) {
             const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
             data[i] = avg; // R
             data[i + 1] = avg; // G
             data[i + 2] = avg; // B
          }
        }

        if (imageMode === 'thermal') {
           // Floyd-Steinberg Dithering
           const w = canvas.width;
           for (let y = 0; y < canvas.height; y++) {
             for (let x = 0; x < w; x++) {
                const idx = (y * w + x) * 4;
                const oldPixel = data[idx];
                const newPixel = oldPixel < 128 ? 0 : 255;
                
                const quantError = oldPixel - newPixel;
                
                data[idx] = newPixel;
                data[idx + 1] = newPixel;
                data[idx + 2] = newPixel;

                // Distribute error
                if (x + 1 < w) {
                  data[(y * w + x + 1) * 4] += quantError * 7 / 16;
                }
                if (x - 1 >= 0 && y + 1 < canvas.height) {
                  data[((y + 1) * w + x - 1) * 4] += quantError * 3 / 16;
                }
                if (y + 1 < canvas.height) {
                   data[((y + 1) * w + x) * 4] += quantError * 5 / 16;
                }
                if (x + 1 < w && y + 1 < canvas.height) {
                   data[((y + 1) * w + x + 1) * 4] += quantError * 1 / 16;
                }
             }
           }
        }
        
        ctx.putImageData(imageData, 0, 0);
      }
    }
  }, [image, imageMode]);

  // Expose save functionality to parent
  useImperativeHandle(ref, () => ({
    save: async () => {
      const mainCanvas = canvasRef.current;
      const processedImageCanvas = processedCanvasRef.current;

      if (!mainCanvas || !processedImageCanvas) return;

      // Create a temporary high-res canvas for compositing
      const saveCanvas = document.createElement('canvas');
      const ctx = saveCanvas.getContext('2d');
      if (!ctx) return;

      const scaleFactor = 2;
      const rect = mainCanvas.getBoundingClientRect();
      saveCanvas.width = rect.width * scaleFactor;
      saveCanvas.height = rect.height * scaleFactor;

      // Draw Paper Background color
      ctx.fillStyle = '#FDFBF7';
      ctx.fillRect(0,0, saveCanvas.width, saveCanvas.height);

      // 1. Draw the Base Image (Processed)
      const imgRatio = processedImageCanvas.width / processedImageCanvas.height;
      const canvasRatio = saveCanvas.width / saveCanvas.height;
      
      let renderW, renderH, offsetX, offsetY;
      if (imgRatio > canvasRatio) {
        renderH = saveCanvas.height;
        renderW = renderH * imgRatio;
        offsetX = (saveCanvas.width - renderW) / 2;
        offsetY = 0;
      } else {
        renderW = saveCanvas.width;
        renderH = renderW / imgRatio;
        offsetX = 0;
        offsetY = (saveCanvas.height - renderH) / 2;
      }
      
      // If Color mode, add slight sepia for retro feel, otherwise pure
      if (imageMode === 'color') {
        ctx.filter = 'contrast(1.1) sepia(0.1) brightness(1.05)';
      }
      
      ctx.drawImage(processedImageCanvas, offsetX, offsetY, renderW, renderH);
      ctx.filter = 'none';

      // 2. Draw the Drawing Layer
      ctx.drawImage(mainCanvas, 0, 0, saveCanvas.width, saveCanvas.height);

      // 3. Draw Emojis
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      
      emojis.forEach(emoji => {
        const x = (emoji.x / 100) * saveCanvas.width;
        const y = (emoji.y / 100) * saveCanvas.height;
        const fontSize = 48 * scaleFactor * emoji.scale; 
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((emoji.rotation * Math.PI) / 180);
        ctx.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.fillText(emoji.char, 0, 0);
        ctx.restore();
      });

      // 4. Add Footer Branding for the "Receipt" look on the saved image
      ctx.font = `${12 * scaleFactor}px "Courier Prime", monospace`;
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.fillText("RETRO PRINT STUDIO // " + new Date().toLocaleDateString(), saveCanvas.width / 2, saveCanvas.height - (20 * scaleFactor));

      // Trigger Download
      const link = document.createElement('a');
      link.download = `retro-print-${Date.now()}.png`;
      link.href = saveCanvas.toDataURL('image/png');
      link.click();
    }
  }));

  // Initialize Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = 800; // Internal higher res
      canvas.height = 1000;
      const ctx = canvas.getContext('2d');
      if(ctx) {
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
      }
    }
  }, []);

  // Handle Drawing (Same as before)
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (activeTool !== 'pen') return;
    setIsDrawing(true);
    const pos = getCoordinates(e);
    setLastPos(pos);
    
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && pos) {
       ctx.beginPath();
       const internalBrushSize = brushSize * 2; 
       ctx.arc(pos.x, pos.y, internalBrushSize / 2, 0, Math.PI * 2);
       if (brushColor === 'eraser') {
         ctx.globalCompositeOperation = 'destination-out';
         ctx.globalAlpha = 1;
         ctx.fill();
       } else {
         ctx.globalCompositeOperation = 'source-over';
         ctx.fillStyle = brushColor;
         ctx.globalAlpha = brushOpacity;
         ctx.fill();
       }
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || activeTool !== 'pen' || !lastPos) return;
    e.preventDefault(); 
    
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    const currentPos = getCoordinates(e);
    const internalBrushSize = brushSize * 2;
    ctx.lineWidth = internalBrushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(lastPos.x, lastPos.y);
    ctx.lineTo(currentPos.x, currentPos.y);
    
    if (brushColor === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1; 
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = brushColor;
      ctx.globalAlpha = brushOpacity;
    }
    
    ctx.stroke();
    setLastPos(currentPos);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    setLastPos(null);
  };

  const handleEmojiMouseDown = (e: React.MouseEvent | React.TouchEvent, id: string) => {
    if (activeTool === 'pen') return;
    e.stopPropagation();
    setDraggedEmoji(id);
    setSelectedEmojiId(id);
  };

  const handleContainerMouseMove = (e: React.MouseEvent) => {
    if (draggedEmoji && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setEmojis(prev => prev.map(emoji => 
        emoji.id === draggedEmoji ? { ...emoji, x, y } : emoji
      ));
    }
  };

  const handleContainerMouseUp = () => {
    setDraggedEmoji(null);
  };

  const updateEmojiSize = (id: string, newScale: number) => {
    setEmojis(prev => prev.map(emoji => 
      emoji.id === id ? { ...emoji, scale: newScale } : emoji
    ));
  };

  const deleteEmoji = (id: string) => {
    setEmojis(prev => prev.filter(e => e.id !== id));
    if (selectedEmojiId === id) setSelectedEmojiId(null);
  };

  useEffect(() => {
    const handleAddEmoji = (e: CustomEvent) => {
      const char = e.detail;
      const newEmoji: DraggableEmoji = {
        id: Date.now().toString(),
        char,
        x: 50,
        y: 50,
        scale: 1,
        rotation: Math.random() * 20 - 10
      };
      setEmojis(prev => [...prev, newEmoji]);
      setSelectedEmojiId(newEmoji.id);
    };

    window.addEventListener('add-emoji' as any, handleAddEmoji as any);
    return () => window.removeEventListener('add-emoji' as any, handleAddEmoji as any);
  }, []);

  return (
    <div className={`relative w-full max-w-[440px] mx-auto -mt-10 pt-10 pb-20 z-10 transition-transform duration-1000 ${isPrinting ? 'animate-print-slide' : ''}`}>
      {/* Paper Body */}
      <div 
        ref={containerRef}
        className="bg-[#FDFBF7] min-h-[650px] relative shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] mx-6 p-5 flex flex-col items-center cursor-default"
        onMouseMove={handleContainerMouseMove}
        onMouseUp={handleContainerMouseUp}
        onMouseLeave={handleContainerMouseUp}
      >
        
        {/* Receipt Header */}
        <div className="w-full text-center opacity-70 mb-6 font-mono tracking-widest border-b-2 border-dashed border-black pb-4 select-none">
           <h2 className="text-2xl font-bold text-black uppercase scale-y-110">Receipt</h2>
           <div className="flex justify-between text-[10px] text-black mt-2 px-1 font-bold">
             <span>NO. {Math.floor(Math.random() * 10000)}</span>
             <span>{new Date().toLocaleDateString()}</span>
           </div>
        </div>

        {/* Drawing & Image Area */}
        <div className="relative w-full aspect-[4/5] bg-gray-100 mb-6 overflow-visible border-2 border-black group">
          
          {/* Base Image (Hidden source) */}
          {image && (
             <img ref={imageRef} src={image} className="hidden" alt="Source" />
          )}

          {/* Processed Canvas Display */}
          <canvas 
            ref={processedCanvasRef}
            className="w-full h-full object-cover absolute inset-0 pointer-events-none select-none"
            style={{ 
               filter: imageMode === 'color' ? 'contrast(1.1) sepia(0.1) brightness(1.05)' : 'none',
               imageRendering: imageMode === 'thermal' ? 'pixelated' : 'auto'
            }}
          />

          {!image && (
             <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#f4f4f4] text-black font-mono text-sm text-center p-8 select-none font-bold">
               [ NO_DATA ]<br/><br/>INSERT_MEDIA
             </div>
          )}

          {/* Drawing Canvas Layer */}
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 w-full h-full touch-none ${activeTool === 'pen' ? 'cursor-pen pointer-events-auto' : 'pointer-events-none'}`}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />

          {/* Emojis Layer */}
          {emojis.map(emoji => (
            <React.Fragment key={emoji.id}>
              <div
                className={`absolute text-5xl select-none cursor-move transition-transform filter drop-shadow-sm ${activeTool !== 'pen' ? 'pointer-events-auto' : 'pointer-events-none'} ${selectedEmojiId === emoji.id ? 'z-50 ring-2 ring-black rounded-lg bg-white/20' : 'z-30'}`}
                style={{
                  left: `${emoji.x}%`,
                  top: `${emoji.y}%`,
                  transform: `translate(-50%, -50%) rotate(${emoji.rotation}deg) scale(${emoji.scale})`,
                }}
                onMouseDown={(e) => handleEmojiMouseDown(e, emoji.id)}
              >
                {emoji.char}
              </div>
              
              {/* Emoji Controls */}
              {selectedEmojiId === emoji.id && activeTool !== 'pen' && (
                <div 
                  className="absolute z-50 bg-white shadow-[4px_4px_0_#000] border-2 border-black p-2 flex gap-2 items-center -translate-x-1/2 left-1/2"
                  style={{
                     left: `${emoji.x}%`,
                     top: `calc(${emoji.y}% - 4rem)`,
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <Scaling size={12} className="text-black" />
                  <input 
                    type="range" 
                    min="0.5" 
                    max="3" 
                    step="0.1" 
                    value={emoji.scale} 
                    onChange={(e) => updateEmojiSize(emoji.id, parseFloat(e.target.value))}
                    className="w-16 h-1 bg-gray-300 rounded-none appearance-none cursor-pointer accent-black"
                  />
                  <div className="w-px h-4 bg-black mx-1"></div>
                  <button onClick={() => deleteEmoji(emoji.id)} className="text-red-500 hover:text-red-700 font-bold">
                    <X size={16} />
                  </button>
                </div>
              )}
            </React.Fragment>
          ))}

        </div>

        {/* Footer Lines mimicking receipt text */}
        <div className="w-full space-y-3 font-mono text-[10px] text-black uppercase select-none font-bold">
          <div className="flex justify-between border-b border-black pb-1">
             <span>Item Description</span>
             <span>Amt</span>
          </div>
          <div className="flex justify-between">
             <span>Visual Memory</span>
             <span>1.00</span>
          </div>
           <div className="flex justify-between">
             <span>Mode</span>
             <span>{imageMode.toUpperCase()}</span>
          </div>
           <div className="flex justify-between">
             <span>Vibes</span>
             <span>99.99</span>
          </div>
          <div className="pt-4 text-center">
            **********************************<br/>
            THANK YOU FOR VISITING<br/>
            **********************************
          </div>
        </div>

        {/* Serrated Edge */}
        <div className="paper-edge"></div>
      </div>
    </div>
  );
});

export default ReceiptPaper;