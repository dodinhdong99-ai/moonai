
import React, { useState, useEffect } from 'react';
import FashionStudio from './FashionStudio';
import AngleEditor from './AngleEditor';
import VideoStudio from './VideoStudio';
import BatchProject from './BatchProject';
import BannerStudio from './BannerStudio';
import TypographicStudio from './TypographicStudio';
import AdminDashboard from './AdminDashboard';
import { authService } from './services/authService';
import { User } from './types';
import { setApiKey, validateApiKey, setBananaConfig, validateBananaToken, getBananaConfig } from './services/geminiService';
import { BANANA_MODELS, QUALITY_LEVELS } from './constants';
import { BananaModelType, QualityLevel } from './types';

// --- CONSTANTS ---
const DONATE_QR_URL = "https://drive.google.com/thumbnail?id=1G9n0ZBj0OsaMd7ZK2SLgR3vSFWEiJzt9&sz=w1000";

// --- NAV ICONS ---
const NavIcons = {
    Home: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
    Studio: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>,
    Editor: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>,
    Video: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" /></svg>,
    Projects: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>,
    Key: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" /></svg>,
    Close: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18"></line></svg>,
    Check: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>,
    Trash: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>,
    Cookie: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M8.5 8.5h.01" /><path d="M16 8h.01" /><path d="M12 12.5h.01" /><path d="M11 17h.01" /><path d="M15 14.5h.01" /></svg>,
    Zap: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
    ChevronDown: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>,
    ArrowRight: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>,
    Layout: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" /></svg>,
    Camera: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" /></svg>,
    Layers: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>,
    Sparkles: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" /><path d="M20 3v4" /><path d="M22 5h-4" /><path d="M4 17v2" /><path d="M5 18H3" /></svg>,
    Type: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 7 4 4 20 4 20 7" /><line x1="9" y1="20" x2="15" y2="20" /><line x1="12" y1="4" x2="12" y2="20" /></svg>,
    Shield: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
    LogOut: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
};

type AppView = 'dashboard' | 'studio' | 'editor' | 'video' | 'projects' | 'banner' | 'typographic' | 'admin';

