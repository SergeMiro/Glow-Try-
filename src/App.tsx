import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  Scissors, 
  Shirt, 
  ChevronRight, 
  RefreshCw, 
  Download,
  Check,
  AlertCircle,
  X
} from 'lucide-react';
import { useGlowStore } from './store';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const { 
    mode, setMode, 
    userImage, setUserImage, 
    garmentImage, setGarmentImage,
    resultImage, setResultImage,
    isLoading, setIsLoading,
    error, setError
  } = useGlowStore();

  const [step, setStep] = useState(1);
  const [showBefore, setShowBefore] = useState(false);
  const [gallery, setGallery] = useState<string[]>([]);
  const [loadingMessage, setLoadingMessage] = useState("Preparing your glow up...");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const garmentInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedGallery = localStorage.getItem('glowtry_gallery');
    if (savedGallery) setGallery(JSON.parse(savedGallery));
  }, []);

  useEffect(() => {
    if (isLoading) {
      const messages = [
        "Analyzing your features...",
        "Applying professional lighting...",
        "Perfecting the details...",
        "Almost ready, gorgeous!",
        "Final touches in progress..."
      ];
      let i = 0;
      const interval = setInterval(() => {
        setLoadingMessage(messages[i % messages.length]);
        i++;
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const saveToGallery = (img: string) => {
    const newGallery = [img, ...gallery].slice(0, 10);
    setGallery(newGallery);
    localStorage.setItem('glowtry_gallery', JSON.stringify(newGallery));
  };

  const handleUserImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUserImage(event.target?.result as string);
        setStep(2);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGarmentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setGarmentImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGlowUp = async () => {
    if (!userImage) return;
    if (mode === 'clothes' && !garmentImage) {
      setError("Please select a garment to try on.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      
      // Convert base64 to blob
      const userBlob = await fetch(userImage).then(r => r.blob());
      formData.append('person_image', userBlob, 'person.png');

      let endpoint = '/api/try-on/hair';
      if (mode === 'clothes' && garmentImage) {
        endpoint = '/api/try-on/clothes';
        const garmentBlob = await fetch(garmentImage).then(r => r.blob());
        formData.append('garment_image', garmentBlob, 'garment.png');
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setResultImage(data.output);
      saveToGallery(data.output);
      setStep(3);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setUserImage(null);
    setGarmentImage(null);
    setResultImage(null);
    setStep(1);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-blush-pink text-foreground selection:bg-rose-200">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-rose-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-rose-quartz rounded-full flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-rose-500" />
          </div>
          <h1 className="text-2xl font-serif tracking-tight text-rose-500">GlowTry</h1>
        </div>
        <button 
          onClick={reset}
          className="p-2 hover:bg-rose-50 rounded-full transition-colors"
        >
          <RefreshCw className="w-5 h-5 text-rose-400" />
        </button>
      </header>

      <main className="max-w-md mx-auto px-6 py-8 pb-32">
        <AnimatePresence mode="wait">
          {/* Step 1: Mode Selection & Initial Upload */}
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-serif text-rose-500">Welcome, Gorgeous</h2>
                <p className="text-gray-500">Let's find your perfect look today.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setMode('hair')}
                  className={cn(
                    "p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3",
                    mode === 'hair' 
                      ? "border-rose-300 bg-white shadow-lg shadow-rose-100" 
                      : "border-transparent bg-white/50 hover:bg-white"
                  )}
                >
                  <Scissors className={cn("w-8 h-8", mode === 'hair' ? "text-rose-500" : "text-gray-400")} />
                  <span className={cn("font-medium", mode === 'hair' ? "text-rose-500" : "text-gray-400")}>Hairstyle</span>
                </button>
                <button 
                  onClick={() => setMode('clothes')}
                  className={cn(
                    "p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3",
                    mode === 'clothes' 
                      ? "border-rose-300 bg-white shadow-lg shadow-rose-100" 
                      : "border-transparent bg-white/50 hover:bg-white"
                  )}
                >
                  <Shirt className={cn("w-8 h-8", mode === 'clothes' ? "text-rose-500" : "text-gray-400")} />
                  <span className={cn("font-medium", mode === 'clothes' ? "text-rose-500" : "text-gray-400")}>Fashion</span>
                </button>
              </div>

              <div 
                onClick={() => fileInputRef.current?.click()}
                className="aspect-[3/4] bg-white rounded-3xl border-2 border-dashed border-rose-200 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-rose-400 transition-colors group shadow-sm"
              >
                <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Camera className="w-8 h-8 text-rose-400" />
                </div>
                <div className="text-center">
                  <p className="font-medium text-rose-500">Upload your photo</p>
                  <p className="text-xs text-gray-400">Clear face photo works best</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleUserImageUpload} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>
            </motion.div>
          )}

          {/* Step 2: Customization */}
          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-xl ring-4 ring-white">
                <img 
                  src={userImage!} 
                  alt="User" 
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={() => setStep(1)}
                  className="absolute top-4 right-4 p-2 bg-black/20 backdrop-blur-md rounded-full text-white hover:bg-black/40 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {mode === 'clothes' && (
                <div className="space-y-4">
                  <h3 className="font-serif text-xl text-rose-500">Select Garment</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {/* Placeholder Garments */}
                    {[1, 2, 3].map((i) => (
                      <div 
                        key={i}
                        onClick={() => setGarmentImage(`https://picsum.photos/seed/fashion${i}/400/600`)}
                        className={cn(
                          "aspect-[3/4] rounded-xl overflow-hidden cursor-pointer border-2 transition-all",
                          garmentImage === `https://picsum.photos/seed/fashion${i}/400/600` 
                            ? "border-rose-400 scale-95 shadow-md" 
                            : "border-transparent opacity-70 hover:opacity-100"
                        )}
                      >
                        <img src={`https://picsum.photos/seed/fashion${i}/400/600`} alt="Garment" className="w-full h-full object-cover" />
                      </div>
                    ))}
                    <div 
                      onClick={() => garmentInputRef.current?.click()}
                      className="aspect-[3/4] rounded-xl border-2 border-dashed border-rose-200 flex items-center justify-center hover:border-rose-400 transition-colors"
                    >
                      <Upload className="w-6 h-6 text-rose-300" />
                      <input 
                        type="file" 
                        ref={garmentInputRef} 
                        onChange={handleGarmentUpload} 
                        className="hidden" 
                        accept="image/*"
                      />
                    </div>
                  </div>
                </div>
              )}

              {mode === 'hair' && (
                <div className="space-y-4">
                  <h3 className="font-serif text-xl text-rose-500">Choose Style</h3>
                  <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                    {['Blonde', 'Brunette', 'Rose Gold', 'Lavender'].map((style) => (
                      <button 
                        key={style}
                        className="px-6 py-3 bg-white rounded-full border border-rose-100 text-rose-500 font-medium whitespace-nowrap hover:bg-rose-50 transition-colors shadow-sm"
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              <button 
                onClick={handleGlowUp}
                disabled={isLoading}
                className="w-full py-5 bg-rose-500 text-white rounded-2xl font-serif text-xl shadow-lg shadow-rose-200 hover:bg-rose-600 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none flex flex-col items-center justify-center gap-1"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-6 h-6 animate-spin mb-2" />
                    <span className="text-sm font-sans animate-pulse">{loadingMessage}</span>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-6 h-6" />
                      <span>Glow Up</span>
                    </div>
                  </>
                )}
              </button>
            </motion.div>
          )}

          {/* Step 3: Result */}
          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-serif text-rose-500">Stunning!</h2>
                <p className="text-gray-500">You look absolutely radiant.</p>
              </div>

              <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl ring-8 ring-white">
                <AnimatePresence mode="wait">
                  {showBefore ? (
                    <motion.img 
                      key="before"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      src={userImage!} 
                      alt="Before" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <motion.img 
                      key="after"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      src={resultImage!} 
                      alt="After" 
                      className="w-full h-full object-cover"
                    />
                  )}
                </AnimatePresence>
                
                <button 
                  onClick={() => setShowBefore(!showBefore)}
                  className="absolute top-6 left-6 px-4 py-2 bg-white/90 backdrop-blur-md rounded-full text-rose-500 font-bold text-xs uppercase tracking-widest shadow-lg"
                >
                  {showBefore ? 'Show After' : 'Show Before'}
                </button>

                <div className="absolute bottom-6 left-6 right-6 flex gap-3">
                  <button 
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = resultImage!;
                      link.download = 'glowtry-result.png';
                      link.click();
                    }}
                    className="flex-1 py-3 bg-white/90 backdrop-blur-md rounded-xl text-rose-500 font-medium flex items-center justify-center gap-2 shadow-lg hover:bg-white transition-colors"
                  >
                    <Download className="w-5 h-5" />
                    Save
                  </button>
                  <button 
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: 'GlowTry — My AI Glow Up',
                          text: 'Check out my AI virtual try-on!',
                          url: window.location.href,
                        });
                      }
                    }}
                    className="flex-1 py-3 bg-rose-500/90 backdrop-blur-md rounded-xl text-white font-medium flex items-center justify-center gap-2 shadow-lg hover:bg-rose-600 transition-colors"
                  >
                    Share
                  </button>
                </div>
              </div>

              <button 
                onClick={reset}
                className="w-full py-4 border-2 border-rose-200 text-rose-500 rounded-2xl font-medium hover:bg-white transition-colors flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-5 h-5" />
                Try Another Look
              </button>
            </motion.div>
          )}

          {/* Step 4: Gallery */}
          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-serif text-rose-500">Your Glow Gallery</h2>
                <p className="text-gray-500">A collection of your most radiant looks.</p>
              </div>

              {gallery.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {gallery.map((img, i) => (
                    <div 
                      key={i}
                      className="aspect-[3/4] rounded-2xl overflow-hidden shadow-md ring-2 ring-white hover:scale-[1.02] transition-transform cursor-pointer"
                      onClick={() => {
                        setResultImage(img);
                        setStep(3);
                      }}
                    >
                      <img src={img} alt={`Glow ${i}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center space-y-4">
                  <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto">
                    <Sparkles className="w-10 h-10 text-rose-200" />
                  </div>
                  <p className="text-gray-400">Your gallery is empty. Time for a glow up!</p>
                  <button 
                    onClick={() => setStep(1)}
                    className="px-8 py-3 bg-rose-500 text-white rounded-full font-medium shadow-lg shadow-rose-100"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation Bar (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-rose-100 px-8 py-4 flex justify-around items-center z-50">
        <button 
          onClick={() => setStep(1)}
          className={cn("flex flex-col items-center gap-1 transition-colors", step === 1 ? "text-rose-500" : "text-gray-400")}
        >
          <Sparkles className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Glow</span>
        </button>
        <button 
          onClick={() => setStep(4)}
          className={cn("flex flex-col items-center gap-1 transition-colors", step === 4 ? "text-rose-500" : "text-gray-400")}
        >
          <ChevronRight className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Gallery</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-rose-300 transition-colors">
          <Check className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Profile</span>
        </button>
      </nav>
    </div>
  );
}
