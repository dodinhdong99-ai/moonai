
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { BananaModelType, VideoModelOption, VideoAspectRatio, BatchTask } from './types';
import { generateLabsVideo, generateRawImage, ensurePngFormat } from './services/geminiService';
import { BANANA_MODELS, VIDEO_MODEL_OPTIONS, VIDEO_ASPECT_RATIOS } from './constants';

const Icons = {
    Image: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>,
    Video: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></svg>,
    Plus: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
    Trash: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>,
    Play: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3" /></svg>,
    Pause: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>,
    Square: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /></svg>,
    Download: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
    Loader: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" /><line x1="4.93" y1="4.93" x2="7.76" y2="7.76" /><line x1="16.24" y1="16.24" x2="19.07" y2="19.07" /><line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" /><line x1="4.93" y1="19.07" x2="7.76" y2="16.24" /><line x1="16.24" y1="7.76" x2="19.07" y2="4.93" /></svg>,
    Upload: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>,
    Check: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>,
    AlertTriangle: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
    List: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>,
    Grid: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>,
    RefreshCw: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" /></svg>,
    X: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
    Edit2: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>,
    ChevronRight: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>,
    ChevronLeft: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>,
    Layers: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>
};

type QueueStatus = 'idle' | 'running' | 'paused';
type VideoSubMode = 'prompt' | 'sequence'; // 'sequence' is the new mode

// --- FILE HELPERS (ROBUST) ---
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
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            const [mimePart, base64Data] = result.split(',');
            const mimeType = mimePart.split(':')[1].split(';')[0];

            // STRICT BLOCK for AVIF/HEIC
            if (mimeType.includes('avif') || mimeType.includes('heic')) {
                reject(new Error("Định dạng AVIF/HEIC không được hỗ trợ. Vui lòng dùng JPG, PNG hoặc WEBP."));
                return;
            }

            resolve({ base64: base64Data, mimeType: mimeType });
        };
        reader.onerror = (error) => reject(error);
    });
};

