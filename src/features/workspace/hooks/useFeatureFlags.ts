/** Prototype feature flags (⋮ menu in the app bar). Saved in localStorage `editor.flags.v1`. */
import { create } from 'zustand';

export interface FeatureFlags {
  /** Clicking the underlined AI Profile / Preset value opens a browse panel beside the side panel. */
  browsePanels: boolean;
}

const KEY = 'editor.flags.v1';
const load = (): FeatureFlags => {
  try {
    return { browsePanels: false, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { browsePanels: false };
  }
};

export const useFeatureFlags = create<FeatureFlags & { setFlag: (k: keyof FeatureFlags, v: boolean) => void }>((set, get) => ({
  ...load(),
  setFlag: (k, v) => {
    set({ [k]: v } as Partial<FeatureFlags>);
    const { setFlag: _omit, ...flags } = get();
    localStorage.setItem(KEY, JSON.stringify(flags));
  },
}));
