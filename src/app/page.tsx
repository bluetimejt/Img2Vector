"use client";

import { useVectorizer } from "@/hooks/useVectorizer";
import { DropZone } from "@/components/DropZone";
import { SettingsPanel } from "@/components/SettingsPanel";
import { PreviewPanel } from "@/components/PreviewPanel";
import { Button } from "@/components/ui/button";
import { Wand2, Loader2, RotateCcw, Github } from "lucide-react";

export default function Home() {
  const {
    file,
    imageUrl,
    imageData,
    svgContent,
    isProcessing,
    error,
    config,
    setFile,
    convert,
    updateConfig,
    reset,
    downloadSvg,
    copySvg,
  } = useVectorizer();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Wand2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Img2Vector</h1>
              <p className="text-xs text-muted-foreground">
                Convert images to scalable vectors
              </p>
            </div>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <Github className="h-5 w-5" />
          </a>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-[1fr,320px] gap-8">
          {/* Left column - Upload and Preview */}
          <div className="space-y-6">
            {!svgContent ? (
              <>
                <DropZone
                  onFileSelect={setFile}
                  currentFile={file}
                  imageUrl={imageUrl}
                />

                {error && (
                  <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {error}
                  </div>
                )}

                {imageData && (
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {imageData.width} × {imageData.height} pixels
                    </p>
                    <Button
                      onClick={convert}
                      disabled={isProcessing}
                      size="lg"
                      className={`min-w-[160px] transition-all duration-200 ${
                        isProcessing
                          ? "bg-violet-600 hover:bg-violet-600"
                          : "hover:scale-105 active:scale-95 active:bg-green-600"
                      }`}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Converting...
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-4 w-4 mr-2" />
                          Convert to Vector
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Result</h2>
                  <Button variant="outline" onClick={reset}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Start Over
                  </Button>
                </div>
                <PreviewPanel
                  originalUrl={imageUrl}
                  svgContent={svgContent}
                  onDownload={downloadSvg}
                  onCopy={copySvg}
                />
              </>
            )}
          </div>

          {/* Right column - Settings */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SettingsPanel
              config={config}
              onChange={updateConfig}
              disabled={isProcessing || !!svgContent}
            />

            {/* Quick tips */}
            <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border/50">
              <h3 className="text-sm font-medium mb-2">Tips</h3>
              <ul className="text-xs text-muted-foreground space-y-1.5">
                <li>• Use <strong>Color Mode</strong> for logos and illustrations</li>
                <li>• Use <strong>B/W Mode</strong> for line art and sketches</li>
                <li>• Higher <strong>Color Precision</strong> = more colors</li>
                <li>• Lower <strong>Filter Speckle</strong> = more detail</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>
            Powered by{" "}
            <a
              href="https://github.com/visioncortex/vtracer"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground hover:underline"
            >
              VTracer
            </a>
            {" "}• All processing happens in your browser
          </p>
        </div>
      </footer>
    </div>
  );
}
