
import React, { useState, useEffect, useRef } from 'react';
import { AngleState, AppStatus, GeneratedImage, BatchSize, BananaModelType } from './types';
import { generateNewAngle, suggestPrompt, editImageWithMask, enhanceImage, getBananaConfig, setBananaConfig } from './services/geminiService';
import { EDITOR_SCENE_PRESETS, BANANA_MODELS } from './constants';

// --- ICONS ---
const Icons = {
    RotateCw: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></svg>,
    Download: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
    Sparkles: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" /><path d="M20 3v4" /><path d="M22 5h-4" /><path d="M4 17v2" /><path d="M5 18H3" /></svg>,
    Trash2: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>,
    Clock: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
    BoxSelect: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 3a2 2 0 0 0-2 2" /><path d="M19 3a2 2 0 0 1 2 2" /><path d="M21 19a2 2 0 0 1-2 2" /><path d="M5 21a2 2 0 0 1-2-2" /><path d="M9 3h1" /><path d="M9 21h1" /><path d="M14 3h1" /><path d="M14 21h1" /><path d="M3 9v1" /><path d="M21 9v1" /><path d="M3 14v1" /><path d="M21 14v1" /></svg>,
    Move3d: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 3v18" /><path d="M19 3v18" /><path d="M5 12h14" /></svg>,
    Eraser: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2.63 12.77 1.24 2.27a2 2 0 0 0 2.75.73L21 8l-8.24-8.24-8.13 13.01z" /><path d="m12.77 10.14 2.75 2.75" /><path d="M21 21H10" /></svg>,
    Undo: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" /></svg>,
    Wand: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 4V2" /><path d="M15 16v-2" /><path d="M8 9h2" /><path d="M20 9h2" /><path d="M17.8 11.8 19 13" /><path d="M15 9h0" /><path d="M17.8 6.2 19 5" /><path d="m3 21 9-9" /><path d="M12.2 6.2 11 5" /></svg>,
    Sliders: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></svg>
};

// --- LOCAL COMPONENTS ---
const ImageUploader = ({ onImageUpload }: { onImageUpload: (file: File) => void }) => (
    <div className="border border-dashed border-gray-700 rounded-lg p-4 hover:border-lime-500 hover:bg-gray-900 transition-colors cursor-pointer text-center group relative">
        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => e.target.files?.[0] && onImageUpload(e.target.files[0])} accept="image/png, image/jpeg, image/webp" />
        <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 group-hover:text-lime-500"><Icons.BoxSelect size={16} /></div>
            <span className="text-[10px] text-gray-500 uppercase font-bold">Click to Upload</span>
        </div>
    </div>
);

// --- IMAGE COMPARISON SLIDER ---
const ImageComparisonSlider = ({ before, after }: { before: string, after: string }) => {
    const [position, setPosition] = useState(50);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
        const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
        setPosition(percentage);
    };

    return (
        <div
            ref={containerRef}
            className="relative w-full h-full select-none overflow-hidden rounded-lg border border-gray-800 cursor-col-resize group bg-black"
            onMouseMove={handleMove}
            onTouchMove={handleMove}
        >
            {/* Enhanced Image (Background) */}
            <img src={after} alt="After" className="absolute inset-0 w-full h-full object-contain" />

            {/* Original Image (Foreground, Clipped) */}
            <div
                className="absolute inset-0 overflow-hidden border-r-2 border-lime-500 bg-black"
                style={{ width: `${position}%` }}
            >
                <img
                    src={before}
                    alt="Before"
                    className="absolute inset-0 w-full h-full object-contain object-left max-w-none"
                    style={{ width: containerRef.current ? containerRef.current.offsetWidth : '100%' }}
                />
            </div>

            {/* Slider Handle */}
            <div
                className="absolute top-0 bottom-0 w-8 -ml-4 flex items-center justify-center pointer-events-none"
                style={{ left: `${position}%` }}
            >
                <div className="w-8 h-8 bg-lime-500 rounded-full shadow-lg flex items-center justify-center text-black">
                    <Icons.Sliders size={16} />
                </div>
            </div>

            <div className="absolute top-2 left-2 bg-black/70 text-[9px] text-white px-2 py-1 rounded font-bold pointer-events-none z-20">BEFORE</div>
            <div className="absolute top-2 right-2 bg-lime-500/90 text-[9px] text-black px-2 py-1 rounded font-bold pointer-events-none z-20">AFTER</div>
        </div>
    );
};

