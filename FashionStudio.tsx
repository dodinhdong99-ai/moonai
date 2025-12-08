
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { generateFashionImages, isolateAndFlattenClothing, enhanceImage, getBananaConfig, setBananaConfig } from './services/geminiService';
import {
    GENDERS, AGE_GROUPS, BODY_TYPES, HAIR_STYLES, SCENE_SUGGESTIONS, IMAGE_STYLES, ASPECT_RATIOS,
    INFANT_SHOT_INSTRUCTIONS, ELDERLY_SHOT_INSTRUCTIONS, DEFAULT_FASHION_SHOTS, GROUP_FASHION_SHOTS, USE_IMAGE_HAIR, BANANA_MODELS,
    FASHION_PROMPT_ENHANCERS, STYLE_PROMPT_ENHANCERS
} from './constants';
import type { AspectRatio, Option, Measurements, ModelProfile, ImageFile, HistoryItem, GenerationMode, BananaModelType, QualityLevel } from './types';

// --- ICONS ---
const Icons = {
    MagicWand: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z" /><path d="M5 3v4" /><path d="M19 17v4" /><path d="M3 5h4" /><path d="M17 19h4" /></svg>,
    ChevronDown: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>,
    ChevronUp: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15" /></svg>,
    ChevronLeft: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>,
    ChevronRight: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>,
    Shuffle: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 3 21 3 21 8" /><line x1="4" y1="20" x2="21" y2="3" /><polyline points="21 16 21 21 16 21" /><line x1="15" y1="15" x2="21" y2="21" /><line x1="4" y1="4" x2="9" y2="9" /></svg>,
    Upload: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
    Trash: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>,
    Info: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>,
    Eye: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>,
    Refresh: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" /></svg>,
    Download: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
    Edit: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>,
    Wand: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 4V2" /><path d="M15 16v-2" /><path d="M8 9h2" /><path d="M20 9h2" /><path d="M17.8 11.8 19 13" /><path d="M15 9h0" /><path d="M17.8 6.2 19 5" /><path d="m3 21 9-9" /><path d="M12.2 6.2 11 5" /></svg>,
    Sliders: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></svg>,
    Zap: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
    Video: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></svg>,
    X: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
};

// --- UI Helper Components ---
const Spinner = () => (
    <div className="flex justify-center items-center h-full flex-col">
        <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-lime-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 text-lg text-lime-400">AI đang sáng tạo... Vui lòng chờ trong giây lát.</p>
    </div>
);

const MiniSpinner = () => (
    <svg className="animate-spin h-4 w-4 text-lime-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

// --- Image Comparison Slider ---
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
            className="relative w-full h-full select-none overflow-hidden rounded-lg border border-gray-800 cursor-col-resize group"
            onMouseMove={handleMove}
            onTouchMove={handleMove}
        >
            <img src={after} alt="After" className="absolute inset-0 w-full h-full object-contain bg-black" />
            <div className="absolute inset-0 overflow-hidden border-r-2 border-lime-500 bg-black" style={{ width: `${position}%` }}>
                <img src={before} alt="Before" className="absolute inset-0 w-[100vw] max-w-none h-full object-contain object-left" style={{ width: containerRef.current?.getBoundingClientRect().width }} />
            </div>
            <div className="absolute top-0 bottom-0 w-8 -ml-4 flex items-center justify-center pointer-events-none" style={{ left: `${position}%` }}>
                <div className="w-8 h-8 bg-lime-500 rounded-full shadow-lg flex items-center justify-center text-black"><Icons.Sliders size={16} /></div>
            </div>
            <div className="absolute top-2 left-2 bg-black/70 text-[9px] text-white px-2 py-1 rounded font-bold pointer-events-none">ORIGINAL</div>
            <div className="absolute top-2 right-2 bg-lime-500/90 text-[9px] text-black px-2 py-1 rounded font-bold pointer-events-none">ENHANCED HD</div>
        </div>
    );
};

interface ImageViewerProps {
    isOpen: boolean;
    onClose: () => void;
    image: string | null;
    onEdit: (img: string) => void;
    onMakeVideo: (img: string) => void;
    onNext?: () => void;
    onPrev?: () => void;
    hasNext?: boolean;
    hasPrev?: boolean;
}

