import React, { useState, useEffect } from 'react';
import { testConnection } from '../geminiService';
import { useAuth } from './AuthContext';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Globe, Cpu, Key, Save, Activity, Download, ChevronLeft } from 'lucide-react';

interface SettingsProps {
  uiScale: number;
  setUiScale: (scale: number) => void;
  zoom: number;
  setZoom: (zoom: number) => void;
  aiModel: string;
  setAiModel: (model: string) => void;
  onBack: () => void;
  onNavigate: (page: string) => void;
  theme: any;
}

const Settings: React.FC<SettingsProps> = ({ uiScale, setUiScale, zoom, setZoom, aiModel, setAiModel, onBack, onNavigate, theme }) => {
  const { user } = useAuth();
  const initialValue = Math.round(((uiScale - 0.5) * 99) + 1);
  const [tempValue, setTempValue] = useState(initialValue);
  const [tempZoom, setTempZoom] = useState(zoom);
  const [tempModel, setTempModel] = useState(aiModel);
  const [isSaved, setIsSaved] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [totalTokens, setTotalTokens] = useState(0);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ status: 'none' | 'success' | 'error', message: string }>({ status: 'none', message: '' });
  const [isDownloading, setIsDownloading] = useState(false);

  // Custom API Config State
  const [baseUrl, setBaseUrl] = useState(localStorage.getItem('aetheria_custom_base_url') || '');
  const [customModelName, setCustomModelName] = useState(localStorage.getItem('aetheria_custom_model_name') || '');
  const [customApiKey, setCustomApiKey] = useState(localStorage.getItem('aetheria_custom_api_key') || '');

  useEffect(() => {
    const checkKey = async () => {
      if ((window as any).aistudio?.hasSelectedApiKey) {
        const result = await (window as any).aistudio.hasSelectedApiKey();
        setHasKey(result);
      }
    };
    checkKey();
    
    // Load token usage
    try {
      const tokens = parseInt(localStorage.getItem('aetheria_total_tokens') || '0');
      setTotalTokens(tokens);
    } catch (e) {}

    const handleTokenUpdate = (e: CustomEvent) => {
      setTotalTokens(e.detail);
    };
    window.addEventListener('aetheria_token_update', handleTokenUpdate as EventListener);
    return () => window.removeEventListener('aetheria_token_update', handleTokenUpdate as EventListener);
  }, []);

  const handleSelectKey = async () => {
    if ((window as any).aistudio?.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
      setTimeout(async () => {
        const result = await (window as any).aistudio.hasSelectedApiKey();
        setHasKey(result);
      }, 1000);
    } else {
      alert("Tính năng chọn API Key không khả dụng trong môi trường này.");
    }
  };

  const handleSave = async () => {
    const newScale = 0.5 + (tempValue - 1) * (1.0 / 99);
    setUiScale(newScale);
    setZoom(tempZoom);
    setAiModel(tempModel);
    localStorage.setItem('aetheria_ai_model', tempModel);
    
    // Save custom API config
    localStorage.setItem('aetheria_custom_base_url', baseUrl);
    localStorage.setItem('aetheria_custom_model_name', customModelName);
    localStorage.setItem('aetheria_custom_api_key', customApiKey);
    
    setIsSaved(true);
    
    // Auto test connection when saving
    setIsTesting(true);
    setTestResult({ status: 'none', message: '' });
    const result = await testConnection(customModelName || tempModel, baseUrl, customApiKey);
    setTestResult({ status: result.success ? 'success' : 'error', message: result.message });
    setIsTesting(false);
    
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult({ status: 'none', message: '' });
    const result = await testConnection(customModelName || tempModel, baseUrl, customApiKey);
    setTestResult({ status: result.success ? 'success' : 'error', message: result.message });
    setIsTesting(false);
    
    // Update token count after test
    try {
      const tokens = parseInt(localStorage.getItem('aetheria_total_tokens') || '0');
      setTotalTokens(tokens);
    } catch (e) {}
  };

  const handleDownloadSource = async () => {
    try {
      setIsDownloading(true);
      const zip = new JSZip();
      
      // Import all files in the project using Vite's import.meta.glob
      const files = import.meta.glob([
        '../**/*', 
        '!../node_modules/**', 
        '!../dist/**', 
        '!../.git/**'
      ], { query: '?raw', import: 'default' });
      
      for (const path in files) {
        // path looks like "../App.tsx" or "../components/Settings.tsx"
        const content = await files[path]() as string;
        // Remove the leading "../" to get the correct relative path for the zip
        const zipPath = path.replace(/^\.\.\//, '');
        zip.file(zipPath, content);
      }
      
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, 'aetheria-ai-source-code.zip');
      alert('Đã tải source code thành công! Bạn có thể giải nén và up lên GitHub.');
    } catch (error) {
      console.error('Lỗi khi tải source code:', error);
      alert('Có lỗi xảy ra khi tải source code. Vui lòng thử lại.');
    } finally {
      setIsDownloading(false);
    }
  };

  const models = [
    { 
      id: 'gemini-3.5-flash', 
      name: 'Gemini 3.5 Flash', 
      badge: 'Mới & Khuyên dùng',
      desc: 'Phiên bản 3.5 Flash cực nhanh, thông minh và hoạt động ổn định nhất.',
      context: '1M Tokens',
      speed: 'Rất nhanh',
      cost: 'Cực thấp'
    },
    { 
      id: 'gemini-3.1-flash-lite', 
      name: 'Gemini 3.1 Flash Lite', 
      badge: 'Tiết kiệm',
      desc: 'Phản hồi cực nhanh cho các cuộc hội thoại đơn giản, tiết kiệm quota.',
      context: '1M Tokens',
      speed: 'Siêu nhanh',
      cost: 'Thấp'
    },
    { 
      id: 'gemini-3.1-pro-preview', 
      name: 'Gemini 3.1 Pro', 
      badge: 'Thông minh nhất',
      desc: 'Xử lý cốt truyện phức tạp, suy luận sâu rộng, chất lượng văn phong đỉnh cao.',
      context: '2M Tokens',
      speed: 'Trung bình',
      cost: 'Cao'
    },
    { 
      id: 'deepseek-chat', 
      name: 'DeepSeek Chat (V3 / R1)', 
      badge: 'Bên thứ ba',
      desc: 'Mô hình lập luận và trò chuyện cực rẻ và tối ưu từ DeepSeek (cần API Key).',
      context: '128K Tokens',
      speed: 'Nhanh',
      cost: 'Cực thấp'
    },
    { 
      id: 'grok-beta', 
      name: 'xAI Grok Beta', 
      badge: 'Bên thứ ba',
      desc: 'Cực kỳ thông minh, dí dỏm và độc đáo từ xAI của Elon Musk (cần API Key).',
      context: '128K Tokens',
      speed: 'Rất nhanh',
      cost: 'Trung bình'
    }
  ];

  return (
    <div className="flex flex-col h-full p-6 animate-fadeIn overflow-y-auto custom-scrollbar" style={{ color: theme.TEXT }}>
      <button onClick={onBack} className="mb-6 text-sm font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: theme.PRIMARY }}>
        <ChevronLeft size={20} />
        Quay lại
      </button>
      
      <h1 className="text-4xl font-black mb-10 tracking-tighter" style={{ color: theme.TEXT }}>Cài đặt</h1>
      
      <div className="space-y-8 max-w-md pb-20">
        {/* API Configuration Form */}
        <div className="card-custom border-2 transition-all" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
          <label className="text-xs font-black uppercase tracking-[0.2em] block mb-6" style={{ color: theme.TEXT_MUTED }}>
            Cấu hình API (Nâng cao)
          </label>
          
          <div className="space-y-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-40">
                <Globe size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Base URL (e.g. https://api.openai.com/v1)"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl text-sm font-medium transition-all focus:ring-2 outline-none"
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT, borderColor: theme.BORDER }}
              />
            </div>

            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-40">
                <Cpu size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Model Name (e.g. gpt-4o)"
                value={customModelName}
                onChange={(e) => setCustomModelName(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl text-sm font-medium transition-all focus:ring-2 outline-none"
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT, borderColor: theme.BORDER }}
              />
            </div>

            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-40">
                <Key size={18} />
              </div>
              <input 
                type="password" 
                placeholder="API Key (Optional)"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl text-sm font-medium transition-all focus:ring-2 outline-none"
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT, borderColor: theme.BORDER }}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button 
                onClick={handleTestConnection}
                disabled={isTesting}
                className="flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                style={{ backgroundColor: `${theme.PRIMARY}15`, color: theme.PRIMARY }}
              >
                {isTesting ? <Activity className="animate-spin" size={14} /> : <Activity size={14} />}
                Kiểm tra kết nối
              </button>
              <button 
                onClick={handleSave}
                className="flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                style={{ backgroundColor: theme.PRIMARY, color: theme.SURFACE }}
              >
                <Save size={14} />
                Lưu cấu hình
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-dashed" style={{ borderColor: theme.BORDER }}>
              <button 
                onClick={() => onNavigate('api-test')}
                className="w-full py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                style={{ backgroundColor: `${theme.ACCENT}15`, color: theme.ACCENT }}
              >
                <Activity size={14} />
                Mở trang kiểm tra API tùy chỉnh
              </button>
            </div>

            {testResult.status !== 'none' && (
              <div className={`p-3 rounded-xl text-[10px] font-bold border ${testResult.status === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-600' : 'bg-red-500/10 border-red-500/20 text-red-600'}`}>
                {testResult.status === 'success' ? '✅ Kết nối thành công' : `❌ ${testResult.message}`}
              </div>
            )}
          </div>
        </div>

        {/* UI Scale Section */}
        <div className="card-custom border-2 transition-all" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
          <div className="flex justify-between items-center mb-6">
            <label className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: theme.TEXT_MUTED }}>
              Kích cỡ UI tổng thể
            </label>
            <span className="text-2xl font-black" style={{ color: theme.PRIMARY }}>{tempValue}</span>
          </div>
          
          <input 
            type="range" 
            min="1" 
            max="100" 
            step="1" 
            value={tempValue} 
            onChange={(e) => {
              setTempValue(parseInt(e.target.value) || 1);
              setIsSaved(false);
            }}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer mb-6"
            style={{ 
              background: `linear-gradient(to right, ${theme.PRIMARY} ${tempValue}%, ${theme.BORDER} ${tempValue}%)` 
            }}
          />
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 leading-relaxed">
            * Kích cỡ UI ảnh hưởng đến tất cả các thành phần. Giá trị 50 là mặc định.
          </p>
        </div>

        {/* Zoom Section */}
        <div className="card-custom border-2 transition-all" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
          <div className="flex justify-between items-center mb-6">
            <label className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: theme.TEXT_MUTED }}>
              Chỉ hiển thị quy tắc (Thu phóng)
            </label>
            <span className="text-2xl font-black" style={{ color: theme.PRIMARY }}>{tempZoom}%</span>
          </div>
          
          <input 
            type="range" 
            min="50" 
            max="100" 
            step="1" 
            value={tempZoom} 
            onChange={(e) => {
              setTempZoom(parseInt(e.target.value) || 100);
              setIsSaved(false);
            }}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer mb-6"
            style={{ 
              background: `linear-gradient(to right, ${theme.PRIMARY} ${((tempZoom - 50) / 50) * 100}%, ${theme.BORDER} ${((tempZoom - 50) / 50) * 100}%)` 
            }}
          />
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 leading-relaxed">
            * Thu nhỏ toàn bộ nội dung trang web. Mặc định là 100%.
          </p>
        </div>

        {/* AI Model Section */}
        <div className="card-custom border-2 transition-all" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
          <div className="flex justify-between items-center mb-6">
            <label className="text-xs font-black uppercase tracking-[0.2em]" style={{ color: theme.TEXT_MUTED }}>
              Lựa chọn AI Model
            </label>
            <div className="text-[10px] font-bold px-3 py-1 rounded-full border" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.PRIMARY }}>
              Đã dùng: {totalTokens.toLocaleString()} tokens
            </div>
          </div>
          
          <div className="space-y-3">
            {models.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setTempModel(m.id);
                  setIsSaved(false);
                  
                  // Auto-populate relevant fields for deepseek or grok if selected
                  if (m.id === 'deepseek-chat') {
                    setBaseUrl('https://api.deepseek.com/v1');
                    setCustomModelName('deepseek-chat');
                  } else if (m.id === 'grok-beta') {
                    setBaseUrl('https://api.x.ai/v1');
                    setCustomModelName('grok-beta');
                  } else if (m.id.startsWith('gemini-')) {
                    // Reset custom credentials for standard Gemini
                    setBaseUrl('');
                    setCustomModelName('');
                  }
                }}
                className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${tempModel === m.id ? 'ring-2' : ''}`}
                style={{ 
                  backgroundColor: theme.SURFACE, 
                  borderColor: tempModel === m.id ? theme.PRIMARY : theme.BORDER,
                  ringColor: theme.PRIMARY
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-black" style={{ color: theme.TEXT }}>{m.name}</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider whitespace-nowrap" style={{ backgroundColor: theme.PRIMARY + '20', color: theme.PRIMARY }}>
                      {m.badge}
                    </span>
                  </div>
                  {tempModel === m.id && <span className="text-sm shrink-0">✅</span>}
                </div>
                <p className="text-[10px] font-medium opacity-70 leading-relaxed mb-3 break-words" style={{ color: theme.TEXT_MUTED }}>{m.desc}</p>
                
                <div className="flex flex-wrap gap-2 sm:gap-4 text-[9px] font-bold uppercase tracking-widest opacity-60">
                  <div className="flex items-center gap-1 whitespace-nowrap">
                    <span style={{ color: theme.PRIMARY }}>Context:</span> {m.context}
                  </div>
                  <div className="flex items-center gap-1 whitespace-nowrap">
                    <span style={{ color: theme.PRIMARY }}>Tốc độ:</span> {m.speed}
                  </div>
                  <div className="flex items-center gap-1 whitespace-nowrap">
                    <span style={{ color: theme.PRIMARY }}>Token:</span> {m.cost}
                  </div>
                </div>
              </button>
            ))}
          </div>
          
          <div className="mt-6 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 break-words">
            <p className="text-[10px] font-bold text-yellow-600 dark:text-yellow-400 leading-relaxed mb-3 break-words">
              LƯU Ý: Mỗi model có giới hạn lượt dùng miễn phí riêng. Việc thay đổi model sẽ có tác dụng ngay lập tức cho các tin nhắn tiếp theo. Nếu gặp lỗi "Quota Exceeded" (Hết lượt), hãy thử chuyển sang model khác.
            </p>
            <div className="text-[10px] font-bold text-yellow-700 dark:text-yellow-300 leading-relaxed bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20 break-words">
              <div className="flex items-center gap-1 mb-1 flex-wrap">
                <span className="text-xs shrink-0">⏰</span> <span>Thời gian Reset Quota (Làm mới lượt dùng):</span>
              </div>
              <ul className="list-disc pl-5 mt-1 opacity-90 space-y-1">
                <li className="break-words"><span className="opacity-70">Quá tải tạm thời:</span> Reset sau 1 phút.</li>
                <li className="break-words"><span className="opacity-70">Hết lượt trong ngày:</span> Reset vào 14:00 chiều mỗi ngày (Giờ VN).</li>
              </ul>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button 
              onClick={handleTestConnection}
              disabled={isTesting}
              className="flex-1 py-4 rounded-[15px] text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 active:scale-95 hover:opacity-80"
              style={{ backgroundColor: `${theme.PRIMARY}20`, color: theme.PRIMARY }}
            >
              {isTesting ? (
                <span className="animate-spin">⏳</span>
              ) : testResult.status === 'success' ? (
                <span className="text-green-500">✅ Kết nối OK</span>
              ) : testResult.status === 'error' ? (
                <span className="text-red-500">❌ Lỗi kết nối</span>
              ) : (
                "Kiểm tra kết nối"
              )}
            </button>
          </div>
        </div>

        {/* API Key Section (Legacy) */}
        <div className="card-custom border-2 transition-all" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
          <label className="text-xs font-black uppercase tracking-[0.2em] block mb-6" style={{ color: theme.TEXT_MUTED }}>
            API Key Cá Nhân
          </label>
          
          <div className="p-4 rounded-xl border" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-2 h-2 rounded-full ${hasKey ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-xs font-bold" style={{ color: theme.TEXT }}>
                {hasKey ? 'Đã kết nối API Key' : 'Chưa có API Key riêng'}
              </span>
            </div>
            <p className="text-[10px] mb-4 opacity-80 leading-relaxed" style={{ color: theme.TEXT_MUTED }}>
              Nếu bạn gặp lỗi "Hết lượt sử dụng" (Quota Exceeded), bạn có thể sử dụng API Key của riêng mình từ Google Cloud để tiếp tục trò chuyện không giới hạn.
            </p>
            <button 
              onClick={handleSelectKey}
              className="w-full py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all"
              style={{ backgroundColor: theme.PRIMARY, color: theme.SURFACE }}
            >
              {hasKey ? 'Đổi API Key Khác' : 'Nhập API Key Của Bạn'}
            </button>
          </div>
        </div>

        {/* Save Button */}
        <button 
          onClick={handleSave}
          className={`w-full py-5 rounded-[15px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 hover:opacity-90 ${isSaved ? 'bg-green-500' : ''}`}
          style={{ 
            backgroundColor: isSaved ? undefined : theme.PRIMARY, 
            color: isSaved ? 'white' : theme.SURFACE 
          }}
        >
          {isSaved ? 'Đã lưu thành công!' : 'Lưu tất cả thay đổi'}
        </button>

        {/* Source Code Download */}
        <div className="card-custom border-2 transition-all" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
          <label className="text-xs font-black uppercase tracking-[0.2em] block mb-6" style={{ color: theme.TEXT_MUTED }}>
            Nhà phát triển
          </label>
          <button 
            onClick={handleDownloadSource}
            disabled={isDownloading}
            className="w-full py-4 rounded-[15px] font-black uppercase tracking-widest transition-all border-2 flex items-center justify-center gap-3 active:scale-95 hover:bg-opacity-10"
            style={{ 
              borderColor: theme.PRIMARY, 
              color: theme.PRIMARY,
              backgroundColor: isDownloading ? `${theme.PRIMARY}10` : 'transparent'
            }}
          >
            {isDownloading ? (
              <Activity className="animate-spin" size={20} />
            ) : (
              <Download size={20} />
            )}
            {isDownloading ? 'Đang nén file...' : 'Tải Source Code'}
          </button>
          <p className="text-[10px] mt-4 opacity-60 font-bold uppercase tracking-widest text-center">
            Tải toàn bộ mã nguồn (.zip) để tự triển khai
          </p>
        </div>

        <div className="mt-12 text-center flex flex-col items-center gap-2 pb-8">
          <span className="text-[10px] font-black uppercase tracking-widest opacity-50">Bản quyền Server thuộc về</span>
          <span className="px-4 py-1.5 rounded-full border text-[10px] font-black tracking-widest bg-opacity-10" style={{ borderColor: theme.PRIMARY, color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}>
            👑 Aetheria
          </span>
          <p className="text-[10px] opacity-30 font-bold uppercase tracking-widest mt-2">Aetheria AI v1.0.0</p>
        </div>
      </div>

      <style>{`
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 24px;
          width: 24px;
          border-radius: 50%;
          background: white;
          border: 4px solid ${theme.PRIMARY};
          cursor: pointer;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
          margin-top: -8px;
        }
        input[type=range]::-webkit-slider-runnable-track {
          width: 100%;
          height: 8px;
          cursor: pointer;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
};

export default Settings;
