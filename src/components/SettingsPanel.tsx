"use client";

import { VTracerConfig } from "@/lib/vtracer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

interface SettingsPanelProps {
  config: VTracerConfig;
  onChange: (updates: Partial<VTracerConfig>) => void;
  disabled?: boolean;
}

export function SettingsPanel({ config, onChange, disabled }: SettingsPanelProps) {
  return (
    <Card className="border-border/50">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Color Mode */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="colorMode" className="text-sm">
              Color Mode
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">B/W</span>
              <Switch
                id="colorMode"
                checked={config.colorMode === "color"}
                onCheckedChange={(checked) =>
                  onChange({ colorMode: checked ? "color" : "binary" })
                }
                disabled={disabled}
              />
              <span className="text-xs text-muted-foreground">Color</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            B/W for line art & sketches, Color for photos & illustrations
          </p>
        </div>

        {/* Hierarchical Mode */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="hierarchical" className="text-sm">
              Layer Mode
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Cutout</span>
              <Switch
                id="hierarchical"
                checked={config.hierarchical === "stacked"}
                onCheckedChange={(checked) =>
                  onChange({ hierarchical: checked ? "stacked" : "cutout" })
                }
                disabled={disabled}
              />
              <span className="text-xs text-muted-foreground">Stacked</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Stacked layers overlap, Cutout removes overlapping areas
          </p>
        </div>

        {/* Color Precision */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Color Precision</Label>
            <span className="text-xs text-muted-foreground font-mono">
              {config.colorPrecision}
            </span>
          </div>
          <Slider
            value={[config.colorPrecision]}
            min={1}
            max={8}
            step={1}
            onValueChange={([value]) => onChange({ colorPrecision: value })}
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">
            Number of colors to use — higher = more colors, larger file
          </p>
        </div>

        {/* Filter Speckle */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Filter Speckle</Label>
            <span className="text-xs text-muted-foreground font-mono">
              {config.filterSpeckle}
            </span>
          </div>
          <Slider
            value={[config.filterSpeckle]}
            min={0}
            max={16}
            step={1}
            onValueChange={([value]) => onChange({ filterSpeckle: value })}
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">
            Remove small noise/dots — higher = cleaner but loses fine detail
          </p>
        </div>

        {/* Corner Threshold */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Corner Threshold</Label>
            <span className="text-xs text-muted-foreground font-mono">
              {config.cornerThreshold}°
            </span>
          </div>
          <Slider
            value={[config.cornerThreshold]}
            min={0}
            max={180}
            step={5}
            onValueChange={([value]) => onChange({ cornerThreshold: value })}
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">
            Angle to detect corners — lower = more sharp corners kept
          </p>
        </div>

        {/* Length Threshold */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Segment Length</Label>
            <span className="text-xs text-muted-foreground font-mono">
              {config.lengthThreshold.toFixed(1)}
            </span>
          </div>
          <Slider
            value={[config.lengthThreshold]}
            min={0.5}
            max={10}
            step={0.5}
            onValueChange={([value]) => onChange({ lengthThreshold: value })}
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">
            Min path segment size — higher = simpler paths, smaller file
          </p>
        </div>

        {/* Splice Threshold */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Splice Threshold</Label>
            <span className="text-xs text-muted-foreground font-mono">
              {config.spliceThreshold}°
            </span>
          </div>
          <Slider
            value={[config.spliceThreshold]}
            min={0}
            max={180}
            step={5}
            onValueChange={([value]) => onChange({ spliceThreshold: value })}
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">
            Merge nearby segments — higher = smoother curves, less detail
          </p>
        </div>

        {/* Path Precision */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Path Precision</Label>
            <span className="text-xs text-muted-foreground font-mono">
              {config.pathPrecision}
            </span>
          </div>
          <Slider
            value={[config.pathPrecision]}
            min={0}
            max={6}
            step={1}
            onValueChange={([value]) => onChange({ pathPrecision: value })}
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">
            Decimal places in SVG coordinates — higher = more accurate, larger file
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