// --- Full Screen Image Modal ---
const ImageViewModal = ({ isOpen, onClose, image, onEdit, onMakeVideo, onNext, onPrev, hasNext, hasPrev }: ImageViewerProps) => {
    const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
    const [isEnhancing, setIsEnhancing] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    React.useEffect(() => {
        setEnhancedImage(null);
        setIsEnhancing(false);
        setErrorMsg(null);
    }, [image, isOpen]);

    const handleEnhance = async () => {
        if (!image) return;
        setIsEnhancing(true);
        setErrorMsg(null);
        try {
            const res = await enhanceImage(image, "image/png");
            setEnhancedImage(res);
        } catch (e: any) {
            console.error(e);
            setErrorMsg(e.message || "Làm nét thất bại");
        } finally {
            setIsEnhancing(false);
        }
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) return;
            if (e.key === 'ArrowRight' && hasNext && onNext) onNext();
            if (e.key === 'ArrowLeft' && hasPrev && onPrev) onPrev();
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, hasNext, hasPrev, onNext, onPrev, onClose]);

    if (!isOpen || !image) return null;

    const downloadImage = enhancedImage || image;
    const downloadLabel = enhancedImage ? 'Tải về (HD 8K)' : 'Tải về';

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md" onClick={onClose}>
            {/* FIXED CLOSE BUTTON (Top Right) - PROMINENT */}
            <button
                onClick={onClose}
                className="fixed top-6 right-6 z-[200] text-white bg-red-600 hover:bg-red-700 p-3 rounded-full transition-all shadow-[0_0_20px_rgba(220,38,38,0.6)] hover:scale-110 group"
                title="Thoát chế độ xem (ESC)"
            >
                <Icons.X size={32} className="group-hover:rotate-90 transition-transform duration-200" />
            </button>

            {/* NAVIGATION ARROWS */}
            {hasPrev && (
                <button
                    onClick={(e) => { e.stopPropagation(); onPrev?.(); }}
                    className="fixed left-6 top-1/2 -translate-y-1/2 z-[150] text-white bg-gray-800/50 hover:bg-lime-500 hover:text-black p-4 rounded-full backdrop-blur-sm transition-all shadow-lg group"
                >
                    <Icons.ChevronLeft size={32} className="group-hover:-translate-x-1 transition-transform" />
                </button>
            )}

            {hasNext && (
                <button
                    onClick={(e) => { e.stopPropagation(); onNext?.(); }}
                    className="fixed right-6 top-1/2 -translate-y-1/2 z-[150] text-white bg-gray-800/50 hover:bg-lime-500 hover:text-black p-4 rounded-full backdrop-blur-sm transition-all shadow-lg group"
                >
                    <Icons.ChevronRight size={32} className="group-hover:translate-x-1 transition-transform" />
                </button>
            )}

            <div className="relative flex flex-col items-center max-h-[95vh] max-w-[95vw] w-full" onClick={e => e.stopPropagation()}>
                <div className="relative w-full flex justify-center" style={{ height: '80vh' }}>
                    {enhancedImage ? (
                        <div className="h-full aspect-[9/16] max-w-full shadow-2xl border border-lime-500/30 rounded-lg">
                            <ImageComparisonSlider before={image} after={enhancedImage} />
                        </div>
                    ) : (
                        <img src={image} className="h-full object-contain rounded-lg shadow-2xl border border-gray-800" />
                    )}

                    {isEnhancing && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-lg backdrop-blur-sm">
                            <div className="flex flex-col items-center">
                                <MiniSpinner />
                                <span className="mt-2 text-lime-500 text-xs font-bold uppercase tracking-widest">Enhancing Details...</span>
                            </div>
                        </div>
                    )}

                    {errorMsg && (
                        <div className="absolute bottom-4 bg-red-500/90 text-white px-4 py-2 rounded text-xs font-bold animate-bounce">
                            {errorMsg}
                        </div>
                    )}
                </div>

                <div className="flex gap-3 mt-4">
                    {!enhancedImage && (
                        <button onClick={handleEnhance} disabled={isEnhancing} className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white hover:bg-gray-700 rounded-full font-bold text-xs uppercase tracking-wider border border-gray-600 transition-all">
                            <Icons.Wand size={16} /> Làm nét (HD)
                        </button>
                    )}
                    <a href={downloadImage} download="fashion_result_hd.png" className="flex items-center gap-2 px-6 py-3 bg-lime-500 text-black hover:bg-lime-400 rounded-full font-bold text-xs uppercase tracking-wider shadow-lg shadow-lime-500/20 transition-all">
                        <Icons.Download size={16} /> {downloadLabel}
                    </a>
                    <button onClick={() => onEdit(downloadImage)} className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white hover:bg-gray-700 rounded-full font-bold text-xs uppercase tracking-wider border border-gray-600 transition-all">
                        <Icons.Edit size={16} /> Chỉnh sửa
                    </button>
                    <button onClick={() => onMakeVideo(downloadImage)} className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-black hover:bg-orange-400 rounded-full font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all">
                        <Icons.Video size={16} /> Make Video
                    </button>
                </div>
            </div>
        </div>
    )
}

interface SelectProps { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: (Option | string)[]; disabled?: boolean; }
const SelectInput: React.FC<SelectProps> = ({ label, value, onChange, options, disabled }) => (
    <div className="flex-1">
        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">{label}</label>
        <select value={value} onChange={onChange} disabled={disabled} className="w-full bg-gray-900 border border-gray-700 rounded shadow-sm py-1.5 px-2 text-xs text-white focus:outline-none focus:border-lime-500 disabled:opacity-50">
            {options.map((opt) => {
                const val = typeof opt === 'string' ? opt : opt.value;
                const lab = typeof opt === 'string' ? opt : opt.label;
                return <option key={val} value={val}>{lab}</option>;
            })}
        </select>
    </div>
);

// --- FILE HELPERS ---
const convertToPng = (imgElement: HTMLImageElement): string => {
    const canvas = document.createElement('canvas');
    canvas.width = imgElement.width;
    canvas.height = imgElement.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error("Canvas context failed");
    ctx.drawImage(imgElement, 0, 0);
    return canvas.toDataURL('image/png'); // Convert to PNG
};

const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
    return new Promise((resolve, reject) => {
        // STRICT BLOCK: Check file type immediately
        if (file.type.includes('avif') || file.type.includes('heic')) {
            reject(new Error("Định dạng AVIF/HEIC không được hỗ trợ. Vui lòng dùng JPG, PNG hoặc WEBP."));
            return;
        }

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            const [mimePart, base64Data] = result.split(',');
            const mimeType = mimePart.split(':')[1].split(';')[0];
            resolve({ base64: base64Data, mimeType });
        };
        reader.onerror = (error) => reject(error);
    });
};

