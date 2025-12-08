
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { BannerState, TextEffect, BannerTask, BannerHistoryItem } from './types';
import { generateBanner, suggestBannerPrompt, ensurePngFormat } from './services/geminiService';
import { VIETNAMESE_FONTS, TEXT_EFFECTS, LOGO_POSITIONS, EFFECT_CATEGORIES, BANANA_MODELS } from './constants';

// --- ICONS ---
const Icons = {
    Type: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>,
    Image: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
    Sparkles: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z"/></svg>,
    Upload: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
    Trash: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
    Download: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    Palette: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.01 17.461 2 12 2z"/></svg>,
    Layout: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>,
    Plus: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    X: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    MagicWand: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>,
    Check: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    Eye: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>,
    ChevronRight: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
    ChevronLeft: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
    AlertTriangle: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    Loader: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>,
    Copy: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
    BoxSelect: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 3a2 2 0 0 0-2 2"/><path d="M19 3a2 2 0 0 1 2 2"/><path d="M21 19a2 2 0 0 1-2 2"/><path d="M5 21a2 2 0 0 1-2-2"/><path d="M9 3h1"/><path d="M9 21h1"/><path d="M14 3h1"/><path d="M14 21h1"/><path d="M3 9v1"/><path d="M21 9v1"/><path d="M3 14v1"/><path d="M21 14v1"/></svg>,
    RefreshCw: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>,
    Layers: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
};

// --- TYPES ---
type SectionKey = 'branding' | 'text' | 'effects' | 'refs' | 'elements' | 'prompt'; 

interface ViewImageState {
    url: string;
    prompt: string | null;
}

