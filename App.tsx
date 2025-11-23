import React, { useState, useRef, useEffect } from 'react';
import PrinterHead from './components/PrinterHead';
import ReceiptPaper, { ReceiptPaperHandle } from './components/ReceiptPaper';
import ColorPicker from './components/ColorPicker';
import { BrushColor, ToolType, ImageMode } from './types';

const EMOJI_LIST = ['😎', '📼', '👾', '🌈', '🍕', '🛹', '💾', '📸', '✨', '🍄', '👽', '🎸', '👟', '🥤', '🧢'];

// Custom Pixel Cloud Component
const PixelCloud = ({ className, size = 1 }: { className?: string, size?: number }) => {
  const blockSize = 6 * size;
  return (
    <div className={className} style={{ width: blockSize * 10, height: blockSize * 6 }}>
      {/* Simple Blocky Cloud Construction using divs */}
      <div style={{ position: 'absolute', left: blockSize * 2, top: 0, width: blockSize * 5, height: blockSize, background: 'white' }}></div>
      <div style={{ position: 'absolute', left: blockSize, top: blockSize, width: blockSize * 8, height: blockSize, background: 'white' }}></div>
      <div style={{ position: 'absolute', left: 0, top: blockSize * 2, width: blockSize * 10, height: blockSize * 2, background: 'white' }}></div>
      <div style={{ position: 'absolute', left: blockSize, top: blockSize * 4, width: blockSize * 8, height: blockSize, background: 'white' }}></div>
      
      {/* Shadow details */}
      <div style={{ position: 'absolute', left: blockSize * 2, top: blockSize * 4, width: blockSize * 6, height: blockSize, background: '#d1d5db' }}></div>
    </div>
  );
};

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [brushColor, setBrushColor] = useState<BrushColor>('#000000');
  const [activeTool, setActiveTool] = useState<ToolType>('none');
  const [brushSize, setBrushSize] = useState<number>(5);
  const [opacity, setOpacity] = useState<number>(1);
  const [isPrinting, setIsPrinting] = useState(false);
  const [imageMode, setImageMode] = useState<ImageMode>('color');
  const [isDragActive, setIsDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paperRef = useRef<ReceiptPaperHandle>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setIsPrinting(true);
        setTimeout(() => {
           setImage(reader.result as string);
           setTimeout(() => {
              setIsPrinting(false);
           }, 1500);
        }, 100);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDownload = () => {
    if (paperRef.current) {
      paperRef.current.save();
    }
  };

  const toggleDrawing = () => {
    setActiveTool(prev => prev === 'pen' ? 'none' : 'pen');
  };

  const toggleEmojis = () => {
    setActiveTool(prev => prev === 'emoji' ? 'none' : 'emoji');
  };

  const addEmoji = (emoji: string) => {
    window.dispatchEvent(new CustomEvent('add-emoji', { detail: emoji }));
  };

  // Drag and Drop Handlers
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      setIsDragActive(true);
    };
    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      setIsDragActive(false);
    };
    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      setIsDragActive(false);
      const file = e.dataTransfer?.files[0];
      if (file) processFile(file);
    };

    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, []);

  return (
    <div className={`min-h-screen w-full pb-20 pt-10 px-4 flex flex-col items-center justify-start overflow-x-hidden font-sans relative ${isDragActive ? 'drag-active' : ''}`}>
      
      {/* Animated Pixel Clouds Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-[10%] -left-[10%] opacity-80 animate-float" style={{ animationDuration: '40s' }}>
             <PixelCloud size={2} />
          </div>
          <div className="absolute top-[25%] -left-[20%] opacity-60 animate-float" style={{ animationDelay: '15s', animationDuration: '55s' }}>
             <PixelCloud size={1.5} />
          </div>
           <div className="absolute bottom-[35%] -left-[10%] opacity-40 animate-float" style={{ animationDelay: '5s', animationDuration: '35s' }}>
             <PixelCloud size={3} />
          </div>
      </div>

      {/* Instructions - Brutalist Box */}
      <div className="fixed top-1/2 left-10 transform -translate-y-1/2 hidden xl:block pointer-events-none z-10">
        <div className="font-jetbrains text-white space-y-6 text-sm tracking-wide">
          <div className="bg-black border-2 border-white shadow-[8px_8px_0px_rgba(0,0,0,0.5)] p-6">
            <h3 className="font-bold mb-4 text-[#ffff00] text-lg border-b-2 border-white pb-2">COMMAND_LIST</h3>
            <ul className="space-y-4 font-mono text-xs">
              <li className="flex items-center gap-3">
                <span className="bg-white text-black px-1 font-bold">[1]</span>
                <span>UPLOAD_IMAGE</span>
              </li>
               <li className="flex items-center gap-3">
                <span className="bg-white text-black px-1 font-bold">[2]</span>
                <span>SELECT_MODE (C/BW/BIT)</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="bg-white text-black px-1 font-bold">[3]</span>
                <span>EXECUTE_SCRIBBLE</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="bg-white text-black px-1 font-bold">[4]</span>
                <span>INITIATE_SAVE</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Status Box */}
      <div className="fixed top-1/2 right-10 transform -translate-y-1/2 hidden xl:block pointer-events-none z-10">
         <div className="font-jetbrains text-white text-right text-xs space-y-2 bg-black/50 p-4 border border-white/30 backdrop-blur-sm">
            <p className="text-[#00ff00] animate-pulse">● SYSTEM_READY</p>
            <p>MEM: 64MB_OK</p>
            <p>PWR: STABLE</p>
            <p>VER: 2.5.0-BETA</p>
            <p className="mt-2 text-[#ffff00]">MODE: {imageMode.toUpperCase()}</p>
         </div>
      </div>
      
      <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />

      {/* Main Interface */}
      <div className="w-full max-w-xl relative z-20 mt-10">
        
        <PrinterHead 
          onUploadClick={handleUploadClick}
          onDownloadClick={handleDownload}
          onToggleDrawing={toggleDrawing}
          onToggleEmojis={toggleEmojis}
          isDrawingActive={activeTool === 'pen'}
          isEmojiActive={activeTool === 'emoji'}
          hasImage={!!image}
          isPrinting={isPrinting}
          imageMode={imageMode}
          onModeChange={setImageMode}
        />

        <div className="relative z-30">
             <ColorPicker 
                isVisible={activeTool === 'pen'} 
                selectedColor={brushColor} 
                onSelectColor={setBrushColor}
                brushSize={brushSize}
                setBrushSize={setBrushSize}
                opacity={opacity}
                setOpacity={setOpacity}
             />
             
             {activeTool === 'emoji' && (
                <div className="absolute top-[380px] left-1/2 transform -translate-x-1/2 z-50 w-72 bg-white border-4 border-black p-4 shadow-[8px_8px_0px_rgba(0,0,0,0.5)]">
                  <div className="text-center text-xs font-bold text-black mb-2 uppercase font-jetbrains bg-yellow-300 border-b-2 border-black">SELECT_STICKER</div>
                  <div className="grid grid-cols-5 gap-2 max-h-48 overflow-y-auto pr-1">
                    {EMOJI_LIST.map(char => (
                      <button 
                        key={char}
                        onClick={() => addEmoji(char)}
                        className="text-2xl hover:bg-gray-200 p-1"
                      >
                        {char}
                      </button>
                    ))}
                  </div>
                </div>
             )}
        </div>

        <ReceiptPaper 
          ref={paperRef}
          image={image}
          brushColor={brushColor}
          activeTool={activeTool}
          canvasRef={canvasRef}
          brushSize={brushSize}
          brushOpacity={opacity}
          isPrinting={isPrinting}
          imageMode={imageMode}
        />

      </div>

      <div className="fixed bottom-4 text-white/40 font-mono text-[10px] text-center w-full pointer-events-none">
        /// EST. 1999 /// RETRO_PRINT_STUDIO ///
      </div>

    </div>
  );
};

export default App;