const initialMeasurements: Measurements = { bust: '', waist: '', hips: '', bicep: '', thigh: '', height: '', weight: '' };
const createDefaultProfile = (): ModelProfile => ({
    id: `model-${Date.now()}-${Math.random()}`, clothingImage: null, isProcessingClothing: false, enableIsolation: false, isolationBg: 'white', faceImage: null, bodyImage: null,
    gender: GENDERS[0].value, ageGroup: AGE_GROUPS[3].value, bodyType: BODY_TYPES[0].value, hairstyle: USE_IMAGE_HAIR, measurements: initialMeasurements, confirmedMeasurements: null, showMeasurements: false,
});

const getRandomMeasurements = (bodyType: string, gender: string): Measurements => {
    let baseBust = 90, baseWaist = 70, baseHips = 95, baseHeight = 165, baseWeight = 55;
    if (bodyType.includes('Gầy')) { baseBust = 80; baseWaist = 60; baseHips = 85; baseWeight = 45; }
    if (bodyType.includes('Béo')) { baseBust = 100; baseWaist = 85; baseHips = 105; baseWeight = 70; }
    const rand = (val: number) => Math.floor(val + (Math.random() * 10 - 5));
    return { bust: rand(baseBust).toString(), waist: rand(baseWaist).toString(), hips: rand(baseHips).toString(), height: rand(baseHeight).toString(), weight: rand(baseWeight).toString(), bicep: rand(25).toString(), thigh: rand(50).toString() };
};

const translateMeasurementsToPrompt = (m: Measurements): string => {
    if (!m) return "";
    let descriptors = [];
    const bust = parseInt(m.bust) || 0;
    const waist = parseInt(m.waist) || 0;
    const hips = parseInt(m.hips) || 0;

    if (bust >= 100) descriptors.push("Full-figured build", "Curvy silhouette");
    else if (bust >= 88) descriptors.push("Full bust");
    else if (bust < 80) descriptors.push("Small petite bust");

    if (waist < 65) descriptors.push("Tiny cinched waist");
    if (hips >= 100) descriptors.push("Wide curvy hips");

    const descString = descriptors.join(", ");
    return `BODY MEASUREMENTS: Height ${m.height}cm, Weight ${m.weight}kg. ${descString}.`;
}

// HELPER: RANDOM PROMPT SELECTOR
const getEnhancedPrompt = (category: string, map: Record<string, string[]>): string => {
    // If the exact category exists, pick random
    if (map[category]) {
        const options = map[category];
        return options[Math.floor(Math.random() * options.length)];
    }
    // If "Random", pick from ANY category except generic keys if possible, or just flatten all
    if (category === 'Ngẫu nhiên') {
        const allOptions = Object.values(map).flat();
        return allOptions[Math.floor(Math.random() * allOptions.length)];
    }
    // Fallback to simple category name if no match found
    return category;
};

interface FashionStudioProps {
    onEditImage: (imageUrl: string) => void;
    onVideoCreate: (imageUrl: string) => void;
    currentBananaModel?: string;
    onModelChange?: (newModel: string) => void;
}

