"use client";

import { useEffect, useRef } from "react";
import { mountThreadField } from "@/lib/thread-field";

export function ThreadField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => (canvas.current ? mountThreadField(canvas.current) : undefined), []);
  return (
    <>
      <style>{"@media print { .thread-field { display: none; } }"}</style>
      <canvas
        ref={canvas}
        className="thread-field"
        aria-hidden="true"
        style={{ position: "fixed", inset: 0, width: "100vw", height: "100lvh", zIndex: -1, pointerEvents: "none" }}
      />
    </>
  );
}