// --- 3D CONTROL COMPONENT ---
const Angle3DControl = ({ rotation, tilt, onChange }: { rotation: number, tilt: number, onChange: (r: number, t: number) => void }) => {
    const [isDragging, setIsDragging] = useState(false);
    const startPos = useRef({ x: 0, y: 0 });
    const startAngles = useRef({ r: 0, t: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        startPos.current = { x: e.clientX, y: e.clientY };
        startAngles.current = { r: rotation, t: tilt };
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;
            const deltaX = e.clientX - startPos.current.x;
            const deltaY = e.clientY - startPos.current.y;
            let newRotation = startAngles.current.r + (deltaX * 0.5);
            let newTilt = startAngles.current.t - (deltaY * 0.5);
            if (newRotation > 180) newRotation = 180;
            if (newRotation < -180) newRotation = -180;
            if (newTilt > 90) newTilt = 90;
            if (newTilt < -90) newTilt = -90;
            onChange(Math.round(newRotation), Math.round(newTilt));
        };
        const handleMouseUp = () => setIsDragging(false);
        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, onChange]);

    return (
        <div className="bg-black/40 rounded-lg p-4 border border-gray-800 flex flex-col items-center">
            <div className="flex justify-between w-full mb-2 items-center">
                <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><Icons.Move3d size={12} /> Interactive 3D</span>
                <button onClick={() => onChange(0, 0)} className="text-[9px] text-lime-500 hover:underline">Reset</button>
            </div>
            <div ref={containerRef} className="w-32 h-32 relative cursor-grab active:cursor-grabbing touch-none perspective-500 group" onMouseDown={handleMouseDown} style={{ perspective: '800px' }}>
                <div className="w-full h-full absolute top-0 left-0 transition-transform duration-75 ease-out transform-style-3d" style={{ transformStyle: 'preserve-3d', transform: `rotateX(${-tilt}deg) rotateY(${rotation}deg)` }}>
                    <div className="absolute inset-0 bg-lime-500/10 border-2 border-lime-500/50 flex items-center justify-center backface-visible font-bold text-lime-500 select-none text-lg" style={{ transform: 'translateZ(64px)' }}>FRONT</div>
                    <div className="absolute inset-0 bg-gray-800/50 border border-gray-700 flex items-center justify-center backface-visible text-gray-500 select-none" style={{ transform: 'rotateY(180deg) translateZ(64px)' }}>BACK</div>
                    <div className="absolute inset-0 bg-gray-800/50 border border-gray-700 flex items-center justify-center backface-visible text-gray-500 select-none" style={{ transform: 'rotateY(90deg) translateZ(64px)' }}>RIGHT</div>
                    <div className="absolute inset-0 bg-gray-800/50 border border-gray-700 flex items-center justify-center backface-visible text-gray-500 select-none" style={{ transform: 'rotateY(-90deg) translateZ(64px)' }}>LEFT</div>
                    <div className="absolute inset-0 bg-gray-800/50 border border-gray-700 flex items-center justify-center backface-visible text-gray-500 select-none" style={{ transform: 'rotateX(90deg) translateZ(64px)' }}>TOP</div>
                    <div className="absolute inset-0 bg-gray-800/50 border border-gray-700 flex items-center justify-center backface-visible text-gray-500 select-none" style={{ transform: 'rotateX(-90deg) translateZ(64px)' }}>BOTTOM</div>
                    <div className="absolute top-1/2 left-1/2 w-48 h-px bg-red-500/30 -translate-x-1/2 pointer-events-none"></div>
                    <div className="absolute top-1/2 left-1/2 w-px h-48 bg-blue-500/30 -translate-y-1/2 pointer-events-none"></div>
                </div>
                <div className="absolute inset-0 border border-gray-800 rounded-full opacity-20 pointer-events-none"></div>
            </div>
            <div className="text-[9px] text-gray-500 mt-2 text-center">Drag cube to rotate</div>
        </div>
    );
};