// --- SUB-COMPONENTS ---
const SectionToggle = ({ 
    isActive, 
    onClick, 
    label, 
    icon: Icon 
}: { isActive: boolean; onClick: () => void; label: string; icon: any }) => (
    <button 
        onClick={onClick}
        disabled={isActive}
        className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${isActive 
            ? 'bg-gray-800 border-gray-700 text-gray-500 cursor-default opacity-50' 
            : 'bg-gray-900 border-gray-800 text-gray-300 hover:border-lime-500 hover:text-white hover:bg-lime-500/10 cursor-pointer'}`}
    >
        <div className={`p-2 rounded-full mb-1 ${isActive ? 'bg-gray-700' : 'bg-gray-800 group-hover:bg-lime-500'}`}>
            <Icon size={16} />
        </div>
        <span className="text-[9px] font-bold uppercase">{label}</span>
    </button>
);

const Panel = ({ title, onClose, children, isOpen }: { title: string; onClose: () => void; children?: React.ReactNode; isOpen: boolean }) => {
    if (!isOpen) return null;
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden animate-in fade-in slide-in-from-left-2 mb-4 shadow-lg">
            <div className="flex items-center justify-between p-3 border-b border-gray-800 bg-gray-800/50">
                <h3 className="text-[10px] font-bold text-lime-400 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-lime-500"></div>
                    {title}
                </h3>
                <button onClick={onClose} className="text-gray-500 hover:text-red-400 transition-colors">
                    <Icons.X size={14} />
                </button>
            </div>
            <div className="p-4">
                {children}
            </div>
        </div>
    );
};

// --- ERROR POPUP ---
const ErrorPopup = ({ error, onClose }: { error: string | null; onClose: () => void }) => {
    if (!error) return null;
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-black border border-red-500/50 rounded-xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in-95">
                <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-12 h-12 bg-red-900/30 rounded-full flex items-center justify-center text-red-500">
                        <Icons.AlertTriangle size={24} />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-2">Sự cố Token</h3>
                        <p className="text-xs text-gray-300 leading-relaxed">{error}</p>
                    </div>
                    <button onClick={onClose} className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded uppercase text-xs transition-colors">
                        Đã hiểu
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- IMAGE VIEW MODAL ---
interface ImageViewModalProps {
    viewState: ViewImageState | null;
    onClose: () => void;
    onNext?: () => void;
    onPrev?: () => void;
    hasNext?: boolean;
    hasPrev?: boolean;
}

const ImageViewModal = ({ viewState, onClose, onNext, onPrev, hasNext, hasPrev }: ImageViewModalProps) => {
    const [isCopied, setIsCopied] = useState(false);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!viewState) return;
            if (e.key === 'ArrowRight' && hasNext && onNext) onNext();
            if (e.key === 'ArrowLeft' && hasPrev && onPrev) onPrev();
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [viewState, hasNext, hasPrev, onNext, onPrev, onClose]);

    const handleCopyPrompt = () => {
        if (viewState?.prompt) {
            navigator.clipboard.writeText(viewState.prompt);
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }
    };

    if (!viewState) return null;

    return (
        <div className="fixed inset-0 z-[150] bg-black/95 backdrop-blur flex items-center justify-center p-4" onClick={onClose}>
            <button onClick={onClose} className="fixed top-6 right-6 text-white bg-red-600 hover:bg-red-700 p-3 rounded-full transition-all z-[160] group">
                <Icons.X size={24} className="group-hover:rotate-90 transition-transform"/>
            </button>

            {/* NAVIGATION ARROWS */}
             {hasPrev && (
                 <button 
                    onClick={(e) => { e.stopPropagation(); onPrev?.(); }}
                    className="fixed left-6 top-1/2 -translate-y-1/2 z-[150] text-white bg-gray-800/50 hover:bg-lime-500 hover:text-black p-4 rounded-full backdrop-blur-sm transition-all shadow-lg group"
                 >
                     <Icons.ChevronLeft size={32} className="group-hover:-translate-x-1 transition-transform"/>
                 </button>
             )}
             
             {hasNext && (
                 <button 
                    onClick={(e) => { e.stopPropagation(); onNext?.(); }}
                    className="fixed right-6 top-1/2 -translate-y-1/2 z-[150] text-white bg-gray-800/50 hover:bg-lime-500 hover:text-black p-4 rounded-full backdrop-blur-sm transition-all shadow-lg group"
                 >
                     <Icons.ChevronRight size={32} className="group-hover:translate-x-1 transition-transform"/>
                 </button>
             )}

            <div className="max-w-7xl w-full h-full flex flex-col md:flex-row gap-6 items-center justify-center" onClick={e => e.stopPropagation()}>
                {/* IMAGE CONTAINER */}
                <div className="relative flex-1 flex items-center justify-center h-[80vh]">
                    <img src={viewState.url} className="max-w-full max-h-full object-contain border border-gray-800 rounded-lg shadow-2xl" />
                </div>

                {/* INFO & PROMPT CONTAINER */}
                <div className="w-full md:w-96 bg-gray-900 border border-gray-800 rounded-xl p-6 flex flex-col gap-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Image Details</h3>
                    </div>
                    
                    <a href={viewState.url} download={`banner_${Date.now()}.png`} className="bg-lime-600 hover:bg-lime-500 text-black px-6 py-3 rounded-lg font-bold uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(132,204,22,0.4)] transition-all w-full">
                        <Icons.Download size={18} /> Download HD
                    </a>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-gray-500 uppercase">Generated Prompt</span>
                            <button onClick={handleCopyPrompt} className="text-[10px] flex items-center gap-1 text-gray-400 hover:text-white transition-colors">
                                {isCopied ? <Icons.Check size={12} className="text-lime-500" /> : <Icons.Copy size={12} />}
                                {isCopied ? "Copied" : "Copy"}
                            </button>
                        </div>
                        <div className="bg-black border border-gray-800 rounded p-3 text-[10px] text-gray-300 font-mono leading-relaxed h-64 overflow-y-auto custom-scrollbar">
                            {viewState.prompt || "No prompt details available."}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function BannerStudio() {
    // --- STATE ---
    const [state, setState] = useState<BannerState>({
        width: 1080,
        height: 1080,
        selectedModel: 'GEM_PIX_2',
        mainText: '',
        subText: '',
        ctaText: '',
        selectedFont: VIETNAMESE_FONTS[0],
        selectedEffect: TEXT_EFFECTS[0].id,
        brandColors: ['#000000'],
        logoPosition: 'center',
        refImages: [],
        elementImages: [],
        typoRefImage: null,
        textEffectRefImage: null,
        templateImage: null, 
        productImages: [], // Initialized as empty array
        logoImage: null,
        userPrompt: '',
        generatedBannerUrl: null
    });

    // Optional Sections
    const [activeSections, setActiveSections] = useState<Record<SectionKey, boolean>>({
        branding: false,
        text: false,
        effects: false,
        refs: false,
        elements: false,
        prompt: false
    });

    // Batch & Task State
    const [batchSize, setBatchSize] = useState<number>(1);
    const [tasks, setTasks] = useState<BannerTask[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [activeEffectCategory, setActiveEffectCategory] = useState('All');
    const [tempColor, setTempColor] = useState('#ffffff');
    
    // History & View
    const [history, setHistory] = useState<BannerHistoryItem[]>([]);
    const [showHistory, setShowHistory] = useState(true);
    const [viewState, setViewState] = useState<ViewImageState | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    // --- HANDLERS ---
    
    // Navigation Logic for Viewer
    // Combines successful current tasks URLs + history URLs for navigation
    const allViewableImages = useMemo(() => {
        const currentTasks = tasks.filter(t => t.status === 'success' && t.url).map(t => ({ url: t.url!, prompt: t.promptUsed || null }));
        const historyItems = history.map(h => ({ url: h.url, prompt: h.prompt }));
        
        // Combine arrays
        return [...currentTasks, ...historyItems];
    }, [tasks, history]);

    const currentViewIndex = useMemo(() => {
        if (!viewState) return -1;
        return allViewableImages.findIndex(img => img.url === viewState.url);
    }, [viewState, allViewableImages]);

    const handleNextImage = () => {
        if (currentViewIndex < allViewableImages.length - 1) {
            setViewState(allViewableImages[currentViewIndex + 1]);
        }
    };

    const handlePrevImage = () => {
        if (currentViewIndex > 0) {
            setViewState(allViewableImages[currentViewIndex - 1]);
        }
    };

    const toggleSection = (key: SectionKey, value: boolean) => {
        setActiveSections(prev => ({ ...prev, [key]: value }));
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, field: keyof BannerState, isArray: boolean = false) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const processFile = async (file: File): Promise<string> => {
            return new Promise((resolve, reject) => {
                // STRICT BLOCK for AVIF/HEIC
                if (file.type.includes('avif') || file.type.includes('heic')) {
                    alert("Định dạng AVIF/HEIC không được hỗ trợ. Vui lòng dùng JPG, PNG hoặc WEBP.");
                    return; // Will resolve as empty or handle downstream if not caught
                }

                const reader = new FileReader();
                reader.onload = async (ev) => {
                    const rawBase64 = ev.target?.result as string;
                    // Auto-convert to PNG for banner studio
                    const png = await ensurePngFormat(rawBase64);
                    resolve(png);
                };
                reader.readAsDataURL(file);
            });
        };

        if (isArray) {
            const base64Array = await Promise.all(Array.from(files).map(processFile));
            // Filter out undefined if any file was rejected
            const validBase64s = base64Array.filter(b => b);
            setState(prev => ({ ...prev, [field]: [...(prev[field] as string[]), ...validBase64s] }));
        } else {
            const base64 = await processFile(files[0]);
            if (base64) setState(prev => ({ ...prev, [field]: base64 }));
        }
        e.target.value = ''; // Reset input
    };

    const handleBatchGenerate = async () => {
        if (state.productImages.length === 0) return;

        setIsGenerating(true);
        setErrorMsg(null);
        
        // Prepare Effective State
        const effectiveState: BannerState = { ...state };
        
        // Create tasks
        const newTasks: BannerTask[] = Array.from({ length: batchSize }).map((_, idx) => ({
            id: `task_${Date.now()}_${idx}`,
            status: 'pending'
        }));
        setTasks(newTasks);

        // Execution Function
        const processTask = async (taskId: string) => {
             setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'processing' } : t));
             try {
                 // UPDATED: Now destructuring prompt as well
                 const { url, prompt } = await generateBanner(effectiveState);
                 setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'success', url, promptUsed: prompt } : t));
                 
                 // Add to History Object
                 const historyItem: BannerHistoryItem = {
                     id: taskId,
                     url,
                     timestamp: Date.now(),
                     prompt: prompt, // Saving the full constructed prompt
                     stateSnapshot: JSON.parse(JSON.stringify(effectiveState)) // Deep copy
                 };
                 setHistory(prev => [historyItem, ...prev]);

             } catch (error: any) {
                 const msg = error.message || "Unknown error";
                 let friendlyMsg = msg;
                 if (msg.includes('401')) friendlyMsg = "Token Expired (401)";
                 if (msg.includes('429')) friendlyMsg = "Quota Exceeded (429)";
                 setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'error', error: friendlyMsg } : t));
             }
        };

        // Run Parallel Requests
        await Promise.all(newTasks.map(t => processTask(t.id)));
        setIsGenerating(false);
    };

    const handleSuggestPrompt = async () => {
        if (state.productImages.length === 0) {
            alert("Please upload at least one product image first.");
            return;
        }
        setIsSuggesting(true);
        try {
            const suggestion = await suggestBannerPrompt(state);
            setState(prev => ({ ...prev, userPrompt: suggestion }));
            if (!activeSections.prompt) toggleSection('prompt', true); 
        } catch (e) {
            console.error(e);
        } finally {
            setIsSuggesting(false);
        }
    };

    const handleRestoreSession = (item: BannerHistoryItem) => {
        setState(item.stateSnapshot);
        // Ensure prompt section is open if there is a prompt
        if (item.stateSnapshot.userPrompt) toggleSection('prompt', true);
        // Optionally notify user
        // alert("Settings restored from history.");
    };

    const addBrandColor = () => {
        if (!state.brandColors.includes(tempColor)) {
            setState(prev => ({ ...prev, brandColors: [...prev.brandColors, tempColor] }));
        }
    };

    const removeBrandColor = (color: string) => {
        setState(prev => ({ ...prev, brandColors: prev.brandColors.filter(c => c !== color) }));
    };

    const filteredEffects = activeEffectCategory === 'All' 
        ? TEXT_EFFECTS 
        : TEXT_EFFECTS.filter(e => e.category === activeEffectCategory);

    // --- RENDERERS ---

    const renderCommonInputs = () => (
        <div className="space-y-4 mb-4">
             {/* MANDATORY: MODEL SELECTOR */}
            <div>
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                    Generator Model
                </h2>
                <select 
                    value={state.selectedModel}
                    onChange={(e) => setState(p => ({ ...p, selectedModel: e.target.value as any }))}
                    className="w-full bg-black border border-gray-700 rounded p-2 text-xs text-white focus:border-lime-500 outline-none"
                >
                    {BANANA_MODELS.map(m => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                </select>
            </div>
             {/* MANDATORY DIMENSIONS */}
            <div>
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                    Target Size
                </h2>
                <div className="bg-gray-900 p-2 rounded-lg border border-gray-800">
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { label: '1:1', w: 1080, h: 1080 },
                            { label: '16:9', w: 1920, h: 1080 },
                            { label: '9:16', w: 1080, h: 1920 },
                            { label: '4:3', w: 1440, h: 1080 },
                            { label: '3:4', w: 1080, h: 1440 }
                        ].map(ratio => {
                            const isActive = state.width === ratio.w && state.height === ratio.h;
                            return (
                                <button
                                    key={ratio.label}
                                    onClick={() => setState(p => ({ ...p, width: ratio.w, height: ratio.h }))}
                                    className={`py-2 rounded text-[10px] font-bold uppercase border transition-all ${
                                        isActive 
                                        ? 'bg-white text-black border-white' 
                                        : 'bg-black text-gray-500 border-gray-700 hover:text-white hover:border-gray-500'
                                    }`}
                                >
                                    {ratio.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderCreativeInputs = () => (
        <div className="mb-8 space-y-4">
            <div>
                <h2 className="text-xs font-bold text-lime-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <span className="bg-lime-500 text-black w-5 h-5 rounded-full flex items-center justify-center text-[10px]">1</span>
                    Product Images (Required)
                </h2>
                
                {/* Product Grid */}
                <div className="grid grid-cols-3 gap-2 mb-2">
                    {state.productImages.map((img, i) => (
                        <div key={i} className="aspect-square bg-gray-800 rounded-lg overflow-hidden relative group border border-gray-700">
                             <img src={img} className="w-full h-full object-contain p-2" alt={`Product ${i+1}`} />
                             <button 
                                onClick={() => setState(p => ({ ...p, productImages: p.productImages.filter((_, idx) => idx !== i) }))}
                                className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                             >
                                <Icons.X size={10} />
                             </button>
                             <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[8px] px-1 rounded">#{i+1}</div>
                        </div>
                    ))}
                    
                    {/* Add Button */}
                    <div className="aspect-square border-2 border-dashed border-gray-700 rounded-lg bg-gray-900 flex flex-col items-center justify-center cursor-pointer hover:border-lime-500 hover:bg-gray-800 transition-colors relative group">
                        <input 
                            type="file" 
                            multiple 
                            onChange={e => handleFileChange(e, 'productImages', true)} 
                            className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                            accept="image/png, image/jpeg, image/webp" 
                        />
                        <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center mb-2 group-hover:bg-lime-500/20 group-hover:text-lime-400 transition-colors">
                             <Icons.Plus size={16} className="text-gray-500 group-hover:text-lime-400" />
                        </div>
                        <span className="text-[9px] font-bold text-gray-500 uppercase group-hover:text-white">Add Products</span>
                    </div>
                </div>
                <div className="p-2 bg-blue-900/20 border border-blue-800/50 rounded-lg">
                    <p className="text-[9px] text-blue-200 font-bold flex items-center gap-1">
                        <span className="text-lg leading-none">ℹ</span> Mode: Strict Shape Preservation
                    </p>
                    <p className="text-[8px] text-gray-400 mt-1">
                        AI is instructed to keep exact product geometry. Best results with simple backgrounds.
                    </p>
                </div>
            </div>

            {/* ADD-ONS TOOLBAR */}
            <div className="mb-6">
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <span className="bg-gray-800 text-gray-500 w-5 h-5 rounded-full flex items-center justify-center text-[10px]">2</span>
                        Enhancements (Toggle to Add)
                </h2>
                <div className="grid grid-cols-3 gap-2">
                    <SectionToggle isActive={activeSections.elements} onClick={() => toggleSection('elements', true)} label="Elements" icon={Icons.BoxSelect} />
                    <SectionToggle isActive={activeSections.refs} onClick={() => toggleSection('refs', true)} label="Layout/Refs" icon={Icons.Layout} />
                    <SectionToggle isActive={activeSections.branding} onClick={() => toggleSection('branding', true)} label="Brand" icon={Icons.Palette} />
                    <SectionToggle isActive={activeSections.text} onClick={() => toggleSection('text', true)} label="Text" icon={Icons.Type} />
                    <SectionToggle isActive={activeSections.effects} onClick={() => toggleSection('effects', true)} label="FX" icon={Icons.Sparkles} />
                    <SectionToggle isActive={activeSections.prompt} onClick={() => toggleSection('prompt', true)} label="Prompt" icon={Icons.MagicWand} />
                </div>
            </div>

            {/* ACTIVE PANELS STACK */}
            <div className="space-y-4">
                
                    {/* ELEMENTS PANEL (NEW) */}
                <Panel title="Mandatory Elements" isOpen={activeSections.elements} onClose={() => toggleSection('elements', false)}>
                    <div className="space-y-4">
                        <div className="p-3 bg-gray-800/30 rounded border border-gray-700/50">
                            <p className="text-[9px] text-gray-400 italic mb-2">Upload graphics, badges, or icons that MUST appear in the banner.</p>
                            <div className="grid grid-cols-4 gap-2">
                                {state.elementImages.map((img, i) => (
                                    <div key={i} className="aspect-square bg-gray-800 rounded overflow-hidden relative group">
                                        <img src={img} className="w-full h-full object-contain p-1" />
                                        <button onClick={() => setState(p => ({ ...p, elementImages: p.elementImages.filter((_, idx) => idx !== i) }))} className="absolute top-0 right-0 bg-red-500 text-white p-0.5 opacity-0 group-hover:opacity-100"><Icons.X size={10} /></button>
                                    </div>
                                ))}
                                <div className="aspect-square border border-dashed border-gray-700 rounded bg-black flex flex-col items-center justify-center relative hover:border-lime-500 cursor-pointer group">
                                    <Icons.Plus size={16} className="text-gray-600 group-hover:text-lime-500" />
                                    <span className="text-[8px] text-gray-600 mt-1">Add</span>
                                    <input type="file" multiple onChange={e => handleFileChange(e, 'elementImages', true)} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/png, image/jpeg, image/webp" />
                                </div>
                            </div>
                        </div>
                    </div>
                </Panel>

                {/* REFERENCES PANEL */}
                <Panel title="Layout & Style Refs" isOpen={activeSections.refs} onClose={() => toggleSection('refs', false)}>
                        <div className="space-y-4">
                        {/* NEW: TEMPLATE IMAGE UPLOAD */}
                        <div>
                            <label className="text-[9px] font-bold text-lime-500 uppercase mb-1 block flex items-center gap-2"><Icons.Layout size={10} /> Master Layout Template (Critical)</label>
                            <div className="w-full h-40 border border-dashed border-gray-600 rounded bg-gray-900 flex items-center justify-center relative hover:border-lime-500 cursor-pointer group">
                                {state.templateImage ? (
                                    <>
                                        <img src={state.templateImage} className="h-full object-contain" />
                                        <div className="absolute top-1 right-1">
                                                <button onClick={(e) => { e.stopPropagation(); setState(p => ({ ...p, templateImage: null })) }} className="bg-red-500 text-white p-1 rounded-full"><Icons.X size={10} /></button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center p-2 opacity-60 group-hover:opacity-100 transition-opacity">
                                        <Icons.Upload size={16} className="mx-auto mb-1 text-lime-500" />
                                        <span className="text-[8px] text-gray-400 block">Upload Template Image</span>
                                        <span className="text-[7px] text-gray-500 block font-bold mt-1">AI will STRICTLY copy this layout & geometry.</span>
                                    </div>
                                )}
                                <input type="file" onChange={e => handleFileChange(e, 'templateImage')} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/png, image/jpeg, image/webp" />
                            </div>
                        </div>
                        
                        <div>
                            <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">General Style Refs (Multiple)</label>
                            <div className="grid grid-cols-4 gap-2">
                                {state.refImages.map((img, i) => (
                                    <div key={i} className="aspect-square bg-gray-800 rounded overflow-hidden relative group">
                                        <img src={img} className="w-full h-full object-cover" />
                                        <button onClick={() => setState(p => ({ ...p, refImages: p.refImages.filter((_, idx) => idx !== i) }))} className="absolute top-0 right-0 bg-red-500 text-white p-0.5 opacity-0 group-hover:opacity-100"><Icons.X size={10} /></button>
                                    </div>
                                ))}
                                <div className="aspect-square border border-dashed border-gray-700 rounded bg-black flex items-center justify-center relative hover:border-lime-500 cursor-pointer">
                                    <Icons.Plus size={16} className="text-gray-600" />
                                    <input type="file" multiple onChange={e => handleFileChange(e, 'refImages', true)} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/png, image/jpeg, image/webp" />
                                </div>
                            </div>
                        </div>
                    </div>
                </Panel>

                {/* BRANDING PANEL */}
                <Panel title="Branding & Identity" isOpen={activeSections.branding} onClose={() => toggleSection('branding', false)}>
                    <div className="space-y-4">
                        <div>
                            <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">Logo Upload</label>
                            <div className="flex gap-2">
                                <div className="relative w-20 h-20 border border-dashed border-gray-700 rounded bg-black flex items-center justify-center overflow-hidden shrink-0">
                                    {state.logoImage ? <img src={state.logoImage} className="w-full h-full object-contain p-1" /> : <span className="text-[8px] text-gray-600">Logo</span>}
                                    <input type="file" onChange={e => handleFileChange(e, 'logoImage')} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/png, image/jpeg, image/webp" />
                                </div>
                                <div className="flex-1">
                                    <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">Logo Position</label>
                                    <select value={state.logoPosition} onChange={e => setState(p => ({ ...p, logoPosition: e.target.value }))} className="w-full bg-black border border-gray-700 rounded p-2 text-xs text-white outline-none">
                                        {LOGO_POSITIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">Brand Colors</label>
                            <div className="flex gap-2 mb-2">
                                <input type="color" value={tempColor} onChange={e => setTempColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer border-none p-0 bg-transparent" />
                                <button onClick={addBrandColor} className="flex-1 bg-gray-800 hover:bg-gray-700 text-xs font-bold rounded uppercase">Add Color</button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {state.brandColors.map((color, idx) => (
                                    <div key={idx} className="flex items-center gap-1 bg-gray-800 pr-2 rounded-full overflow-hidden">
                                        <div className="w-6 h-6" style={{ backgroundColor: color }}></div>
                                        <span className="text-[9px] font-mono">{color}</span>
                                        <button onClick={() => removeBrandColor(color)} className="text-gray-500 hover:text-white"><Icons.X size={10} /></button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </Panel>

                {/* TEXT PANEL */}
                <Panel title="Text Content" isOpen={activeSections.text} onClose={() => toggleSection('text', false)}>
                    <div className="space-y-3">
                        <div>
                            <label className="text-[9px] font-bold text-lime-400 uppercase mb-1 block">Headline (Main)</label>
                            <input type="text" value={state.mainText} onChange={e => setState(p => ({ ...p, mainText: e.target.value }))} placeholder="e.g. SUMMER SALE" className="w-full bg-black border border-gray-700 rounded p-2 text-sm font-bold text-white focus:border-lime-500 outline-none placeholder-gray-700" />
                        </div>
                        <div>
                            <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">Subtitle</label>
                            <input type="text" value={state.subText} onChange={e => setState(p => ({ ...p, subText: e.target.value }))} placeholder="e.g. Up to 50% Off" className="w-full bg-black border border-gray-700 rounded p-2 text-xs text-white focus:border-lime-500 outline-none placeholder-gray-700" />
                        </div>
                        <div>
                            <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">Call To Action</label>
                            <input type="text" value={state.ctaText} onChange={e => setState(p => ({ ...p, ctaText: e.target.value }))} placeholder="e.g. SHOP NOW" className="w-full bg-black border border-gray-700 rounded p-2 text-xs font-bold text-lime-400 focus:border-lime-500 outline-none placeholder-gray-700" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">Font Style</label>
                                <select 
                                    value={state.selectedFont} 
                                    onChange={e => setState(p => ({ ...p, selectedFont: e.target.value }))} 
                                    className="w-full bg-black border border-gray-700 rounded p-2 text-sm text-white outline-none"
                                    style={{ fontFamily: state.selectedFont === 'Auto' ? 'inherit' : state.selectedFont }}
                                >
                                    <option value="Auto">Phù hợp với thiết kế (Auto)</option>
                                    {VIETNAMESE_FONTS.map(font => <option key={font} value={font} style={{ fontFamily: font }}>{font}</option>)}
                                </select>
                            </div>
                            
                            {/* TYPO REF IMAGE MOVED HERE */}
                            <div>
                                <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">Typo Ref Image</label>
                                <div className="w-full h-[38px] border border-dashed border-gray-700 rounded bg-black flex items-center justify-center relative cursor-pointer hover:border-lime-500">
                                        {state.typoRefImage ? (
                                            <img src={state.typoRefImage} className="h-full object-contain p-1" />
                                        ) : (
                                            <span className="text-[8px] text-gray-600 text-center px-2">Upload style</span>
                                        )}
                                        <input type="file" onChange={e => handleFileChange(e, 'typoRefImage')} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/png, image/jpeg, image/webp" />
                                </div>
                            </div>
                        </div>
                    </div>
                </Panel>

                {/* EFFECTS PANEL */}
                <Panel title="Text Effects" isOpen={activeSections.effects} onClose={() => toggleSection('effects', false)}>
                        <div>
                        <div className="flex gap-2 overflow-x-auto pb-2 mb-2 custom-scrollbar">
                            {EFFECT_CATEGORIES.map(cat => (
                                <button 
                                    key={cat} 
                                    onClick={() => setActiveEffectCategory(cat)}
                                    className={`px-2 py-1 text-[9px] font-bold uppercase whitespace-nowrap rounded-full border ${activeEffectCategory === cat ? 'bg-lime-500 border-lime-500 text-black' : 'bg-transparent border-gray-700 text-gray-500 hover:border-gray-500'}`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                        
                        <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto custom-scrollbar p-1">
                            {filteredEffects.map(effect => (
                                <div 
                                    key={effect.id} 
                                    onClick={() => setState(p => ({ ...p, selectedEffect: effect.id }))}
                                    className={`aspect-square rounded border cursor-pointer relative overflow-hidden group flex flex-col items-center justify-center p-1 text-center bg-black ${state.selectedEffect === effect.id ? 'border-lime-500 ring-1 ring-lime-500' : 'border-gray-800 hover:border-gray-600'}`}
                                >
                                    <div className="text-xl leading-none mb-1" style={effect.cssStyle}>MOON</div>
                                    <span className="text-[8px] text-gray-500 font-bold uppercase truncate w-full">{effect.name}</span>
                                </div>
                            ))}
                        </div>
                        
                        <div className="mt-3 pt-3 border-t border-gray-800">
                            <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">Text Effect Reference Image (Optional)</label>
                            <div className="w-full h-20 border border-dashed border-gray-700 rounded bg-black flex items-center justify-center relative cursor-pointer hover:border-lime-500">
                                    {state.textEffectRefImage ? (
                                        <img src={state.textEffectRefImage} className="h-full object-contain" />
                                    ) : (
                                        <span className="text-[8px] text-gray-600 text-center px-2">Upload texture/style to mimic</span>
                                    )}
                                    <input type="file" onChange={e => handleFileChange(e, 'textEffectRefImage')} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/png, image/jpeg, image/webp" />
                            </div>
                        </div>
                    </div>
                </Panel>

                {/* PROMPT PANEL */}
                <Panel title="Concept & Prompt" isOpen={activeSections.prompt} onClose={() => toggleSection('prompt', false)}>
                    <div className="relative">
                        <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">AI Guidance / Description</label>
                        <textarea 
                            value={state.userPrompt} 
                            onChange={e => setState(p => ({ ...p, userPrompt: e.target.value }))}
                            placeholder="Describe the mood, lighting, background, or concept (e.g. 'Minimalist pastel studio', 'Cyberpunk city street')..."
                            className="w-full bg-black border border-gray-700 rounded p-3 text-xs text-white h-24 resize-none focus:border-lime-500 outline-none placeholder-gray-700"
                        />
                        <button 
                            onClick={handleSuggestPrompt}
                            disabled={isSuggesting}
                            className="absolute bottom-2 right-2 bg-lime-900/50 hover:bg-lime-500 text-lime-200 hover:text-black px-2 py-1 rounded text-[9px] font-bold uppercase border border-lime-500/30 transition-colors flex items-center gap-1"
                        >
                            {isSuggesting ? <Icons.Loader className="animate-spin" size={10} /> : <Icons.MagicWand size={10} />}
                            Auto Concept
                        </button>
                    </div>
                    <p className="text-[9px] text-gray-500 mt-2 italic">
                        * The prompt generator now analyzes your Product, Elements, and Layout images to create a cohesive concept.
                    </p>
                </Panel>
            </div>
        </div>
    );

    return (
        <div className="flex h-full w-full bg-black text-gray-200 font-sans overflow-hidden">
            <ErrorPopup error={errorMsg} onClose={() => setErrorMsg(null)} />
            <ImageViewModal 
                viewState={viewState} 
                onClose={() => setViewState(null)} 
                onNext={handleNextImage}
                onPrev={handlePrevImage}
                hasNext={currentViewIndex < allViewableImages.length - 1}
                hasPrev={currentViewIndex > 0}
            />
            {/* TaskMonitor REMOVED - Using Grid View Instead */}

            {/* --- LEFT CONTROL PANEL --- */}
            <div className="w-[400px] bg-[#0a0a0a] border-r border-gray-800 flex flex-col h-full shrink-0">
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                    
                    {renderCommonInputs()}

                    {/* CONTENT BASED ON MODE */}
                    {renderCreativeInputs()}

                </div>

                {/* GENERATE BUTTON AREA */}
                <div className="p-4 border-t border-gray-800 bg-[#0a0a0a]">
                    <div className="flex gap-2 mb-2">
                         <div className="flex items-center bg-gray-900 rounded p-1 border border-gray-800 flex-1 justify-between px-2">
                             <span className="text-[9px] font-bold text-gray-500 uppercase">Batch Size</span>
                             <div className="flex gap-1">
                                 {[1, 2, 3, 4].map(n => (
                                     <button 
                                        key={n} 
                                        onClick={() => setBatchSize(n)}
                                        className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold ${batchSize === n ? 'bg-lime-500 text-black' : 'bg-gray-800 text-gray-500 hover:text-white'}`}
                                     >
                                         {n}
                                     </button>
                                 ))}
                             </div>
                         </div>
                    </div>
                    
                    <button 
                        onClick={handleBatchGenerate}
                        disabled={state.productImages.length === 0 || isGenerating}
                        className={`w-full py-4 font-black uppercase rounded-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all tracking-widest flex justify-center items-center gap-2 group bg-lime-500 hover:bg-lime-400 text-black shadow-lime-500/30`}
                    >
                        {isGenerating ? (
                            <>
                                <Icons.Loader className="animate-spin" size={18}/>
                                <span>PROCESSING {batchSize} TASKS...</span>
                            </>
                        ) : (
                            <>
                                <Icons.Sparkles size={18} className="group-hover:scale-110 transition-transform"/>
                                <span>GENERATE BANNER</span>
                            </>
                        )}
                    </button>
                    {state.productImages.length === 0 && <p className="text-[9px] text-red-500 mt-2 text-center font-bold">* Product Image is required</p>}
                    {!state.mainText && !state.subText && !state.ctaText && <p className="text-[9px] text-yellow-500 mt-1 text-center italic">No Text Mode: Pure background/product only.</p>}
                </div>
            </div>

            {/* --- MAIN PREVIEW GRID AREA (CENTER) --- */}
            <div className="flex-1 bg-[#050505] relative overflow-hidden flex items-center justify-center p-8">
                 {/* Decorative BG */}
                 <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #222 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
                 
                 {/* Task Grid */}
                 <div className="z-10 w-full h-full overflow-y-auto custom-scrollbar">
                    {tasks.length === 0 && history.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center opacity-30 select-none">
                            <Icons.Layout size={64} className="mb-4 text-gray-600"/>
                            <p className="text-xs font-bold uppercase text-gray-500">Banner Studio Ready</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-20">
                            {/* Render Current Tasks First */}
                            {tasks.map(task => (
                                <div key={task.id} className="aspect-square bg-gray-900 border border-gray-800 rounded-lg overflow-hidden relative group">
                                    {task.status === 'success' && task.url ? (
                                        <>
                                            <img src={task.url} className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                                <button onClick={() => setViewState({url: task.url!, prompt: task.promptUsed || null})} className="bg-white text-black px-3 py-1 rounded-full text-[10px] font-bold uppercase hover:scale-105 transition-transform flex items-center gap-1">
                                                    <Icons.Eye size={12} /> View
                                                </button>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                                            {task.status === 'processing' || task.status === 'pending' ? (
                                                <>
                                                    <Icons.Loader size={24} className="animate-spin text-lime-500 mb-2" />
                                                    <span className="text-[9px] font-bold text-gray-500 uppercase">{task.status}...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Icons.AlertTriangle size={24} className="text-red-500 mb-2" />
                                                    <span className="text-[9px] text-red-500">{task.error || 'Failed'}</span>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                            
                            {/* Render History */}
                            {history.map(item => (
                                <div key={item.id} className="aspect-square bg-gray-900 border border-gray-800 rounded-lg overflow-hidden relative group">
                                    <img src={item.url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                        <button onClick={() => setViewState({url: item.url, prompt: item.prompt})} className="bg-white text-black px-3 py-1 rounded-full text-[10px] font-bold uppercase hover:scale-105 transition-transform flex items-center gap-1">
                                            <Icons.Eye size={12} /> View
                                        </button>
                                        <button onClick={() => handleRestoreSession(item)} className="bg-gray-800 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase hover:bg-gray-700 transition-colors flex items-center gap-1 border border-gray-600">
                                            <Icons.RefreshCw size={12} /> Restore Settings
                                        </button>
                                    </div>
                                    <div className="absolute bottom-2 left-2 bg-black/50 text-[8px] text-white px-1 rounded backdrop-blur-sm pointer-events-none">
                                        {new Date(item.timestamp).toLocaleTimeString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                 </div>
            </div>
        </div>
    );
}
