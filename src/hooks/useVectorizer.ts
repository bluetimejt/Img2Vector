"use client";

import { useState, useCallback } from "react";
import {
  VTracerConfig,
  defaultConfig,
  imageToSvg,
  getImageDataFromFile,
} from "@/lib/vtracer";

export interface VectorizerState {
  file: File | null;
  imageUrl: string | null;
  imageData: ImageData | null;
  svgContent: string | null;
  isProcessing: boolean;
  error: string | null;
  config: VTracerConfig;
}

export function useVectorizer() {
  const [state, setState] = useState<VectorizerState>({
    file: null,
    imageUrl: null,
    imageData: null,
    svgContent: null,
    isProcessing: false,
    error: null,
    config: defaultConfig,
  });

  const setFile = useCallback(async (file: File | null) => {
    if (!file) {
      setState((prev) => ({
        ...prev,
        file: null,
        imageUrl: null,
        imageData: null,
        svgContent: null,
        error: null,
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      file,
      imageUrl: URL.createObjectURL(file),
      isProcessing: true,
      error: null,
      svgContent: null,
    }));

    try {
      const imageData = await getImageDataFromFile(file);
      setState((prev) => ({
        ...prev,
        imageData,
        isProcessing: false,
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isProcessing: false,
        error: err instanceof Error ? err.message : "Failed to load image",
      }));
    }
  }, []);

  const convert = useCallback(async () => {
    if (!state.imageData) return;

    setState((prev) => ({ ...prev, isProcessing: true, error: null }));

    try {
      const svg = await imageToSvg(state.imageData, state.config);
      setState((prev) => ({
        ...prev,
        svgContent: svg,
        isProcessing: false,
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isProcessing: false,
        error: err instanceof Error ? err.message : "Failed to convert image",
      }));
    }
  }, [state.imageData, state.config]);

  const updateConfig = useCallback((updates: Partial<VTracerConfig>) => {
    setState((prev) => ({
      ...prev,
      config: { ...prev.config, ...updates },
    }));
  }, []);

  const reset = useCallback(() => {
    setState({
      file: null,
      imageUrl: null,
      imageData: null,
      svgContent: null,
      isProcessing: false,
      error: null,
      config: defaultConfig,
    });
  }, []);

  const downloadSvg = useCallback(() => {
    if (!state.svgContent) return;

    const blob = new Blob([state.svgContent], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = state.file?.name.replace(/\.[^.]+$/, ".svg") || "vector.svg";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [state.svgContent, state.file]);

  const copySvg = useCallback(async () => {
    if (!state.svgContent) return;
    await navigator.clipboard.writeText(state.svgContent);
  }, [state.svgContent]);

  return {
    ...state,
    setFile,
    convert,
    updateConfig,
    reset,
    downloadSvg,
    copySvg,
  };
}
