/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, ProfileHeader } from '../types';
import { Plus, User, Trash2, Key, Download, Upload, Shield, AlertCircle, Loader2 } from 'lucide-react';

interface ProfilesPageProps {
  profiles: ProfileHeader[];
  onSelect: (id: string, password: string) => Promise<void>;
  onCreate: (name: string, password: string, avatar: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onImport: (file: File) => Promise<void>;
  onExport: (id: string, password: string) => Promise<void>;
}

const AVATARS = [
  '👤', '🧘', '🧠', '🌙', '🌊', '🌿', '✨', '🎭'
];

export default function ProfilesPage({ 
  profiles, 
  onSelect, 
  onCreate, 
  onDelete, 
  onImport, 
  onExport 
}: ProfilesPageProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [accessPassword, setAccessPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreate = async () => {
    if (newName.trim() && newPassword.length >= 4) {
      setLoading(true);
      try {
        await onCreate(newName.trim(), newPassword, selectedAvatar);
        setNewName('');
        setNewPassword('');
        setIsCreating(false);
      } catch (err) {
        setError('فشل في إنشاء الملف الشخصي');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSelect = async () => {
    if (selectedProfileId && accessPassword) {
      setLoading(true);
      setError(null);
      try {
        await onSelect(selectedProfileId, accessPassword);
      } catch (err) {
        setError('كلمة المرور غير صحيحة أو حدث خطأ في فك التشفير');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleExport = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const password = prompt('أدخل كلمة المرور لتصدير الخزنة المشفرة:');
    if (password) {
      try {
        await onExport(id, password);
      } catch (err) {
        alert('كلمة المرور خاطئة');
      }
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('هل أنت متأكد من حذف هذا الملف الشخصي وجميع بياناته المشفرة للأبد؟')) {
      await onDelete(id);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f5f2ed] flex items-center justify-center p-6 bg-[radial-gradient(circle_at_center,rgba(212,163,115,0.05)_0%,transparent_100%)]">
      <div className="max-w-4xl w-full space-y-12">
        <header className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3 text-[#d4a373]"
          >
            <Shield size={48} strokeWidth={1.5} />
            <h1 className="text-6xl font-serif">مرايتي</h1>
          </motion.div>
          <p className="text-xl text-[#f5f2ed]/60 font-serif italic">الخزنة النفسية المشفرة - وعيك في أمان</p>
          
          <div className="flex justify-center gap-4 pt-4">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-[#f5f2ed]/5 border border-[#d4a373]/20 rounded-full text-xs font-mono uppercase tracking-widest flex items-center gap-2 hover:bg-[#d4a373]/10 transition-colors"
            >
              <Upload size={14} />
              استيراد خزنة (.json)
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".json"
              onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])}
            />
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {profiles.map((profile) => (
            <motion.button
              key={profile.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedProfileId(profile.id)}
              className="group relative p-8 bg-[#f5f2ed]/5 border border-[#d4a373]/20 rounded-2xl text-right flex flex-col items-center gap-4 hover:border-[#d4a373] transition-all overflow-hidden"
            >
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => handleExport(e, profile.id)}
                  className="p-1.5 hover:text-[#d4a373] text-[#f5f2ed]/40"
                  title="تصدير الخزنة"
                >
                  <Download size={16} />
                </button>
                <button 
                  onClick={(e) => handleDelete(e, profile.id)}
                  className="p-1.5 hover:text-red-400 text-[#f5f2ed]/40"
                  title="حذف"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="w-20 h-20 rounded-full bg-[#d4a373]/10 flex items-center justify-center text-4xl group-hover:bg-[#d4a373]/20 transition-colors">
                {profile.avatar}
              </div>
              <div className="space-y-1 text-center">
                <span className="block text-2xl font-serif">{profile.name}</span>
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#f5f2ed]/40 uppercase tracking-widest font-mono">
                  <Key size={10} />
                  <span>محمي بالتشفير</span>
                </div>
              </div>
            </motion.button>
          ))}

          {!isCreating ? (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsCreating(true)}
              className="p-8 bg-transparent border-2 border-dashed border-[#d4a373]/20 rounded-2xl flex flex-col items-center justify-center gap-4 text-[#d4a373]/60 hover:text-[#d4a373] hover:border-[#d4a373] transition-all"
            >
              <Plus size={48} strokeWidth={1} />
              <span className="text-lg font-serif">إنشاء مستخدم جديد</span>
            </motion.button>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="col-span-1 sm:col-span-2 md:col-span-1 p-8 bg-[#f5f2ed]/5 border border-[#d4a373] rounded-3xl space-y-6"
            >
              <div className="flex justify-between items-center bg-black/20 p-2 rounded-xl">
                {AVATARS.map(a => (
                  <button 
                    key={a}
                    onClick={() => setSelectedAvatar(a)}
                    className={`text-2xl w-10 h-10 rounded-lg flex items-center justify-center transition-all ${selectedAvatar === a ? 'bg-[#d4a373] scale-110' : 'hover:bg-white/5 opacity-50'}`}
                  >
                    {a}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                <input 
                  autoFocus
                  type="text"
                  placeholder="اسم المستخدم..."
                  className="w-full bg-transparent border-b border-[#d4a373]/30 p-2 text-xl focus:outline-none focus:border-[#d4a373] transition-colors"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <input 
                  type="password"
                  placeholder="كلمة المرور (خزنتك)"
                  className="w-full bg-transparent border-b border-[#d4a373]/30 p-2 text-xl focus:outline-none focus:border-[#d4a373] transition-colors"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <p className="text-[10px] text-[#f5f2ed]/40 italic">هذه الكلمة ستحفظ بياناتك مشفرة محلياً. لا يمكن استعادتها إذا فقدتها.</p>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={handleCreate}
                  disabled={!newName.trim() || newPassword.length < 4 || loading}
                  className="flex-1 bg-[#d4a373] text-black py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#f5f2ed] transition-all disabled:opacity-50"
                >
                  {loading ? <Loader2 size={20} className="animate-spin" /> : 'إنشاء الخزنة'}
                </button>
                <button 
                  onClick={() => setIsCreating(false)}
                  className="px-6 py-4 text-[#f5f2ed]/40 hover:text-[#f5f2ed] font-medium"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Password Prompt Modal */}
      <AnimatePresence>
        {selectedProfileId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#0a0a0a]/90 backdrop-blur-xl flex items-center justify-center p-6 z-[100]"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-md w-full bg-[#1a1a1a] border border-[#d4a373]/30 rounded-[2rem] p-10 space-y-8 shadow-[0_0_50px_rgba(212,163,115,0.1)]"
            >
              <div className="text-center space-y-2">
                <div className="w-20 h-20 rounded-full bg-[#d4a373]/10 mx-auto flex items-center justify-center text-4xl mb-4">
                  {profiles.find(p => p.id === selectedProfileId)?.avatar}
                </div>
                <h3 className="text-3xl font-serif">{profiles.find(p => p.id === selectedProfileId)?.name}</h3>
                <p className="text-sm text-[#f5f2ed]/40">أدخل مفتاح الخزنة لفك التشفير</p>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <input 
                    autoFocus
                    type="password"
                    placeholder="كلمة المرور"
                    className="w-full bg-black/40 border border-[#d4a373]/20 rounded-xl p-4 text-center text-2xl tracking-[0.5em] focus:outline-none focus:border-[#d4a373] transition-all"
                    value={accessPassword}
                    onChange={(e) => setAccessPassword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSelect()}
                  />
                  <Key size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d4a373]/40" />
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-400 bg-red-400/5 p-3 rounded-lg text-sm justify-center">
                    <AlertCircle size={14} />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex gap-3">
                  <button 
                    onClick={handleSelect}
                    disabled={!accessPassword || loading}
                    className="flex-1 bg-[#d4a373] text-black py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#f5f2ed] transition-all disabled:opacity-50"
                  >
                    {loading ? <Loader2 size={20} className="animate-spin" /> : 'فتح الخزنة'}
                  </button>
                  <button 
                    onClick={() => {
                      setSelectedProfileId(null);
                      setAccessPassword('');
                      setError(null);
                    }}
                    className="px-6 py-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
