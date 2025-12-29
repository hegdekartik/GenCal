import React from 'react';
import { CalendarMonth } from '../types';
import { Loader2, Download, CheckCircle, AlertTriangle, Sparkles, XCircle, Info } from 'lucide-react';

interface ProcessingViewProps {
  months: CalendarMonth[];
  isGenerating: boolean;
  progress: number;
  completedCount: number;
  onGenerate: () => void;
  onDownload: () => void;
}

const ProcessingView: React.FC<ProcessingViewProps> = ({
  months,
  isGenerating,
  progress,
  completedCount,
  onGenerate,
  onDownload
}) => {
  const uploadCount = months.filter(m => m.imageFile !== null).length;
  const allGenerated = months.filter(m => m.imageFile !== null).every(m => m.generatedImageUrl !== null);
  const hasErrors = months.some(m => m.status === 'error');
  const isReadyToBuild = uploadCount > 0;

  return (
    <div className="bg-white/80 backdrop-blur rounded-3xl shadow-xl border border-white/50 p-6 md:p-10 animate-fade-in">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 mb-10">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Final Preview</h2>
          <p className="text-slate-500 text-lg">
            {uploadCount < 12 
              ? `You've uploaded ${uploadCount} photos. Missing months will be blank grids.` 
              : "All months are ready for transformation!"}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          {!isGenerating && (!allGenerated || hasErrors) && (
            <button
              onClick={onGenerate}
              className={`px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-lg
                ${isReadyToBuild 
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:shadow-indigo-200 hover:-translate-y-0.5' 
                  : 'bg-indigo-600 text-white hover:-translate-y-0.5'
                }`}
            >
              <Sparkles size={20} className={isReadyToBuild ? "animate-pulse" : ""} />
              {hasErrors ? "Retry Failures" : isReadyToBuild ? "Generate AI Calendar" : "Build Blank Grid"}
            </button>
          )}

          {isGenerating && (
            <button disabled className="px-8 py-4 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center gap-3 border border-indigo-100 shadow-inner">
              <Loader2 className="animate-spin" size={20} />
              AI is Painting... {completedCount}/{uploadCount}
            </button>
          )}

          {allGenerated && !isGenerating && !hasErrors && (
            <button
              onClick={onDownload}
              className="px-8 py-4 rounded-xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-emerald-200 hover:-translate-y-0.5 shadow-lg flex items-center justify-center gap-3 transition-all transform active:scale-95"
            >
              <Download size={20} />
              Get 2026 PDF
            </button>
          )}
        </div>
      </div>

      {isGenerating && (
        <div className="mb-10 bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100">
          <div className="flex justify-between text-sm font-bold text-indigo-900 mb-3">
            <span className="flex items-center gap-2">
              <Loader2 size={16} className="animate-spin text-indigo-600" />
              Reimagining your moments...
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-indigo-200 rounded-full h-4 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-violet-500 h-full rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {uploadCount < 12 && !isGenerating && !allGenerated && (
        <div className="bg-indigo-50 border border-indigo-200 text-indigo-700 p-4 rounded-xl flex items-center gap-3 text-sm mb-8 shadow-sm">
          <Info size={20} className="shrink-0" />
          <p className="font-medium">You haven't uploaded all 12 photos. We'll generate standard calendar pages for the empty slots.</p>
        </div>
      )}

      {hasErrors && !isGenerating && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-center gap-3 text-sm mb-8 shadow-sm">
          <XCircle size={20} className="shrink-0 text-red-600" />
          <p className="font-medium">Some photos hit a snag. This is usually due to AI safety filters. You can retry or go back to change the style.</p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {months.map((month) => (
          <div 
            key={month.index}
            className={`relative aspect-[3/4] rounded-xl overflow-hidden transition-all duration-500 border border-slate-200
              ${month.status === 'processing' ? 'ring-4 ring-indigo-400 ring-offset-2 scale-105 z-10 shadow-xl' : 'shadow-sm'}
              ${month.status === 'done' ? 'ring-2 ring-emerald-500 ring-offset-1' : ''}
              ${month.status === 'error' ? 'ring-2 ring-red-400' : ''}
            `}
          >
            {month.generatedImageUrl ? (
               <img src={month.generatedImageUrl} alt="Generated" className="w-full h-full object-cover animate-fade-in" />
            ) : month.previewUrl ? (
               <div className="w-full h-full relative bg-slate-100">
                  <img 
                    src={month.previewUrl} 
                    alt="Original" 
                    className={`w-full h-full object-cover transition-all duration-500 ${month.status === 'processing' ? 'opacity-30 blur-sm scale-110' : 'opacity-60 grayscale'}`} 
                  />
                  {month.status === 'processing' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <Sparkles className="text-indigo-600 animate-pulse" size={24} />
                    </div>
                  )}
                  {month.status === 'error' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/10">
                      <XCircle className="text-red-500" size={28} />
                    </div>
                  )}
               </div>
            ) : (
              <div className="w-full h-full bg-slate-50 flex flex-col items-center justify-center gap-2 opacity-40">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Image</span>
              </div>
            )}
            
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-6">
               <p className="text-white text-[10px] font-black tracking-widest text-center uppercase">{month.name}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProcessingView;
