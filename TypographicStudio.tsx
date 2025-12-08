
import React, { useState, useEffect, useRef } from 'react';
import { generateCreativeTypo2D, generateTypography3D, removeTypoBackground, suggestTypoPrompt, analyzeTypoStyle } from './services/geminiService';
import { BANANA_MODELS } from './constants';
import { BananaModelType } from './types';

// --- ICONS ---
const Icons = {
    Type: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>,
    Sparkles: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z"/></svg>,
    Download: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    ArrowRight: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
    Move3d: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 3v18"/><path d="M19 3v18"/><path d="M5 12h14"/></svg>,
    Upload: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
    Loader: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>,
    Scissors: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>,
    X: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    Check: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    Wand: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8 19 13"/><path d="M15 9h0"/><path d="M17.8 6.2 19 5"/><path d="m3 21 9-9"/><path d="M12.2 6.2 11 5"/></svg>
};

// --- TYPES ---
type TypoStage = '2D' | 'EFFECT';

interface TypoTask {
    id: string;
    stage: TypoStage;
    imageUrl?: string;
    prompt: string;
    timestamp: number;
    status: 'pending' | 'processing' | 'success' | 'error';
    error?: string;
}

export default function TypographicStudio() {
    // --- APP STATE ---
    const [activeTab, setActiveTab] = useState<TypoStage>('2D');
    const [tasks, setTasks] = useState<TypoTask[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [currentImage, setCurrentImage] = useState<string | null>(null);

    // --- TAB 1: 2D CREATIVE ---
    const [text2D, setText2D] = useState('Bình Yên');
    const [style2D, setStyle2D] = useState(''); // {style_description}
    const [model2D, setModel2D] = useState<BananaModelType>('GEM_PIX_2');
    const [ref2D, setRef2D] = useState<string | null>(null);

    // --- TAB 2: TEXT EFFECT ---
    const [source2D, setSource2D] = useState<string | null>(null); // Structure Ref
    const [styleRef, setStyleRef] = useState<string | null>(null); // Style Ref
    const [prompt3D, setPrompt3D] = useState('Liquid chrome metal, neon lighting, glossy finish');
    
    // --- HANDLERS ---

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (s: string) => void) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => setter(ev.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleAutoAnalyzeRef = async () => {
        if (!ref2D) return;
        setIsSuggesting(true);
        try {
            const desc = await analyzeTypoStyle(ref2D);
            setStyle2D(desc);
        } catch (e) {
            console.error(e);
        } finally {
            setIsSuggesting(false);
        }
    };

    const handleSuggestPrompt = async (current: string, setter: (s: string) => void, stage: TypoStage | 'EDIT') => {
        // Keeping 'EDIT' in type def of service function call if needed, but here we only pass '2D' or 'EFFECT'
        // Actually suggestTypoPrompt signature might still expect 'EDIT', let's cast or adjust
        setIsSuggesting(true);
        try {
            const enhanced = await suggestTypoPrompt(current, stage as any);
            setter(enhanced);
        } catch (e) {
            console.error(e);
        } finally {
            setIsSuggesting(false);
        }
    };

    const handleTaskCompletion = (id: string, url: string) => {
        setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'success', imageUrl: url } : t));
        setCurrentImage(url);
    };

    const handleTaskError = (id: string, error: string) => {
        setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'error', error } : t));
    };

    const generate2D = async () => {
        const id = Date.now().toString();
        // Prompt combined for history display
        const displayPrompt = `"${text2D}" - ${style2D.substring(0,30)}...`;
        const newTask: TypoTask = { id, stage: '2D', prompt: displayPrompt, timestamp: Date.now(), status: 'processing' };
        setTasks(prev => [newTask, ...prev]);
        setIsGenerating(true);

        try {
            // Updated call using text + style_description + ref
            const { url } = await generateCreativeTypo2D(text2D, style2D, model2D, ref2D);
            handleTaskCompletion(id, url);
        } catch (e: any) {
            handleTaskError(id, e.message);
        } finally {
            setIsGenerating(false);
        }
    };

    const generateEffect = async () => {
        if (!source2D) return;
        const id = Date.now().toString();
        const newTask: TypoTask = { id, stage: 'EFFECT', prompt: prompt3D, timestamp: Date.now(), status: 'processing' };
        setTasks(prev => [newTask, ...prev]);
        setIsGenerating(true);

        try {
            const { url } = await generateTypography3D(source2D, styleRef, prompt3D);
            handleTaskCompletion(id, url);
        } catch (e: any) {
            handleTaskError(id, e.message);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleRemoveBg = async () => {
        if (!currentImage) return;
        setIsGenerating(true); 
        try {
            const res = await removeTypoBackground(currentImage);
            const pngUrl = `data:image/png;base64,${res}`;
            setCurrentImage(pngUrl);
            setTasks(prev => prev.map(t => t.imageUrl === currentImage ? { ...t, imageUrl: pngUrl } : t));
        } catch (e) {
            console.error(e);
            alert("Background removal failed. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleUseAsInput = (url: string, targetTab: TypoStage) => {
        if (targetTab === 'EFFECT') {
            setSource2D(url);
            setActiveTab('EFFECT');
        }
    };

    // --- RENDER HELPERS ---
    const renderControls = () => {
        switch (activeTab) {
            case '2D':
                return (
                    <div className="space-y-4 animate-in fade-in">
                        {/* INPUT 1: {text} */}
                        <div>
                            <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">1. Nội dung chữ {'{text}'}</label>
                            <input 
                                type="text" 
                                value={text2D} 
                                onChange={e => setText2D(e.target.value)} 
                                className="w-full bg-black border border-gray-700 rounded p-3 text-sm font-bold text-white focus:border-lime-500 outline-none placeholder-gray-600"
                                placeholder="Ví dụ: Bình Yên"
                            />
                        </div>

                         {/* INPUT 2: Reference Image */}
                         <div>
                            <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">2. Ảnh tham chiếu (Style Ref)</label>
                            <div className="w-full h-24 border border-dashed border-gray-700 rounded bg-gray-900 flex items-center justify-center relative cursor-pointer hover:border-lime-500 group">
                                {ref2D ? (
                                    <>
                                        <img src={ref2D} className="h-full object-contain p-2"/>
                                        <div className="absolute top-2 right-2">
                                            <button onClick={(e) => {e.stopPropagation(); handleAutoAnalyzeRef();}} disabled={isSuggesting} className="bg-lime-500 text-black px-2 py-1 rounded text-[9px] font-bold uppercase hover:bg-white transition-colors flex items-center gap-1 shadow-lg">
                                                {isSuggesting ? <Icons.Loader className="animate-spin" size={10}/> : <Icons.Wand size={10}/>} Auto-Analyze Ref
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center">
                                        <Icons.Upload size={16} className="mx-auto text-gray-600 group-hover:text-lime-500 transition-colors"/>
                                        <span className="text-[9px] text-gray-600 block mt-1">Upload ảnh mẫu (Bắt buộc)</span>
                                    </div>
                                )}
                                <input type="file" onChange={e => handleFileUpload(e, setRef2D)} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*"/>
                            </div>
                        </div>

                        {/* INPUT 3: {style_description} */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-[10px] font-bold text-gray-400 uppercase block">3. Mô tả phong cách {'{style_description}'}</label>
                            </div>
                            <textarea 
                                value={style2D} 
                                onChange={e => setStyle2D(e.target.value)} 
                                className="w-full h-24 bg-black border border-gray-700 rounded p-3 text-xs text-white focus:border-lime-500 outline-none resize-none placeholder-gray-600"
                                placeholder="Mô tả ngắn gọn phong cách (Ví dụ: Font serif cổ điển, nét thanh nét đậm, hơi xước nhẹ...)"
                            />
                        </div>

                        <div>
                            <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">Model</label>
                            <select value={model2D} onChange={e => setModel2D(e.target.value as any)} className="w-full bg-black border border-gray-700 rounded p-2 text-xs text-gray-300">
                                {BANANA_MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                            </select>
                        </div>
                        <button onClick={generate2D} disabled={isGenerating || !text2D} className="w-full py-3 bg-lime-500 hover:bg-lime-400 text-black font-black uppercase rounded shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                             {isGenerating ? <Icons.Loader className="animate-spin" size={16}/> : <Icons.Sparkles size={16}/>} Generate 2D Typo
                        </button>
                    </div>
                );
            case 'EFFECT':
                return (
                    <div className="space-y-4 animate-in fade-in">
                        <div>
                            <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">1. 2D Structure (Required)</label>
                            <div className={`w-full h-24 border border-dashed rounded flex items-center justify-center relative ${source2D ? 'border-lime-500 bg-black' : 'border-gray-700 bg-gray-900'}`}>
                                {source2D ? <img src={source2D} className="h-full object-contain p-2"/> : <span className="text-[9px] text-gray-600">Drag output from 2D tab here</span>}
                            </div>
                        </div>
                         <div>
                            <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">2. Style Ref (Optional)</label>
                            <div className="w-full h-24 border border-dashed border-gray-700 rounded bg-gray-900 flex items-center justify-center relative cursor-pointer hover:border-pink-500">
                                {styleRef ? <img src={styleRef} className="h-full object-contain p-2"/> : <div className="text-center"><Icons.Upload size={16} className="mx-auto text-gray-600"/><span className="text-[9px] text-gray-600">Upload Texture/Effect</span></div>}
                                <input type="file" onChange={e => handleFileUpload(e, setStyleRef)} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*"/>
                            </div>
                        </div>
                         <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-[10px] font-bold text-gray-400 uppercase block">Effect Prompt</label>
                                <button onClick={() => handleSuggestPrompt(prompt3D, setPrompt3D, 'EFFECT')} disabled={isSuggesting} className="text-[9px] text-pink-500 hover:text-white flex items-center gap-1">
                                    {isSuggesting ? 'Thinking...' : 'AI Enhance'} <Icons.Wand size={10} />
                                </button>
                            </div>
                            <textarea 
                                value={prompt3D} 
                                onChange={e => setPrompt3D(e.target.value)} 
                                className="w-full h-24 bg-black border border-gray-700 rounded p-3 text-xs text-white focus:border-pink-500 outline-none resize-none"
                            />
                        </div>
                        <button onClick={generateEffect} disabled={isGenerating || !source2D} className="w-full py-3 bg-pink-600 hover:bg-pink-500 text-white font-black uppercase rounded shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                             {isGenerating ? <Icons.Loader className="animate-spin" size={16}/> : <Icons.Sparkles size={16}/>} Apply Effect
                        </button>
                    </div>
                );
        }
    };

    return (
        <div className="flex h-full w-full bg-[#050505] text-white font-sans overflow-hidden">
            
            {/* 1. LEFT CONTROLS */}
            <div className="w-80 bg-[#0a0a0a] border-r border-gray-800 flex flex-col shrink-0">
                <div className="p-4 border-b border-gray-800">
                    <h2 className="text-lg font-black tracking-tighter text-white">TYPO <span className="text-lime-500">STUDIO</span></h2>
                </div>
                <div className="flex bg-gray-900 p-1 m-4 rounded border border-gray-800">
                    <button onClick={() => setActiveTab('2D')} className={`flex-1 py-2 text-[9px] font-bold uppercase rounded ${activeTab === '2D' ? 'bg-lime-500 text-black' : 'text-gray-500 hover:text-white'}`}>2D Create</button>
                    <button onClick={() => setActiveTab('EFFECT')} className={`flex-1 py-2 text-[9px] font-bold uppercase rounded ${activeTab === 'EFFECT' ? 'bg-pink-600 text-white' : 'text-gray-500 hover:text-white'}`}>Effect</button>
                </div>
                <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
                    {renderControls()}
                </div>
            </div>

            {/* 2. CENTER PREVIEW (GREEN ZONE) */}
            <div className="flex-1 flex flex-col relative bg-black/50 overflow-hidden">
                <div className="flex-1 flex items-center justify-center p-8 relative">
                    {/* Background Grid */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #333 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                    
                    {currentImage ? (
                        <div className="relative shadow-2xl rounded-lg overflow-hidden border border-lime-500/30 group max-h-full max-w-full">
                            {/* Trans check bg for transparent images */}
                            <div className="absolute inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                            
                            <img src={currentImage} className="max-h-[70vh] object-contain relative z-10" />
                            
                            <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                                <a href={currentImage} download="typo_result.png" className="bg-white text-black p-2 rounded-full hover:scale-110 transition-transform"><Icons.Download size={16}/></a>
                            </div>
                        </div>
                    ) : (
                         <div className="flex flex-col items-center opacity-30 select-none">
                             <Icons.Type size={64} className="mb-4 text-gray-600"/>
                             <p className="text-xs font-bold uppercase text-gray-500">No Image Generated</p>
                         </div>
                    )}

                    {isGenerating && (
                        <div className="absolute inset-0 bg-black/80 backdrop-blur z-50 flex items-center justify-center flex-col">
                            <Icons.Loader size={48} className="text-lime-500 animate-spin mb-4"/>
                            <span className="text-lime-500 font-bold uppercase tracking-widest animate-pulse">Processing...</span>
                        </div>
                    )}
                </div>

                {/* 3. BOTTOM THUMBNAILS (RED ZONE - ACCENTED) */}
                <div className="h-32 bg-[#0a0a0a] border-t border-gray-800 p-4 flex gap-3 overflow-x-auto custom-scrollbar">
                    {tasks.map((task) => (
                        task.status === 'success' && task.imageUrl && (
                            <div key={task.id} onClick={() => setCurrentImage(task.imageUrl!)} className={`aspect-square h-full rounded border cursor-pointer relative group overflow-hidden ${currentImage === task.imageUrl ? 'border-lime-500 ring-1 ring-lime-500' : 'border-gray-800'}`}>
                                <img src={task.imageUrl} className="w-full h-full object-cover"/>
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleUseAsInput(task.imageUrl!, 'EFFECT'); }} 
                                        className="bg-pink-600 text-[8px] text-white px-2 py-1 rounded uppercase font-bold hover:bg-pink-500 w-20"
                                    >
                                        Use Effect
                                    </button>
                                </div>
                                <span className={`absolute top-0 right-0 text-[8px] font-bold px-1 rounded-bl text-white ${task.stage === '2D' ? 'bg-lime-600' : 'bg-pink-600'}`}>
                                    {task.stage}
                                </span>
                            </div>
                        )
                    ))}
                    {tasks.length === 0 && <p className="text-[9px] text-gray-600 self-center mx-auto uppercase font-bold">History Empty</p>}
                </div>
                
                {/* Overlay Action Bar for Current Image */}
                {currentImage && (
                    <div className="absolute bottom-36 left-1/2 -translate-x-1/2 bg-gray-900/90 backdrop-blur border border-gray-700 rounded-full px-4 py-2 flex gap-4 shadow-xl z-40 animate-in slide-in-from-bottom-4">
                         <button onClick={handleRemoveBg} className="flex items-center gap-2 text-xs font-bold text-white hover:text-lime-500 transition-colors">
                             <Icons.Scissors size={14}/> Remove Background
                         </button>
                    </div>
                )}
            </div>

            {/* 4. RIGHT SIDEBAR (YELLOW ZONE - ACCENTED) */}
            <div className="w-64 bg-[#0a0a0a] border-l border-gray-800 flex flex-col shrink-0">
                <div className="p-4 border-b border-gray-800 bg-yellow-900/10">
                    <h3 className="text-xs font-bold text-yellow-500 uppercase tracking-widest flex items-center gap-2">
                        Task History
                    </h3>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {tasks.map(task => (
                        <div key={task.id} className="bg-gray-900 border border-gray-800 rounded p-2 text-[10px] hover:border-yellow-500/50 transition-colors">
                            <div className="flex justify-between items-center mb-1">
                                <span className={`font-bold px-1.5 py-0.5 rounded text-[8px] ${task.stage === '2D' ? 'bg-lime-900 text-lime-400' : 'bg-pink-900 text-pink-400'}`}>
                                    {task.stage}
                                </span>
                                <span className={task.status === 'success' ? 'text-green-500' : task.status === 'error' ? 'text-red-500' : 'text-yellow-500'}>
                                    {task.status === 'success' ? <Icons.Check size={10}/> : '...'}
                                </span>
                            </div>
                            <p className="text-gray-400 line-clamp-2 leading-tight mb-2">{task.prompt}</p>
                            {task.error && <p className="text-red-400 italic">{task.error}</p>}
                            <p className="text-gray-600 font-mono text-[8px]">{new Date(task.timestamp).toLocaleTimeString()}</p>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
}