const AngleControls = ({ angles, setAngles, disabled, onSuggestPrompt, isSuggesting, batchSize, setBatchSize }: any) => {
    const handleChange = (key: string, val: any) => setAngles((p: any) => ({ ...p, [key]: val }));

    return (
        <div className="p-4 space-y-6">
            <Angle3DControl rotation={angles.rotation} tilt={angles.tilt} onChange={(r, t) => setAngles((p: any) => ({ ...p, rotation: r, tilt: t }))} />
            <div className="space-y-4">
                <div className="space-y-3">
                    {['Rotation', 'Tilt', 'Zoom'].map(k => {
                        const key = k.toLowerCase();
                        return (
                            <div key={key}>
                                <div className="flex justify-between text-[10px] text-gray-400 mb-1"><span>{k}</span><span className="font-mono text-lime-500">{(angles as any)[key]}°</span></div>
                                <input type="range" min={key === 'zoom' ? -50 : -180} max={key === 'zoom' ? 50 : 180} value={(angles as any)[key]} onChange={e => handleChange(key, parseInt(e.target.value))} disabled={disabled} className="w-full accent-lime-500 h-1 bg-gray-800 rounded appearance-none cursor-pointer" />
                            </div>
                        )
                    })}
                </div>
            </div>
            <div>
                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Thiết lập Studio</h4>
                <select value={angles.scene || ''} onChange={(e) => handleChange('scene', e.target.value)} disabled={disabled} className="w-full bg-gray-900 border border-gray-700 rounded shadow-sm py-1.5 px-2 text-xs text-white focus:outline-none focus:border-lime-500 disabled:opacity-50">
                    {EDITOR_SCENE_PRESETS.map(preset => <option key={preset.value} value={preset.value}>{preset.label}</option>)}
                    <option value="custom">Khác...</option>
                </select>
                {angles.scene === 'custom' && <input type="text" placeholder="Mô tả bối cảnh..." value={angles.customScene || ''} onChange={(e) => handleChange('customScene', e.target.value)} className="w-full bg-gray-900 border border-lime-500/30 rounded mt-2 p-2 text-xs text-white focus:outline-none" />}
            </div>
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Prompt Engineering</h4>
                    <button onClick={onSuggestPrompt} disabled={disabled || isSuggesting} className="text-[9px] text-lime-500 hover:text-white flex items-center gap-1">{isSuggesting ? '...' : 'Auto-Enhance'} <Icons.Sparkles size={8} /></button>
                </div>
                <textarea value={angles.prompt} onChange={e => handleChange('prompt', e.target.value)} disabled={disabled} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-white focus:border-lime-500 outline-none h-20 resize-none placeholder-gray-600" placeholder="Describe specific lighting, style..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Face Lock</h4>
                    <button onClick={() => handleChange('faceLock', !angles.faceLock)} className={`w-full py-1.5 text-[10px] font-bold rounded border ${angles.faceLock ? 'bg-lime-500/20 border-lime-500 text-lime-400' : 'bg-gray-900 border-gray-700 text-gray-500'}`}>{angles.faceLock ? 'ON' : 'OFF'}</button>
                </div>
                <div>
                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Batch Size</h4>
                    <div className="flex bg-gray-900 rounded p-1 border border-gray-700">
                        {[1, 2, 4].map(n => <button key={n} onClick={() => setBatchSize(n)} className={`flex-1 text-[10px] font-bold rounded py-1 ${batchSize === n ? 'bg-lime-500 text-black' : 'text-gray-500 hover:text-white'}`}>{n}</button>)}
                    </div>
                </div>
            </div>
        </div>
    )
};

const EraserControls = ({ brushSize, setBrushSize, editPrompt, setEditPrompt, onClearMask, onUndo, disabled }: any) => {
    return (
        <div className="p-4 space-y-6">
            <div className="bg-gray-800/50 rounded p-3 text-[10px] text-gray-400 mb-4">
                <p>1. Use the brush on the canvas to mark the area to edit.</p>
                <p>2. Describe what you want to remove or replace below.</p>
            </div>
            <div>
                <div className="flex justify-between text-[10px] text-gray-400 mb-1"><span>Brush Size</span><span className="font-mono text-lime-500">{brushSize}px</span></div>
                <input type="range" min="5" max="100" value={brushSize} onChange={e => setBrushSize(parseInt(e.target.value))} disabled={disabled} className="w-full accent-lime-500 h-1 bg-gray-800 rounded appearance-none cursor-pointer" />
            </div>
            <div className="flex gap-2">
                <button onClick={onUndo} disabled={disabled} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded text-xs font-bold flex items-center justify-center gap-2"><Icons.Undo size={12} /> Undo</button>
                <button onClick={onClearMask} disabled={disabled} className="flex-1 bg-gray-800 hover:bg-red-900/30 hover:text-red-400 text-gray-300 py-2 rounded text-xs font-bold flex items-center justify-center gap-2"><Icons.Trash2 size={12} /> Clear Mask</button>
            </div>
            <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Edit Prompt</h4>
                <textarea value={editPrompt} onChange={e => setEditPrompt(e.target.value)} disabled={disabled} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-white focus:border-lime-500 outline-none h-24 resize-none placeholder-gray-600" placeholder="e.g. Remove the bag, Replace with a flower, Clean background..." />
            </div>
        </div>
    )
}

