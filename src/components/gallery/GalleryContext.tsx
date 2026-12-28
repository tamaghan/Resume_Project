"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

// Hidden sections, by their id on the page. Each opens when its easter egg is found.
export type RoomId = "arts" | "photography";

interface Gallery {
  open: Record<RoomId, boolean>;
  enter: (room: RoomId) => void;
}

const SHUT: Gallery["open"] = { arts: false, photography: false };

const GalleryContext = createContext<Gallery>({ open: SHUT, enter: () => {} });

export const useGallery = () => useContext(GalleryContext);

export function GalleryProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(SHUT);

  const enter = useCallback((room: RoomId) => {
    // The room has to be on the page before it can be scrolled to.
    flushSync(() => setOpen((current) => ({ ...current, [room]: true })));
    document.getElementById(room)?.scrollIntoView();
  }, []);

  const value = useMemo(() => ({ open, enter }), [open, enter]);
  return <GalleryContext.Provider value={value}>{children}</GalleryContext.Provider>;
}
