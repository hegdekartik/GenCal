import React from 'react';
import { ART_STYLES } from '../constants';
import { Sparkles, Wand2, Camera, Shuffle, ChevronDown } from 'lucide-react';

interface StyleSelectorProps {
  selectedStyleId: string;
  onSelectStyle: (styleId: string) => void;
  customPrompt: string;
  onCustomPromptChange: (prompt: string) => void;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ 
  selectedStyleId, 
  onSelectStyle, 
  customPrompt,
  onCustomPromptChange
}) => {
  const isOriginal = selectedStyleId === 'original';
  const isRemix = selectedStyleId === 'remix';
  const isSpecificStyle = !isOriginal && !isRemix;

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      
      {/* Main Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Option 1: Original */}
        <button
          onClick={() => onSelectStyle('original')}
          className={`
            relative flex flex-col items-center justify-center p-8 rounded-3xl border-2 transition-all duration-300 gap-4 group
            ${isOriginal 
              ? 'border-indigo-600 bg-indigo-50/50 shadow-xl scale-[1.02]' 
              : 'border-slate-200 bg-white hover:border-indigo-200 hover:shadow-lg'
            }
          `}
        >
          <div className={`p-4 rounded-2xl transition-colors ${isOriginal ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'}`}>
            <Camera size={32} strokeWidth={1.5} />
          </div>
          <div className="text-center space-y-2">
            <h3 className={`text-xl font-bold ${isOriginal ? 'text-indigo-900' : 'text-slate-900'}`}>Keep Original</h3>
            <p className="text-sm text-slate-500 leading-relaxed px-4">
              Use your photos exactly as they are. No AI transformation, just a beautiful layout.
            </p>
          </div>
          {isOriginal && (
             <div className="absolute top-4 right-4 text-indigo-600 animate-fade-in">
               <div className="bg-indigo-600 text-white rounded-full p-1">
                 <Sparkles size={12} />
               </div>
             </div>
          )}
        </button>

        {/* Option 2: Remix */}
        <button
          onClick={() => onSelectStyle('remix')}
          className={`
            relative flex flex-col items-center justify-center p-8 rounded-3xl border-2 transition-all duration-300 gap-4 group overflow-hidden
            ${isRemix 
              ? 'border-transparent ring-4 ring-indigo-300 shadow-2xl scale-[1.02]' 
              : 'border-slate-200 bg-white hover:border-indigo-200 hover:shadow-lg'
            }
          `}
        >
          {isRemix && (
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 opacity-10"></div>
          )}
          
          <div className={`p-4 rounded-2xl transition-colors relative z-10 ${isRemix ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-lg' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'}`}>
            <Shuffle size={32} strokeWidth={1.5} />
          </div>
          <div className="text-center space-y-2 relative z-10">
            <h3 className={`text-xl font-bold ${isRemix ? 'text-indigo-900' : 'text-slate-900'}`}>Creative Remix</h3>
            <p className="text-sm text-slate-500 leading-relaxed px-4">
              A surprise mix! We'll apply a different random artistic style to each month.
            </p>
          </div>
        </button>
      </div>

      {/* Divider */}
      <div className={`relative py-4 transition-opacity duration-300 ${isOriginal ? 'opacity-40' : 'opacity-100'}`}>
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-slate-200"></div>
        </div>
        <div className="relative flex justify-center">
          <span className="bg-slate-50 px-4 text-sm font-medium text-slate-400 uppercase tracking-wider">Or choose a specific theme</span>
        </div>
      </div>

      {/* Dropdown for specific styles */}
      <div className={`relative transition-all duration-300 ${isOriginal ? 'opacity-40 pointer-events-none grayscale' : 'opacity-100'}`}>
        <div className={`
          relative bg-white border rounded-2xl p-1 transition-all duration-200
          ${isSpecificStyle ? 'border-indigo-500 ring-4 ring-indigo-500/10 shadow-lg' : 'border-slate-200 shadow-sm hover:border-indigo-300'}
        `}>
          <select
            value={isOriginal || isRemix ? '' : selectedStyleId}
            onChange={(e) => onSelectStyle(e.target.value)}
            disabled={isOriginal}
            className="w-full appearance-none bg-transparent py-4 pl-6 pr-12 text-slate-900 font-semibold focus:outline-none cursor-pointer disabled:cursor-not-allowed"
          >
            <option value="" disabled>Select an artistic style...</option>
            {ART_STYLES.map((style) => (
              <option key={style.id} value={style.id}>
                {style.name} — {style.description}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-6 pointer-events-none text-slate-500">
            <ChevronDown size={20} />
          </div>
        </div>
        {isSpecificStyle && (
           <div className="mt-3 flex justify-center">
              <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                Active Theme: {ART_STYLES.find(s => s.id === selectedStyleId)?.name}
              </span>
           </div>
        )}
      </div>

      {/* Magic Editor Section */}
      <div className={`relative bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden mt-8 transition-all duration-300 ${isOriginal ? 'opacity-40 pointer-events-none select-none grayscale' : 'opacity-100'}`}>
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-60 pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
              <Wand2 size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Magic Editor</h3>
              <p className="text-slate-500 text-sm">Refine your result with a custom instruction (Overwrites selection).</p>
            </div>
          </div>
          
          <div className="relative">
            <textarea
              value={customPrompt}
              onChange={(e) => onCustomPromptChange(e.target.value)}
              disabled={isOriginal}
              placeholder='e.g., "Add a party hat to the main character," or "Make the lighting more dramatic like a sunset."'
              className="w-full p-4 pr-12 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[100px] text-sm leading-relaxed bg-slate-50 focus:bg-white transition-all resize-y placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed"
            />
            <div className="absolute bottom-4 right-4 pointer-events-none text-slate-300">
              <Sparkles size={16} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StyleSelector;