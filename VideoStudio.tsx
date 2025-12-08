
import React, { useState, useEffect } from 'react';
import { generateLabsVideo, ensurePngFormat } from './services/geminiService';
import { VideoModelOption, VideoAspectRatio } from './types';
import { VIDEO_MODEL_OPTIONS, VIDEO_ASPECT_RATIOS } from './constants';

// --- ICONS (SVG) ---
const Icons = {
    Film: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" /><line x1="7" y1="2" x2="7" y2="22" /><line x1="17" y1="2" x2="17" y2="22" /><line x1="2" y1="12" x2="22" y2="12" /><line x1="2" y1="7" x2="7" y2="7" /><line x1="2" y1="17" x2="7" y2="17" /><line x1="17" y1="17" x2="22" y2="17" /><line x1="17" y1="7" x2="22" y2="7" /></svg>,
    Play: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3" /></svg>,
    Download: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
    Loader: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" /><line x1="4.93" y1="4.93" x2="7.76" y2="7.76" /><line x1="16.24" y1="16.24" x2="19.07" y2="19.07" /><line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" /><line x1="4.93" y1="19.07" x2="7.76" y2="16.24" /><line x1="16.24" y1="7.76" x2="19.07" y2="4.93" /></svg>,
    Layout: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" /></svg>,
    Monitor: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>,
    Smartphone: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>,
    Upload: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
};

