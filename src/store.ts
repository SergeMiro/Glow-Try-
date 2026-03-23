import { create } from 'zustand';

interface GlowStore {
  mode: 'hair' | 'clothes';
  setMode: (mode: 'hair' | 'clothes') => void;
  userImage: string | null;
  setUserImage: (img: string | null) => void;
  garmentImage: string | null;
  setGarmentImage: (img: string | null) => void;
  resultImage: string | null;
  setResultImage: (img: string | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (err: string | null) => void;
}

export const useGlowStore = create<GlowStore>((set) => ({
  mode: 'hair',
  setMode: (mode) => set({ mode }),
  userImage: null,
  setUserImage: (userImage) => set({ userImage }),
  garmentImage: null,
  setGarmentImage: (garmentImage) => set({ garmentImage }),
  resultImage: null,
  setResultImage: (resultImage) => set({ resultImage }),
  isLoading: false,
  setIsLoading: (isLoading) => set({ isLoading }),
  error: null,
  setError: (error) => set({ error }),
}));
