import React from 'react';
import { BrushColor } from '../types';
import { Eraser, Minus, Plus, Droplets, Palette } from 'lucide-react';

interface ColorPickerProps {
  selectedColor: BrushColor;
  onSelectColor: (color: BrushColor) => void;
  isVisible: boolean;
  brushSize: number;
  setBrushSize: (size: number) => void;
  opacity: number;
  setOpacity: (opacity: number) => void;
}

const COLORS: BrushColor[] = ['#000000', '#FF0000', '#0000FF', '#008000', '#FFD700'];

const ColorPicker: React.FC<ColorPickerProps> = ({ 
  selectedColor, 
  onSelectColor, 
  isVisible,
  brushSize,
  setBrushSize,
  opacity,
  setOpacity
}) => {
  if (!isVisible) return null;

  return (
    <div className="absolute top-[380px] left-1/2 transform -translate-x-1/2 z-50 flex flex-col gap-3 bg-white/95 backdrop-blur-md p-4 rounded-3xl shadow-xl border border-gray-200 animate-in fade-in slide-in-from-bottom-2 min-w-[300px]">
      
      {/* Colors Row */}
      <div className="flex justify-between items-center w-full">
        <div className="flex gap-2 items-center">
          {COLORS.map(color => (
            <button
              key={color}
              onClick={() => onSelectColor(color)}
              className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 shadow-sm ${selectedColor === color ? 'border-gray-900 scale-110' : 'border-white/50'}`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
          
          {/* Custom Color Input */}
          <div className={`relative w-8 h-8 rounded-full overflow-hidden border-2 transition-all hover:scale-110 shadow-sm flex items-center justify-center bg-gradient-to-br from-purple-400 to-pink-500 ${!COLORS.includes(selectedColor as any) && selectedColor !== 'eraser' ? 'border-gray-900 scale-110' : 'border-white/50'}`}>
            <input 
              type="color" 
              className="absolute inset-0 w-[150%] h-[150%] -top-1/4 -left-1/4 cursor-pointer opacity-0"
              onChange={(e) => onSelectColor(e.target.value as BrushColor)}
              title="Custom Color"
            />
             <Palette size={14} className="text-white pointer-events-none" />
          </div>

        </div>
        <div className="w-px h-8 bg-gray-200 mx-1"></div>
        <button
          onClick={() => onSelectColor('eraser')}
          className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all hover:scale-110 shadow-sm ${selectedColor === 'eraser' ? 'bg-gray-200 border-gray-900' : 'bg-gray-100 border-gray-300 text-gray-500'}`}
          title="Eraser"
        >
          <Eraser size={16} />
        </button>
      </div>

      {/* Separator */}
      <div className="w-full h-px bg-gray-100"></div>

      {/* Controls */}
      <div className="space-y-3 px-1">
        
        {/* Size Slider */}
        <div className="flex items-center gap-3">
           <Minus size={14} className="text-gray-400" />
           <div className="flex-1 flex flex-col gap-1">
             <label className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Size: {brushSize}px</label>
             <input 
               type="range" 
               min="1" 
               max="30" 
               value={brushSize} 
               onChange={(e) => setBrushSize(parseInt(e.target.value))}
               className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
             />
           </div>
           <Plus size={14} className="text-gray-400" />
        </div>

        {/* Opacity Slider */}
        <div className="flex items-center gap-3">
           <Droplets size={14} className="text-gray-400" />
           <div className="flex-1 flex flex-col gap-1">
             <label className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Opacity: {Math.round(opacity * 100)}%</label>
             <input 
               type="range" 
               min="10" 
               max="100" 
               value={opacity * 100} 
               onChange={(e) => setOpacity(parseInt(e.target.value) / 100)}
               className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
             />
           </div>
        </div>

      </div>
    </div>
  );
};

export default ColorPicker;