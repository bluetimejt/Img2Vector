"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Copy, Check, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

interface PreviewPanelProps {
  originalUrl: string | null;
  svgContent: string | null;
  onDownload: () => void;
  onCopy: () => Promise<void>;
}

export function PreviewPanel({
  originalUrl,
  svgContent,
  onDownload,
  onCopy,
}: PreviewPanelProps) {
  const [copied, setCopied] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [activeTab, setActiveTab] = useState("vector");

  const handleCopy = async () => {
    await onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.25));
  const handleResetZoom = () => setZoom(1);

  if (!svgContent) {
    return (
      <Card className="flex items-center justify-center min-h-[400px] border-border/50 bg-muted/30">
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium">No vector preview yet</p>
          <p className="text-sm mt-1">Upload an image and click Convert</p>
        </div>
      </Card>
    );
  }

  // Create a data URL from the SVG content
  const svgDataUrl = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgContent)))}`;

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex items-center justify-between">
          <TabsList className="grid w-fit grid-cols-3">
            <TabsTrigger value="vector">Vector</TabsTrigger>
            <TabsTrigger value="original">Original</TabsTrigger>
            <TabsTrigger value="compare">Compare</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handleZoomOut}
              disabled={zoom <= 0.25}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleResetZoom}>
              {Math.round(zoom * 100)}%
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleZoomIn}
              disabled={zoom >= 3}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <TabsContent value="vector" className="mt-4">
          <Card className="overflow-hidden border-border/50">
            <div
              className="relative bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjZjBmMGYwIi8+PHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNmMGYwZjAiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IGZpbGw9InVybCgjZ3JpZCkiIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiLz48L3N2Zz4=')] dark:bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjMjIyIi8+PHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiMyMjIiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IGZpbGw9InVybCgjZ3JpZCkiIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiLz48L3N2Zz4=')]"
              style={{ minHeight: "400px" }}
            >
              <div className="flex items-center justify-center p-4 overflow-auto">
                <img
                  src={svgDataUrl}
                  alt="Vectorized result"
                  className="max-w-full h-auto transition-transform duration-200"
                  style={{ transform: `scale(${zoom})` }}
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="original" className="mt-4">
          <Card className="overflow-hidden border-border/50">
            <div
              className="relative bg-muted/30"
              style={{ minHeight: "400px" }}
            >
              <div className="flex items-center justify-center p-4 overflow-auto">
                {originalUrl && (
                  <img
                    src={originalUrl}
                    alt="Original image"
                    className="max-w-full h-auto transition-transform duration-200"
                    style={{ transform: `scale(${zoom})` }}
                  />
                )}
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="compare" className="mt-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="overflow-hidden border-border/50">
              <div className="p-2 text-center text-xs font-medium text-muted-foreground border-b border-border/50">
                Original
              </div>
              <div className="relative bg-muted/30 min-h-[300px]">
                <div className="flex items-center justify-center p-4 overflow-auto">
                  {originalUrl && (
                    <img
                      src={originalUrl}
                      alt="Original"
                      className="max-w-full h-auto transition-transform duration-200"
                      style={{ transform: `scale(${zoom})` }}
                    />
                  )}
                </div>
              </div>
            </Card>
            <Card className="overflow-hidden border-border/50">
              <div className="p-2 text-center text-xs font-medium text-muted-foreground border-b border-border/50">
                Vector
              </div>
              <div
                className="relative bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjZjBmMGYwIi8+PHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNmMGYwZjAiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IGZpbGw9InVybCgjZ3JpZCkiIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiLz48L3N2Zz4=')] dark:bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjMjIyIi8+PHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiMyMjIiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IGZpbGw9InVybCgjZ3JpZCkiIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiLz48L3N2Zz4=')]"
                style={{ minHeight: "300px" }}
              >
                <div className="flex items-center justify-center p-4 overflow-auto">
                  <img
                    src={svgDataUrl}
                    alt="Vector"
                    className="max-w-full h-auto transition-transform duration-200"
                    style={{ transform: `scale(${zoom})` }}
                  />
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Action buttons */}
      <div className="flex gap-3">
        <Button onClick={onDownload} className="flex-1">
          <Download className="h-4 w-4 mr-2" />
          Download SVG
        </Button>
        <Button variant="outline" onClick={handleCopy} className="flex-1">
          {copied ? (
            <>
              <Check className="h-4 w-4 mr-2" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 mr-2" />
              Copy SVG
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
