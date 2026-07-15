import React from 'react';
import { Upload, Smartphone, Laptop, Cylinder, Image as ImageIcon, Download, Settings, Sun } from 'lucide-react';
import { type ModelType } from '../store';

interface SidebarProps {
  modelType: ModelType;
  setModelType: (type: ModelType) => void;
  bgColor: string;
  setBgColor: (color: string) => void;
  ambientIntensity: number;
  setAmbientIntensity: (v: number) => void;
  dirIntensity: number;
  setDirIntensity: (v: number) => void;
  onUpload: (file: File) => void;
  onExport: () => void;
}

export function Sidebar({
  modelType,
  setModelType,
  bgColor,
  setBgColor,
  ambientIntensity,
  setAmbientIntensity,
  dirIntensity,
  setDirIntensity,
  onUpload,
  onExport,
}: SidebarProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  const models: { type: ModelType; label: string; icon: React.ReactNode }[] = [
    { type: 'phone', label: 'Phone', icon: <Smartphone size={20} /> },
    { type: 'laptop', label: 'Laptop', icon: <Laptop size={20} /> },
    { type: 'can', label: 'Soda Can', icon: <Cylinder size={20} /> },
    { type: 'poster', label: 'Poster', icon: <ImageIcon size={20} /> },
  ];

  return (
    <aside className="w-72 h-full flex flex-col bg-white border-r shadow-sm overflow-y-auto z-10" style={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
      <div className="p-5 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
        <h1 className="text-xl font-bold bg-clip-text text-transparent gradient-primary">
          3D Mockup Studio
        </h1>
        <p className="text-sm mt-1 text-muted-foreground" style={{ color: 'hsl(var(--muted-foreground))' }}>
          Create beautiful product shots
        </p>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-6">
        {/* Model Selection */}
        <section>
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'hsl(var(--foreground))' }}>
            <Settings size={16} /> Device Model
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {models.map((m) => (
              <button
                key={m.type}
                onClick={() => setModelType(m.type)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all duration-200 ${
                  modelType === m.type 
                    ? 'border-transparent shadow-glow bg-primary/10' 
                    : 'hover:bg-accent/5 hover:border-accent/30'
                }`}
                style={{
                  backgroundColor: modelType === m.type ? 'hsl(var(--primary) / 0.1)' : 'transparent',
                  color: modelType === m.type ? 'hsl(var(--primary))' : 'hsl(var(--foreground))',
                  borderColor: modelType === m.type ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                }}
              >
                {m.icon}
                <span className="text-xs mt-2 font-medium">{m.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Upload Texture */}
        <section>
          <h2 className="text-sm font-semibold mb-3" style={{ color: 'hsl(var(--foreground))' }}>Design (Texture)</h2>
          <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl cursor-pointer hover:bg-accent/5 transition-colors" style={{ borderColor: 'hsl(var(--border))' }}>
            <Upload size={24} className="mb-2 text-muted-foreground" style={{ color: 'hsl(var(--muted-foreground))' }} />
            <span className="text-sm font-medium" style={{ color: 'hsl(var(--foreground))' }}>Upload Image</span>
            <span className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))' }}>PNG, JPG up to 5MB</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>
        </section>

        {/* Scene Settings */}
        <section>
          <h2 className="text-sm font-semibold mb-3" style={{ color: 'hsl(var(--foreground))' }}>Scene Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: 'hsl(var(--muted-foreground))' }}>Background Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                />
                <span className="text-sm uppercase" style={{ color: 'hsl(var(--foreground))' }}>{bgColor}</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium mb-1 flex items-center justify-between" style={{ color: 'hsl(var(--muted-foreground))' }}>
                <span className="flex items-center gap-1"><Sun size={14} /> Ambient Light</span>
                <span>{ambientIntensity.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min="0"
                max="3"
                step="0.1"
                value={ambientIntensity}
                onChange={(e) => setAmbientIntensity(parseFloat(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="text-xs font-medium mb-1 flex items-center justify-between" style={{ color: 'hsl(var(--muted-foreground))' }}>
                <span className="flex items-center gap-1"><Sun size={14} /> Directional Light</span>
                <span>{dirIntensity.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min="0"
                max="5"
                step="0.1"
                value={dirIntensity}
                onChange={(e) => setDirIntensity(parseFloat(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          </div>
        </section>
      </div>

      <div className="p-5 border-t" style={{ borderColor: 'hsl(var(--border))' }}>
        <button
          onClick={onExport}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-white font-medium shadow-elegant hover:shadow-glow transition-all hover:-translate-y-0.5 gradient-primary"
        >
          <Download size={18} />
          Export High-Res
        </button>
      </div>
    </aside>
  );
}
