import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Wrench, Mail, Key, X, Loader2 } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

export const AdminLoginModal: React.FC = () => {
  const { openAdminLogin, setOpenAdminLogin, loginAdmin } = usePortfolio();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!openAdminLogin) return null;

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (busy) return;
    playClickSound();
    setError('');
    setBusy(true);
    try {
      await loginAdmin(email, password);
      setOpenAdminLogin(false);
      setEmail('');
      setPassword('');
    } catch (err: any) {
      const code = err?.code || '';
      if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
        setError('账号或密码不正确。');
      } else if (code.includes('too-many-requests')) {
        setError('尝试次数过多，稍后再试。');
      } else {
        setError(err?.message === '该账号没有管理权限' ? err.message : '登录失败，请稍后再试。');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white max-w-md w-full p-6 sm:p-8 rounded-2xl border border-[#E5E5E0] shadow-2xl relative animate-scale-up">
        {/* Close Button */}
        <button
          onClick={() => {
            playClickSound();
            setOpenAdminLogin(false);
          }}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-[#111111] hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-[#8ACE00] rounded-xl flex items-center justify-center text-[#111111]">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#111111]">系统管理模式</h3>
            <p className="text-xs text-gray-500 font-mono">SYSTEM CONFIGURATION</p>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-6 font-sans leading-relaxed">
          用管理员账号登录，开启卡片直编、图文更新与数据管理功能。
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1.5">
              管理员邮箱 EMAIL
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="you@example.com"
                className="w-full pl-9 pr-4 py-2.5 bg-[#F5F5F0] border border-[#E5E5E0] focus:border-[#8ACE00] focus:bg-white rounded-lg text-sm text-[#111111] font-mono outline-hidden transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-gray-700 uppercase mb-1.5">
              密码 PASSWORD
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="请输入密码"
                className="w-full pl-9 pr-4 py-2.5 bg-[#F5F5F0] border border-[#E5E5E0] focus:border-[#8ACE00] focus:bg-white rounded-lg text-sm text-[#111111] font-mono outline-hidden transition-all"
              />
            </div>
            {error && (
              <p className="text-xs text-red-500 font-mono mt-1.5">
                {error}
              </p>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={busy || !email || !password}
              className="w-full py-3 bg-[#111111] hover:bg-[#222222] disabled:opacity-40 disabled:cursor-not-allowed text-white font-mono font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{busy ? '验证中' : '登录进入'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
