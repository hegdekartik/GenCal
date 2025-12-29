import React, { useState } from 'react';
import { Calendar, Image as ImageIcon, Palette, ChevronRight, Check, Sparkles, RotateCcw } from 'lucide-react';
import ImageUploader from './components/ImageUploader';
import StyleSelector from './components/StyleSelector';
import ProcessingView from './components/ProcessingView';
import { getInitialMonths, ART_STYLES } from './constants';
import { CalendarMonth, ProcessingState } from './types';
import { transformImage } from './services/geminiService';
import { generatePDF } from './services/calendarService';

const App: React.FC = () => {
  const [months, setMonths] = useState<CalendarMonth[]>(getInitialMonths());
  // Default to 'original' for a simpler initial state
  const [selectedStyleId, setSelectedStyleId] = useState<string>('original');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [activeStep, setActiveStep] = useState<number>(1);
  
  const [processingState, setProcessingState] = useState<ProcessingState>({
    isGenerating: false,
    currentMonthIndex: -1,
    progress: 0,
    completedCount: 0
  });

  const resetApp = (e?: React.MouseEvent) => {
    e?.preventDefault();
    
    // Check if there is any data to lose
    const hasData = months.some(m => m.imageFile) || 
                    activeStep > 1 || 
                    selectedStyleId !== 'original' || 
                    customPrompt !== '';

    if (hasData && !window.confirm("Start a new session? This will clear all your current photos and settings.")) {
      return;
    }
    
    // Full page reload to ensure a completely fresh state
    window.location.reload();
  };

  const handleImageUpload = (index: number, file: File) => {
    const previewUrl = URL.createObjectURL(file);
    setMonths(prev => prev.map((m, i) => i === index ? { ...m, imageFile: file, previewUrl, status: 'ready' } : m));
  };

  const handleBatchUpload = (files: FileList) => {
    const fileArray = Array.from(files).slice(0, 12);
    setMonths(prev => {
      const nextMonths = [...prev];
      fileArray.forEach((file, i) => {
        if (i < 12) {
          const previewUrl = URL.createObjectURL(file);
          nextMonths[i] = { 
            ...nextMonths[i], 
            imageFile: file, 
            previewUrl, 
            status: 'ready',
            generatedImageUrl: null 
          };
        }
      });
      return nextMonths;
    });
  };

  const handleRemoveImage = (index: number) => {
    setMonths(prev => prev.map((m, i) => {
      if (i === index) {
        if (m.previewUrl) URL.revokeObjectURL(m.previewUrl);
        return { ...m, imageFile: null, previewUrl: null, status: 'empty', generatedImageUrl: null };
      }
      return m;
    }));
  };

  const startGeneration = async () => {
    setProcessingState(prev => ({ ...prev, isGenerating: true, progress: 0, completedCount: 0 }));
    
    // Determine the strategy
    const isOriginal = selectedStyleId === 'original';
    const isRemix = selectedStyleId === 'remix';
    const hasCustomPrompt = customPrompt.trim() !== '';

    const totalToProcess = months.filter(m => m.imageFile).length;
    if (totalToProcess === 0) {
      setProcessingState(prev => ({ ...prev, isGenerating: false, progress: 100 }));
      return;
    }

    let processedSoFar = 0;
    
    for (let i = 0; i < months.length; i++) {
      const month = months[i];
      if (!month.imageFile) continue;

      setMonths(curr => curr.map((m, idx) => idx === i ? { ...m, status: 'processing' } : m));
      setProcessingState(prev => ({ ...prev, currentMonthIndex: i }));

      try {
        let generatedUrl: string;

        if (isOriginal && !hasCustomPrompt) {
          // ORIGINAL STRATEGY: Simulate a quick process and just use the original image
          await new Promise(resolve => setTimeout(resolve, 800)); // Short UX delay
          generatedUrl = month.previewUrl!;
        } else {
          // AI STRATEGY
          let promptToUse = '';
          
          if (hasCustomPrompt) {
            promptToUse = customPrompt;
          } else if (isRemix) {
            // Pick a random style for this specific month
            const randomStyle = ART_STYLES[Math.floor(Math.random() * ART_STYLES.length)];
            promptToUse = randomStyle.prompt;
          } else {
            // Specific style selected
            const style = ART_STYLES.find(s => s.id === selectedStyleId);
            promptToUse = style ? style.prompt : 'Enhance this image';
          }

          generatedUrl = await transformImage(month.imageFile, promptToUse);
        }
        
        setMonths(curr => curr.map((m, idx) => idx === i ? { ...m, generatedImageUrl: generatedUrl, status: 'done' } : m));
        
        processedSoFar++;
        setProcessingState(prev => ({
          ...prev,
          completedCount: processedSoFar,
          progress: (processedSoFar / totalToProcess) * 100
        }));

      } catch (error) {
        console.error(`Error processing month ${i}:`, error);
        setMonths(curr => curr.map((m, idx) => idx === i ? { ...m, status: 'error' } : m));
        processedSoFar++;
      }
    }

    setProcessingState(prev => ({ ...prev, isGenerating: false, currentMonthIndex: -1 }));
  };

  const handleDownloadPDF = async () => {
    await generatePDF(months);
  };

  const steps = [
    { id: 1, name: 'Photos', icon: ImageIcon },
    { id: 2, name: 'Style', icon: Palette },
    { id: 3, name: 'Build', icon: Sparkles },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-100 pb-24 font-sans text-slate-800">
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/70 border-b border-white/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between py-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={(e) => resetApp(e)}>
            <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-2 rounded-xl text-white shadow-lg">
              <Calendar size={22} className="stroke-2" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 tracking-tight hidden sm:block">
              GenCalendar <span className="text-indigo-600">2026</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 border-l border-slate-200 pl-4">
               <span className="px-3 py-1 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 text-xs font-bold rounded-full border border-amber-200">AI TRANSFORM</span>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-12 flex justify-center">
          <div className="bg-white/80 backdrop-blur-sm px-2 py-2 rounded-full shadow-xl border border-white/50 inline-flex gap-1">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = activeStep > step.id;
              const isCurrent = activeStep === step.id;
              
              return (
                <div key={step.id} className="flex items-center">
                  <button 
                    onClick={() => !processingState.isGenerating && setActiveStep(step.id)}
                    className={`relative flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300
                      ${isCurrent ? 'bg-indigo-600 text-white shadow-md' : isCompleted ? 'bg-indigo-50 text-indigo-700' : 'text-slate-400'}
                    `}
                  >
                    {isCompleted ? <Check size={16} strokeWidth={3} /> : <Icon size={16} />}
                    <span>{step.name}</span>
                  </button>
                  {idx < steps.length - 1 && <div className="w-6 h-px bg-slate-200 mx-1" />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="max-w-6xl mx-auto animate-fade-in">
          {activeStep === 1 && (
            <div className="space-y-10">
              <div className="text-center space-y-2">
                <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Upload Your Memories</h2>
                <p className="text-lg text-slate-500 max-w-2xl mx-auto">Upload all 12 at once or choose specific months. We'll leave the rest beautifully blank if you're not ready.</p>
              </div>
              <ImageUploader 
                months={months} 
                onImageUpload={handleImageUpload} 
                onBatchUpload={handleBatchUpload}
                onRemoveImage={handleRemoveImage} 
              />
              <div className="flex justify-end pt-6">
                <button 
                  onClick={() => setActiveStep(2)}
                  className="group flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-10 py-4 rounded-2xl font-bold transition-all shadow-xl hover:-translate-y-1"
                >
                  Pick Your Style <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {activeStep === 2 && (
            <div className="space-y-10">
              <div className="text-center space-y-2">
                <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Choose Your Theme</h2>
                <p className="text-lg text-slate-500 max-w-2xl mx-auto">Keep your photos natural, or let our AI reimagine them in a creative new world.</p>
              </div>
              <StyleSelector 
                selectedStyleId={selectedStyleId} 
                onSelectStyle={setSelectedStyleId}
                customPrompt={customPrompt}
                onCustomPromptChange={setCustomPrompt}
              />
              <div className="flex justify-between items-center pt-6">
                <button onClick={() => setActiveStep(1)} className="text-slate-500 font-bold hover:text-slate-900 px-6">Back</button>
                <button 
                  onClick={() => setActiveStep(3)}
                  className="group flex items-center gap-2 bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl"
                >
                  Finish & Preview <Sparkles size={18} />
                </button>
              </div>
            </div>
          )}

          {activeStep === 3 && (
            <ProcessingView 
                months={months}
                isGenerating={processingState.isGenerating}
                progress={processingState.progress}
                completedCount={processingState.completedCount}
                onGenerate={startGeneration}
                onDownload={handleDownloadPDF}
             />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;