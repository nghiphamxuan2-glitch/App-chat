import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';

const Login: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, register, signInAsGuest } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const getFriendlyErrorMessage = (error: any): string => {
    const errorString = error?.message || String(error);
    if (errorString.includes('auth/network-request-failed') || errorString.includes('network-request-failed')) {
      return 'Kết nối mạng tới Firebase thất bại. Vui lòng kiểm tra Internet, tắt chặn quảng cáo (Adblock), hoặc chọn "Tiếp tục với tư cách Khách" bên dưới để trải nghiệm không cần đăng nhập!';
    }
    if (errorString.includes('auth/invalid-credential') || errorString.includes('auth/wrong-password') || errorString.includes('auth/user-not-found')) {
      return 'Tên đăng nhập hoặc mật khẩu không chính xác.';
    }
    if (errorString.includes('auth/email-already-in-use')) {
      return 'Tên người dùng này đã tồn tại trong hệ thống.';
    }
    if (errorString.includes('auth/weak-password')) {
      return 'Mật khẩu phải từ 6 ký tự trở lên.';
    }
    return errorString || 'Đã có lỗi xảy ra. Vui lòng thử lại!';
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    const email = `${username}@aetheria.app`;
    try {
      if (isRegistering) {
        await register(email, password);
        toast.success('Tạo tài khoản thành công!');
      } else {
        await signInWithEmail(email, password);
        toast.success('Đăng nhập thành công!');
      }
    } catch (error: any) {
      toast.error(getFriendlyErrorMessage(error));
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      toast.success('Đăng nhập bằng Google thành công!');
    } catch (error: any) {
      toast.error(getFriendlyErrorMessage(error));
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 font-['Quicksand']" style={{ backgroundColor: '#FFF9E3' }}>
      <div className="flex flex-col items-center text-center max-w-md w-full p-10 rounded-[40px] shadow-xl animate-fadeIn bg-white">
        {/* Duckling Icon */}
        <div className="w-28 h-28 rounded-full flex items-center justify-center mb-6 shadow-sm border-2" style={{ backgroundColor: '#FFF4CC', borderColor: '#FFE082' }}>
          <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C10.3431 2 9 3.34315 9 5C9 6.65685 10.3431 8 12 8C13.6569 8 15 6.65685 15 5C15 3.34315 13.6569 2 12 2Z" fill="#FFD54F" />
            <path d="M12 8C8.68629 8 6 10.6863 6 14C6 17.3137 8.68629 20 12 20C15.3137 20 18 17.3137 18 14C18 10.6863 15.3137 8 12 8Z" fill="#FFD54F" />
            <path d="M14 4.5C14 4.22386 14.2239 4 14.5 4C14.7761 4 15 4.22386 15 4.5C15 4.77614 14.7761 5 14.5 5C14.2239 5 14 4.77614 14 4.5Z" fill="black" />
            <path d="M15 12C15 12 16 11 17 11C18 11 19 12 19 12L18 13C18 13 17 12 16 12C15 12 15 13 15 13L15 12Z" fill="#FF8A65" />
            <circle cx="11" cy="4.5" r="0.5" fill="black" />
            <path d="M7 13C6 13 5 14 5 15C5 16 6 17 7 17" stroke="#FFD54F" strokeWidth="2" strokeLinecap="round" />
            <path d="M17 13C18 13 19 14 19 15C19 16 18 17 17 17" stroke="#FFD54F" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        
        <h1 className="text-4xl font-black mb-1 tracking-tighter text-gray-800">Aetheria</h1>
        <p className="text-xs font-bold opacity-40 mb-8 uppercase tracking-[0.2em]">Thế giới AI của bạn</p>

        {/* Register/Login Section */}
        <form onSubmit={handleEmailAuth} className="w-full space-y-4 mb-6">
          <div className="space-y-3">
            <input 
              type="text" 
              placeholder="Tên tài khoản (Username)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-4 rounded-2xl bg-white border-2 border-gray-100 outline-none focus:border-[#FFD54F] transition-all text-sm font-bold"
            />
            <input 
              type="password" 
              placeholder="Mật khẩu (Password)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 rounded-2xl bg-white border-2 border-gray-100 outline-none focus:border-[#FFD54F] transition-all text-sm font-bold"
            />
          </div>
          
          <button 
            type="submit"
            className="w-full py-4 rounded-full font-black text-sm uppercase tracking-widest shadow-md transition-all active:scale-95 active:shadow-inner bg-[#FFD54F] text-black hover:bg-[#FFCA28]"
          >
            {isRegistering ? 'TẠO TÀI KHOẢN' : 'ĐĂNG NHẬP'}
          </button>

          <button 
            type="button"
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity"
          >
            {isRegistering ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký ngay'}
          </button>
        </form>

        <div className="flex items-center w-full gap-4 mb-6">
          <div className="h-px flex-1 bg-gray-100"></div>
          <span className="text-[10px] font-black uppercase tracking-widest opacity-20">HOẶC</span>
          <div className="h-px flex-1 bg-gray-100"></div>
        </div>

        <button 
          onClick={handleGoogleSignIn}
          className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest border-2 border-gray-100 transition-all active:scale-95 active:bg-gray-50 flex items-center justify-center gap-3 mb-4"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Google
        </button>

        <button 
          onClick={signInAsGuest}
          className="text-xs font-bold text-gray-400 underline hover:text-gray-600 transition-colors"
        >
          Tiếp tục với tư cách Khách (Không cần đăng nhập)
        </button>
      </div>
    </div>
  );
};

export default Login;
