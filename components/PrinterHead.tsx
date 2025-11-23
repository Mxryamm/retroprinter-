import React from 'react';
import { ImageMode } from '../types';

interface PrinterHeadProps {
  onUploadClick: () => void;
  onDownloadClick: () => void;
  onToggleEmojis: () => void;
  onToggleDrawing: () => void;
  isDrawingActive: boolean;
  isEmojiActive: boolean;
  hasImage: boolean;
  isPrinting: boolean;
  imageMode: ImageMode;
  onModeChange: (mode: ImageMode) => void;
}

const PrinterHead: React.FC<PrinterHeadProps> = ({ 
  onUploadClick, 
  onDownloadClick, 
  onToggleEmojis,
  onToggleDrawing,
  isDrawingActive,
  isEmojiActive,
  hasImage,
  isPrinting,
  imageMode,
  onModeChange
}) => {
  return (
    <div className={`relative z-20 w-full max-w-xl mx-auto transition-transform duration-100 ${isPrinting ? 'animate-rumble' : ''}`}>
      
      {/* 3D Depth Layer (The bottom extrusion) */}
      <div className="absolute top-4 left-2 right-2 bottom-[-10px] bg-[#555] rounded-3xl z-0 transform translate-y-2 shadow-2xl"></div>

      {/* Main Body - Realistic Plastic */}
      <div className="relative bg-gradient-to-b from-[#f0f0f0] to-[#d4d4d4] rounded-3xl p-6 pb-12 shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-2px_5px_rgba(0,0,0,0.1)] border border-white/40 overflow-hidden z-20">
        
        {/* Plastic Texture Grain */}
        <div className="absolute inset-0 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] pointer-events-none"></div>
        
        {/* Subtle Highlight Reflection on top curve */}
        <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-white/60 to-transparent pointer-events-none"></div>

        {/* Industrial Warning Stripe Top Bar */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-1 bg-yellow-500/80 shadow-[0_0_5px_rgba(255,200,0,0.5)]"></div>

        {/* Decorative Screw Heads */}
        <div className="absolute top-4 left-4 w-5 h-5 rounded-full bg-gradient-to-br from-[#ccc] to-[#999] shadow-[inset_1px_1px_2px_rgba(255,255,255,0.8),1px_1px_2px_rgba(0,0,0,0.3)] flex items-center justify-center border border-[#888]">
          <div className="w-2.5 h-0.5 bg-[#666] rotate-45 shadow-[inset_0_1px_1px_rgba(0,0,0,0.8)]"></div>
        </div>
        <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-gradient-to-br from-[#ccc] to-[#999] shadow-[inset_1px_1px_2px_rgba(255,255,255,0.8),1px_1px_2px_rgba(0,0,0,0.3)] flex items-center justify-center border border-[#888]">
          <div className="w-2.5 h-0.5 bg-[#666] -rotate-45 shadow-[inset_0_1px_1px_rgba(0,0,0,0.8)]"></div>
        </div>

        {/* --- Display & Control Cluster --- */}
        <div className="bg-[#2a2a2a] rounded-xl p-4 shadow-[inset_0_5px_10px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.2)] border-b border-white/10 flex flex-col md:flex-row items-center gap-4 relative z-20 mb-6">
           
           {/* LCD Screen - Glassy & Deep */}
           <div className="flex-[2] w-full relative bg-[#1a2226] h-16 rounded-md overflow-hidden border-4 border-[#111] shadow-[0_0_0_1px_#333]">
             <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(0,0,0,1)] z-10 pointer-events-none"></div>
             {/* Scanlines */}
             <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_2px,3px_100%] opacity-50 z-10 pointer-events-none"></div>
             {/* Glass Reflection */}
             <div className="absolute top-0 right-0 w-20 h-full bg-gradient-to-l from-white/5 to-transparent skew-x-12 z-20 pointer-events-none"></div>

             <div className="flex items-center justify-between w-full h-full px-4 z-0 font-mono relative">
               <span className="text-[#39ff14] text-xl tracking-widest font-bold truncate drop-shadow-[0_0_5px_rgba(57,255,20,0.8)]">
                 {isPrinting ? 'PROCESSING...' : 'READY_'}
               </span>
               <div className="flex gap-2">
                  <div className={`w-3 h-3 rounded-full shadow-[0_0_5px_#39ff14] ${!isPrinting ? 'bg-[#39ff14] animate-pulse' : 'bg-[#111]'}`}></div>
                  <div className={`w-3 h-3 rounded-full shadow-[0_0_5px_#ef4444] ${isPrinting ? 'bg-red-500 animate-pulse' : 'bg-[#111]'}`}></div>
               </div>
             </div>
           </div>

           {/* Primary Actions - Chunky Buttons */}
           <div className="flex gap-3">
             <button 
               onClick={onDownloadClick}
               disabled={!hasImage}
               className="group relative w-14 h-14 rounded-lg bg-gradient-to-b from-[#444] to-[#222] shadow-[0_4px_0_#000,0_5px_5px_rgba(0,0,0,0.3)] active:shadow-none active:translate-y-[4px] border-t border-white/10 transition-all flex flex-col items-center justify-center"
               title="SAVE"
             >
                <div className={`w-2 h-2 rounded-full mb-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)] ${hasImage ? 'bg-[#39ff14] shadow-[0_0_5px_#39ff14]' : 'bg-[#500]'}`}></div>
                <span className="text-gray-300 font-bold text-[10px] tracking-wider group-active:text-white">SAVE</span>
             </button>

             <button 
               onClick={onUploadClick}
               className="group relative w-14 h-14 rounded-lg bg-gradient-to-b from-[#fbbf24] to-[#d97706] shadow-[0_4px_0_#92400e,0_5px_5px_rgba(0,0,0,0.3)] active:shadow-none active:translate-y-[4px] border-t border-white/40 transition-all flex flex-col items-center justify-center"
               title="UPLOAD"
             >
                <div className="w-3 h-3 border-2 border-black/50 rounded-full mb-1 bg-red-500 shadow-inner"></div>
                <span className="text-black font-black text-[10px] tracking-wider group-active:opacity-80">LOAD</span>
             </button>
           </div>
        </div>

        {/* --- Lower Control Deck --- */}
        <div className="flex items-end justify-between px-2 mb-2 relative z-20">
          
          {/* Mode Slider Area */}
          <div className="bg-[#d4d4d4] p-1.5 rounded-lg shadow-[inset_1px_1px_4px_rgba(0,0,0,0.2),1px_1px_0_rgba(255,255,255,0.8)] border border-gray-400/50">
             <div className="flex gap-1 bg-[#222] p-1 rounded-md shadow-inner">
                {['color', 'retro', 'thermal'].map((m) => (
                  <button 
                     key={m}
                     onClick={() => onModeChange(m as ImageMode)}
                     className={`px-2 py-1 rounded-sm text-[9px] font-bold font-mono transition-all ${imageMode === m ? 'bg-[#39ff14] text-black shadow-[0_0_10px_rgba(57,255,20,0.5)]' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                     {m.toUpperCase()}
                  </button>
                ))}
             </div>
             <div className="text-center text-[8px] font-bold text-gray-500 mt-1 uppercase tracking-wider">Image Processor</div>
          </div>

          {/* Tools - Round Tactile Buttons */}
          <div className="flex items-center gap-4">
             <button 
                onClick={onToggleDrawing}
                className={`w-12 h-12 rounded-full border-4 border-[#333] shadow-[0_4px_5px_rgba(0,0,0,0.4)] flex items-center justify-center transition-all active:scale-95 ${isDrawingActive ? 'bg-gradient-to-br from-blue-400 to-blue-600 ring-2 ring-blue-300 ring-offset-2 ring-offset-[#d4d4d4]' : 'bg-gradient-to-br from-gray-200 to-gray-400'}`}
             >
               <span className={`font-black text-xs ${isDrawingActive ? 'text-white' : 'text-gray-600'}`}>PEN</span>
             </button>

             <button 
                onClick={onToggleEmojis}
                className={`w-12 h-12 rounded-full border-4 border-[#333] shadow-[0_4px_5px_rgba(0,0,0,0.4)] flex items-center justify-center transition-all active:scale-95 ${isEmojiActive ? 'bg-gradient-to-br from-yellow-300 to-yellow-500 ring-2 ring-yellow-200 ring-offset-2 ring-offset-[#d4d4d4]' : 'bg-gradient-to-br from-gray-200 to-gray-400'}`}
             >
               <span className="font-black text-lg">:)</span>
             </button>
          </div>
        </div>

        {/* --- The Dark Void (Paper Slot) --- */}
        <div className="absolute bottom-[-10px] left-6 right-6 h-10 bg-[#1a1a1a] rounded-b-lg border-x-4 border-t-8 border-[#333] shadow-[inset_0_10px_20px_rgba(0,0,0,1)] z-10 overflow-hidden">
           {/* Internal mechanical details hints */}
           <div className="w-full h-1 bg-[#222] mt-1 shadow-[0_1px_0_rgba(255,255,255,0.1)]"></div>
           <div className="flex justify-between px-8 mt-1">
             <div className="w-2 h-4 bg-[#000] rounded-b"></div>
             <div className="w-2 h-4 bg-[#000] rounded-b"></div>
           </div>
        </div>
        
      </div>
    </div>
  );
};

export default PrinterHead;