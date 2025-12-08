
import React, { useState, useEffect } from 'react';
import { authService } from './services/authService';
import { User, UserPermissions } from './types';

const Icons = {
    Shield: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    Refresh: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>,
    UserPlus: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>,
    Edit: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>,
    Trash: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
    Key: (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
};

const DEFAULT_PERMISSIONS: UserPermissions = { 
    fashionSuite: true, 
    bannerSuite: false, 
    batchSuite: false, 
    adminDashboard: false 
};

export default function AdminDashboard() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [dbStatus, setDbStatus] = useState(false);
    
    // Form State
    const [formData, setFormData] = useState({ username: '', password: '', displayName: '', bananaToken: '' });
    const [permissions, setPermissions] = useState<UserPermissions>(DEFAULT_PERMISSIONS);
    const [isProcessing, setIsProcessing] = useState(false);
    const [editMode, setEditMode] = useState(false); // Track if we are editing

    useEffect(() => {
        loadUsers();
        setDbStatus(!!authService.getScriptUrl());
        const interval = setInterval(loadUsers, 30000);
        return () => clearInterval(interval);
    }, []);

    const loadUsers = async () => {
        setLoading(true);
        const fetched = await authService.getAllUsers();
        setUsers(fetched);
        setLoading(false);
    };

    const handleEditClick = (user: User) => {
        setFormData({ 
            username: user.username, 
            password: user.password, 
            displayName: user.displayName,
            bananaToken: user.bananaToken || '' 
        });
        // Ensure backward compatibility or defaults
        setPermissions({
            fashionSuite: user.permissions.fashionSuite || false,
            bannerSuite: user.permissions.bannerSuite || false,
            batchSuite: user.permissions.batchSuite || false,
            adminDashboard: user.permissions.adminDashboard || false
        });
        setEditMode(true);
    };

    const handleCancelEdit = () => {
        setFormData({ username: '', password: '', displayName: '', bananaToken: '' });
        setPermissions(DEFAULT_PERMISSIONS);
        setEditMode(false);
    };

    const handleDeleteClick = async (username: string) => {
        if (!window.confirm(`Bạn có chắc chắn muốn xóa User: ${username}? Hành động này không thể hoàn tác.`)) {
            return;
        }
        setIsProcessing(true);
        
        const result = await authService.deleteUserInCloud(username);
        
        if (result.success) {
            alert(`Đã xóa user ${username}`);
            loadUsers();
        } else {
            alert(`Lỗi khi xóa: ${result.message}`);
        }
        setIsProcessing(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.username || !formData.password) return;
        
        if (!authService.getScriptUrl()) {
            alert("Chưa kết nối Database.");
            return;
        }

        setIsProcessing(true);
        const userPayload: User = {
            username: formData.username,
            password: formData.password,
            displayName: formData.displayName,
            bananaToken: formData.bananaToken || undefined, // Include token if set
            permissions: permissions,
            lastActive: 0,
            isLoggedIn: false
        };

        let result;
        if (editMode) {
            result = await authService.updateUserInCloud(userPayload);
        } else {
            result = await authService.addUserToCloud(userPayload);
        }

        if (result.success) {
            alert(editMode ? `Đã cập nhật: ${formData.displayName}` : `Đã tạo mới: ${formData.displayName}`);
            handleCancelEdit();
            setTimeout(loadUsers, 1000);
        } else {
            alert(`Thao tác thất bại: ${result.message}`);
        }
        setIsProcessing(false);
    };

    return (
        <div className="flex-1 bg-black p-4 md:p-8 overflow-y-auto custom-scrollbar">
            <div className="max-w-6xl mx-auto">
                <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tighter mb-2">Quản trị <span className="text-lime-500">Database Cloud</span></h2>
                        <p className="text-gray-500 text-sm">Hệ thống quản lý người dùng tập trung.</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={loadUsers} className="bg-gray-800 hover:bg-gray-700 text-white text-xs font-bold px-4 py-2 rounded border border-gray-600 flex items-center gap-2">
                            <Icons.Refresh size={14} className={loading ? "animate-spin" : ""} /> Sync Data
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* LEFT COLUMN: ADD/EDIT USER FORM */}
                    <div className="lg:col-span-1">
                        <div className={`bg-[#0a0a0a] border ${editMode ? 'border-lime-500 shadow-[0_0_20px_rgba(132,204,22,0.2)]' : 'border-gray-800'} rounded-xl p-6 sticky top-6 transition-all`}>
                            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                                {editMode ? <Icons.Edit size={16} className="text-lime-500"/> : <Icons.UserPlus size={16} className="text-lime-500"/>} 
                                {editMode ? 'Chỉnh sửa Hồ sơ User' : 'Thêm User mới'}
                            </h3>
                            
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Tên hiển thị</label>
                                    <input type="text" value={formData.displayName} onChange={e => setFormData({...formData, displayName: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-white focus:border-lime-500 outline-none" required />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Username {editMode && '(Locked)'}</label>
                                        <input type="text" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} disabled={editMode} className={`w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-white focus:border-lime-500 outline-none ${editMode ? 'opacity-50 cursor-not-allowed' : ''}`} required />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-500 uppercase mb-1 block">Password</label>
                                        <input type="text" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-white focus:border-lime-500 outline-none" required />
                                    </div>
                                </div>

                                {/* Banana Token Input */}
                                <div className="border border-orange-500/30 bg-orange-900/10 rounded p-3">
                                    <label className="text-[10px] font-bold text-orange-500 uppercase mb-1 block flex items-center gap-2">
                                        <Icons.Key size={12}/> Banana Token (Optional)
                                    </label>
                                    <input 
                                        type="text" 
                                        value={formData.bananaToken} 
                                        onChange={e => setFormData({...formData, bananaToken: e.target.value})} 
                                        className="w-full bg-black border border-orange-500/30 rounded p-2 text-xs text-orange-100 focus:border-orange-500 outline-none placeholder-gray-600"
                                        placeholder="Cấp sẵn token cho user này..."
                                    />
                                    <p className="text-[8px] text-gray-500 mt-1">Token này sẽ tự động được ghim vào app khi User đăng nhập.</p>
                                </div>

                                <div className="border-t border-gray-800 pt-4 mt-2">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase mb-2 block">Phân quyền Hệ thống</label>
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-2 bg-gray-900 p-2 rounded border border-gray-800 cursor-pointer hover:border-lime-500/50">
                                            <input type="checkbox" checked={permissions.fashionSuite} onChange={e => setPermissions({...permissions, fashionSuite: e.target.checked})} className="accent-lime-500" />
                                            <div>
                                                <span className="text-xs font-bold text-gray-300 block">Studio Thời trang</span>
                                                <span className="text-[9px] text-gray-500">Fashion Studio, Angle Editor, Video</span>
                                            </div>
                                        </label>
                                        <label className="flex items-center gap-2 bg-gray-900 p-2 rounded border border-gray-800 cursor-pointer hover:border-purple-500/50">
                                            <input type="checkbox" checked={permissions.bannerSuite} onChange={e => setPermissions({...permissions, bannerSuite: e.target.checked})} className="accent-purple-500" />
                                            <div>
                                                <span className="text-xs font-bold text-gray-300 block">Thiết kế Banner</span>
                                                <span className="text-[9px] text-gray-500">Banner Studio, Typographic</span>
                                            </div>
                                        </label>
                                        <label className="flex items-center gap-2 bg-gray-900 p-2 rounded border border-gray-800 cursor-pointer hover:border-blue-500/50">
                                            <input type="checkbox" checked={permissions.batchSuite} onChange={e => setPermissions({...permissions, batchSuite: e.target.checked})} className="accent-blue-500" />
                                            <div>
                                                <span className="text-xs font-bold text-gray-300 block">Tạo Hàng Loạt</span>
                                                <span className="text-[9px] text-gray-500">Batch Projects</span>
                                            </div>
                                        </label>
                                        <label className="flex items-center gap-2 bg-gray-900 p-2 rounded border border-gray-800 cursor-pointer hover:border-red-500/50">
                                            <input type="checkbox" checked={permissions.adminDashboard} onChange={e => setPermissions({...permissions, adminDashboard: e.target.checked})} className="accent-red-500" />
                                            <span className="text-xs font-bold text-red-400">Admin Dashboard</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="flex gap-2 pt-2">
                                    {editMode && (
                                        <button type="button" onClick={handleCancelEdit} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 rounded uppercase tracking-wider text-xs">Hủy</button>
                                    )}
                                    <button 
                                        type="submit" 
                                        disabled={isProcessing || !dbStatus}
                                        className={`flex-1 font-bold py-3 rounded uppercase tracking-wider text-xs disabled:opacity-50 disabled:bg-gray-800 disabled:text-gray-500 ${editMode ? 'bg-lime-500 text-black hover:bg-lime-400' : 'bg-white text-black hover:bg-gray-200'}`}
                                    >
                                        {isProcessing ? 'Processing...' : editMode ? 'Lưu Thay Đổi' : 'Tạo User Mới'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: USER LIST */}
                    <div className="lg:col-span-2">
                        <div className="bg-[#0a0a0a] border border-gray-800 rounded-xl overflow-hidden flex flex-col">
                                <div className="p-4 border-b border-gray-800 bg-gray-900/30 flex justify-between items-center">
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                                    <Icons.Shield size={16} className="text-lime-500"/> Cloud User Base ({users.length})
                                </h3>
                                <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${dbStatus ? 'bg-lime-500' : 'bg-red-500'}`}></span>
                                    <span className="text-[9px] text-gray-500 uppercase font-bold">{dbStatus ? 'Online' : 'Offline'}</span>
                                </div>
                                </div>
                                <div className="overflow-x-auto flex-1 custom-scrollbar">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="text-[10px] text-gray-500 uppercase bg-gray-900/50 border-b border-gray-800">
                                                <th className="p-3 font-bold">User Info</th>
                                                <th className="p-3 font-bold">Quyền truy cập</th>
                                                <th className="p-3 font-bold text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm">
                                            {users.map((user, idx) => (
                                                <tr key={idx} className={`border-b border-gray-800 hover:bg-gray-900/30 transition-colors ${editMode && formData.username === user.username ? 'bg-lime-500/10 border-lime-500/30' : ''}`}>
                                                    <td className="p-3">
                                                        <div className="font-bold text-white flex items-center gap-2">
                                                            {user.displayName}
                                                            {user.bananaToken && <span className="text-[8px] bg-orange-900/50 text-orange-400 px-1 rounded border border-orange-500/30">TOKEN SET</span>}
                                                        </div>
                                                        <div className="text-[10px] text-gray-500 font-mono">@{user.username}</div>
                                                    </td>
                                                    <td className="p-3">
                                                        <div className="flex gap-1 flex-wrap">
                                                            {user.permissions.fashionSuite && <span className="px-2 py-0.5 bg-gray-800 text-lime-500 text-[9px] font-bold rounded border border-lime-500/30">FASHION</span>}
                                                            {user.permissions.bannerSuite && <span className="px-2 py-0.5 bg-gray-800 text-purple-400 text-[9px] font-bold rounded border border-purple-500/30">DESIGN</span>}
                                                            {user.permissions.batchSuite && <span className="px-2 py-0.5 bg-gray-800 text-blue-400 text-[9px] font-bold rounded border border-blue-500/30">BATCH</span>}
                                                            {user.permissions.adminDashboard && <span className="px-2 py-0.5 bg-red-900/50 text-red-400 text-[9px] font-bold rounded border border-red-500/30">ADMIN</span>}
                                                        </div>
                                                    </td>
                                                    <td className="p-3 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button onClick={() => handleEditClick(user)} className="text-[10px] font-bold uppercase bg-gray-800 hover:bg-white hover:text-black text-gray-400 px-3 py-1.5 rounded transition-colors">
                                                                Sửa
                                                            </button>
                                                            {user.username !== 'admin' && (
                                                                <button onClick={() => handleDeleteClick(user.username)} className="text-[10px] font-bold uppercase bg-gray-800 hover:bg-red-600 hover:text-white text-red-500 p-1.5 rounded transition-colors" title="Xóa">
                                                                    <Icons.Trash size={14}/>
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