export default function FashionStudio({ onEditImage, onVideoCreate, currentBananaModel, onModelChange }: FashionStudioProps) {
    const initialProfiles = useMemo(() => [createDefaultProfile()], []);
    const [modelProfiles, setModelProfiles] = useState<ModelProfile[]>(initialProfiles);
    const [numModels, setNumModels] = useState(1);
    const [activeModelId, setActiveModelId] = useState<string>(initialProfiles[0].id);
    const [scene, setScene] = useState<string>("Ngẫu nhiên");
    const [customScene, setCustomScene] = useState<string>('');
    const [imageStyle, setImageStyle] = useState<string>(IMAGE_STYLES[0].value);
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
    const [numImages, setNumImages] = useState<number>(5);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [showHistory, setShowHistory] = useState(true);

    // API Switching
    const [generationMode, setGenerationMode] = useState<GenerationMode>('gemini');

    const [viewImage, setViewImage] = useState<string | null>(null);
    const clothingInputRef = useRef<HTMLInputElement>(null);
    const faceInputRef = useRef<HTMLInputElement>(null);
    const bodyInputRef = useRef<HTMLInputElement>(null);

    // Navigation Logic for Viewer
    const currentViewIndex = useMemo(() => {
        if (!viewImage) return -1;
        return generatedImages.indexOf(viewImage);
    }, [viewImage, generatedImages]);

    const handleNextImage = () => {
        if (currentViewIndex < generatedImages.length - 1) {
            setViewImage(generatedImages[currentViewIndex + 1]);
        }
    };

    const handlePrevImage = () => {
        if (currentViewIndex > 0) {
            setViewImage(generatedImages[currentViewIndex - 1]);
        }
    };

    const updateModelProfile = useCallback((id: string, updates: Partial<ModelProfile>) => {
        setModelProfiles(profiles => profiles.map(p => (p.id === id ? { ...p, ...updates } : p)));
    }, []);

    const handleNumModelsChange = (num: number) => {
        setNumModels(num);
        setModelProfiles(currentProfiles => {
            if (num > currentProfiles.length) {
                return [...currentProfiles, ...Array.from({ length: num - currentProfiles.length }, () => createDefaultProfile())];
            } else if (num < currentProfiles.length) {
                const newProfiles = currentProfiles.slice(0, num);
                if (!newProfiles.some(p => p.id === activeModelId)) setActiveModelId(newProfiles[newProfiles.length - 1].id);
                return newProfiles;
            }
            return currentProfiles;
        });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, modelId: string, imageType: 'clothingImage' | 'faceImage' | 'bodyImage') => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const { base64, mimeType } = await fileToBase64(file);
            e.target.value = '';
            if (imageType === 'clothingImage') {
                updateModelProfile(modelId, { clothingImage: { file, preview: `data:${mimeType};base64,${base64}`, base64, mimeType }, enableIsolation: false });
            } else {
                updateModelProfile(modelId, { [imageType]: { file, preview: `data:${mimeType};base64,${base64}`, base64, mimeType } });
            }
        } catch (err: any) { setError(err.message || 'Lỗi tải ảnh'); }
    };

    const handleRemoveImage = (modelId: string, imageType: 'faceImage' | 'bodyImage') => {
        updateModelProfile(modelId, { [imageType]: null });
    };

    const handleIsolateBackground = async (modelId: string) => {
        const profile = modelProfiles.find(p => p.id === modelId);
        if (!profile || !profile.clothingImage) return;
        updateModelProfile(modelId, { isProcessingClothing: true });
        try {
            const processed = await isolateAndFlattenClothing(profile.clothingImage.base64, profile.clothingImage.mimeType, profile.isolationBg, displayModel);
            updateModelProfile(modelId, {
                isProcessingClothing: false,
                clothingImage: { ...profile.clothingImage, base64: processed.base64, mimeType: processed.mimeType, preview: `data:${processed.mimeType};base64,${processed.base64}` },
                enableIsolation: true
            });
        } catch (e: any) { setError(e.message); updateModelProfile(modelId, { isProcessingClothing: false }); }
    };

    const handleMeasurementChange = (modelId: string, key: keyof Measurements, value: string) => {
        const profile = modelProfiles.find(p => p.id === modelId);
        if (profile) updateModelProfile(modelId, { measurements: { ...profile.measurements, [key]: value } });
    };

    const handleRandomMeasurements = (modelId: string) => {
        const profile = modelProfiles.find(p => p.id === modelId);
        if (profile) updateModelProfile(modelId, { measurements: getRandomMeasurements(profile.bodyType, profile.gender) });
    };

    const handleSubmit = useCallback(async () => {
        if (modelProfiles.some(p => !p.clothingImage)) { setError('Vui lòng tải ảnh trang phục cho tất cả mẫu.'); return; }

        setIsLoading(true); setError(null); setGeneratedImages([]);
        const finalScene = scene === 'Khác...' ? customScene : scene;
        let width = 1080, height = 1920, strictRatio = "9:16";
        if (aspectRatio === '16:9') { width = 1920; height = 1080; strictRatio = "16:9"; }
        else if (aspectRatio === '1:1') { width = 1080; height = 1080; strictRatio = "1:1"; }

        // --- ENHANCED PROMPT LOGIC ---
        // Instead of using just "Street" or "Studio", we now pick from the detailed random list.
        const enhancedSceneDescription = getEnhancedPrompt(finalScene, FASHION_PROMPT_ENHANCERS);
        const enhancedStyleDescription = getEnhancedPrompt(imageStyle, STYLE_PROMPT_ENHANCERS);

        // NOTE: This masterPrompt is mostly for Gemini. 
        // For Banana, we reconstruct the prompt in the service to be natural language.
        let masterPrompt = `OUTPUT: ${strictRatio} (${width}x${height}). SINGLE IMAGE. HIGH FASHION.\n`;
        if (imageStyle === 'Sexy / Gợi cảm') masterPrompt += `STYLE: SEXY & ALLURING.\n`;

        modelProfiles.forEach((profile, idx) => {
            masterPrompt += `\nMODEL ${idx + 1}: ${profile.gender}, ${profile.ageGroup}, ${profile.bodyType}. HAIR: ${profile.hairstyle}.`;
            if (profile.bodyImage) masterPrompt += `\nUSE POSE FROM SOURCE 2.`;
            if (profile.faceImage) masterPrompt += `\nUSE FACE FROM SOURCE 3.`;
            if (profile.confirmedMeasurements) masterPrompt += `\n${translateMeasurementsToPrompt(profile.confirmedMeasurements)}`;
        });

        // Use Enhanced Descriptions
        masterPrompt += `\nSCENE DETAIL: ${enhancedSceneDescription}.`;
        masterPrompt += `\nSTYLE DETAIL: ${enhancedStyleDescription}.`;

        let instructions = numModels > 1 ? GROUP_FASHION_SHOTS : DEFAULT_FASHION_SHOTS;
        if (numModels === 1 && modelProfiles[0].ageGroup.includes('Sơ sinh')) instructions = INFANT_SHOT_INSTRUCTIONS;
        if (numModels === 1 && modelProfiles[0].ageGroup.includes('Cao Tuổi')) instructions = ELDERLY_SHOT_INSTRUCTIONS;

        const selectedInstructions = [];
        const shuffled = [...instructions].sort(() => 0.5 - Math.random());
        for (let i = 0; i < numImages; i++) selectedInstructions.push(shuffled[i % shuffled.length]);

        try {
            const results = await generateFashionImages(masterPrompt, selectedInstructions, modelProfiles, {
                mode: generationMode,
                aspectRatio: aspectRatio,
                // We pass the enhanced descriptions as the scene/style context
                scene: enhancedSceneDescription,
                style: enhancedStyleDescription,
                bananaModel: displayModel // Pass the selected model
            });

            setGeneratedImages(results);
            setHistory(prev => [{
                id: Date.now().toString(),
                timestamp: Date.now(),
                images: results,
                settings: { modelCount: numModels, scene: finalScene, style: imageStyle, aspectRatio, numImages, generationMode },
                profiles: JSON.parse(JSON.stringify(modelProfiles))
            }, ...prev]);
        } catch (err: any) { setError(err.message); } finally { setIsLoading(false); }
    }, [modelProfiles, numModels, scene, customScene, imageStyle, aspectRatio, numImages, generationMode]);

    const handleRegenerate = (item: HistoryItem) => {
        setIsLoading(true); setNumModels(item.settings.modelCount);
        if (!SCENE_SUGGESTIONS.includes(item.settings.scene) && item.settings.scene !== "Ngẫu nhiên") { setScene('Khác...'); setCustomScene(item.settings.scene); } else { setScene(item.settings.scene); }
        setImageStyle(item.settings.style); setAspectRatio(item.settings.aspectRatio as AspectRatio); setNumImages(item.settings.numImages || 5);
        if (item.settings.generationMode) setGenerationMode(item.settings.generationMode);
        if (item.profiles && item.profiles.length > 0) { setModelProfiles(item.profiles); setActiveModelId(item.profiles[0].id); }
        setGeneratedImages(item.images); setTimeout(() => setIsLoading(false), 300);
    };

    const activeProfile = modelProfiles.find(p => p.id === activeModelId) ?? modelProfiles[0];

    // Safe Fallback Logic for Displaying Model Name
    const bananaConfig = getBananaConfig();
    const displayModel = currentBananaModel || bananaConfig.model || 'GEM_PIX';

    const handleLocalModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newModel = e.target.value;
        if (onModelChange) {
            onModelChange(newModel);
        } else {
            // Fallback if no handler provided (should mostly be handled by App.tsx)
            const config = getBananaConfig();
            setBananaConfig(config.token || '', newModel as BananaModelType, config.quality);
        }
    };

    return (
        <div className="flex flex-row h-full w-full overflow-hidden relative">
            <div className="w-80 lg:w-96 bg-gray-900 border-r border-gray-800 flex flex-col h-full overflow-hidden shrink-0">
                <div className="p-4 border-b border-gray-800 bg-gray-900 z-10">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Control Center</h2>
                    </div>

                    {/* --- SIMPLIFIED MODE TOGGLE --- */}
                    <div className="mb-4 bg-gray-800/50 rounded-lg p-2 border border-gray-700/50 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                            <Icons.Zap size={12} className={generationMode === 'banana' ? "text-orange-500" : "text-gray-500"} />
                            Labs / Premium Mode
                        </span>
                        <button
                            onClick={() => setGenerationMode(prev => prev === 'gemini' ? 'banana' : 'gemini')}
                            className={`w-10 h-5 rounded-full flex items-center transition-colors px-1 ${generationMode === 'banana' ? 'bg-orange-500 justify-end' : 'bg-gray-700 justify-start'}`}
                        >
                            <div className="w-3 h-3 bg-white rounded-full shadow"></div>
                        </button>
                    </div>

                    <div className="space-y-4 overflow-y-auto max-h-[85vh] custom-scrollbar pr-2 pb-20">
                        <div>
                            <label className="text-[10px] font-bold text-lime-500 uppercase mb-1 block">1. Dàn dựng Ekip</label>
                            <div className="flex flex-col gap-2">
                                <div className="grid grid-cols-3 bg-gray-900 rounded border border-gray-700 p-1 gap-1">
                                    {[1, 2, 3].map(n => (
                                        <button key={n} onClick={() => handleNumModelsChange(n)} className={`text-xs font-bold py-1.5 rounded transition-all ${numModels === n ? 'bg-lime-500 text-black shadow' : 'bg-gray-800 text-gray-500 hover:text-white hover:bg-gray-700'}`}>{n}</button>
                                    ))}
                                </div>
                                <div className="flex gap-1 overflow-x-auto items-center pb-1">
                                    {modelProfiles.map((p, i) => (
                                        <button key={p.id} onClick={() => setActiveModelId(p.id)} className={`px-3 py-2 text-xs font-bold rounded border whitespace-nowrap transition-colors ${activeModelId === p.id ? 'bg-lime-500 text-black border-lime-500' : 'bg-gray-800 text-gray-400 border-gray-700 hover:border-gray-500'}`}>Mẫu {i + 1}</button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-800/30 border border-gray-800 rounded-lg p-3 space-y-4">
                            <div className="flex items-center justify-between"><span className="text-[10px] font-bold text-white uppercase tracking-wider">Hồ sơ Mẫu {modelProfiles.findIndex(p => p.id === activeModelId) + 1}</span></div>
                            <div>
                                <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">A. Trang phục (Bắt buộc)</label>
                                <div className="relative w-full h-40 border border-dashed border-gray-600 rounded-lg bg-gray-900 overflow-hidden group hover:border-lime-500 transition-colors">
                                    {activeProfile.clothingImage ? (
                                        <>
                                            <img src={activeProfile.clothingImage.preview} className="w-full h-full object-contain p-2" />
                                            <div className="absolute top-2 right-2 z-30">
                                                <button onClick={(e) => { e.stopPropagation(); handleIsolateBackground(activeProfile.id); }} disabled={activeProfile.isProcessingClothing} className="flex items-center gap-1.5 bg-black/70 hover:bg-lime-500 hover:text-black text-white px-2 py-1.5 rounded-md backdrop-blur transition-all border border-white/10 shadow-lg disabled:opacity-50">
                                                    {activeProfile.isProcessingClothing ? <MiniSpinner /> : <Icons.MagicWand size={12} />}<span className="text-[9px] font-bold uppercase">AI Tách nền</span>
                                                </button>
                                            </div>
                                            <div className="absolute inset-0 z-10 cursor-pointer" onClick={() => clothingInputRef.current?.click()}></div>
                                        </>
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center cursor-pointer" onClick={() => clothingInputRef.current?.click()}><Icons.Upload className="text-gray-500 mb-2 opacity-50 group-hover:text-lime-500 group-hover:opacity-100 transition-all" /><span className="text-xs text-gray-500 font-bold group-hover:text-white">+ Tải ảnh trang phục</span></div>
                                    )}
                                    <input ref={clothingInputRef} type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={e => handleFileChange(e, activeProfile.id, 'clothingImage')} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">B. Khuôn mặt</label>
                                    <div className="w-full h-20 border border-dashed border-gray-700 rounded bg-gray-900 flex items-center justify-center cursor-pointer hover:border-gray-500 overflow-hidden relative group" onClick={() => !activeProfile.faceImage && faceInputRef.current?.click()}>
                                        {activeProfile.faceImage ? (
                                            <>
                                                <img src={activeProfile.faceImage.preview} className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                                                <div className="absolute inset-0 flex items-center justify-center gap-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity"><button onClick={(e) => { e.stopPropagation(); handleRemoveImage(activeProfile.id, 'faceImage'); }} className="p-1.5 bg-red-500/80 text-white rounded-full hover:bg-red-500"><Icons.Trash size={14} /></button></div>
                                            </>
                                        ) : <span className="text-[9px] text-gray-600">+ Ảnh mặt</span>}
                                    </div>
                                    <input ref={faceInputRef} type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={e => handleFileChange(e, activeProfile.id, 'faceImage')} />
                                </div>
                                <div>
                                    <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">C. Dáng (Tùy chọn)</label>
                                    <div className="w-full h-20 border border-dashed border-gray-700 rounded bg-gray-900 flex items-center justify-center cursor-pointer hover:border-gray-500 overflow-hidden relative group" onClick={() => !activeProfile.bodyImage && bodyInputRef.current?.click()}>
                                        {activeProfile.bodyImage ? (
                                            <>
                                                <img src={activeProfile.bodyImage.preview} className="w-full h-full object-contain opacity-60 group-hover:opacity-40 transition-opacity" />
                                                <div className="absolute inset-0 flex items-center justify-center gap-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity"><button onClick={(e) => { e.stopPropagation(); handleRemoveImage(activeProfile.id, 'bodyImage'); }} className="p-1.5 bg-red-500/80 text-white rounded-full hover:bg-red-500"><Icons.Trash size={14} /></button></div>
                                            </>
                                        ) : <span className="text-[9px] text-gray-600">+ Ảnh dáng</span>}
                                    </div>
                                    <input ref={bodyInputRef} type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={e => handleFileChange(e, activeProfile.id, 'bodyImage')} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <SelectInput label="Giới tính" options={GENDERS} value={activeProfile.gender} onChange={e => updateModelProfile(activeProfile.id, { gender: e.target.value })} />
                                <SelectInput label="Độ tuổi" options={AGE_GROUPS} value={activeProfile.ageGroup} onChange={e => updateModelProfile(activeProfile.id, { ageGroup: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <SelectInput label="Thân hình" options={BODY_TYPES} value={activeProfile.bodyType} onChange={e => updateModelProfile(activeProfile.id, { bodyType: e.target.value })} />
                                <SelectInput label="Kiểu tóc" options={HAIR_STYLES} value={activeProfile.hairstyle} onChange={e => updateModelProfile(activeProfile.id, { hairstyle: e.target.value })} />
                            </div>
                            <div className="border-t border-gray-700 pt-2">
                                <button onClick={() => updateModelProfile(activeProfile.id, { showMeasurements: !activeProfile.showMeasurements })} className="flex items-center justify-between w-full text-[9px] font-bold text-gray-400 uppercase hover:text-white"><span>Số đo chi tiết</span>{activeProfile.showMeasurements ? <Icons.ChevronUp size={12} /> : <Icons.ChevronDown size={12} />}</button>
                                {activeProfile.showMeasurements && (
                                    <div className="mt-2 space-y-2 bg-gray-900 p-2 rounded animate-in slide-in-from-top-2">
                                        <div className="grid grid-cols-2 gap-2">
                                            <input type="text" placeholder="Cao (cm)" value={activeProfile.measurements.height} onChange={e => handleMeasurementChange(activeProfile.id, 'height', e.target.value)} className="bg-gray-800 text-xs p-1 rounded border border-gray-700 text-white" />
                                            <input type="text" placeholder="Nặng (kg)" value={activeProfile.measurements.weight} onChange={e => handleMeasurementChange(activeProfile.id, 'weight', e.target.value)} className="bg-gray-800 text-xs p-1 rounded border border-gray-700 text-white" />
                                        </div>
                                        <div className="grid grid-cols-3 gap-1">
                                            <input type="text" placeholder="V1" value={activeProfile.measurements.bust} onChange={e => handleMeasurementChange(activeProfile.id, 'bust', e.target.value)} className="bg-gray-800 text-xs p-1 rounded border border-gray-700 text-white" />
                                            <input type="text" placeholder="V2" value={activeProfile.measurements.waist} onChange={e => handleMeasurementChange(activeProfile.id, 'waist', e.target.value)} className="bg-gray-800 text-xs p-1 rounded border border-gray-700 text-white" />
                                            <input type="text" placeholder="V3" value={activeProfile.measurements.hips} onChange={e => handleMeasurementChange(activeProfile.id, 'hips', e.target.value)} className="bg-gray-800 text-xs p-1 rounded border border-gray-700 text-white" />
                                        </div>
                                        <div className="flex gap-2"><button onClick={() => handleRandomMeasurements(activeProfile.id)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-[9px] py-1 rounded text-white flex items-center justify-center gap-1"><Icons.Shuffle size={10} /> Random</button><button onClick={() => updateModelProfile(activeProfile.id, { confirmedMeasurements: activeProfile.measurements, showMeasurements: false })} className="flex-1 bg-lime-500 hover:bg-lime-400 text-[9px] py-1 rounded text-black font-bold">Xác nhận</button></div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-bold text-lime-500 uppercase mb-1 block">3. Thiết lập Studio</label>
                            <div className="space-y-2">
                                <SelectInput label="Bối cảnh (Auto-Prompt)" options={['Ngẫu nhiên', ...SCENE_SUGGESTIONS, 'Khác...']} value={scene} onChange={e => setScene(e.target.value)} />
                                {scene === 'Khác...' && <input type="text" placeholder="Mô tả bối cảnh..." value={customScene} onChange={e => setCustomScene(e.target.value)} className="w-full bg-gray-800 border border-lime-500/50 rounded p-2 text-xs text-white focus:outline-none" />}
                                <div className="grid grid-cols-2 gap-2">
                                    <SelectInput label="Phong cách (Auto-Prompt)" options={IMAGE_STYLES} value={imageStyle} onChange={e => setImageStyle(e.target.value)} />
                                    <SelectInput label="Tỷ lệ" options={ASPECT_RATIOS} value={aspectRatio} onChange={e => setAspectRatio(e.target.value as AspectRatio)} />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Số lượng ảnh</label>
                                    <div className="flex bg-gray-900 rounded border border-gray-700 p-1 gap-1">
                                        {[1, 2, 4].map(n => <button key={n} onClick={() => setNumImages(n)} className={`flex-1 text-xs font-bold py-1.5 rounded transition-all ${numImages === n ? 'bg-lime-500 text-black shadow' : 'bg-gray-800 text-gray-500 hover:text-white hover:bg-gray-700'}`}>{n}</button>)}
                                        <input type="number" value={numImages} onChange={(e) => setNumImages(Math.max(1, parseInt(e.target.value) || 1))} className="w-16 bg-gray-800 border border-gray-700 rounded text-xs text-white text-center focus:border-lime-500 outline-none" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* NEW SECTION 4: LABS MODEL SELECTION - ENHANCED VISIBILITY */}
                        {generationMode === 'banana' && (
                            <div className="bg-orange-900/10 border border-orange-500/30 rounded p-3 mt-4">
                                <label className="text-[10px] font-bold text-orange-500 uppercase mb-2 block flex items-center gap-2">
                                    4. Chọn Model (Labs)
                                </label>
                                <select
                                    value={displayModel}
                                    onChange={handleLocalModelChange}
                                    className="w-full bg-black border border-orange-500/50 rounded shadow-sm py-2 px-2 text-xs text-white focus:outline-none focus:border-orange-500"
                                >
                                    {BANANA_MODELS.map(m => (
                                        <option key={m.value} value={m.value}>{m.label}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Generate Button with Mode Notification */}
                        <div className="relative mt-4">
                            {generationMode === 'banana' && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-500 text-black text-[9px] font-black px-2 py-0.5 rounded-t uppercase tracking-widest z-0">
                                    Running on {displayModel}
                                </div>
                            )}
                            <button
                                onClick={handleSubmit}
                                disabled={isLoading}
                                className={`relative z-10 w-full font-bold py-3 rounded uppercase hover:opacity-90 disabled:opacity-50 shadow-lg transition-colors ${generationMode === 'banana' ? 'bg-orange-500 text-black shadow-orange-500/20' : 'bg-lime-500 text-black shadow-lime-500/20'}`}
                            >
                                {isLoading ? 'Đang xử lý...' : `GENERATE (${numImages} ẢNH)`}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 bg-black relative flex flex-col h-full overflow-hidden">
                <button onClick={() => setShowHistory(!showHistory)} className="absolute right-0 top-1/2 -translate-y-1/2 z-50 bg-gray-800 hover:bg-gray-700 text-gray-400 p-1 rounded-l-md border-y border-l border-gray-700 shadow-lg transition-colors" title={showHistory ? "Ẩn lịch sử" : "Hiện lịch sử"}>{showHistory ? <Icons.ChevronRight size={16} /> : <Icons.ChevronLeft size={16} />}</button>
                <div className="flex-1 p-6 overflow-y-auto flex flex-col items-center custom-scrollbar">
                    {isLoading ? <Spinner /> : generatedImages.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 w-full max-w-6xl pb-20">
                            {generatedImages.map((img, idx) => (
                                <div key={idx} className="relative group border border-gray-800 rounded-lg overflow-hidden bg-gray-900 aspect-[9/16]">
                                    <img src={img} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                                        <div className="flex gap-2"><button onClick={() => setViewImage(img)} className="px-3 py-1.5 bg-white text-black text-xs font-bold uppercase rounded hover:bg-gray-200 flex items-center gap-1"><Icons.Eye size={12} /> Xem</button><a href={img} download={`fashion_${idx}.png`} className="px-3 py-1.5 bg-gray-200 text-black text-xs font-bold uppercase rounded hover:bg-gray-300"><Icons.Download size={12} /></a></div>
                                        <button onClick={() => onEditImage(img)} className="px-4 py-1.5 bg-lime-500 text-black text-xs font-bold uppercase rounded hover:bg-lime-400 flex items-center gap-2"><Icons.Edit size={12} /> Chỉnh sửa</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-600 opacity-50">
                            {error && <p className="text-red-500 font-bold mb-4 bg-red-900/20 px-4 py-2 rounded border border-red-900">{error}</p>}
                            <p className="text-2xl font-black tracking-widest">FASHION STUDIO</p>
                            <p className="text-sm mt-2">Nhập thông tin và nhấn Generate để tạo ảnh</p>
                        </div>
                    )}
                </div>
            </div>

            <div className={`bg-gray-900 border-l border-gray-800 flex flex-col h-full transition-all duration-300 ease-in-out overflow-hidden shrink-0 ${showHistory ? 'w-80' : 'w-0'}`}>
                <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900/50"><h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2"><Icons.Info size={12} /> Lịch sử phiên</h3><span className="text-[9px] text-gray-600 bg-black/30 px-2 py-0.5 rounded-full">{history.length}</span></div>
                <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                    {history.length === 0 && <div className="text-center mt-10 opacity-50"><p className="text-xs text-gray-600 italic">Chưa có lịch sử.</p></div>}
                    {history.map(item => (
                        <div key={item.id} className={`bg-black border rounded-lg overflow-hidden cursor-pointer transition-all group ${item.settings.generationMode === 'banana' ? 'border-orange-500/20 hover:border-orange-500/50' : 'border-gray-800 hover:border-lime-500/50'}`}>
                            <div className="bg-gray-800/50 px-3 py-2 border-b border-gray-800 flex justify-between items-center" onClick={() => setGeneratedImages(item.images)}>
                                <span className="text-[9px] font-bold text-gray-400">{new Date(item.timestamp).toLocaleTimeString()}</span>
                                <div className="flex items-center gap-2"><span className={`text-[9px] font-bold ${item.settings.generationMode === 'banana' ? 'text-orange-500' : 'text-lime-500'}`}>{item.images.length} Ảnh</span><button onClick={(e) => { e.stopPropagation(); handleRegenerate(item); }} title="Khôi phục phiên làm việc này" className="text-gray-500 hover:text-lime-500 transition-colors p-1 rounded hover:bg-white/5"><Icons.Refresh size={14} /></button></div>
                            </div>
                            <div className="px-3 py-2 flex flex-wrap gap-1 border-b border-gray-800/50" onClick={() => setGeneratedImages(item.images)}>
                                {item.settings.generationMode === 'banana' && <span className="text-[8px] bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded uppercase">Labs</span>}
                                <span className="text-[8px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">{item.settings.modelCount} Mẫu</span>
                                <span className="text-[8px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded truncate max-w-[80px]" title={item.settings.scene}>{item.settings.scene}</span>
                                <span className="text-[8px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">{item.settings.aspectRatio}</span>
                            </div>
                            <div className="p-2 grid grid-cols-4 gap-1">
                                {item.images.slice(0, 4).map((img, i) => (
                                    <div key={i} className="aspect-square rounded overflow-hidden bg-gray-800 relative group/thumb"><img src={img} className="w-full h-full object-cover opacity-70 group-hover/thumb:opacity-100 transition-opacity" onClick={() => setGeneratedImages(item.images)} /><button onClick={(e) => { e.stopPropagation(); setViewImage(img) }} className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover/thumb:opacity-100 transition-opacity"><Icons.Eye size={12} className="text-white" /></button></div>
                                ))}
                                {item.images.length > 4 && <div className="aspect-square rounded bg-gray-800 flex items-center justify-center text-[9px] text-gray-500 font-bold" onClick={() => setGeneratedImages(item.images)}>+{item.images.length - 4}</div>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <ImageViewModal
                isOpen={!!viewImage}
                onClose={() => setViewImage(null)}
                image={viewImage}
                onEdit={(img) => { setViewImage(null); onEditImage(img); }}
                onMakeVideo={(img) => { setViewImage(null); onVideoCreate(img); }}
                onNext={handleNextImage}
                onPrev={handlePrevImage}
                hasNext={currentViewIndex < generatedImages.length - 1}
                hasPrev={currentViewIndex > 0}
            />
        </div>
    );
}
