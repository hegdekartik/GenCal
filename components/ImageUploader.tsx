import React, { useRef } from 'react';
import { Upload, X, Check, Files } from 'lucide-react';
import { CalendarMonth } from '../types';

interface ImageUploaderProps {
  months: CalendarMonth[];
  onImageUpload: (index: number, file: File) => void;
  onBatchUpload: (files: FileList) => void;
  onRemoveImage: (index: number) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ months, onImageUpload, onBatchUpload, onRemoveImage }) => {
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const batchInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(index, e.target.files[0]);
    }
  };

  const handleBatchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onBatchUpload(e.target.files);
    }
  };

  const triggerUpload = (index: number) => {
    fileInputRefs.current[index]?.click();
  };

  return (
    <div className="space-y-8">
      {/* Batch Upload Area */}
      <div 
        onClick={() => batchInputRef.current?.click()}
        className="relative group bg-white border-2 border-dashed border-indigo-200 hover:border-indigo-400 rounded-3xl p-8 transition-all cursor-pointer overflow-hidden text-center"
      >
        <div className="absolute inset-0 bg-indigo-50/30 opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="relative z-10 flex flex-col items-center">
          <div className="bg-indigo-600 text-white p-4 rounded-2xl shadow-lg mb-4 group-hover:scale-110 transition-transform">
            <Files size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Upload All Photos Together</h3>
          <p className="text-slate-500 mt-1">Select up to 12 images to fill your calendar instantly.</p>
          <input 
            type="file" 
            multiple 
            accept="image/*"
            ref={batchInputRef}
            onChange={handleBatchChange}
            className="hidden" 
          />
        </div>
      </div>

      <div className="flex items-center gap-4 py-2">
        <div className="h-px bg-slate-200 flex-1"></div>
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Or individually</span>
        <div className="h-px bg-slate-200 flex-1"></div>
      </div>

      {/* Grid of months */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {months.map((month, idx) => (
          <div 
            key={month.index} 
            className="relative group perspective-1000"
          >
            <div 
              onClick={() => !month.previewUrl && triggerUpload(idx)}
              className={`
                relative aspect-[3/4] rounded-2xl overflow-hidden transition-all duration-300 ease-out border-2
                ${month.previewUrl 
                  ? 'border-transparent shadow-lg translate-y-0 hover:-translate-y-1' 
                  : 'border-dashed border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/30 cursor-pointer hover:shadow-md'
                }
              `}
            >
              {month.previewUrl ? (
                <>
                  <img 
                    src={month.previewUrl} 
                    alt={month.name} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onRemoveImage(idx); }}
                      className="bg-white text-red-500 p-3 rounded-full hover:bg-red-50 hover:scale-110 transition-all shadow-lg"
                    >
                      <X size={20} strokeWidth={2.5} />
                    </button>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-green-500 text-white p-1.5 rounded-full shadow-lg z-10 border-2 border-white">
                    <Check size={14} strokeWidth={3} />
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 group-hover:text-indigo-500 transition-colors">
                  <Upload size={24} className="mb-2" />
                  <span className="text-xs font-bold uppercase tracking-tighter">Add Photo</span>
                </div>
              )}
              
              <div className={`absolute top-0 left-0 px-3 py-1.5 rounded-br-xl text-[10px] font-black uppercase tracking-widest z-10 border-b border-r
                 ${month.previewUrl ? 'bg-white/90 text-slate-800 backdrop-blur-md border-white/20' : 'bg-slate-100 text-slate-500 border-slate-200'}
              `}>
                {month.name}
              </div>

              <input
                type="file"
                accept="image/*"
                ref={el => { if (fileInputRefs.current) fileInputRefs.current[idx] = el; }}
                onChange={(e) => handleFileChange(idx, e)}
                className="hidden"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageUploader;