export default function BatchProject() {
    const [mode, setMode] = useState<'image' | 'video'>('image');
    const [videoSubMode, setVideoSubMode] = useState<VideoSubMode>('prompt');

    // Configurations
    const [promptsText, setPromptsText] = useState("");
    const [imgModel, setImgModel] = useState<BananaModelType>('GEM_PIX');
    const [imgRatio, setImgRatio] = useState('1:1');

    // Video Prompt Mode Config
    const [videoFiles, setVideoFiles] = useState<string[]>([]); // Storing as base64 strings
    const [videoPrompt, setVideoPrompt] = useState("");

    // Video Sequence Mode Config
    const [sequenceImages, setSequenceImages] = useState<string[]>([]); // Storing as base64 PNGs
    const [sequencePrompts, setSequencePrompts] = useState(""); // Multi-line prompt for sequence

    const [videoModel, setVideoModel] = useState<VideoModelOption>('relaxed');
    const [videoRatio, setVideoRatio] = useState<VideoAspectRatio>('16:9');

    // Execution State
    const [tasks, setTasks] = useState<BatchTask[]>([]);
    const [queueStatus, setQueueStatus] = useState<QueueStatus>('idle');
    const [concurrency, setConcurrency] = useState(2);

    // Loop Control Refs
    const stopSignalRef = useRef(false);
    const pauseSignalRef = useRef(false);

    // View State
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [filterStatus, setFilterStatus] = useState<'all' | 'success' | 'error'>('all');
    const [selectedTask, setSelectedTask] = useState<BatchTask | null>(null);

    // Helpers
    // UPDATED: Actively convert to PNG Base64 on upload using robust helper
    const handleVideoFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files) as File[]; // Explicit casting
            const base64s: string[] = [];
            for (const file of files) {
                try {
                    const result = await fileToBase64(file);
                    // Explicitly convert to PNG to avoid Labs 400 errors
                    const rawFull = `data:${result.mimeType};base64,${result.base64}`;
                    const pngFull = await ensurePngFormat(rawFull);
                    base64s.push(pngFull);
                } catch (err) {
                    console.error("Skipped file due to error:", err);
                    alert("Một số file bị bỏ qua do định dạng không hỗ trợ (AVIF/HEIC). Vui lòng dùng PNG/JPG.");
                }
            }
            setVideoFiles(prev => [...prev, ...base64s]);
        }
        // Reset value to allow re-upload
        e.target.value = '';
    };

    const handleSequenceFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files) as File[]; // Explicit casting
            const base64s: string[] = [];
            for (const file of files) {
                try {
                    const result = await fileToBase64(file);
                    // Explicitly convert to PNG to avoid Labs 400 errors
                    const rawFull = `data:${result.mimeType};base64,${result.base64}`;
                    const pngFull = await ensurePngFormat(rawFull);
                    base64s.push(pngFull);
                } catch (err) {
                    console.error("Skipped file due to error:", err);
                    alert("Một số file bị bỏ qua do định dạng không hỗ trợ (AVIF/HEIC). Vui lòng dùng PNG/JPG.");
                }
            }
            setSequenceImages(prev => [...prev, ...base64s]);
        }
        e.target.value = '';
    };

    // Derived State for Previewing Sequence Pairs
    const sequencePairs = useMemo(() => {
        if (sequenceImages.length === 0) return [];
        const promptLines = sequencePrompts.split('\n').map(l => l.trim()).filter(l => l.length > 0);

        const pairs = [];
        // Loop to create pairs: 1-2, 2-3, 3-4, ... Last one is just Start image.
        // Or if user just uploaded 1 image
        for (let i = 0; i < sequenceImages.length; i++) {
            const startImg = sequenceImages[i];

            // If it's the last image, it's standalone (no end image)
            if (i === sequenceImages.length - 1) {
                const prompt = promptLines[i % promptLines.length] || "Cinematic animation";
                pairs.push({ start: startImg, end: undefined, prompt: prompt, index: i });
            } else {
                const endImg = sequenceImages[i + 1];
                const prompt = promptLines[i % promptLines.length] || "Cinematic transition";
                pairs.push({ start: startImg, end: endImg, prompt: prompt, index: i });
            }
        }
        return pairs;
    }, [sequenceImages, sequencePrompts]);


    const addToQueue = async () => {
        const newTasks: BatchTask[] = [];
        const startIndex = tasks.length + 1;

        if (mode === 'image') {
            const lines = promptsText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
            if (lines.length === 0) return;

            lines.forEach((line, idx) => {
                newTasks.push({
                    id: `img_${Date.now()}_${idx}`,
                    index: startIndex + idx,
                    type: 'image',
                    status: 'pending',
                    input: line,
                    promptText: line,
                    model: imgModel,
                    ratio: imgRatio
                });
            });
            setPromptsText("");
        } else if (mode === 'video') {

            if (videoSubMode === 'prompt') {
                if (videoFiles.length === 0) return;
                for (let i = 0; i < videoFiles.length; i++) {
                    newTasks.push({
                        id: `vid_p_${Date.now()}_${i}`,
                        index: startIndex + i,
                        type: 'video',
                        status: 'pending',
                        input: videoFiles[i], // Already PNG Base64
                        promptText: videoPrompt || "Animate this image cinematically",
                        model: videoModel,
                        ratio: videoRatio
                    });
                }
                setVideoFiles([]);
            } else {
                // SEQUENCE INTERPOLATION MODE (Consumed from pre-calculated pairs)
                if (sequenceImages.length === 0) return;

                sequencePairs.forEach((pair, idx) => {
                    newTasks.push({
                        id: `vid_seq_${Date.now()}_${idx}`,
                        index: startIndex + idx,
                        type: 'video',
                        status: 'pending',
                        input: pair.start,
                        endInput: pair.end,
                        promptText: pair.prompt,
                        model: videoModel,
                        ratio: videoRatio
                    });
                });

                setSequenceImages([]);
                setSequencePrompts("");
            }
        }

        setTasks(prev => [...prev, ...newTasks]);
    };

    const updateTask = (id: string, updates: Partial<BatchTask>) => {
        setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    };

    const processSingleTask = async (task: BatchTask) => {
        updateTask(task.id, { status: 'processing' });
        try {
            let result = "";
            if (task.type === 'image') {
                result = await generateRawImage(
                    task.promptText || task.input,
                    task.ratio || '1:1',
                    task.model as BananaModelType
                );
            } else {
                result = await generateLabsVideo(
                    task.input,
                    task.promptText || "Animate",
                    task.model as VideoModelOption,
                    task.ratio as VideoAspectRatio,
                    task.endInput // Pass End Image for interpolation if exists
                );
            }

            if (result === "CHECK_HISTORY") {
                updateTask(task.id, { status: 'success', error: "Video đang được tạo ngầm (Check History)" });
            } else if (result === "PENDING_IN_HISTORY") {
                updateTask(task.id, { status: 'success', error: "Đã gửi lệnh thành công (Pending)" });
            } else {
                updateTask(task.id, { status: 'success', resultUrl: result });
            }
        } catch (e: any) {
            const errMsg = e.message || "Failed";
            updateTask(task.id, { status: 'error', error: errMsg });
        }
    };

    const startProcessing = () => {
        stopSignalRef.current = false;
        pauseSignalRef.current = false;
        setQueueStatus('running');
    };

    const pauseProcessing = () => {
        pauseSignalRef.current = true;
        setQueueStatus('paused');
    };

    const stopProcessing = () => {
        stopSignalRef.current = true;
        pauseSignalRef.current = false;
        setQueueStatus('idle');
    };

    // --- EFFECT BASED QUEUE MANAGER ---
    useEffect(() => {
        let timeoutId: ReturnType<typeof setTimeout>;

        const tick = async () => {
            if (queueStatus !== 'running') return;
            if (stopSignalRef.current) {
                setQueueStatus('idle');
                return;
            }
            if (pauseSignalRef.current) {
                // Just wait and check again
                timeoutId = setTimeout(tick, 500);
                return;
            }

            // Logic: Count active vs pending
            const activeCount = tasks.filter(t => t.status === 'processing').length;
            const pendingTasks = tasks.filter(t => t.status === 'pending');

            if (pendingTasks.length === 0 && activeCount === 0) {
                setQueueStatus('idle');
                return;
            }

            if (pendingTasks.length > 0 && activeCount < concurrency) {
                // Schedule next tasks
                const slots = concurrency - activeCount;
                const toSchedule = pendingTasks.slice(0, slots);

                toSchedule.forEach(task => {
                    processSingleTask(task);
                });
            }

            // Re-tick quickly to keep filling slots or wait for completion
            timeoutId = setTimeout(tick, 1000);
        };

        if (queueStatus === 'running') {
            tick();
        }

        return () => clearTimeout(timeoutId);
    }, [queueStatus, tasks, concurrency]);


    const handleRetryFailed = () => {
        setTasks(prev => prev.map(t => t.status === 'error' ? { ...t, status: 'pending', error: undefined } : t));
        if (queueStatus === 'idle') startProcessing();
    };

    const handleDownloadSingle = (e: React.MouseEvent, task: BatchTask) => {
        e.stopPropagation();
        if (!task.resultUrl) return;
        const a = document.createElement('a');
        a.href = task.resultUrl;
        a.download = task.type === 'video' ? `video_${task.index}.mp4` : `image_${task.index}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const handleDownloadAll = async () => {
        const successes = tasks.filter(t => t.status === 'success' && t.resultUrl);
        if (successes.length === 0) return;

        for (const task of successes) {
            if (!task.resultUrl) continue;
            const a = document.createElement('a');
            a.href = task.resultUrl;
            a.download = `${task.type}_${task.index}_${Date.now()}.png`; // Video extension handled by browser usually
            if (task.type === 'video') a.download = `video_${task.index}.mp4`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            await new Promise(r => setTimeout(r, 500)); // Delay to prevent blocking
        }
    };

    const handleRegenerateSingle = (task: BatchTask) => {
        if (!task) return;
        updateTask(task.id, { status: 'pending', error: undefined, resultUrl: undefined });
        if (selectedTask?.id === task.id) setSelectedTask(null);
        // If idle, auto-start
        if (queueStatus === 'idle') startProcessing();
    };

    const filteredTasks = useMemo(() => {
        if (filterStatus === 'all') return tasks;
        return tasks.filter(t => t.status === filterStatus);
    }, [tasks, filterStatus]);

    // Modal Navigation
    const currentTaskIndex = selectedTask ? filteredTasks.findIndex(t => t.id === selectedTask.id) : -1;
    const hasNext = currentTaskIndex < filteredTasks.length - 1;
    const hasPrev = currentTaskIndex > 0;

    const handleNextTask = () => { if (hasNext) setSelectedTask(filteredTasks[currentTaskIndex + 1]); };
    const handlePrevTask = () => { if (hasPrev) setSelectedTask(filteredTasks[currentTaskIndex - 1]); };

    return (
        <div className="flex h-full w-full bg-black text-gray-200 font-sans">
            {/* LEFT SIDEBAR - CONFIG */}
            <div className="w-80 bg-gray-900 border-r border-gray-800 flex flex-col shrink-0 p-4 overflow-y-auto custom-scrollbar">
                <div className="mb-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-widest">Create New Batch</h3>
                    <div className="flex bg-black rounded p-1 border border-gray-700 mb-4">
                        <button onClick={() => setMode('image')} className={`flex-1 py-2 rounded text-[10px] font-bold uppercase flex items-center justify-center gap-2 ${mode === 'image' ? 'bg-lime-500 text-black' : 'text-gray-500 hover:text-white'}`}>
                            <Icons.Image size={12} /> Images
                        </button>
                        <button onClick={() => setMode('video')} className={`flex-1 py-2 rounded text-[10px] font-bold uppercase flex items-center justify-center gap-2 ${mode === 'video' ? 'bg-orange-500 text-black' : 'text-gray-500 hover:text-white'}`}>
                            <Icons.Video size={12} /> Videos
                        </button>
                    </div>

                    {/* CONFIG FORMS */}
                    {mode === 'image' ? (
                        <div className="space-y-4 animate-in fade-in">
                            <textarea value={promptsText} onChange={e => setPromptsText(e.target.value)} className="w-full h-32 bg-black border border-gray-700 rounded p-2 text-xs text-white focus:border-lime-500 outline-none resize-none" placeholder="Enter prompts (one per line)..." />
                            <select value={imgModel} onChange={e => setImgModel(e.target.value as any)} className="w-full bg-black border border-gray-700 rounded p-2 text-xs text-white outline-none">
                                {BANANA_MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                            </select>
                            <div className="grid grid-cols-3 gap-2">
                                {['1:1', '16:9', '9:16'].map(r => (
                                    <button key={r} onClick={() => setImgRatio(r)} className={`py-2 text-[10px] font-bold rounded border ${imgRatio === r ? 'bg-lime-500 text-black border-lime-500' : 'bg-black border-gray-700 text-gray-500'}`}>{r}</button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 animate-in fade-in">
                            {/* SUB-MODE TOGGLE FOR VIDEO */}
                            <div className="flex bg-black rounded p-1 border border-gray-700 mb-2">
                                <button onClick={() => setVideoSubMode('prompt')} className={`flex-1 py-1.5 rounded text-[9px] font-bold uppercase ${videoSubMode === 'prompt' ? 'bg-orange-500/20 text-orange-400' : 'text-gray-500'}`}>Simple (Prompt)</button>
                                <button onClick={() => setVideoSubMode('sequence')} className={`flex-1 py-1.5 rounded text-[9px] font-bold uppercase ${videoSubMode === 'sequence' ? 'bg-orange-500/20 text-orange-400' : 'text-gray-500'}`}>Sequence (Interpolation)</button>
                            </div>

                            {videoSubMode === 'prompt' ? (
                                <>
                                    <div className="border border-dashed border-gray-700 rounded p-4 text-center cursor-pointer hover:border-orange-500 bg-black relative">
                                        <Icons.Upload size={24} className="mx-auto text-gray-600 mb-2" />
                                        <span className="text-[10px] text-gray-400">Upload Start Images ({videoFiles.length})</span>
                                        <input type="file" multiple onChange={handleVideoFiles} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/png, image/jpeg, image/webp" />
                                    </div>
                                    <input type="text" value={videoPrompt} onChange={e => setVideoPrompt(e.target.value)} placeholder="Motion prompt (optional)..." className="w-full bg-black border border-gray-700 rounded p-2 text-xs text-white focus:border-orange-500 outline-none" />
                                </>
                            ) : (
                                <>
                                    <div className="border border-dashed border-gray-700 rounded p-4 text-center cursor-pointer hover:border-orange-500 bg-black relative">
                                        <Icons.Layers size={24} className="mx-auto text-gray-600 mb-2" />
                                        <span className="text-[10px] text-gray-400">Upload Sequence Images ({sequenceImages.length})</span>
                                        <input type="file" multiple onChange={handleSequenceFiles} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/png, image/jpeg, image/webp" />
                                    </div>
                                    <textarea value={sequencePrompts} onChange={e => setSequencePrompts(e.target.value)} placeholder="Prompts per pair (one per line)..." className="w-full h-24 bg-black border border-gray-700 rounded p-2 text-xs text-white focus:border-orange-500 outline-none resize-none" />

                                    {/* PAIRS PREVIEW SECTION */}
                                    {sequencePairs.length > 0 && (
                                        <div className="mt-2 p-2 bg-gray-950 border border-gray-800 rounded max-h-40 overflow-y-auto custom-scrollbar">
                                            <label className="text-[9px] font-bold text-gray-500 uppercase mb-2 block">Pairs Preview ({sequencePairs.length})</label>
                                            <div className="space-y-2">
                                                {sequencePairs.map((pair, idx) => (
                                                    <div key={idx} className="flex flex-col gap-1 bg-gray-900 p-2 rounded border border-gray-800">
                                                        <div className="flex items-center gap-2 justify-between">
                                                            <div className="flex items-center gap-1">
                                                                <img src={pair.start} className="w-8 h-8 object-cover rounded border border-gray-600" />
                                                                <span className="text-gray-500 text-[10px]">➜</span>
                                                                {pair.end ? (
                                                                    <img src={pair.end} className="w-8 h-8 object-cover rounded border border-gray-600" />
                                                                ) : (
                                                                    <span className="text-[8px] bg-gray-800 px-1 py-0.5 rounded text-gray-400">Last Frame</span>
                                                                )}
                                                            </div>
                                                            <span className="text-[9px] font-bold text-gray-500">#{idx + 1}</span>
                                                        </div>
                                                        <p className="text-[9px] text-gray-300 italic truncate border-t border-gray-800 pt-1 mt-1">{pair.prompt}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            <div className="space-y-4 pt-2 border-t border-gray-800">
                                {/* Model Selection */}
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Video Model</label>
                                    <div className="flex gap-2 bg-black rounded p-1 border border-gray-700">
                                        {VIDEO_MODEL_OPTIONS.map(opt => (
                                            <button
                                                key={opt.value}
                                                onClick={() => setVideoModel(opt.value)}
                                                className={`flex-1 py-1.5 rounded text-[9px] font-bold uppercase ${videoModel === opt.value ? 'bg-orange-500 text-black' : 'text-gray-500 hover:text-white'}`}
                                            >
                                                {opt.label.replace('Veo 3.1 ', '')}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Ratio Selection */}
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Aspect Ratio</label>
                                    <div className="flex gap-2 bg-black rounded p-1 border border-gray-700">
                                        {VIDEO_ASPECT_RATIOS.map(r => (
                                            <button
                                                key={r.value}
                                                onClick={() => setVideoRatio(r.value)}
                                                className={`flex-1 py-1.5 rounded text-[9px] font-bold uppercase ${videoRatio === r.value ? 'bg-orange-500 text-black' : 'text-gray-500 hover:text-white'}`}
                                            >
                                                {r.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <button onClick={addToQueue} className="w-full mt-4 py-3 bg-gray-800 hover:bg-gray-700 text-white text-xs font-bold uppercase rounded flex items-center justify-center gap-2">
                        <Icons.Plus size={14} /> Add To Queue
                    </button>
                </div>

                {/* QUEUE CONTROL */}
                <div className="mt-auto pt-4 border-t border-gray-800 space-y-3">
                    <div>
                        <div className="flex justify-between text-[10px] font-bold text-gray-500 uppercase mb-1">
                            <span>Concurrent Threads ({concurrency})</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max={mode === 'image' ? 20 : 5} // Updated Max for Video to 5
                            value={concurrency}
                            onChange={e => setConcurrency(parseInt(e.target.value))}
                            className="w-full accent-lime-500 h-1 bg-gray-700 rounded appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-[8px] text-gray-600 mt-1">
                            <span>1</span>
                            <span>{mode === 'image' ? 20 : 5}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        {queueStatus === 'idle' ? (
                            <button onClick={startProcessing} disabled={tasks.filter(t => t.status === 'pending').length === 0} className={`col-span-2 py-3 text-white text-xs font-black uppercase rounded flex items-center justify-center gap-2 shadow-lg transition-all ${tasks.filter(t => t.status === 'pending').length === 0 ? 'bg-gray-700 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500'}`}>
                                <Icons.Play size={16} /> Start
                            </button>
                        ) : (
                            <>
                                {queueStatus === 'running' ? (
                                    <button onClick={pauseProcessing} className="py-3 bg-yellow-600 hover:bg-yellow-500 text-white text-xs font-black uppercase rounded flex items-center justify-center gap-2">
                                        <Icons.Pause size={16} /> Pause
                                    </button>
                                ) : (
                                    <button onClick={startProcessing} className="py-3 bg-green-600 hover:bg-green-500 text-white text-xs font-black uppercase rounded flex items-center justify-center gap-2">
                                        <Icons.Play size={16} /> Resume
                                    </button>
                                )}
                                <button onClick={stopProcessing} className="py-3 bg-red-600 hover:bg-red-500 text-white text-xs font-black uppercase rounded flex items-center justify-center gap-2">
                                    <Icons.Square size={16} /> Stop
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* RIGHT MAIN - TASK GRID/LIST */}
            <div className="flex-1 bg-[#050505] flex flex-col relative overflow-hidden">
                {/* TOOLBAR */}
                <div className="h-14 border-b border-gray-800 bg-gray-900/50 flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-4">
                        <h2 className="text-sm font-bold text-white uppercase tracking-wider">Queue <span className="text-gray-500">({tasks.length})</span></h2>
                        <div className="h-4 w-px bg-gray-700"></div>
                        <div className="flex bg-black rounded p-0.5 border border-gray-700">
                            <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-gray-800 text-white' : 'text-gray-500'}`}><Icons.Grid size={14} /></button>
                            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-gray-800 text-white' : 'text-gray-500'}`}><Icons.List size={14} /></button>
                        </div>
                        <div className="flex bg-black rounded p-0.5 border border-gray-700">
                            <button onClick={() => setFilterStatus('all')} className={`px-2 py-1 rounded text-[9px] font-bold uppercase ${filterStatus === 'all' ? 'bg-gray-800 text-white' : 'text-gray-500'}`}>All</button>
                            <button onClick={() => setFilterStatus('success')} className={`px-2 py-1 rounded text-[9px] font-bold uppercase ${filterStatus === 'success' ? 'bg-lime-900/30 text-lime-500' : 'text-gray-500'}`}>Success</button>
                            <button onClick={() => setFilterStatus('error')} className={`px-2 py-1 rounded text-[9px] font-bold uppercase ${filterStatus === 'error' ? 'bg-red-900/30 text-red-500' : 'text-gray-500'}`}>Failed</button>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleRetryFailed} className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-white hover:text-black border border-gray-700 rounded text-[10px] font-bold uppercase transition-colors">
                            <Icons.RefreshCw size={12} /> Retry Failed
                        </button>
                        <button onClick={handleDownloadAll} className="flex items-center gap-2 px-3 py-1.5 bg-lime-500 hover:bg-lime-400 text-black border border-lime-500 rounded text-[10px] font-bold uppercase transition-colors">
                            <Icons.Download size={12} /> Download All
                        </button>
                        <button onClick={() => setTasks([])} className="p-2 text-gray-500 hover:text-red-500"><Icons.Trash size={14} /></button>
                    </div>
                </div>

                {/* CONTENT AREA */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                    {filteredTasks.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center opacity-30 select-none">
                            <Icons.Plus size={48} className="mb-4 text-gray-600" />
                            <p className="text-xs font-bold uppercase text-gray-500">Queue is empty</p>
                        </div>
                    )}

                    {viewMode === 'grid' ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                            {filteredTasks.map(task => (
                                <div key={task.id} className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden flex flex-col group hover:border-lime-500/50 transition-colors" onClick={() => setSelectedTask(task)}>
                                    <div className="aspect-square bg-black relative flex items-center justify-center overflow-hidden cursor-pointer">
                                        <span className="absolute top-2 left-2 z-10 text-[9px] font-bold bg-black/70 px-1.5 py-0.5 rounded text-white border border-white/10">#{String(task.index).padStart(3, '0')}</span>
                                        {task.status === 'success' && task.resultUrl && (
                                            <button
                                                onClick={(e) => handleDownloadSingle(e, task)}
                                                className="absolute top-2 right-2 z-20 p-1.5 bg-black/50 hover:bg-lime-500 hover:text-black text-white rounded border border-white/10 transition-colors"
                                                title="Download"
                                            >
                                                <Icons.Download size={14} />
                                            </button>
                                        )}
                                        {task.resultUrl ? (
                                            task.type === 'video' ? <video src={task.resultUrl} className="w-full h-full object-cover" /> : <img src={task.resultUrl} className="w-full h-full object-cover" />
                                        ) : (
                                            task.type === 'image' ? (
                                                <div className="p-4 text-center"><span className="text-[9px] text-gray-500 line-clamp-4">{task.promptText}</span></div>
                                            ) : (
                                                <div className="w-full h-full relative">
                                                    {/* Task Preview for Sequence: Show Start (and End small) */}
                                                    <img src={task.input} className="w-full h-full object-cover opacity-30 grayscale" />
                                                    {task.endInput && (
                                                        <div className="absolute bottom-6 right-2 w-10 h-10 border border-white/30 rounded overflow-hidden">
                                                            <img src={task.endInput} className="w-full h-full object-cover grayscale" />
                                                        </div>
                                                    )}
                                                </div>
                                            )
                                        )}
                                        {/* Status Badge */}
                                        <div className={`absolute bottom-0 left-0 right-0 py-1 px-2 text-[9px] font-bold uppercase text-center backdrop-blur-sm ${task.status === 'success' ? 'bg-lime-900/80 text-lime-400' :
                                            task.status === 'error' ? 'bg-red-900/80 text-red-400' :
                                                task.status === 'processing' ? 'bg-blue-900/80 text-blue-300' : 'bg-gray-800/80 text-gray-400'
                                            }`}>
                                            {task.status}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {filteredTasks.map(task => (
                                <div key={task.id} className="flex items-center gap-4 bg-gray-900 border border-gray-800 p-2 rounded-lg hover:border-lime-500/30 transition-colors cursor-pointer" onClick={() => setSelectedTask(task)}>
                                    <div className="w-16 h-16 bg-black rounded shrink-0 overflow-hidden relative border border-gray-700">
                                        <span className="absolute top-0.5 left-0.5 z-10 text-[8px] font-bold bg-black/70 px-1 rounded text-white">#{task.index}</span>
                                        {task.resultUrl ? (
                                            task.type === 'video' ? <video src={task.resultUrl} className="w-full h-full object-cover" /> : <img src={task.resultUrl} className="w-full h-full object-cover" />
                                        ) : (
                                            task.type === 'video' && <img src={task.input} className="w-full h-full object-cover opacity-50" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`w-2 h-2 rounded-full ${task.status === 'success' ? 'bg-lime-500' : task.status === 'error' ? 'bg-red-500' : task.status === 'processing' ? 'bg-blue-500 animate-pulse' : 'bg-gray-500'}`}></span>
                                            <span className="text-[10px] font-bold uppercase text-gray-400">{task.type} {task.endInput ? '(Interpolated)' : ''}</span>
                                            {task.status === 'error' && <span className="text-[10px] text-red-500 truncate">{task.error}</span>}
                                        </div>
                                        <p className="text-xs text-gray-300 truncate font-mono">{task.promptText || "No prompt"}</p>
                                    </div>
                                    <div className="flex items-center gap-2 pr-2">
                                        {task.status === 'success' ? (
                                            <button onClick={(e) => { e.stopPropagation(); handleRegenerateSingle(task) }} className="p-2 bg-gray-800 hover:bg-white hover:text-black rounded text-gray-400 transition-colors" title="Regenerate"><Icons.RefreshCw size={14} /></button>
                                        ) : (
                                            <button onClick={(e) => { e.stopPropagation(); handleRegenerateSingle(task) }} className="px-3 py-1.5 bg-gray-800 border border-gray-700 hover:bg-white hover:text-black rounded text-[10px] font-bold uppercase text-gray-400 transition-colors">Retry</button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* DETAIL MODAL */}
            {selectedTask && (
                <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur flex items-center justify-center" onClick={() => setSelectedTask(null)}>
                    <div className="w-full h-full max-w-7xl grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-6 p-6" onClick={e => e.stopPropagation()}>

                        {/* LEFT: PREVIEW */}
                        <div className="relative flex items-center justify-center bg-gray-900/50 rounded-2xl border border-gray-800 overflow-hidden">
                            {/* Nav Buttons */}
                            {hasPrev && <button onClick={handlePrevTask} className="absolute left-4 z-20 p-3 bg-black/50 hover:bg-lime-500 hover:text-black text-white rounded-full transition-all"><Icons.ChevronLeft size={24} /></button>}
                            {hasNext && <button onClick={handleNextTask} className="absolute right-4 z-20 p-3 bg-black/50 hover:bg-lime-500 hover:text-black text-white rounded-full transition-all"><Icons.ChevronRight size={24} /></button>}

                            <button onClick={() => setSelectedTask(null)} className="absolute top-4 right-4 z-20 p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-full"><Icons.X size={20} /></button>

                            {selectedTask.resultUrl ? (
                                selectedTask.type === 'video' ? <video src={selectedTask.resultUrl} controls autoPlay loop className="max-w-full max-h-full" /> : <img src={selectedTask.resultUrl} className="max-w-full max-h-full object-contain" />
                            ) : (
                                <div className="text-center opacity-50 flex flex-col items-center">
                                    <Icons.Loader size={48} className="mx-auto mb-4 animate-spin" />
                                    <p className="uppercase font-bold tracking-widest">{selectedTask.status}...</p>
                                    {selectedTask.type === 'video' && (
                                        <div className="flex gap-2 mt-4 items-center">
                                            <div className="flex flex-col items-center">
                                                <img src={selectedTask.input} className="w-24 h-24 object-cover border border-gray-600 rounded" title="Start Frame" />
                                                <span className="text-[9px] mt-1 text-gray-400">Start</span>
                                            </div>
                                            {selectedTask.endInput && (
                                                <>
                                                    <span className="text-gray-500 text-xl">➜</span>
                                                    <div className="flex flex-col items-center">
                                                        <img src={selectedTask.endInput} className="w-24 h-24 object-cover border border-gray-600 rounded" title="End Frame" />
                                                        <span className="text-[9px] mt-1 text-gray-400">End</span>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* RIGHT: DETAILS & EDIT */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col">
                            <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-white uppercase tracking-wider">Task #{String(selectedTask.index).padStart(3, '0')}</h3>
                                    <span className={`text-xs font-bold uppercase ${selectedTask.status === 'success' ? 'text-lime-500' : selectedTask.status === 'error' ? 'text-red-500' : 'text-blue-400'}`}>{selectedTask.status}</span>
                                </div>
                                {selectedTask.status === 'success' && selectedTask.resultUrl && (
                                    <a href={selectedTask.resultUrl} download className="p-2 bg-lime-500 text-black rounded hover:bg-white transition-colors"><Icons.Download size={20} /></a>
                                )}
                            </div>

                            <div className="flex-1 overflow-y-auto mb-4 custom-scrollbar">
                                <label className="text-[10px] font-bold text-gray-500 uppercase mb-2 block flex items-center gap-2"><Icons.Edit2 size={12} /> Prompt (Editable)</label>
                                <textarea
                                    value={selectedTask.promptText || ""}
                                    onChange={(e) => updateTask(selectedTask.id, { promptText: e.target.value })}
                                    className="w-full h-40 bg-black border border-gray-700 rounded p-3 text-sm text-gray-200 focus:border-lime-500 outline-none resize-none leading-relaxed"
                                />
                                {selectedTask.error && (
                                    <div className="mt-4 p-3 bg-red-900/20 border border-red-900 rounded text-red-400 text-xs">
                                        <strong>Error:</strong> {selectedTask.error}
                                    </div>
                                )}
                            </div>

                            <div className="mt-auto pt-4 border-t border-gray-800 space-y-2">
                                <button
                                    onClick={() => handleRegenerateSingle(selectedTask)}
                                    className="w-full py-3 bg-lime-500 hover:bg-white text-black font-bold uppercase rounded flex items-center justify-center gap-2 transition-all"
                                >
                                    <Icons.RefreshCw size={16} /> Regenerate This Item
                                </button>
                                <div className="text-center text-[10px] text-gray-500 font-mono mt-2">
                                    ID: {selectedTask.id} • Model: {selectedTask.model}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
