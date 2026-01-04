
import React, { useState, useRef, useCallback } from 'react';
import { CREATOR_STYLES } from './constants';
import { EditMode, CreatorStyle, GeneratedImage } from './types';
import { generateCreatorImage } from './services/geminiService';

const App: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<CreatorStyle>(CREATOR_STYLES[0]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [results, setResults] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setStep(2);
      };
      reader.readAsDataURL(file);
    }
  };

  const startGeneration = async () => {
    if (!originalImage) return;
    setIsGenerating(true);
    setError(null);
    setStep(3);
    
    try {
      // Generate 2 variations for the user
      const promises = [
        generateCreatorImage(originalImage, selectedStyle.promptSuffix, selectedStyle.aspectRatio),
        generateCreatorImage(originalImage, selectedStyle.promptSuffix + " with alternative cinematic lighting", selectedStyle.aspectRatio)
      ];
      
      const images = await Promise.all(promises);
      const newResults: GeneratedImage[] = images.map((url, idx) => ({
        id: `res-${Date.now()}-${idx}`,
        url,
        styleId: selectedStyle.id
      }));
      
      setResults(newResults);
    } catch (err: any) {
      console.error(err);
      setError("Failed to generate brand visuals. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const reset = () => {
    setStep(1);
    setOriginalImage(null);
    setResults([]);
    setError(null);
  };

  const downloadImage = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `CreatorDP_${selectedStyle.id}_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <header className="w-full text-center mb-10 space-y-2">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          CreatorDP <span className="gradient-text">Pro</span>
        </h1>
        <p className="text-gray-400 text-sm md:text-base font-medium">
          Turn Your Profile Into a Professional Creator Brand
        </p>
      </header>

      {/* Main Content Area */}
      <main className="w-full flex-grow flex flex-col items-center">
        
        {/* Step 1: Upload */}
        {step === 1 && (
          <div className="w-full max-w-md space-y-8 animate-in fade-in duration-500">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="glass-card w-full aspect-square rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all border-dashed border-2 border-white/20 group"
            >
              <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <p className="text-lg font-semibold">Upload Photo</p>
              <p className="text-gray-500 text-xs mt-2 px-8 text-center">Select a selfie or portrait (JPEG/PNG)</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept="image/*" 
              />
            </div>
            
            <div className="text-center text-xs text-gray-600 px-6">
              Privacy Notice: Your images are processed securely and are not stored on our servers.
            </div>
          </div>
        )}

        {/* Step 2: Selection */}
        {step === 2 && originalImage && (
          <div className="w-full space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-full md:w-1/3 space-y-4">
                <div className="glass-card rounded-2xl overflow-hidden aspect-square border-blue-500/30 border">
                  <img src={originalImage} className="w-full h-full object-cover" alt="Original" />
                </div>
                <button 
                  onClick={() => setStep(1)}
                  className="w-full py-2 text-sm text-gray-400 hover:text-white transition-colors"
                >
                  Change Photo
                </button>
              </div>

              <div className="w-full md:w-2/3 space-y-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm">2</span>
                  Choose Your Creator Style
                </h2>
                
                <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                  {CREATOR_STYLES.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style)}
                      className={`p-4 rounded-xl text-left transition-all glass-card border ${
                        selectedStyle.id === style.id 
                        ? 'border-blue-500 bg-blue-500/10' 
                        : 'border-white/5'
                      }`}
                    >
                      <h3 className="font-bold text-sm mb-1">{style.name}</h3>
                      <p className="text-gray-500 text-[10px] leading-tight line-clamp-2">{style.description}</p>
                    </button>
                  ))}
                </div>

                <button
                  onClick={startGeneration}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-lg shadow-lg shadow-blue-900/20 transition-all flex items-center justify-center gap-3"
                >
                  Generate My Brand <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Result & Loading */}
        {step === 3 && (
          <div className="w-full space-y-8 animate-in fade-in duration-500">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-6">
                <div className="relative">
                   <div className="w-24 h-24 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                   <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-16 h-16 bg-blue-500/10 rounded-full animate-pulse"></div>
                   </div>
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-bold animate-pulse">Designing Your Brand...</h3>
                  <p className="text-gray-500 text-sm max-w-xs">
                    Applying {selectedStyle.name} enhancements while preserving your identity.
                  </p>
                </div>
              </div>
            ) : error ? (
              <div className="glass-card p-10 rounded-3xl text-center space-y-6 border-red-500/20">
                <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto text-3xl">!</div>
                <h3 className="text-xl font-bold">{error}</h3>
                <button 
                  onClick={() => setStep(2)}
                  className="px-8 py-3 bg-white/10 rounded-full font-medium"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">Your Professional Results</h2>
                  <button onClick={reset} className="text-gray-400 hover:text-white text-sm">Start Over</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.map((img) => (
                    <div key={img.id} className="glass-card rounded-2xl overflow-hidden group border border-white/5 hover:border-blue-500/30 transition-all">
                      <div className={`relative ${selectedStyle.aspectRatio === '16:9' ? 'aspect-video' : 'aspect-square'} bg-black`}>
                        <img src={img.url} className="w-full h-full object-cover" alt="Result" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                           <button 
                            onClick={() => downloadImage(img.url)}
                            className="bg-white text-black px-6 py-2 rounded-full font-bold transform translate-y-4 group-hover:translate-y-0 transition-all"
                           >
                            Download HD
                           </button>
                        </div>
                      </div>
                      <div className="p-4 flex justify-between items-center">
                        <span className="text-xs text-gray-500 uppercase tracking-widest font-bold">{selectedStyle.name}</span>
                        <div className="flex gap-2">
                           <button onClick={() => downloadImage(img.url)} className="p-2 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600 hover:text-white transition-colors">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                           </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="p-6 glass-card rounded-2xl border-blue-500/20 bg-blue-500/5 text-center">
                    <p className="text-sm text-blue-200">✨ Pro Tip: Facebook Cover Photos look best when they show your environment. DP photos should focus on clear facial features.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full mt-12 py-8 border-t border-white/5 flex flex-col items-center gap-4 text-gray-500">
        <div className="flex gap-6 text-sm">
          <span className="hover:text-gray-300 cursor-pointer">Support</span>
          <span className="hover:text-gray-300 cursor-pointer">Privacy</span>
          <span className="hover:text-gray-300 cursor-pointer">Terms</span>
        </div>
        <p className="text-xs">Developed by: <span className="text-blue-400 font-bold uppercase tracking-wider">MANISH</span></p>
        <div className="text-[10px] opacity-30 text-center">
          Powered by Gemini AI Engine &bull; Optimized for Play Store release
        </div>
      </footer>
    </div>
  );
};

export default App;