export default function VideoStudio({ initialImage }: { initialImage?: string | null }) {
    // --- STATE QUẢN LÝ ---
    const [activeTab, setActiveTab] = useState<'t2v' | 'i2v' | 'start_end'>('i2v'); // Default to Image-to-Video
    const [image, setImage] = useState<string | null>(initialImage || null);
    const [endImage, setEndImage] = useState<string | null>(null); // New state for End Image
    const [prompt, setPrompt] = useState("");

    // Config States cho Video (Model & Ratio)
    const [modelOption, setModelOption] = useState<VideoModelOption>('relaxed');
    const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>('16:9');

    const [isGenerating, setIsGenerating] = useState(false);
    const [resultVideo, setResultVideo] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Cập nhật ảnh nếu prop thay đổi
    useEffect(() => {
        if (initialImage) setImage(initialImage);
    }, [initialImage]);

    // Xử lý upload ảnh đầu vào
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEndImage: boolean = false) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];

            // STRICT BLOCK for AVIF/HEIC
            if (file.type.includes('avif') || file.type.includes('heic')) {
                alert("Định dạng AVIF/HEIC không được hỗ trợ. Vui lòng dùng JPG, PNG hoặc WEBP.");
                e.target.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onload = async (ev) => {
                const rawBase64 = ev.target?.result as string;
                // Auto convert to PNG to prevent 400 errors from Labs
                try {
                    const pngBase64 = await ensurePngFormat(rawBase64);
                    if (isEndImage) setEndImage(pngBase64);
                    else setImage(pngBase64);
                } catch (err) {
                    console.error("Conversion failed, using raw:", err);
                    if (isEndImage) setEndImage(rawBase64);
                    else setImage(rawBase64);
                }
            };
            reader.readAsDataURL(file);
        }
        // Reset input value to allow re-selecting same file
        e.target.value = ''; 
    };

    // Xử lý tạo video
    const handleGenerate = async () => {
        if (!image) return;

        setIsGenerating(true);
        setError(null);
        setResultVideo(null); // Reset kết quả cũ

        try {
            // Re-verify PNG format before sending (Double Safety)
            const pngImage = image ? await ensurePngFormat(image) : null;
            const pngEndImage = endImage ? await ensurePngFormat(endImage) : null;

            // Gọi hàm generate mới với đầy đủ 4 tham số: Ảnh, Prompt, Model, Ratio
            const videoUrl = await generateLabsVideo(pngImage, prompt, modelOption, aspectRatio, pngEndImage);

            if (videoUrl === "CHECK_HISTORY") {
                setError("Video đang được tạo ngầm. Vui lòng kiểm tra trên web Labs (History).");
            } else if (videoUrl === "PENDING_IN_HISTORY") {
                setError("Lệnh đã gửi thành công. Vui lòng chờ vài phút rồi kiểm tra lại.");
            } else {
                setResultVideo(videoUrl);
            }
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Tạo video thất bại. Vui lòng kiểm tra Token hoặc Quota.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex h-full w-full bg-black text-gray-200 font-sans">
            {/* --- SIDEBAR CONTROLS (BÊN TRÁI) --- */}
            <aside className="w-80 bg-gray-900 border-r border-gray-800 flex flex-col p-4 shrink-0 overflow-y-auto custom-scrollbar">

                {/* TAB SELECTOR */}
                <div className="flex mb-6 border-b border-gray-800">
                    <button
                        onClick={() => setActiveTab('i2v')}
                        className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider ${activeTab === 'i2v' ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-500 hover:text-white'}`}
                    >
                        Image-to-Video
                    </button>
                    <button
                        onClick={() => setActiveTab('start_end')}
                        className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider ${activeTab === 'start_end' ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-500 hover:text-white'}`}
                    >
                        Start/End Frame
                    </button>
                </div>

                {/* 1. START IMAGE UPLOAD */}
                <div className="mb-6">
                    <h3 className="text-[10px] font-bold text-gray-500 uppercase mb-2 flex items-center gap-2">
                        <Icons.Film size={12} /> Start Image (Ảnh gốc)
                    </h3>
                    <div className="border border-dashed border-gray-700 rounded-lg h-40 flex items-center justify-center relative bg-black/50 hover:border-orange-500 transition-colors group overflow-hidden">
                        {image ? (
                            <img src={image} className="h-full w-full object-contain" alt="Start" />
                        ) : (
                            <div className="text-center flex flex-col items-center">
                                <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center mb-2 group-hover:bg-orange-500 group-hover:text-black transition-colors">
                                    <Icons.Upload size={14} />
                                </div>
                                <span className="text-[10px] text-gray-500 font-bold uppercase group-hover:text-white">Upload Ảnh</span>
                            </div>
                        )}
                        <input type="file" onChange={(e) => handleFileChange(e, false)} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/png, image/jpeg, image/webp" />
                    </div>
                </div>

                {/* 1b. END IMAGE UPLOAD (Only for Start/End Mode) */}
                {activeTab === 'start_end' && (
                    <div className="mb-6">
                        <h3 className="text-[10px] font-bold text-gray-500 uppercase mb-2 flex items-center gap-2">
                            <Icons.Film size={12} /> End Image (Ảnh cuối)
                        </h3>
                        <div className="border border-dashed border-gray-700 rounded-lg h-40 flex items-center justify-center relative bg-black/50 hover:border-orange-500 transition-colors group overflow-hidden">
                            {endImage ? (
                                <img src={endImage} className="h-full w-full object-contain" alt="End" />
                            ) : (
                                <div className="text-center flex flex-col items-center">
                                    <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center mb-2 group-hover:bg-orange-500 group-hover:text-black transition-colors">
                                        <Icons.Upload size={14} />
                                    </div>
                                    <span className="text-[10px] text-gray-500 font-bold uppercase group-hover:text-white">Upload Ảnh Cuối</span>
                                </div>
                            )}
                            <input type="file" onChange={(e) => handleFileChange(e, true)} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/png, image/jpeg, image/webp" />
                        </div>
                    </div>
                )}

                <div className="space-y-6 mb-6">
                    {/* 2. MODEL SELECTION */}
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">2. Chế độ Model (Veo)</label>
                        <div className="space-y-2">
                            {VIDEO_MODEL_OPTIONS.map((opt) => (
                                <label key={opt.value} className={`flex items-center p-3 rounded border cursor-pointer transition-all ${modelOption === opt.value ? 'bg-orange-500/10 border-orange-500 text-orange-200' : 'bg-black border-gray-700 text-gray-400 hover:border-gray-500'}`}>
                                    <input
                                        type="radio"
                                        name="model"
                                        value={opt.value}
                                        checked={modelOption === opt.value}
                                        onChange={() => setModelOption(opt.value)}
                                        className="hidden"
                                    />
                                    <div className="flex-1">
                                        <div className="text-xs font-bold uppercase">{opt.label}</div>
                                        <div className="text-[9px] opacity-70">{opt.desc}</div>
                                    </div>
                                    {modelOption === opt.value && <div className="w-2 h-2 rounded-full bg-orange-500"></div>}
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* 3. ASPECT RATIO SELECTION */}
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">3. Tỷ lệ khung hình</label>
                        <div className="grid grid-cols-2 gap-2">
                            {VIDEO_ASPECT_RATIOS.map((r) => {
                                // Dynamically get icon component if available
                                const IconComp = (Icons as any)[r.icon] || Icons.Monitor;
                                return (
                                    <button
                                        key={r.value}
                                        onClick={() => setAspectRatio(r.value)}
                                        className={`py-3 px-3 rounded border text-xs font-bold flex flex-col items-center justify-center gap-2 transition-all ${aspectRatio === r.value ? 'bg-orange-500 text-black border-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.3)]' : 'bg-black border-gray-700 text-gray-500 hover:text-white hover:border-gray-500'}`}
                                    >
                                        <IconComp size={18} />
                                        <span>{r.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 4. PROMPT INPUT */}
                    <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">4. Mô tả chuyển động</label>
                        <div className="relative">
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Mô tả chuyển động của camera, nhân vật... (VD: Camera zoom in, tóc bay trong gió...)"
                                className="w-full bg-black border border-gray-700 rounded p-3 text-xs text-white focus:border-orange-500 outline-none h-24 resize-none placeholder-gray-600 transition-colors"
                            />
                            <div className="absolute bottom-2 right-2 text-[8px] text-gray-600 font-bold">VN/EN</div>
                        </div>
                    </div>
                </div>

                {/* GENERATE BUTTON */}
                <div className="mt-auto pt-4 border-t border-gray-800">
                    <button
                        onClick={handleGenerate}
                        disabled={!image || isGenerating}
                        className="w-full bg-orange-500 text-black font-black py-4 rounded-lg uppercase hover:bg-orange-400 disabled:opacity-50 disabled:cursor-not-allowed tracking-widest flex justify-center items-center gap-2 shadow-[0_0_20px_rgba(249,115,22,0.3)] transition-all active:scale-[0.98]"
                    >
                        {isGenerating ? (
                            <>
                                <Icons.Loader className="animate-spin" size={18} />
                                <span>ĐANG XỬ LÝ...</span>
                            </>
                        ) : (
                            <>
                                <Icons.Play size={18} />
                                <span>TẠO VIDEO NGAY</span>
                            </>
                        )}
                    </button>
                </div>

                {error && (
                    <div className="mt-4 p-3 bg-red-900/20 border border-red-900/50 rounded text-red-400 text-[10px] font-bold animate-in fade-in slide-in-from-bottom-2">
                        {error}
                    </div>
                )}
            </aside>

            {/* --- MAIN PREVIEW AREA (BÊN PHẢI) --- */}
            <main className="flex-1 flex items-center justify-center bg-[#050505] relative overflow-hidden p-8">
                {/* Background Grid Decoration */}
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#222 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

                {resultVideo ? (
                    <div className="relative w-full h-full flex flex-col items-center justify-center animate-in zoom-in-95 duration-500">
                        <div className={`relative bg-black rounded-lg shadow-2xl overflow-hidden border border-gray-800 group ${aspectRatio === '9:16' ? 'aspect-[9/16] h-full max-h-[80vh]' : 'aspect-video w-full max-w-4xl'}`}>
                            <video
                                src={resultVideo}
                                controls
                                autoPlay
                                loop
                                className="w-full h-full object-contain"
                            />
                            {/* Overlay Download Button */}
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <a
                                    href={resultVideo}
                                    download={`moon_veo_video_${Date.now()}.mp4`}
                                    className="bg-orange-500 text-black px-4 py-2 rounded font-bold text-xs flex items-center gap-2 shadow-lg hover:bg-white transition-colors"
                                >
                                    <Icons.Download size={14} /> DOWNLOAD HD
                                </a>
                            </div>
                        </div>
                        <div className="mt-4 text-gray-500 text-xs font-mono">Video generated by Veo 3.1</div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center opacity-20 select-none pointer-events-none">
                        <div className="w-24 h-24 rounded-full bg-gray-900 flex items-center justify-center mb-6">
                            <Icons.Film size={48} className="text-gray-600" />
                        </div>
                        <h2 className="text-2xl font-black text-gray-700 tracking-[0.2em] uppercase">Video Studio Ready</h2>
                        <p className="text-sm text-gray-800 mt-2 font-bold">MOON ANGLES x GOOGLE VEO</p>
                    </div>
                )}

                {/* Loading Overlay */}
                {isGenerating && (
                    <div className="absolute inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-center animate-in fade-in duration-300">
                        <div className="relative mb-8">
                            <div className="w-24 h-24 border-4 border-gray-800 rounded-full"></div>
                            <div className="w-24 h-24 border-4 border-orange-500 border-t-transparent rounded-full animate-spin absolute inset-0 shadow-[0_0_50px_rgba(249,115,22,0.3)]"></div>
                        </div>
                        <h3 className="text-xl font-black text-orange-500 tracking-widest animate-pulse uppercase">AI Đang Dựng Phim...</h3>
                        <p className="text-gray-500 text-xs mt-2 font-bold uppercase tracking-wider">Estimated time: ~60s</p>
                    </div>
                )}
            </main>
        </div>
    );
}
