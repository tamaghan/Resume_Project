"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

interface Gallery {
  open: boolean;
  enter: () => void;
}

const GalleryContext = createContext<Gallery>({ open: false, enter: () => {} });

export const useGallery = () => useContext(GalleryContext);

export function GalleryProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  const enter = useCallback(() => {
    // The room has to be on the page before it can be scrolled to.
    flushSync(() => setOpen(true));
    document.getElementById("arts")?.scrollIntoView();
  }, []);

  const value = useMemo(() => ({ open, enter }), [open, enter]);
  return <GalleryContext.Provider value={value}>{children}</GalleryContext.Provider>;
}
