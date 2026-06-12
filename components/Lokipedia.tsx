
import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Save, Eye, Bold, Italic, List, Type } from 'lucide-react';

interface LokipediaProps {
  onBack: () => void;
  theme: any;
}

const Lokipedia: React.FC<LokipediaProps> = ({ onBack, theme }) => {
  const [activeTab, setActiveTab] = useState<'system' | 'prefix' | 'format'>('system');
  const [systemPrompt, setSystemPrompt] = useState(localStorage.getItem('aetheria_system_prompt') || '');
  const [chatPrefix, setChatPrefix] = useState(localStorage.getItem('aetheria_chat_prefix') || '');
  const [formatting, setFormatting] = useState(localStorage.getItem('aetheria_formatting') || '');
  const [isPreview, setIsPreview] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSave = () => {
    localStorage.setItem('aetheria_system_prompt', systemPrompt);
    localStorage.setItem('aetheria_chat_prefix', chatPrefix);
    localStorage.setItem('aetheria_formatting', formatting);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const insertText = (before: string, after: string = '') => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const text = textareaRef.current.value;
    const selectedText = text.substring(start, end);
    const newText = text.substring(0, start) + before + selectedText + after + text.substring(end);
    setFormatting(newText);
    
    // Reset focus and selection
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(start + before.length, end + before.length);
      }
    }, 0);
  };

  const renderPreview = (text: string) => {
    // Basic markdown-like rendering for preview
    let html = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/^\* (.*$)/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
      .replace(/\n/g, '<br />');
    
    return <div dangerouslySetInnerHTML={{ __html: html }} className="prose prose-sm max-w-none dark:prose-invert" />;
  };

  const tabs = [
    { id: 'system', label: 'Lời nhắc hệ thống' },
    { id: 'prefix', label: 'Tiền tố trò chuyện' },
    { id: 'format', label: 'Định dạng' },
  ];

  return (
    <div className="flex flex-col h-full animate-fadeIn overflow-hidden" style={{ backgroundColor: theme.BACKGROUND, color: theme.TEXT }}>
      {/* Header */}
      <div className="px-6 py-4 border-b flex items-center justify-between sticky top-0 z-20 backdrop-blur-md" style={{ borderColor: theme.BORDER, backgroundColor: `${theme.SURFACE}CC` }}>
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 rounded-full transition-all active:scale-90" style={{ backgroundColor: `${theme.PRIMARY}15`, color: theme.PRIMARY }}>
            <ChevronLeft size={20} />
          </button>
          <div>
            <h2 className="text-xl font-black tracking-tight uppercase">Quản lý Luật lệ</h2>
            <p className="text-[9px] font-black uppercase tracking-widest opacity-50">Cấu hình hành vi AI</p>
          </div>
        </div>
        <button 
          onClick={handleSave}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 shadow-sm ${isSaved ? 'bg-green-500 text-white' : ''}`}
          style={{ backgroundColor: isSaved ? undefined : theme.PRIMARY, color: isSaved ? undefined : theme.SURFACE }}
        >
          <Save size={14} />
          {isSaved ? 'Đã lưu' : 'LƯU'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex px-4 pt-4 gap-2 border-b overflow-x-auto no-scrollbar" style={{ borderColor: theme.BORDER }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as any);
              setIsPreview(false);
            }}
            className={`px-6 py-3 text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border-b-4 ${activeTab === tab.id ? '' : 'border-transparent opacity-40'}`}
            style={{ 
              borderBottomColor: activeTab === tab.id ? theme.PRIMARY : 'transparent',
              color: activeTab === tab.id ? theme.PRIMARY : theme.TEXT
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-2xl mx-auto space-y-6">
          {activeTab === 'system' && (
            <div className="animate-fadeIn">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 block opacity-50">Lời nhắc hệ thống (System Prompt)</label>
              <textarea 
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Nhập lời nhắc hệ thống để định hình tính cách và quy tắc chung cho AI..."
                className="w-full h-64 p-5 rounded-3xl text-sm font-medium leading-relaxed outline-none transition-all focus:ring-2 border-2"
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT, borderColor: theme.BORDER, ringColor: theme.PRIMARY }}
              />
              <p className="mt-3 text-[9px] font-bold opacity-40 leading-relaxed uppercase tracking-widest">
                * Lời nhắc này sẽ được gửi kèm trong mọi cuộc hội thoại để AI luôn tuân thủ vai diễn.
              </p>
            </div>
          )}

          {activeTab === 'prefix' && (
            <div className="animate-fadeIn">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 block opacity-50">Tiền tố trò chuyện (Chat Prefix)</label>
              <input 
                type="text"
                value={chatPrefix}
                onChange={(e) => setChatPrefix(e.target.value)}
                placeholder="Ví dụ: [Hành động], (Suy nghĩ)..."
                className="w-full p-4 rounded-2xl text-sm font-medium outline-none transition-all focus:ring-2 border-2 mb-4"
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT, borderColor: theme.BORDER, ringColor: theme.PRIMARY }}
              />
              <label className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 block opacity-50">Mô tả chi tiết</label>
              <textarea 
                placeholder="Mô tả cách AI nên sử dụng tiền tố này..."
                className="w-full h-40 p-5 rounded-3xl text-sm font-medium leading-relaxed outline-none transition-all focus:ring-2 border-2"
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT, borderColor: theme.BORDER, ringColor: theme.PRIMARY }}
              />
            </div>
          )}

          {activeTab === 'format' && (
            <div className="animate-fadeIn space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex gap-2">
                  <button 
                    onClick={() => insertText('**', '**')}
                    className="p-2 rounded-lg hover:bg-opacity-10 transition-all"
                    style={{ backgroundColor: `${theme.PRIMARY}20`, color: theme.PRIMARY }}
                    title="In đậm"
                  >
                    <Bold size={18} />
                  </button>
                  <button 
                    onClick={() => insertText('*', '*')}
                    className="p-2 rounded-lg hover:bg-opacity-10 transition-all"
                    style={{ backgroundColor: `${theme.PRIMARY}20`, color: theme.PRIMARY }}
                    title="In nghiêng"
                  >
                    <Italic size={18} />
                  </button>
                  <button 
                    onClick={() => insertText('* ')}
                    className="p-2 rounded-lg hover:bg-opacity-10 transition-all"
                    style={{ backgroundColor: `${theme.PRIMARY}20`, color: theme.PRIMARY }}
                    title="Danh sách"
                  >
                    <List size={18} />
                  </button>
                </div>
                <button 
                  onClick={() => setIsPreview(!isPreview)}
                  className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all"
                  style={{ backgroundColor: isPreview ? theme.PRIMARY : `${theme.PRIMARY}15`, color: isPreview ? theme.SURFACE : theme.PRIMARY }}
                >
                  <Eye size={14} />
                  {isPreview ? 'Chỉnh sửa' : 'Preview'}
                </button>
              </div>

              {isPreview ? (
                <div 
                  className="w-full min-h-[300px] p-6 rounded-3xl border-2 overflow-y-auto"
                  style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}
                >
                  {formatting ? renderPreview(formatting) : <span className="opacity-30 italic text-sm">Chưa có nội dung xem trước...</span>}
                </div>
              ) : (
                <textarea 
                  ref={textareaRef}
                  value={formatting}
                  onChange={(e) => setFormatting(e.target.value)}
                  placeholder="Thiết lập định dạng văn bản cho câu trả lời của AI... (Hỗ trợ Markdown cơ bản)"
                  className="w-full h-[400px] p-6 rounded-3xl text-sm font-mono leading-relaxed outline-none transition-all focus:ring-2 border-2"
                  style={{ backgroundColor: theme.SURFACE, color: theme.TEXT, borderColor: theme.BORDER, ringColor: theme.PRIMARY }}
                />
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default Lokipedia;