// --- MAIN COMPONENT ---
export default function AngleEditor({ initialImage, currentBananaModel, onModelChange }: { initialImage?: string | null, currentBananaModel?: string, onModelChange?: (m: string) => void }) {
    const activeTabRef = useRef('angle'); // Use ref to track tab for async events if needed, but state is usually fine
    const [activeTab, setActiveTab] = useState<'angle' | 'eraser'>('angle');
    const [sourceImage, setSourceImage] = useState<string | null>(initialImage || null);
    const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
    const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
    const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
    const [loadingStep, setLoadingStep] = useState<string>("");
    const [batchSize, setBatchSize] = useState<BatchSize>(1);
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [angles, setAngles] = useState<AngleState>({ rotation: 0, tilt: 0, zoom: 0, aspectRatio: '1:1', prompt: '', scene: '', customScene: '', quality: 'Standard', referenceImage: null, faceLock: false });
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
    const [imageAspectRatio, setImageAspectRatio] = useState<number | undefined>(undefined);

    // Eraser State
    const [brushSize, setBrushSize] = useState(20);
    const [editPrompt, setEditPrompt] = useState("");
    const [maskLines, setMaskLines] = useState<any[]>([]);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const cursorRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Model Selection Logic
    const bananaConfig = getBananaConfig();
    const displayModel = currentBananaModel || bananaConfig.model || 'GEM_PIX';

    const handleLocalModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newModel = e.target.value;
        if (onModelChange) {
            onModelChange(newModel);
        } else {
            const config = getBananaConfig();
            setBananaConfig(config.token || '', newModel as BananaModelType, config.quality);
        }
    };

    useEffect(() => {
        if (initialImage) {
            setSourceImage(initialImage);
            setGeneratedImages([]);
            setSelectedImageId(null);
            setMaskLines([]);
            setEnhancedImage(null);
            setImageAspectRatio(undefined);
        }
    }, [initialImage]);

    const activeImageObj = generatedImages.find(img => img.id === selectedImageId);
    const activeImage = activeImageObj ? activeImageObj.url : sourceImage;

    // When active image changes, reset enhanced image
    useEffect(() => {
        setEnhancedImage(null);
    }, [activeImage]);

    // Canvas Drawing Logic
    useEffect(() => {
        if (!canvasRef.current || !imageRef.current || activeTab !== 'eraser') return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        canvas.width = imageRef.current.width;
        canvas.height = imageRef.current.height;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        maskLines.forEach(line => {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.lineWidth = line.size;
            ctx.moveTo(line.points[0].x, line.points[0].y);
            for (let i = 1; i < line.points.length; i++) ctx.lineTo(line.points[i].x, line.points[i].y);
            ctx.stroke();
        });
    }, [maskLines, activeTab, activeImage]);

    // Cursor Logic - FIXED POSITION
    const updateCursor = (e: any) => {
        if (!cursorRef.current) return;
        const x = e.clientX || e.touches?.[0]?.clientX;
        const y = e.clientY || e.touches?.[0]?.clientY;
        if (x && y) {
            cursorRef.current.style.display = 'block';
            cursorRef.current.style.left = `${x}px`;
            cursorRef.current.style.top = `${y}px`;
            cursorRef.current.style.width = `${brushSize}px`;
            cursorRef.current.style.height = `${brushSize}px`;
        }
    };
    const hideCursor = () => { if (cursorRef.current) cursorRef.current.style.display = 'none'; };

    const startDrawing = (e: any) => {
        if (activeTab !== 'eraser' || status === AppStatus.GENERATING) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX || e.touches[0].clientX) - rect.left;
        const y = (e.clientY || e.touches[0].clientY) - rect.top;
        setMaskLines(prev => [...prev, { size: brushSize, points: [{ x, y }] }]);
    };

    const draw = (e: any) => {
        if (activeTab !== 'eraser') return;
        // Always update cursor pos for global tracking
        updateCursor(e);
        if (status === AppStatus.GENERATING) return;
        if (e.type === 'mousemove' && e.buttons !== 1) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX || e.touches[0].clientX) - rect.left;
        const y = (e.clientY || e.touches[0].clientY) - rect.top;
        setMaskLines(prev => {
            const lastLine = prev[prev.length - 1];
            if (!lastLine) return prev;
            const newPoints = [...lastLine.points, { x, y }];
            return [...prev.slice(0, -1), { ...lastLine, points: newPoints }];
        });
    };

    const getMaskImageBase64 = () => {
        if (!canvasRef.current) return null;
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvasRef.current.width;
        tempCanvas.height = canvasRef.current.height;
        const ctx = tempCanvas.getContext('2d');
        if (!ctx) return null;
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        maskLines.forEach(line => {
            ctx.beginPath();
            ctx.strokeStyle = 'white';
            ctx.lineWidth = line.size;
            ctx.moveTo(line.points[0].x, line.points[0].y);
            for (let i = 1; i < line.points.length; i++) ctx.lineTo(line.points[i].x, line.points[i].y);
            ctx.stroke();
        });
        return tempCanvas.toDataURL('image/png');
    };

    const handleImageUpload = (file: File) => {
        // STRICT BLOCK for AVIF/HEIC
        if (file.type.includes('avif') || file.type.includes('heic')) {
            alert("Định dạng AVIF/HEIC không được hỗ trợ. Vui lòng dùng JPG, PNG hoặc WEBP.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            setSourceImage(e.target?.result as string);
            setSelectedImageId(null);
            setStatus(AppStatus.IDLE);
            setMaskLines([]);
            setEnhancedImage(null);
            setImageAspectRatio(undefined);
        };
        reader.readAsDataURL(file);
    };

    const handleGenerate = async () => {
        if (!activeImage) return;
        setStatus(AppStatus.GENERATING); setErrorMsg(null); setEnhancedImage(null);
        try {
            if (activeTab === 'angle') {
                const tasks = [{ settings: { ...angles }, label: "RENDERING ANGLE..." }];
                if (batchSize > 1) tasks.push({ settings: { ...angles, rotation: angles.rotation + 30 }, label: "VAR 1" });
                if (batchSize > 2) tasks.push({ settings: { ...angles, rotation: angles.rotation - 30 }, label: "VAR 2" });
                if (batchSize > 3) tasks.push({ settings: { ...angles, tilt: angles.tilt + 15 }, label: "VAR 3" });
                for (let i = 0; i < tasks.length; i++) {
                    setLoadingStep(tasks[i].label);
                    const url = await generateNewAngle(activeImage, "image/png", tasks[i].settings, displayModel);
                    const newImg: GeneratedImage = { id: Date.now().toString() + Math.random(), url, timestamp: Date.now(), settings: tasks[i].settings, isVariation: i > 0 };
                    setGeneratedImages(p => [newImg, ...p]);
                    if (i === 0) setSelectedImageId(newImg.id);
                }
            } else {
                setLoadingStep("GENERATING MASK...");
                const maskBase64 = getMaskImageBase64();
                if (!maskBase64 || maskLines.length === 0) throw new Error("Please paint over the area you want to edit.");
                setLoadingStep("AI INPAINTING...");
                const url = await editImageWithMask(activeImage, maskBase64, editPrompt);
                const newImg: GeneratedImage = { id: Date.now().toString() + Math.random(), url, timestamp: Date.now(), settings: { ...angles, prompt: editPrompt }, isVariation: false };
                setGeneratedImages(p => [newImg, ...p]);
                setSelectedImageId(newImg.id);
                setMaskLines([]);
            }
            setStatus(AppStatus.SUCCESS);
        } catch (err: any) { setStatus(AppStatus.ERROR); setErrorMsg(err.message); }
    };

    const handleEnhance = async () => {
        if (!activeImage) return;
        setStatus(AppStatus.GENERATING); setLoadingStep("ENHANCING..."); setErrorMsg(null);
        try {
            const enhanced = await enhanceImage(activeImage, "image/png");
            setEnhancedImage(enhanced);
            setStatus(AppStatus.SUCCESS);
        } catch (err: any) {
            setStatus(AppStatus.ERROR); setErrorMsg(err.message);
        }
    };

    const finalImage = enhancedImage || activeImage;

    // Helper to handle image loading to set aspect ratio
    const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const target = e.target as HTMLImageElement;
        setImageAspectRatio(target.naturalWidth / target.naturalHeight);
        if (activeTab === 'eraser') setMaskLines(prev => [...prev]); // Redraw mask on resize
    };

    return (
        <div className="flex h-full w-full bg-black overflow-hidden font-sans text-gray-200" onMouseMove={activeTab === 'eraser' ? updateCursor : undefined}>
            {/* Custom Brush Cursor (Global) */}
            {activeTab === 'eraser' && (
                <div
                    ref={cursorRef}
                    className="fixed pointer-events-none border-2 border-lime-500 bg-white/10 rounded-full z-[9999] hidden shadow-[0_0_10px_rgba(0,0,0,0.5)] -translate-x-1/2 -translate-y-1/2"
                ></div>
            )}

            {/* Sidebar */}
            <aside className="w-72 bg-gray-900 border-r border-gray-800 flex flex-col shrink-0">
                <div className="p-4 border-b border-gray-800"><h3 className="text-[10px] font-bold text-gray-500 uppercase mb-2">Source</h3><ImageUploader onImageUpload={handleImageUpload} /></div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                    {sourceImage && <div onClick={() => setSelectedImageId(null)} className={`p-1 rounded border ${selectedImageId === null ? 'border-lime-500' : 'border-transparent'}`}><img src={sourceImage} className="w-full rounded opacity-80 hover:opacity-100 cursor-pointer" /></div>}
                    {generatedImages.map(img => (
                        <div key={img.id} onClick={() => setSelectedImageId(img.id)} className={`flex gap-2 p-2 rounded cursor-pointer ${selectedImageId === img.id ? 'bg-white/10' : ''}`}>
                            <img src={img.url} className="w-12 h-12 rounded object-cover bg-gray-800" />
                            <div className="text-[10px] text-gray-400"><div className="font-bold text-white truncate w-24">{img.settings.prompt || (img.settings.rotation !== 0 ? 'Rotated' : 'Edit')}</div><div>{new Date(img.timestamp).toLocaleTimeString()}</div></div>
                        </div>
                    ))}
                </div>
            </aside>

            {/* Canvas */}
            <main className="flex-1 relative flex items-center justify-center bg-[#050505] p-6 overflow-hidden">
                {activeImage ? (
                    <div
                        className="relative shadow-2xl inline-block"
                        ref={containerRef}
                        style={{
                            aspectRatio: imageAspectRatio ? `${imageAspectRatio}` : 'auto',
                            width: imageAspectRatio ? 'auto' : 'auto',
                            height: imageAspectRatio ? 'auto' : 'auto',
                            maxHeight: '80vh',
                            maxWidth: '100%'
                        }}
                    >
                        {/* 
                       Base Image: ALWAYS rendered to define container dimensions.
                       Unlike previous versions, we do NOT hide this.
                       It sits at the bottom of the stack.
                    */}
                        <img
                            ref={imageRef}
                            src={activeImage}
                            className={`max-w-full max-h-[80vh] rounded-lg border border-gray-800 block`}
                            onLoad={handleImageLoad}
                        />

                        {/* 
                       Enhance Overlay: If enhancedImage exists, this Slider sits ON TOP of the original image.
                       The z-index ensures it covers the original image completely.
                    */}
                        {enhancedImage && activeImage && (
                            <div className="absolute inset-0 z-20 rounded-lg overflow-hidden bg-black">
                                <ImageComparisonSlider before={activeImage} after={enhancedImage} />
                            </div>
                        )}

                        {/* Drawing Canvas Overlay (Only if not enhanced and in Eraser mode) */}
                        {activeTab === 'eraser' && status !== AppStatus.GENERATING && !enhancedImage && (
                            <canvas
                                ref={canvasRef}
                                className="absolute inset-0 touch-none rounded-lg z-30 cursor-none"
                                onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={() => { }} onMouseLeave={hideCursor} onMouseEnter={updateCursor} onTouchStart={startDrawing} onTouchMove={draw}
                            />
                        )}

                        {status === AppStatus.GENERATING && <div className="absolute inset-0 bg-black/60 backdrop-blur flex items-center justify-center flex-col rounded-lg z-50"><Icons.RotateCw className="animate-spin text-lime-500 mb-2" /><span className="text-lime-500 font-mono text-xs">{loadingStep}</span></div>}

                        <div className="absolute bottom-4 right-4 flex gap-2 z-40">
                            {activeImage && !enhancedImage && (
                                <button onClick={handleEnhance} className="bg-gray-800 hover:bg-gray-700 text-white px-3 py-1 text-xs font-bold rounded uppercase border border-gray-600 flex items-center gap-2">
                                    <Icons.Wand size={12} /> Làm nét
                                </button>
                            )}
                            <a href={finalImage} download="angle_result_hd.png" className="bg-lime-500 text-black px-3 py-1 text-xs font-bold rounded uppercase shadow-lg hover:bg-white flex items-center gap-2">
                                <Icons.Download size={12} /> Download {enhancedImage ? 'HD' : ''}
                            </a>
                        </div>
                    </div>
                ) : <div className="text-gray-600 flex flex-col items-center"><Icons.BoxSelect size={48} className="mb-2 opacity-50" /><p>Select or Upload Image</p></div>}
                {errorMsg && <div className="absolute bottom-8 bg-red-900/80 text-red-200 px-4 py-2 rounded text-xs z-30">{errorMsg}</div>}
            </main>

            {/* Controls */}
            <aside className="w-72 bg-gray-900 border-l border-gray-800 flex flex-col shrink-0">
                <div className="flex border-b border-gray-800">
                    <button onClick={() => setActiveTab('angle')} className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider ${activeTab === 'angle' ? 'text-lime-500 border-b-2 border-lime-500 bg-gray-800' : 'text-gray-500 hover:text-white'}`}>Chỉnh Góc</button>
                    <button onClick={() => setActiveTab('eraser')} className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider ${activeTab === 'eraser' ? 'text-lime-500 border-b-2 border-lime-500 bg-gray-800' : 'text-gray-500 hover:text-white'}`}>Xóa Vật Thể</button>
                </div>

                {/* Model Selector */}
                <div className="p-3 bg-gray-900 border-b border-gray-800">
                    <label className="text-[10px] font-bold text-orange-500 uppercase mb-1 block">Model (Labs)</label>
                    <select
                        value={displayModel}
                        onChange={handleLocalModelChange}
                        className="w-full bg-black border border-orange-500/30 rounded shadow-sm py-1.5 px-2 text-xs text-white focus:outline-none focus:border-orange-500"
                    >
                        {BANANA_MODELS.map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {activeTab === 'angle' ? (
                        <AngleControls angles={angles} setAngles={setAngles} disabled={status === AppStatus.GENERATING || !sourceImage} onSuggestPrompt={() => suggestPrompt(activeImage!.split(',')[1], 'image/png').then(t => setAngles(p => ({ ...p, prompt: t })))} isSuggesting={isSuggesting} batchSize={batchSize} setBatchSize={setBatchSize} />
                    ) : (
                        <EraserControls brushSize={brushSize} setBrushSize={setBrushSize} editPrompt={editPrompt} setEditPrompt={setEditPrompt} onClearMask={() => setMaskLines([])} onUndo={() => setMaskLines(prev => prev.slice(0, -1))} disabled={status === AppStatus.GENERATING || !sourceImage} />
                    )}
                </div>
                <div className="p-4 border-t border-gray-800">
                    <button onClick={handleGenerate} disabled={!sourceImage || status === AppStatus.GENERATING} className="w-full bg-lime-500 text-black font-black py-3 rounded uppercase hover:bg-lime-400 disabled:opacity-50 tracking-widest flex justify-center items-center gap-2">
                        {status === AppStatus.GENERATING ? 'PROCESSING...' : <><Icons.Sparkles size={16} /> {activeTab === 'angle' ? 'GENERATE' : 'FIX'}</>}
                    </button>
                </div>
            </aside>
        </div>
    );
}
