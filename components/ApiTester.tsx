import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ChevronLeft, Activity, Send } from 'lucide-react';

interface ApiTesterProps {
  onBack: () => void;
  theme: any;
}

const ApiTester: React.FC<ApiTesterProps> = ({ onBack, theme }) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Hàm JavaScript theo yêu cầu của người dùng (Sử dụng SDK @google/genai)
  const handleTestConnection = async () => {
    // 1. Lấy mã API từ ô nhập liệu
    const inputElement = document.getElementById('api-input') as HTMLInputElement;
    const userApiKey = inputElement?.value?.trim();

    if (!userApiKey) {
        alert("Bạn chưa nhập API Key!");
        return;
    }

    setStatus('loading');
    setError('');
    setResult('');

    try {
        // 2. Gán Key cho Google AI (Sử dụng SDK @google/genai)
        const ai = new GoogleGenAI({ apiKey: userApiKey });

        // 3. Kiểm tra kết nối với model gemini-3.5-flash
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: "Xin chào, bạn có hoạt động không?",
        });

        if (response.text) {
            console.log("Kết nối thành công!");
            setResult(response.text);
            setStatus('success');
            alert("Đã kết nối thành công với Gemini 3.5 Flash!");
        } else {
            throw new Error("Không nhận được phản hồi từ AI.");
        }
    } catch (error: any) {
        console.error("Lỗi kết nối:", error);
        
        // Xử lý lỗi cụ thể
        let errorMessage = "Lỗi: API Key không đúng hoặc không có quyền truy cập.";
        if (error.message?.includes("401") || error.message?.includes("403")) {
            errorMessage = "Lỗi: API Key không hợp lệ hoặc không có quyền truy cập model này.";
        } else if (error.message?.includes("404")) {
            errorMessage = "Lỗi: Model 'gemini-3.5-flash' không tìm thấy. Vui lòng kiểm tra lại tên model.";
        }
        
        setError(errorMessage);
        setStatus('error');
        alert(errorMessage);
    }
  };

  return (
    <div className="flex flex-col h-full p-6 animate-fadeIn overflow-y-auto custom-scrollbar" style={{ color: theme.TEXT }}>
      <button onClick={onBack} className="mb-6 text-sm font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: theme.PRIMARY }}>
        <ChevronLeft size={20} />
        Quay lại
      </button>
      
      <h1 className="text-4xl font-black mb-4 tracking-tighter" style={{ color: theme.TEXT }}>Kiểm tra API</h1>
      <p className="text-sm opacity-70 mb-8 font-medium leading-relaxed">
        Trang này cho phép bạn kiểm tra trực tiếp API Key của mình bằng cách sử dụng hàm JavaScript tùy chỉnh.
      </p>

      <div className="space-y-6 max-w-md">
        <div className="card-custom border-2 p-6 rounded-3xl transition-all" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
          <label htmlFor="api-input" className="text-xs font-black uppercase tracking-[0.2em] block mb-4" style={{ color: theme.TEXT_MUTED }}>
            Nhập API Key của bạn
          </label>
          
          <div className="space-y-4">
            <input 
              id="api-input" 
              type="password" 
              placeholder="Dán API Key vào đây..."
              className="w-full px-4 py-4 rounded-2xl text-sm font-medium transition-all focus:ring-2 outline-none border-2"
              style={{ backgroundColor: theme.SURFACE, color: theme.TEXT, borderColor: theme.BORDER }}
            />

            <button 
              onClick={handleTestConnection}
              disabled={status === 'loading'}
              className="w-full py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-lg active:scale-95"
              style={{ 
                backgroundColor: theme.PRIMARY, 
                color: theme.SURFACE,
                opacity: status === 'loading' ? 0.7 : 1
              }}
            >
              {status === 'loading' ? (
                <Activity className="animate-spin" size={18} />
              ) : (
                <Send size={18} />
              )}
              {status === 'loading' ? 'Đang kiểm tra...' : 'Gửi câu chào thử nghiệm'}
            </button>
          </div>
        </div>

        {status === 'success' && (
          <div className="p-6 rounded-3xl border-2 animate-bounceIn" style={{ backgroundColor: '#10b98115', borderColor: '#10b98140' }}>
            <h3 className="text-sm font-black uppercase tracking-widest text-green-600 mb-2">✅ Kết nối thành công!</h3>
            <p className="text-sm font-medium text-green-700 italic">" {result} "</p>
          </div>
        )}

        {status === 'error' && (
          <div className="p-6 rounded-3xl border-2 animate-shake" style={{ backgroundColor: '#ef444415', borderColor: '#ef444440' }}>
            <h3 className="text-sm font-black uppercase tracking-widest text-red-600 mb-2">❌ Lỗi kết nối</h3>
            <p className="text-xs font-medium text-red-700 leading-relaxed">{error}</p>
          </div>
        )}

        <div className="p-6 rounded-3xl border-2 opacity-60" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-3" style={{ color: theme.TEXT_MUTED }}>Giải thích mã nguồn (SDK):</h3>
          <pre className="text-[9px] font-mono leading-relaxed overflow-x-auto p-3 rounded-xl bg-black/5 dark:bg-white/5">
{`// 1. Lấy mã API từ ô nhập liệu
const userApiKey = document.getElementById('api-input').value;

// 2. Gán Key cho Google AI
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: userApiKey });

// 3. Kiểm tra kết nối
const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: "Xin chào, bạn có hoạt động không?",
});`}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default ApiTester;