// --- LANDING PAGE APP CARD ---
const LandingPageCard = ({
    icon: Icon,
    title,
    description,
    onClick,
    colorClass,
    delayClass,
    disabled = false
}: {
    icon: any,
    title: string,
    description: string,
    onClick: () => void,
    colorClass: string,
    delayClass: string,
    disabled?: boolean
}) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`group relative bg-[#0a0a0a] border border-gray-800 rounded-2xl p-8 flex flex-col items-center text-center transition-all duration-500 hover:scale-[1.03] hover:border-opacity-50 hover:shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-8 ${delayClass} fill-mode-forwards ${disabled ? 'opacity-30 grayscale cursor-not-allowed' : ''}`}
    >
        {/* Glow Effect */}
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-700 bg-gradient-to-br ${colorClass}`}></div>

        <div className={`w-24 h-24 rounded-full bg-black border border-gray-800 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-2xl relative z-10 ${colorClass.replace('from-', 'text-').split(' ')[0]}`}>
            <div className={`absolute inset-0 rounded-full opacity-0 group-hover:opacity-20 blur-xl bg-gradient-to-tr ${colorClass} transition-opacity duration-500`}></div>
            <Icon size={48} />
        </div>

        <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-4 relative z-10 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-400 transition-all">
            {title}
        </h3>

        <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-[240px] mx-auto group-hover:text-gray-300 transition-colors relative z-10">
            {disabled ? "Access Denied" : description}
        </p>

        <div className="mt-8 px-6 py-2.5 rounded-full border border-gray-700 bg-black text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 group-hover:border-white/50 group-hover:text-white transition-all relative z-10 flex items-center gap-2">
            {disabled ? "Locked" : <>Launch App <NavIcons.ArrowRight size={10} className="group-hover:translate-x-1 transition-transform" /></>}
        </div>
    </button>
);

// --- LOGIN SCREEN ---
const LoginScreen = ({ onLogin }: { onLogin: (user: User) => void }) => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const user = await authService.login(username, password);
        if (user) {
            onLogin(user);
        } else {
            setError("Tên đăng nhập hoặc mật khẩu không đúng.");
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen w-screen bg-black items-center justify-center relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-lime-900/10 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
            </div>

            <div className="relative z-10 w-full max-w-md p-8 bg-[#0a0a0a] border border-gray-800 rounded-2xl shadow-2xl animate-in zoom-in-95 duration-500">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-lime-500 text-black rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(132,204,22,0.4)]">
                        <NavIcons.Sparkles size={32} />
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tighter mb-2">MOON <span className="text-lime-500">ANGLES</span></h1>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Secure Access Gateway</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full bg-black border border-gray-700 rounded p-3 text-sm text-white focus:border-lime-500 outline-none transition-colors"
                            placeholder="Nhập tên đăng nhập..."
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-black border border-gray-700 rounded p-3 text-sm text-white focus:border-lime-500 outline-none transition-colors"
                            placeholder="••••••••"
                        />
                    </div>

                    {error && (
                        <div className="p-3 bg-red-900/20 border border-red-900/50 rounded text-red-500 text-xs font-bold text-center">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-lime-500 hover:bg-lime-400 text-black font-black py-3 rounded uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 mt-4"
                    >
                        {loading ? "Verifying..." : "Login"}
                    </button>
                </form>

                <p className="text-center text-[9px] text-gray-600 mt-6 font-mono">
                    System Protected. Authorized Personnel Only.
                </p>
            </div>
        </div>
    );
};

// --- API KEY MODAL COMPONENT ---
const ApiKeyModal = ({ isOpen, onClose, onBananaUpdate, currentUser }: { isOpen: boolean; onClose: () => void; onBananaUpdate: () => void; currentUser: User | null }) => {
    const [activeTab, setActiveTab] = useState<'gemini' | 'banana'>('gemini');

    // Gemini State
    const [keys, setKeys] = useState<string[]>([]);
    const [activeKey, setActiveKey] = useState<string>("");
    const [newKeyInput, setNewKeyInput] = useState("");
    const [isChecking, setIsChecking] = useState(false);
    const [checkError, setCheckError] = useState<string | null>(null);

    // Banana State
    const [bananaTokenInput, setBananaTokenInput] = useState("");
    const [selectedBananaModel, setSelectedBananaModel] = useState<string>(BANANA_MODELS[0].value);
    const [selectedQuality, setSelectedQuality] = useState<string>(QUALITY_LEVELS[0].value);
    const [isBananaChecking, setIsBananaChecking] = useState(false);
    const [bananaStatus, setBananaStatus] = useState<'none' | 'success' | 'error'>('none');
    const [bananaMsg, setBananaMsg] = useState("");

    useEffect(() => {
        if (isOpen && currentUser) {
            const userId = currentUser.username;
            // Load User Specific Gemini Keys
            const savedKeys = JSON.parse(localStorage.getItem(`gemini_api_keys_${userId}`) || '[]');
            const savedActive = localStorage.getItem(`gemini_active_key_${userId}`) || "";
            setKeys(savedKeys);
            setActiveKey(savedActive);
            setCheckError(null);

            // Load User Specific Banana Config
            const savedToken = localStorage.getItem(`banana_token_${userId}`) || "";
            const savedModel = localStorage.getItem(`banana_model_${userId}`) || BANANA_MODELS[0].value;
            const savedQuality = localStorage.getItem(`app_quality_${userId}`) || QUALITY_LEVELS[0].value;

            setBananaTokenInput(savedToken);
            setSelectedBananaModel(savedModel);
            setSelectedQuality(savedQuality);

            if (savedToken) {
                setBananaConfig(savedToken, savedModel as BananaModelType, savedQuality as QualityLevel);
                setBananaStatus('success');
                setBananaMsg("Đã tải cấu hình lưu trữ.");
            } else {
                setBananaStatus('none');
            }
        }
    }, [isOpen, currentUser]);

    // --- GEMINI HANDLERS ---
    const handleValidateAndSet = async (keyToSet: string) => {
        if (!currentUser) return;
        const cleanKey = keyToSet.trim();
        if (!cleanKey) return;

        setIsChecking(true);
        setCheckError(null);

        const isValid = await validateApiKey(cleanKey);

        if (isValid) {
            const userId = currentUser.username;
            let updatedKeys = keys;
            if (!keys.includes(cleanKey)) {
                updatedKeys = [...keys, cleanKey];
                setKeys(updatedKeys);
                localStorage.setItem(`gemini_api_keys_${userId}`, JSON.stringify(updatedKeys));
            }

            setActiveKey(cleanKey);
            localStorage.setItem(`gemini_active_key_${userId}`, cleanKey);
            setApiKey(cleanKey);
            setNewKeyInput("");
            setIsChecking(false);
        } else {
            setCheckError("Key không hợp lệ hoặc hết hạn mức.");
            setIsChecking(false);
        }
    };

    const handleDeleteKey = (keyToDelete: string) => {
        if (!currentUser) return;
        const userId = currentUser.username;
        const updatedKeys = keys.filter(k => k !== keyToDelete);
        setKeys(updatedKeys);
        localStorage.setItem(`gemini_api_keys_${userId}`, JSON.stringify(updatedKeys));
        if (activeKey === keyToDelete) {
            const nextKey = updatedKeys[0] || "";
            if (nextKey) handleValidateAndSet(nextKey);
            else {
                setActiveKey("");
                localStorage.removeItem(`gemini_active_key_${userId}`);
            }
        }
    };

    // --- BANANA HANDLERS ---
    const handleSaveBanana = async () => {
        if (!currentUser) return;
        setIsBananaChecking(true);
        setBananaStatus('none');

        const isValid = await validateBananaToken(bananaTokenInput);

        if (isValid) {
            const userId = currentUser.username;
            // Save to User LocalStorage
            localStorage.setItem(`banana_token_${userId}`, bananaTokenInput);
            localStorage.setItem(`banana_model_${userId}`, selectedBananaModel);
            localStorage.setItem(`app_quality_${userId}`, selectedQuality);

            // Update Service
            setBananaConfig(bananaTokenInput, selectedBananaModel as BananaModelType, selectedQuality as QualityLevel);

            setBananaStatus('success');
            setBananaMsg("Token hợp lệ. Cấu hình đã được lưu.");
            onBananaUpdate(); // Trigger parent update
        } else {
            setBananaStatus('error');
            setBananaMsg("Token không hợp lệ hoặc hết hạn. Vui lòng kiểm tra lại.");
        }
        setIsBananaChecking(false);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-[#0a0a0a] border border-gray-800 rounded-xl max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="bg-gray-900/50 p-4 border-b border-gray-800 flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white tracking-wider uppercase flex items-center gap-2">
                        Config for <span className="text-lime-500">{currentUser?.username}</span>
                    </h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-white"><NavIcons.Close /></button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-800">
                    <button
                        onClick={() => setActiveTab('gemini')}
                        className={`flex-1 py-3 text-xs font-bold uppercase transition-colors ${activeTab === 'gemini' ? 'text-lime-500 bg-gray-900 border-b-2 border-lime-500' : 'text-gray-500 hover:text-white hover:bg-gray-800'}`}
                    >
                        Gemini Official
                    </button>
                    <button
                        onClick={() => setActiveTab('banana')}
                        className={`flex-1 py-3 text-xs font-bold uppercase transition-colors ${activeTab === 'banana' ? 'text-orange-500 bg-gray-900 border-b-2 border-orange-500' : 'text-gray-500 hover:text-white hover:bg-gray-800'}`}
                    >
                        Labs / Banana
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">

                    {/* --- GEMINI TAB --- */}
                    {activeTab === 'gemini' && (
                        <div>
                            <div className="flex flex-col gap-2 mb-4">
                                <label className="text-[10px] font-bold text-gray-500 uppercase">Thêm Key Mới</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newKeyInput}
                                        onChange={(e) => { setNewKeyInput(e.target.value); setCheckError(null); }}
                                        placeholder="AIzaSy..."
                                        className="flex-1 bg-gray-900 border border-gray-700 rounded px-3 py-2 text-xs text-white focus:border-lime-500 outline-none"
                                    />
                                </div>
                                <button
                                    onClick={() => handleValidateAndSet(newKeyInput)}
                                    disabled={isChecking || !newKeyInput}
                                    className="w-full bg-lime-500 text-black hover:bg-lime-400 disabled:opacity-50 disabled:cursor-not-allowed font-bold px-4 py-2 rounded text-xs uppercase transition-colors flex justify-center items-center gap-2"
                                >
                                    {isChecking ? "Đang kiểm tra..." : "Kiểm tra & Thêm Key"}
                                </button>
                                {checkError && <p className="text-[10px] text-red-500 font-bold mt-1">{checkError}</p>}
                            </div>

                            <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar border-t border-gray-800 pt-4">
                                {keys.length === 0 && (
                                    <p className="text-center text-gray-600 text-xs italic py-2">Chưa có Key nào. Đang dùng Key mặc định hệ thống.</p>
                                )}
                                {keys.map((key, idx) => (
                                    <div key={idx} className={`flex items-center justify-between p-2 rounded border ${activeKey === key ? 'bg-lime-500/10 border-lime-500/50' : 'bg-gray-900 border-gray-800'}`}>
                                        <div className="flex flex-col overflow-hidden mr-2">
                                            <span className="text-[10px] font-mono text-gray-300 truncate w-40">
                                                Key {idx + 1}: ...{key.substring(key.length - 6)}
                                            </span>
                                            {activeKey === key && <span className="text-[8px] text-lime-500 font-bold uppercase">Active</span>}
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            {activeKey !== key && (
                                                <button onClick={() => handleValidateAndSet(key)} className="text-[10px] bg-gray-800 hover:bg-white hover:text-black text-gray-400 px-2 py-1 rounded font-bold transition-colors">Chọn</button>
                                            )}
                                            {activeKey === key && <NavIcons.Check className="text-lime-500 w-3 h-3" />}
                                            <button onClick={() => handleDeleteKey(key)} className="text-gray-600 hover:text-red-400 p-1"><NavIcons.Trash size={12} /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* --- BANANA TAB --- */}
                    {activeTab === 'banana' && (
                        <div className="space-y-4">
                            <div className="bg-orange-500/10 border border-orange-500/30 rounded p-3 mb-4">
                                <p className="text-[10px] text-orange-200">
                                    Cài đặt này sẽ được lưu riêng cho tài khoản: <b>{currentUser?.username}</b>
                                </p>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">1. Authentication Token</label>
                                <textarea
                                    value={bananaTokenInput}
                                    onChange={(e) => setBananaTokenInput(e.target.value)}
                                    placeholder="Bearer ya29..."
                                    className="w-full bg-black border border-gray-700 rounded p-2 text-[10px] font-mono text-gray-300 focus:border-orange-500 outline-none h-24 resize-none"
                                />
                            </div>

                            <div>

                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">2. Quality (Global Default)</label>
                                    <select
                                        value={selectedQuality}
                                        onChange={(e) => setSelectedQuality(e.target.value)}
                                        className="w-full bg-black border border-gray-700 rounded p-2 text-xs text-white focus:border-orange-500 outline-none"
                                    >
                                        {QUALITY_LEVELS.map(m => (
                                            <option key={m.value} value={m.value}>{m.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <button
                                onClick={handleSaveBanana}
                                disabled={isBananaChecking || !bananaTokenInput}
                                className={`w-full py-2 rounded text-xs font-bold uppercase transition-all flex items-center justify-center gap-2 mt-4 ${bananaStatus === 'success' ? 'bg-green-600 text-white' : 'bg-orange-500 text-black hover:bg-orange-400'}`}
                            >
                                {isBananaChecking ? (
                                    <>Checking...</>
                                ) : (
                                    <>
                                        {bananaStatus === 'success' && <NavIcons.Check size={14} />}
                                        Kiểm tra & Lưu Cấu Hình
                                    </>
                                )}
                            </button>

                            {bananaMsg && (
                                <p className={`text-[10px] font-bold text-center mt-2 ${bananaStatus === 'success' ? 'text-green-500' : bananaStatus === 'error' ? 'text-red-500' : 'text-gray-500'}`}>
                                    {bananaMsg}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- DONATE MODAL COMPONENT ---
const DonateModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const [imgError, setImgError] = useState(false);
    useEffect(() => { if (isOpen) setImgError(false); }, [isOpen]);
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-[#0a0a0a] border border-lime-500/30 rounded-xl p-8 max-w-sm w-full shadow-[0_0_60px_rgba(204,255,0,0.15)] flex flex-col items-center animate-in fade-in zoom-in-95 duration-200">
                <button onClick={onClose} className="absolute top-3 right-3 text-gray-500 hover:text-white transition-colors"><NavIcons.Close /></button>
                <h3 className="text-lg font-bold text-white tracking-wider mb-6 uppercase flex items-center gap-2">Donate <span className="text-lime-500">Support</span></h3>
                <div className="mb-6 flex justify-center">
                    <div className="w-52 h-52 relative overflow-hidden rounded-lg bg-black border border-lime-500/20 flex items-center justify-center">
                        {!imgError ? <img src={DONATE_QR_URL} alt="QR Code" className="w-full h-full object-contain" onError={() => setImgError(true)} /> : <span className="text-[10px] text-gray-500">Image Load Failed</span>}
                    </div>
                </div>
                <div className="text-center space-y-1">
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Chủ tài khoản</p>
                    <p className="text-xl font-bold text-white tracking-wide">DO DINH DONG</p>
                    <div className="h-2"></div>
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Ngân hàng</p>
                    <p className="text-lime-500 font-bold tracking-wider">TPBank</p>
                </div>
                <div className="mt-6 text-[9px] text-gray-600 font-mono text-center max-w-[200px]">Cảm ơn bạn đã ủng hộ đội ngũ phát triển Moon Angles.</div>
            </div>
        </div>
    );
};

export default function App() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [currentView, setCurrentView] = useState<AppView>('dashboard');
    const [editImage, setEditImage] = useState<string | null>(null);
    const [videoStartImage, setVideoStartImage] = useState<string | null>(null);
    const [isDonateOpen, setDonateOpen] = useState(false);
    const [isKeyManagerOpen, setKeyManagerOpen] = useState(false);
    const [activeBananaModel, setActiveBananaModel] = useState<string>('');

    // Dropdown state for Quick Model Switch
    const [isModelDropdownOpen, setModelDropdownOpen] = useState(false);

    // Initialize and Load User Config
    useEffect(() => {
        // Check for logged in user
        const user = authService.getCurrentUser();
        if (user) {
            setCurrentUser(user);
            loadUserConfig(user);
        }
    }, []);

    const loadUserConfig = (user: User) => {
        const userId = user.username;

        // Load Gemini Key
        const savedGemini = localStorage.getItem(`gemini_active_key_${userId}`);
        if (savedGemini) setApiKey(savedGemini);
        else setApiKey(""); // Clear if none

        // Load Banana Config (Token pinned to user)
        let savedToken = localStorage.getItem(`banana_token_${userId}`);
        let savedModel = localStorage.getItem(`banana_model_${userId}`);
        let savedQuality = localStorage.getItem(`app_quality_${userId}`);

        // PROVISIONING LOGIC: If user has a token in DB, but not locally, use it.
        if (!savedToken && user.bananaToken) {
            savedToken = user.bananaToken;
            localStorage.setItem(`banana_token_${userId}`, savedToken);
            console.log(`Automatically provisioned token for ${userId}`);
        }

        if (savedToken) {
            if (!savedModel || savedModel === 'undefined') savedModel = 'GEM_PIX';
            if (!savedQuality) savedQuality = 'Standard';
            // Immediately set the global config for this session
            setBananaConfig(savedToken, savedModel as BananaModelType, savedQuality as QualityLevel);
            setActiveBananaModel(savedModel);
            console.log(`Loaded config for user ${userId}`);
        } else {
            // Clear if none
            setBananaConfig("", "GEM_PIX", "Standard");
            setActiveBananaModel("");
        }
    };

    const handleLogin = (user: User) => {
        setCurrentUser(user);
        loadUserConfig(user); // Load pinned tokens immediately on login
    };

    const handleLogout = () => {
        authService.logout();
        setCurrentUser(null);
        setCurrentView('dashboard');
        // Reset services
        setApiKey("");
        setBananaConfig("", "GEM_PIX", "Standard");
    };

    const refreshBananaState = () => {
        const config = getBananaConfig();
        setActiveBananaModel(config.model || '');
    };

    const handleSwitchToEditor = (image: string) => {
        setEditImage(image);
        setCurrentView('editor');
    };

    const handleSwitchToVideo = (image: string) => {
        setVideoStartImage(image);
        setCurrentView('video');
    };

    const handleQuickModelChange = (modelValue: string) => {
        if (!currentUser) return;
        const userId = currentUser.username;
        const currentToken = localStorage.getItem(`banana_token_${userId}`) || "";
        const currentQuality = localStorage.getItem(`app_quality_${userId}`) as QualityLevel || "Standard";

        localStorage.setItem(`banana_model_${userId}`, modelValue);
        setBananaConfig(currentToken, modelValue as BananaModelType, currentQuality);
        setActiveBananaModel(modelValue);
        setModelDropdownOpen(false);
    };

    const getHeaderTitle = () => {
        switch (currentView) {
            case 'dashboard': return '';
            case 'studio': return 'STUDIO THỜI TRANG';
            case 'editor': return 'ANGLE EDITOR';
            case 'video': return 'VIDEO STUDIO';
            case 'projects': return 'TẠO HÀNG LOẠT';
            case 'banner': return 'THIẾT KẾ BANNER';
            case 'typographic': return 'TYPOGRAPHIC STUDIO';
            case 'admin': return 'ADMIN DASHBOARD';
            default: return 'STUDIO';
        }
    };

    // --- PERMISSION CHECKS (UPDATED FOR NEW SUITES) ---
    const hasFashionSuite = currentUser?.permissions.fashionSuite; // Studio, Editor, Video
    const hasBannerSuite = currentUser?.permissions.bannerSuite;   // Banner, Typo
    const hasBatchSuite = currentUser?.permissions.batchSuite;     // Batch
    const hasAdmin = currentUser?.permissions.adminDashboard;

    // --- RENDER LOGIC ---

    if (!currentUser) {
        return <LoginScreen onLogin={handleLogin} />;
    }

    return (
        <div className="flex h-screen w-screen bg-black text-white font-sans overflow-hidden">
            {/* LEFT NAVIGATION RAIL (Context Aware) - HIDDEN ON DASHBOARD */}
            {currentView !== 'dashboard' && (
                <nav className="w-16 bg-black border-r border-gray-800 flex flex-col items-center py-6 z-50 shrink-0 animate-in slide-in-from-left-4 duration-300">
                    <button onClick={() => setCurrentView('dashboard')} className="mb-8 group">
                        <div className="font-black text-white text-xl tracking-tighter group-hover:text-lime-500 transition-colors">M</div>
                    </button>

                    <div className="flex flex-col gap-4 w-full px-2 overflow-y-auto custom-scrollbar pb-20">
                        <button onClick={() => setCurrentView('dashboard')} className="flex flex-col items-center justify-center p-2 rounded-lg transition-all text-gray-500 hover:text-white group">
                            <NavIcons.Home />
                            <span className="text-[8px] mt-1 font-bold uppercase opacity-0 group-hover:opacity-100 transition-opacity">Home</span>
                        </button>

                        <div className="w-full h-px bg-gray-800 my-2"></div>

                        {/* FASHION SUITE GROUP */}
                        {hasFashionSuite && (
                            <>
                                <div className="text-[8px] text-gray-600 font-bold uppercase mb-1">Fashion</div>
                                <button onClick={() => setCurrentView('studio')} className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all group relative ${currentView === 'studio' ? 'bg-gray-800 text-lime-500' : 'text-gray-500 hover:text-white'}`} title="Fashion Studio"><NavIcons.Studio /><span className="text-[8px] mt-1 font-bold uppercase">Studio</span>{currentView === 'studio' && <div className="absolute left-0 top-2 bottom-2 w-0.5 bg-lime-500 rounded-r"></div>}</button>
                                <button onClick={() => setCurrentView('editor')} className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all group relative ${currentView === 'editor' ? 'bg-gray-800 text-lime-500' : 'text-gray-500 hover:text-white'}`} title="Angle Editor"><NavIcons.Editor /><span className="text-[8px] mt-1 font-bold uppercase">Editor</span>{currentView === 'editor' && <div className="absolute left-0 top-2 bottom-2 w-0.5 bg-lime-500 rounded-r"></div>}</button>
                                <button onClick={() => setCurrentView('video')} className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all group relative ${currentView === 'video' ? 'bg-gray-800 text-orange-500' : 'text-gray-500 hover:text-white'}`} title="Video Studio"><NavIcons.Video /><span className="text-[8px] mt-1 font-bold uppercase">Video</span>{currentView === 'video' && <div className="absolute left-0 top-2 bottom-2 w-0.5 bg-orange-500 rounded-r"></div>}</button>
                                <div className="w-full h-px bg-gray-800 my-2"></div>
                            </>
                        )}

                        {/* BANNER DESIGN SUITE GROUP */}
                        {hasBannerSuite && (
                            <>
                                <div className="text-[8px] text-gray-600 font-bold uppercase mb-1">Design</div>
                                <button onClick={() => setCurrentView('banner')} className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all group relative ${currentView === 'banner' ? 'bg-gray-800 text-purple-500' : 'text-gray-500 hover:text-white'}`} title="Banner Studio"><NavIcons.Layout /><span className="text-[8px] mt-1 font-bold uppercase">Banner</span>{currentView === 'banner' && <div className="absolute left-0 top-2 bottom-2 w-0.5 bg-purple-500 rounded-r"></div>}</button>
                                <button onClick={() => setCurrentView('typographic')} className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all group relative ${currentView === 'typographic' ? 'bg-gray-800 text-pink-500' : 'text-gray-500 hover:text-white'}`} title="Typo Studio"><NavIcons.Type /><span className="text-[8px] mt-1 font-bold uppercase">Typo</span>{currentView === 'typographic' && <div className="absolute left-0 top-2 bottom-2 w-0.5 bg-pink-500 rounded-r"></div>}</button>
                                <div className="w-full h-px bg-gray-800 my-2"></div>
                            </>
                        )}

                        {/* BATCH SUITE GROUP */}
                        {hasBatchSuite && (
                            <>
                                <div className="text-[8px] text-gray-600 font-bold uppercase mb-1">Auto</div>
                                <button onClick={() => setCurrentView('projects')} className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all group relative ${currentView === 'projects' ? 'bg-gray-800 text-blue-500' : 'text-gray-500 hover:text-white'}`} title="Batch Projects"><NavIcons.Projects /><span className="text-[8px] mt-1 font-bold uppercase">Batch</span>{currentView === 'projects' && <div className="absolute left-0 top-2 bottom-2 w-0.5 bg-blue-500 rounded-r"></div>}</button>
                                <div className="w-full h-px bg-gray-800 my-2"></div>
                            </>
                        )}

                        {/* ADMIN GROUP */}
                        {hasAdmin && (
                            <>
                                <div className="text-[8px] text-gray-600 font-bold uppercase mb-1">System</div>
                                <button onClick={() => setCurrentView('admin')} className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all group relative ${currentView === 'admin' ? 'bg-gray-800 text-red-500' : 'text-gray-500 hover:text-white'}`} title="Admin Dashboard"><NavIcons.Shield /><span className="text-[8px] mt-1 font-bold uppercase">Admin</span>{currentView === 'admin' && <div className="absolute left-0 top-2 bottom-2 w-0.5 bg-red-500 rounded-r"></div>}</button>
                            </>
                        )}

                        <div className="mt-auto">
                            <button onClick={() => setKeyManagerOpen(true)} className="flex flex-col items-center justify-center p-2 rounded-lg transition-all text-gray-500 hover:text-white border-t border-gray-800 pt-6"><NavIcons.Key /><span className="text-[8px] mt-1 font-bold uppercase">Config</span></button>
                            <button onClick={handleLogout} className="flex flex-col items-center justify-center p-2 rounded-lg transition-all text-gray-500 hover:text-white mt-2"><NavIcons.LogOut /><span className="text-[8px] mt-1 font-bold uppercase">Logout</span></button>
                        </div>
                    </div>
                </nav>
            )}

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 h-full flex flex-col relative">

                {/* HEADER - HIDDEN ON DASHBOARD */}
                {currentView !== 'dashboard' && (
                    <header className="h-12 border-b border-gray-800 bg-black/95 flex items-center px-6 justify-between z-50 shrink-0 relative animate-in slide-in-from-top-2 duration-300">
                        <div className="flex items-center gap-3 select-none">
                            <span className="font-bold tracking-tight text-lg text-white">MOON <span className="text-lime-500">ANGLES</span></span>
                            <div className="h-4 w-px bg-gray-800"></div>
                            <span className="text-[10px] font-bold uppercase text-gray-500 tracking-wider">
                                {getHeaderTitle()}
                            </span>

                            {/* Active Mode Indicator - REMOVED DROPDOWN AS REQUESTED */}
                            {activeBananaModel && (
                                <div className="relative ml-4 z-[60]">
                                    <div className="px-2 py-0.5 bg-orange-500/10 border border-orange-500/30 rounded text-[9px] text-orange-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                                        Labs Ready
                                        <NavIcons.Check size={10} />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-6">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Hi, {currentUser.displayName}</span>
                            <button onClick={() => setDonateOpen(true)} className="bg-lime-500 hover:bg-lime-400 text-black text-[10px] font-black px-3 py-1.5 rounded uppercase tracking-widest transition-colors shadow-[0_0_15px_rgba(204,255,0,0.3)] hover:shadow-[0_0_25px_rgba(204,255,0,0.5)]">DONATE</button>
                        </div>
                    </header>
                )}

                {/* DASHBOARD VIEW (LANDING PAGE STYLE) */}
                {currentView === 'dashboard' && (
                    <div className="flex-1 bg-black relative flex flex-col items-center justify-center overflow-hidden">
                        {/* Background Ambience */}
                        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-lime-900/10 rounded-full blur-[120px] animate-pulse"></div>
                            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
                            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
                        </div>

                        {/* Main Content Container */}
                        <div className="relative z-10 max-w-7xl w-full px-8 flex flex-col items-center">

                            {/* Logo / Branding */}
                            <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <div className="w-20 h-20 bg-lime-500 text-black rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(132,204,22,0.4)]">
                                    <NavIcons.Sparkles size={40} className="animate-[spin_10s_linear_infinite]" />
                                </div>
                                <h1 className="text-6xl md:text-7xl font-black text-white tracking-tighter mb-4">
                                    MOON <span className="text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-emerald-500">ANGLES</span>
                                </h1>
                                <p className="text-gray-400 text-sm font-bold uppercase tracking-[0.3em]">
                                    AI Powered Fashion Ecosystem
                                </p>
                            </div>

                            {/* App Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full">
                                <LandingPageCard
                                    icon={NavIcons.Camera}
                                    title="Studio Thời Trang"
                                    description="Bộ công cụ: Fashion Studio, Angle Editor & Video Studio."
                                    onClick={() => setCurrentView('studio')}
                                    colorClass="from-lime-500 to-green-600"
                                    delayClass="delay-100"
                                    disabled={!hasFashionSuite}
                                />
                                <LandingPageCard
                                    icon={NavIcons.Layout}
                                    title="Thiết Kế Banner"
                                    description="Bộ công cụ thiết kế: Banner Studio & Typographic."
                                    onClick={() => setCurrentView('banner')}
                                    colorClass="from-purple-500 to-pink-600"
                                    delayClass="delay-200"
                                    disabled={!hasBannerSuite}
                                />
                                <LandingPageCard
                                    icon={NavIcons.Layers}
                                    title="Tạo Hàng Loạt"
                                    description="Tự động hóa quy trình sáng tạo số lượng lớn (Batch)."
                                    onClick={() => setCurrentView('projects')}
                                    colorClass="from-blue-500 to-indigo-600"
                                    delayClass="delay-300"
                                    disabled={!hasBatchSuite}
                                />
                                <LandingPageCard
                                    icon={NavIcons.Shield}
                                    title="System Admin"
                                    description="Quản lý người dùng, phân quyền và giám sát hệ thống."
                                    onClick={() => setCurrentView('admin')}
                                    colorClass="from-red-500 to-orange-600"
                                    delayClass="delay-400"
                                    disabled={!hasAdmin}
                                />
                            </div>

                            {/* Footer / Extra */}
                            <div className="mt-16 flex gap-8 opacity-50 animate-in fade-in delay-500">
                                <button onClick={() => setKeyManagerOpen(true)} className="text-xs text-gray-500 hover:text-white uppercase font-bold tracking-widest transition-colors flex items-center gap-2">
                                    <NavIcons.Key size={14} /> Config
                                </button>
                                <button onClick={() => setDonateOpen(true)} className="text-xs text-gray-500 hover:text-white uppercase font-bold tracking-widest transition-colors flex items-center gap-2">
                                    <NavIcons.Zap size={14} /> Donate
                                </button>
                                <button onClick={handleLogout} className="text-xs text-gray-500 hover:text-white uppercase font-bold tracking-widest transition-colors flex items-center gap-2">
                                    <NavIcons.LogOut size={14} /> Logout
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* CONTENT VIEWS */}
                <div className="flex-1 relative overflow-hidden bg-black" style={{ display: currentView === 'dashboard' ? 'none' : 'block' }}>
                    <div className="absolute inset-0 w-full h-full transition-opacity duration-300" style={{ visibility: currentView === 'studio' ? 'visible' : 'hidden', opacity: currentView === 'studio' ? 1 : 0, zIndex: currentView === 'studio' ? 10 : 0 }}>
                        <FashionStudio
                            onEditImage={handleSwitchToEditor}
                            onVideoCreate={handleSwitchToVideo}
                            currentBananaModel={activeBananaModel}
                            onModelChange={handleQuickModelChange}
                        />
                    </div>
                    <div className="absolute inset-0 w-full h-full transition-opacity duration-300" style={{ visibility: currentView === 'projects' ? 'visible' : 'hidden', opacity: currentView === 'projects' ? 1 : 0, zIndex: currentView === 'projects' ? 10 : 0 }}>
                        <BatchProject />
                    </div>
                    <div className="absolute inset-0 w-full h-full transition-opacity duration-300" style={{ visibility: currentView === 'editor' ? 'visible' : 'hidden', opacity: currentView === 'editor' ? 1 : 0, zIndex: currentView === 'editor' ? 10 : 0 }}>
                        <AngleEditor initialImage={editImage} />
                    </div>
                    <div className="absolute inset-0 w-full h-full transition-opacity duration-300" style={{ visibility: currentView === 'video' ? 'visible' : 'hidden', opacity: currentView === 'video' ? 1 : 0, zIndex: currentView === 'video' ? 10 : 0 }}>
                        <VideoStudio initialImage={videoStartImage} />
                    </div>
                    <div className="absolute inset-0 w-full h-full transition-opacity duration-300" style={{ visibility: currentView === 'banner' ? 'visible' : 'hidden', opacity: currentView === 'banner' ? 1 : 0, zIndex: currentView === 'banner' ? 10 : 0 }}>
                        <BannerStudio />
                    </div>
                    <div className="absolute inset-0 w-full h-full transition-opacity duration-300" style={{ visibility: currentView === 'typographic' ? 'visible' : 'hidden', opacity: currentView === 'typographic' ? 1 : 0, zIndex: currentView === 'typographic' ? 10 : 0 }}>
                        <TypographicStudio />
                    </div>
                    {hasAdmin && (
                        <div className="absolute inset-0 w-full h-full transition-opacity duration-300" style={{ visibility: currentView === 'admin' ? 'visible' : 'hidden', opacity: currentView === 'admin' ? 1 : 0, zIndex: currentView === 'admin' ? 10 : 0 }}>
                            <AdminDashboard />
                        </div>
                    )}
                </div>
            </main>

            <DonateModal isOpen={isDonateOpen} onClose={() => setDonateOpen(false)} />
            <ApiKeyModal isOpen={isKeyManagerOpen} onClose={() => setKeyManagerOpen(false)} onBananaUpdate={refreshBananaState} currentUser={currentUser} />
        </div>
    );
}