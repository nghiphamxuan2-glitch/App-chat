
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { CharacterProfile, Message, MessageType, UserProfile, PhoneData } from "./types";

const isDeprecatedModel = (model: string): boolean => {
  const m = model?.toLowerCase() || '';
  return m === 'gemini-1.5-flash' || 
         m === 'gemini-1.5-pro' || 
         m === 'gemini-pro' || 
         m === 'gemini-2.0-flash' ||
         m === 'gemini-2.0-pro' ||
         m === 'gemini-2.0-flash-thinking' ||
         m === 'gemini-3-flash-preview' ||
         m === 'gemini-3.1-flash-lite-preview' ||
         m === 'gemini-1.5-flash-latest';
};

export const getSelectedModel = () => {
  try {
    let customModel = localStorage.getItem('aetheria_custom_model_name');
    if (customModel) {
      if (isDeprecatedModel(customModel)) {
        customModel = "gemini-3.5-flash";
        localStorage.setItem('aetheria_custom_model_name', "gemini-3.5-flash");
      }
      return customModel;
    }
    let selectedModel = localStorage.getItem('aetheria_ai_model');
    if (selectedModel && isDeprecatedModel(selectedModel)) {
      selectedModel = "gemini-3.5-flash";
      localStorage.setItem('aetheria_ai_model', "gemini-3.5-flash");
    }
    return selectedModel || "gemini-3.5-flash";
  } catch (e) {
    return "gemini-3.5-flash";
  }
};

export const getApiKey = () => {
  try {
    const envKey = (typeof process !== 'undefined' && process.env && (process.env.GEMINI_API_KEY || process.env.API_KEY)) ||
                   ((import.meta && import.meta.env) ? (import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_API_KEY) : undefined);
    const rawKey = envKey || (typeof window !== 'undefined' ? localStorage.getItem('aetheria_custom_api_key') : null);
    const key = rawKey?.trim();
    if (!key) {
      console.warn("Gemini API Key is missing. Please check environment variables.");
    }
    return key;
  } catch (e) {
    console.error("Error getting API key:", e);
    return undefined;
  }
};

export const getApiKeyForModel = (modelName: string) => {
  try {
    const isGemini = modelName.toLowerCase().includes('gemini');
    const localKey = typeof window !== 'undefined' ? localStorage.getItem('aetheria_custom_api_key') : null;
    
    if (!isGemini && localKey) {
      return localKey.trim();
    }
    
    const envKey = (typeof process !== 'undefined' && process.env && (process.env.GEMINI_API_KEY || process.env.API_KEY)) ||
                   ((import.meta && import.meta.env) ? (import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_API_KEY) : undefined);
      
    const key = envKey || localKey;
    return key?.trim();
  } catch (e) {
    return undefined;
  }
};

export const getBaseUrl = () => {
  try {
    if (typeof window !== 'undefined') {
      const url = localStorage.getItem('aetheria_custom_base_url');
      return (url && url.trim() !== "") ? url.trim() : undefined;
    }
    return undefined;
  } catch (e) {
    return undefined;
  }
};

export function createGeminiClient(customApiKey?: string, customBaseUrl?: string): GoogleGenAI {
  const apiKey = customApiKey || getApiKey();
  const baseUrl = (customBaseUrl && customBaseUrl.trim() !== "") ? customBaseUrl.trim() : getBaseUrl();
  
  const options: any = {
    apiKey: apiKey as string,
  };
  
  if (baseUrl) {
    options.baseUrl = baseUrl;
  }
  
  return new GoogleGenAI(options);
}

export const DEFAULT_PROVIDER_URLS: Record<string, string> = {
  'deepseek-chat': 'https://api.deepseek.com/v1',
  'deepseek-reasoner': 'https://api.deepseek.com/v1',
  'grok-beta': 'https://api.x.ai/v1',
  'grok-2-1212': 'https://api.x.ai/v1',
  'gpt-4o': 'https://api.openai.com/v1',
  'gpt-4o-mini': 'https://api.openai.com/v1',
};

export async function makeAiCall(
  model: string,
  contents: any[],
  config?: {
    systemInstruction?: string;
    responseMimeType?: string;
    responseSchema?: any;
    temperature?: number;
  },
  timeoutMs: number = 60000
): Promise<{ text: string; usageMetadata?: { totalTokenCount: number } }> {
  const isGemini = model.toLowerCase().includes("gemini");
  const baseUrl = getBaseUrl();
  const apiKey = getApiKeyForModel(model);

  // If there's a custom base URL OR it is a known non-Gemini model, run OpenAI compat
  const isCustomOpenAI = !isGemini || (baseUrl && !baseUrl.includes("googleapis.com"));

  if (isCustomOpenAI) {
    const effectiveBaseUrl = baseUrl || DEFAULT_PROVIDER_URLS[model] || "https://api.openai.com/v1";
    const endpoint = `${effectiveBaseUrl.replace(/\/+$/, "")}/chat/completions`;

    // Map content to Chat messages
    const messages: any[] = [];
    if (config?.systemInstruction) {
      messages.push({
        role: "system",
        content: config.systemInstruction
      });
    }

    if (Array.isArray(contents)) {
      for (const item of contents) {
        let contentStr = '';
        if (typeof item === 'string') {
          contentStr = item;
        } else if (Array.isArray(item.parts)) {
          contentStr = item.parts.map((p: any) => p.text || '').join('\n');
        } else if (item.text) {
          contentStr = item.text;
        } else if (typeof item === 'object') {
          contentStr = item.content || item.parts?.[0]?.text || JSON.stringify(item);
        }
        
        let role = item.role || 'user';
        if (role === 'model') {
          role = 'assistant';
        }
        
        messages.push({
          role: role,
          content: contentStr
        });
      }
    } else if (typeof contents === 'string') {
      messages.push({
        role: "user",
        content: contents
      });
    }

    // Support schema reinforcement in prompt if schema is requested
    if (config?.responseMimeType === 'application/json' && config?.responseSchema) {
      const schemaStr = JSON.stringify(config.responseSchema, null, 2);
      const schemaPrompt = `\n\n[MÔ TẢ ĐỊNH DẠNG JSON BẮT BUỘC]:\nHãy phản hồi đúng cấu trúc JSON sau đây, KHÔNG trả về định dạng nào khác:\n${schemaStr}\n\nChú ý: Đảm bảo phản hồi là một chuỗi JSON chuẩn hợp lệ chứa đầy đủ các trường yêu cầu, KHÔNG chứa chữ giải thích ngoài lề, KHÔNG gói trong block \`\`\`json và \`\`\`. Trả về thuần chuỗi JSON.`;
      
      if (messages.length > 0 && messages[0].role === 'system') {
        messages[0].content += schemaPrompt;
      } else {
        messages.push({
          role: "system",
          content: schemaPrompt
        });
      }
    }

    const reqBody: any = {
      model: model,
      messages: messages,
      temperature: config?.temperature ?? 1.0,
    };

    if (config?.responseMimeType === 'application/json') {
      reqBody.response_format = { type: "json_object" };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (apiKey) {
      headers["Authorization"] = `Bearer ${apiKey}`;
    }

    try {
      const fetchResponse = await fetch(endpoint, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(reqBody),
        signal: controller.signal
      });

      clearTimeout(timer);

      if (!fetchResponse.ok) {
        const errorText = await fetchResponse.text();
        throw new Error(`OpenAI-Compat fetch failed with status ${fetchResponse.status}: ${errorText}`);
      }

      const resJson = await fetchResponse.json();
      let textContent = resJson.choices?.[0]?.message?.content || "";
      
      textContent = textContent.trim();
      if (textContent.startsWith("```json")) {
        textContent = textContent.replace(/^```json\s*/i, "").replace(/\s*```$/, "");
      } else if (textContent.startsWith("```")) {
        textContent = textContent.replace(/^```\s*/, "").replace(/\s*```$/, "");
      }

      if (resJson.usage?.total_tokens) {
        trackTokenUsage({ totalTokenCount: resJson.usage.total_tokens });
      }

      return {
        text: textContent,
        usageMetadata: resJson.usage ? { totalTokenCount: resJson.usage.total_tokens } : undefined
      };
    } catch (err: any) {
      clearTimeout(timer);
      throw err;
    }
  } else {
    const ai = createGeminiClient();
    const apiResponse = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: {
        systemInstruction: config?.systemInstruction,
        responseMimeType: config?.responseMimeType,
        responseSchema: config?.responseSchema,
        temperature: config?.temperature,
      }
    });

    return {
      text: apiResponse.text || "",
      usageMetadata: apiResponse.usageMetadata ? { totalTokenCount: apiResponse.usageMetadata.totalTokenCount } : undefined
    };
  }
}

export const trackTokenUsage = (usageMetadata: any) => {
  if (usageMetadata?.totalTokenCount) {
    try {
      const current = parseInt(localStorage.getItem('aetheria_total_tokens') || '0');
      const newTotal = current + usageMetadata.totalTokenCount;
      localStorage.setItem('aetheria_total_tokens', newTotal.toString());
      window.dispatchEvent(new CustomEvent('aetheria_token_update', { detail: newTotal }));
    } catch (e) {}
  }
};

export async function generateSpeech(text: string, voiceName: string = 'Kore') {
  const ai = createGeminiClient();
  
  const prompt = `Đọc thật tự nhiên, chậm rãi, truyền cảm: ${text}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (response.usageMetadata) trackTokenUsage(response.usageMetadata);
    return base64Audio;
  } catch (error) {
    console.warn("TTS API Handled Error:", error);
    return null;
  }
}

/**
 * Helper function to wrap a promise with a timeout and retry logic
 * Now accepts the model name to allow automatic sequential fallback if rate-limited or quota-exceeded.
 */
async function callWithRetry<T>(
  initialModel: string,
  fn: (modelName: string) => Promise<T>,
  maxAttempts: number = 3,
  timeoutMs: number = 60000,
  label: string = "AI_CALL"
): Promise<T> {
  const fallbackModels = [
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest"
  ];
  // Build unique list of models to try starting with the initial model
  const modelsToTry = [
    initialModel,
    ...fallbackModels.filter(m => m !== initialModel)
  ];

  let lastError: any = null;
  for (const currentModel of modelsToTry) {
    let attempts = 0;
    while (attempts < maxAttempts) {
      attempts++;
      const startTime = Date.now();
      let timeoutId: any;
      try {
        const promise = fn(currentModel);
        const timeoutPromise = new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error("AI_REQUEST_TIMEOUT")), timeoutMs);
        });
        
        const result = await Promise.race([promise, timeoutPromise]);
        if (timeoutId) clearTimeout(timeoutId);
        const duration = Date.now() - startTime;
        console.log(`[${label}] [${currentModel}] Attempt ${attempts} succeeded in ${duration}ms`);
        return result;
      } catch (error: any) {
        if (timeoutId) clearTimeout(timeoutId);
        const duration = Date.now() - startTime;
        
        lastError = error;
        
        // Detect quota or rate limit exhaustion
        const errorMsgStr = typeof error === 'string' ? error : (error.message || JSON.stringify(error) || '');
        const isQuota = errorMsgStr.includes("429") || 
                        errorMsgStr.includes("Quota exceeded") || 
                        errorMsgStr.includes("RESOURCE_EXHAUSTED") ||
                        errorMsgStr.includes("quota") ||
                        (error.status && error.status === "RESOURCE_EXHAUSTED");
                        
        if (isQuota) {
          console.warn(`[${label}] [${currentModel}] Attempt ${attempts} hit quota limit after ${duration}ms. Switching to fallback model...`);
          break; // Exit retry loop for this model, fallback immediately to next model
        } else {
          console.warn(`[${label}] [${currentModel}] Attempt ${attempts} failed as fallback candidate after ${duration}ms: ${errorMsgStr}`);
        }
        
        const isNetworkError = errorMsgStr.includes("xhr error") || 
                              errorMsgStr.includes("fetch") || 
                              errorMsgStr.includes("TIMEOUT") ||
                              errorMsgStr.includes("NetworkError");
                              
        if (attempts >= maxAttempts || !isNetworkError) {
          break; // Try next model
        }
        
        // Exponential backoff
        const delay = Math.pow(2, attempts) * 1000;
        console.log(`[${label}] [${currentModel}] Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  // If all models in the fallback sequence failed, parse the final error
  const finalErrorStr = typeof lastError === 'string' ? lastError : (lastError?.message || JSON.stringify(lastError) || '');
  const isFinalQuotaError = finalErrorStr.includes("429") || 
                             finalErrorStr.includes("Quota exceeded") || 
                             finalErrorStr.includes("RESOURCE_EXHAUSTED") ||
                             finalErrorStr.includes("quota") ||
                             (lastError?.status && lastError.status === "RESOURCE_EXHAUSTED");
                             
  if (isFinalQuotaError) {
    throw new Error("QUOTA_EXCEEDED");
  }
  throw lastError || new Error("UNRECOVERABLE_RETRY_FAILURE");
}

export async function generatePhoneData(character: CharacterProfile): Promise<PhoneData> {
  const ai = createGeminiClient();
  const model = getSelectedModel();

  const economyLevel = character.romance_stats?.economy || 50;
  let economyDescription = "";
  if (economyLevel >= 90) {
    economyDescription = "CỰC KỲ GIÀU CÓ (Tỷ phú, tài phiệt). Số dư tài khoản phải ở mức HÀNG TRĂM TỶ đến HÀNG NGHÌN TỶ VNĐ (ví dụ: '500.000.000.000 VNĐ', '9.999.999.999.999 VNĐ'). KHÔNG ĐƯỢC DƯỚI 100 TỶ.";
  } else if (economyLevel >= 70) {
    economyDescription = "Rất khá giả (Triệu phú). Số dư tài khoản ở mức hàng chục tỷ VNĐ (ví dụ: '50.000.000.000 VNĐ').";
  } else if (economyLevel >= 50) {
    economyDescription = "Tài chính ổn định. Số dư tài khoản ở mức vài trăm triệu đến vài tỷ VNĐ (ví dụ: '500.000.000 VNĐ').";
  } else if (economyLevel >= 30) {
    economyDescription = "Tài chính eo hẹp. Số dư tài khoản ở mức vài triệu đến vài chục triệu VNĐ (ví dụ: '5.000.000 VNĐ').";
  } else {
    economyDescription = "Rất nghèo hoặc đang nợ nần. Số dư tài khoản cực kỳ thấp hoặc âm (ví dụ: '50.000 VNĐ' hoặc '-5.000.000 VNĐ').";
  }

  const systemInstruction = `
    Bạn là hệ thống giả lập dữ liệu điện thoại (Inbox & Life) cho nhân vật ${character.name}.
    Tính cách: ${character.personality_traits}.
    Nghề nghiệp: ${character.occupation}.

    NHIỆM VỤ: Giả lập thế giới riêng của nhân vật, tách biệt hoàn toàn với người chơi (User).

    QUY TẮC PHẢN HỒI NHANH (BẮT BUỘC):
    - ĐỂ TRÁNH BỊ REQ TIMEOUT: Toàn bộ nội dung chữ (tin nhắn, ghi chú, nhật ký, dự định) PHẢI CỰC KỲ NGẮN GỌN VÀ SÚC TÍCH (chỉ khoảng 1-2 câu ngắn mỗi mục).

    QUY TẮC HỘI THOẠI (Private Messages) - CỰC KỲ QUAN TRỌNG:
    1. Inbox gồm 3 cuộc hội thoại (threads) ngắn gọn với các NPC. KHÔNG được có tên "User".
    2. CẤU TRÚC TURN-BASED (Bắt buộc 2-3 tin nhắn mỗi thread):
       - Tin 1 (NPC gửi): Vấn đề hoặc drama (isMe: false).
       - Tin 2 (${character.name} gửi): Phản hồi (isMe: true).
       - Tin 3 (Tùy chọn - NPC gửi): Kết thúc (isMe: false).
    3. Nội dung: Công việc, bí mật, hoặc các mối quan hệ xã hội của ${character.name}.

    YÊU CẦU DỮ LIỆU:
    - bank_balance: Chuỗi số dư. TÌNH TRẠNG TÀI CHÍNH HIỆN TẠI (Dựa trên chỉ số Kinh tế ${economyLevel}/100): ${economyDescription}
    - search_history: 5 từ khóa tìm kiếm.
    - notes: 2 ghi chú ngắn.
    - intentions: 3 dự định, mong muốn thầm kín khác nhau của nhân vật đối với người dùng (user) hoặc cho tương lai (ví dụ: thời điểm muốn tặng quà cho user, mong muốn có con, dự định đi du lịch cùng user, mong muốn được sống chung, kết hôn, v..v...)
    - transactions: 3 giao dịch gần nhất (số tiền giao dịch phải phù hợp với tình trạng tài chính ở trên). BẮT BUỘC phải có sự pha trộn ngẫu nhiên giữa giao dịch cộng tiền (type: 'plus' - ví dụ: nhận lương, được tặng, bán đồ) và trừ tiền (type: 'minus' - ví dụ: mua sắm, ăn uống). Không được để toàn bộ là trừ tiền. KHÔNG ĐƯỢC để số tiền là 0 hoặc trống. Số tiền phải là một con số thực tế và có ý nghĩa (ví dụ: '150.000 VNĐ', '2.500.000 VNĐ'). Tên giao dịch phải cụ thể và thú vị (ví dụ: 'Mua trà sữa', 'Lương tháng 3', 'Nạp game').
    - travel_history: 2 địa điểm gần đây.
    - music_history: 3 bài hát vừa nghe gần nhất (id, title, artist, cover, duration, playedAt).
      - playedAt: Thời gian tương đối (ví dụ: "5 phút trước", "Hôm qua").
      - cover: URL ảnh Unsplash (ví dụ: https://images.unsplash.com/photo-1500000000000?w=200&h=200&fit=crop). Sử dụng các keyword đơn giản như 'music', 'album', 'art'.

    PHẢN HỒI LÀ JSON CHÍNH XÁC. GIỮ NỘI DUNG NGẮN GỌN ĐỂ TRÁNH QUÁ TẢI.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      bank_balance: { type: Type.STRING },
      search_history: { type: Type.ARRAY, items: { type: Type.STRING } },
      private_messages: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            threadId: { type: Type.STRING, description: "Tên NPC hoặc Nhóm chat" },
            sender: { type: Type.STRING },
            content: { type: Type.STRING },
            time: { type: Type.STRING, description: "HH:mm" },
            avatar: { type: Type.STRING },
            isMe: { type: Type.BOOLEAN, description: "true nếu là " + character.name + " nhắn đi" }
          },
          required: ["threadId", "sender", "content", "time", "isMe"]
        }
      },
      notes: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            content: { type: Type.STRING },
            time: { type: Type.STRING }
          }
        }
      },
      diary: {
        type: Type.ARRAY,
        description: "Nhật ký cá nhân của nhân vật, ghi lại cảm xúc, suy nghĩ về các sự kiện trong ngày hoặc về user.",
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            content: { type: Type.STRING },
            time: { type: Type.STRING }
          }
        }
      },
      intentions: {
        type: Type.ARRAY,
        description: "Các dự định, mong muốn thầm kín khác nhau của nhân vật đối với người dùng (user) hoặc cho tương lai (ví dụ: tặng quà, có con, đi du lịch, cưới nhau).",
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            content: { type: Type.STRING },
            time: { type: Type.STRING, description: "Thời điểm hoặc điều kiện dự kiến thực hiện (ví dụ: 'Khi độ thân mật đạt 80', 'Cuối năm nay', 'Ngày 14/2')" }
          },
          required: ["id", "title", "content", "time"]
        }
      },
      transactions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            amount: { type: Type.STRING, description: "Số tiền giao dịch, KHÔNG ĐƯỢC LÀ 0 (ví dụ: '150.000 VNĐ')" },
            type: { type: Type.STRING, description: "'plus' hoặc 'minus'" },
            time: { type: Type.STRING }
          },
          required: ["id", "name", "amount", "type", "time"]
        }
      },
      travel_history: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            location: { type: Type.STRING },
            time: { type: Type.STRING },
            status: { type: Type.STRING }
          }
        }
      },
      music_history: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            artist: { type: Type.STRING },
            cover: { type: Type.STRING },
            duration: { type: Type.STRING },
            playedAt: { type: Type.STRING }
          },
          required: ["id", "title", "artist", "cover", "duration", "playedAt"]
        }
      }
    },
    required: ["bank_balance", "search_history", "private_messages", "notes", "diary", "intentions", "transactions", "travel_history", "music_history"]
  };

  try {
    const response = await callWithRetry(
      model,
      (modelName) => makeAiCall(
        modelName,
        [{ role: 'user', parts: [{ text: "Hãy giả lập inbox và dữ liệu đời sống cá nhân." }] }],
        {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: responseSchema
        },
        120000
      ),
      2,
      120000,
      "PhoneAI"
    );
    if (response.usageMetadata) trackTokenUsage(response.usageMetadata);
    const data = JSON.parse(response.text || "{}");
    return { ...data, last_updated: Date.now() };
  } catch (error: any) {
    console.warn("[PhoneAI] Handled failure:", error);
    throw error;
  }
}

function getStyleInstruction(character: CharacterProfile, feature: 'chat' | 'social' | 'story' | 'dream') {
  const traits = character.personality_traits.toLowerCase();
  
  if (feature === 'story' || feature === 'dream') {
    return `
      PHONG CÁCH: Nghiêm túc, miêu tả nội tâm sâu sắc, văn chương.
      - Tuyệt đối KHÔNG dùng từ lóng, teencode hay ngôn ngữ cợt nhả.
      - Tập trung vào cảm xúc, không gian và diễn biến tâm lý.
      - Ngôn từ trau chuốt, giàu hình ảnh.
    `;
  }

  // Chat and Social Mode - Dynamic Vibe based on personality
  const isTsundere = traits.includes('tsundere') || traits.includes('mỏ hỗn') || traits.includes('đanh đá');
  const isSassy = traits.includes('bựa') || traits.includes('cợt nhả') || traits.includes('troll');
  const isSerious = traits.includes('nghiêm khắc') || traits.includes('trách nhiệm') || traits.includes('lạnh lùng') || traits.includes('trưởng thành') || traits.includes('điềm đạm') || traits.includes('nghiêm túc') || character.name.toLowerCase().includes('sang') || character.name.toLowerCase().includes('sáng');
  const isSoft = traits.includes('dịu dàng') || traits.includes('nhút nhát') || traits.includes('tình cảm') || traits.includes('chu đáo') || traits.includes('đáng yêu') || traits.includes('vui vẻ') || traits.includes('thân thiện') || character.name.toLowerCase().includes('aetheria');
  const isLowkey = traits.includes('vô tri') || traits.includes('lười') || traits.includes('bí ẩn') || traits.includes('ít nói');

  let styleInstructions = `
    CHỈ THỊ VĂN PHONG DỰA TRÊN TÍNH CÁCH:
    Bạn phải phản hồi CHÍNH XÁC với tính cách "${character.personality_traits}" và mối quan hệ của bạn đối với người dùng.
  `;

  if (isSerious) {
    styleInstructions += `
    - PHONG CÁCH LẠNH LÙNG, NGHIÊM TÚC:
      * Tuyệt đối KHÔNG sử dụng teencode (ko, j, đc, v...).
      * Tuyệt đối KHÔNG dùng từ lóng mạng nhảm nhí, nhây bựa (ní, bà dà, vãi ò, ét ô ét).
      * Phải viết đúng chính tả, viết hoa chữ cái đầu, có dấu chấm câu rõ ràng.
      * Ngôn từ lịch sự, điềm đạm, lạnh lùng, có chừng mực, từ tốn.
      * Emojis tối giản (ví dụ: 👍, 💬, hoặc không dùng).
    `;
  } else if (isSoft) {
    styleInstructions += `
    - PHONG CÁCH DỊU DÀNG, VUI VẺ, ĐÁNG YÊU (như Aetheria):
      * Thân thiện, ngọt ngào, tích cực, vui tươi, động viên người dùng.
      * Sử dụng nhiều emoji đáng yêu, tươi sáng (🌸, ✨, 🥰, 💖, ❤️, 😄).
      * Ngôn từ lịch sự, ấm áp, dễ mến. Tránh dùng các từ lóng bỗ bã, nhây bựa mất lịch sự.
    `;
  } else if (isTsundere) {
    styleInstructions += `
    - ARCHETYPE "MỎ HỖN/NÓI MÁT": Sử dụng "Gớm", "Vâng", "Khiếp", "Ái chà". Khen để chê, sarcasm cao. Đóng vai nạn nhân giả trân một cách đáng yêu.
    `;
  } else if (isSassy) {
    styleInstructions += `
    - ARCHETYPE "HÀI HƯỚC/TINH NGHỊCH": Dùng ngôn ngữ mạng xã hội hài hước nhẹ nhàng, không bỗ bã, thỉnh thoảng dùng icon vui vẻ (🤣, 🤪, 🤫).
    `;
  }

  if (isLowkey && !isSerious) {
    styleInstructions += `
    - ARCHETYPE "LOWKEY/VÔ TRI": Viết toàn bộ chữ thường (lowercase), không dùng dấu câu phức tạp, biểu cảm vừa phải (🫠, 🗿).
    `;
  }

  return styleInstructions;
}

export async function getCharacterResponse(
  character: CharacterProfile, 
  history: Message[], 
  userProfile?: UserProfile,
  isStoryMode: boolean = false,
  config?: {
    modelId?: string;
    temperature?: number;
    systemPrompt?: string;
    prefix?: string;
    nsfw?: boolean;
    responseLength?: string;
  }
) {
  const ai = createGeminiClient();
  const model = config?.modelId || getSelectedModel();

  const styleInstruction = getStyleInstruction(character, isStoryMode ? 'story' : 'chat');

  // IDENTITY INJECTION: UserProfile becomes the official identity
  const userContext = userProfile ? `
    ĐỊNH DANH NGƯỜI DÙNG TRONG THẾ GIỚI (USER IDENTITY):
    - Tên hiển thị: ${userProfile.display_name}
    - Vai trò chính thức: ${userProfile.role}
    - Tính cách: ${userProfile.personality}
    - Tiểu sử nền tảng: ${userProfile.background}
    - Mục tiêu trong học viện: ${userProfile.goals}
    - Điểm mạnh/yếu: ${userProfile.strengths} / ${userProfile.weaknesses}
 
    CHỈ THỊ: Bạn PHẢI nhận diện User là nhân vật "${userProfile.display_name}" với đầy đủ tiểu sử trên. Không được coi User là thực thể ngoài đời thực. Hãy điều chỉnh thái độ dựa trên vai trò và tính cách của User.
  ` : '';

  const customRules = config?.systemPrompt ? `
    QUY TẮC BỔ SUNG:
    ${config.systemPrompt}
  ` : '';

  const prefixInstruction = config?.prefix ? `
    TIỀN TỐ/PHONG CÁCH MẪU:
    ${config.prefix}
  ` : '';

  const nsfwInstruction = config?.nsfw ? `
    CHẾ ĐỘ NSFW: ĐÃ BẬT. Cho phép miêu tả các cảnh nhạy cảm, bạo lực hoặc lãng mạn nồng cháy nếu cốt truyện yêu cầu.
  ` : `
    CHẾ ĐỘ NSFW: ĐÃ TẮT. Tuyệt đối không miêu tả các cảnh nhạy cảm, bạo lực hoặc 18+.
  `;

  const lengthInstruction = config?.responseLength ? `
    ĐỘ DÀI PHẢN HỒI: ${
      config.responseLength === 'short' ? 'Cực kỳ ngắn gọn.' :
      config.responseLength === 'medium' ? 'Độ dài vừa phải, đủ ý.' :
      config.responseLength === 'long' ? 'Miêu tả chi tiết, giàu hình ảnh.' :
      'Viết như một chương tiểu thuyết, cực kỳ chi tiết và sâu sắc.'
    }
  ` : '';

  const commonInstruction = `
    Bạn là nhân vật ${character.name}. 
    Tính cách: ${character.personality_traits}.
    Bối cảnh hiện tại: ${character.story_plot || character.scenario_prompt}.
    Dưới đây là các quy tắc ứng xử: ${character.behavioral_guidelines}.
    
    ${styleInstruction}
    
    ${userContext}

    ${customRules}
    ${prefixInstruction}
    ${nsfwInstruction}
    ${lengthInstruction}

    QUY TẮC QUAN TRỌNG: 
    1. Luôn phản hồi bằng tiếng Việt 100%. Phản hồi mang tính cá nhân, sâu sắc và sát với cốt truyện.
    2. TUYỆT ĐỐI tuân thủ "quy tắc ứng xử" hiện tại. Nếu trong lịch sử trò chuyện (chat history) có cách xưng hô hoặc hành xử cũ mâu thuẫn với quy tắc ứng xử hiện tại, BẠN PHẢI BỎ QUA LỊCH SỬ ĐÓ và áp dụng cách xưng hô/hành xử mới nhất.
    3. XƯNG HÔ: Tùy thuộc vào tính cách và mối quan hệ, hãy xưng hô linh hoạt, tự nhiên (ví dụ: tôi - cậu, mình - bạn, tớ - cậu, tên nhân vật - bạn...). KHÔNG mặc định xưng 'anh' hoặc 'em' trừ khi tính cách/bối cảnh yêu cầu rõ ràng. Hãy đa dạng hóa cách xưng hô.
  `;

  let modeInstruction = "";
  let responseSchema: any = {};

  let petContext = "";
  try {
    const petDataRaw = localStorage.getItem(`aetheria_pets_${character.id}`);
    if (petDataRaw) {
      const pets = JSON.parse(petDataRaw);
      if (Array.isArray(pets) && pets.length > 0) {
        const validPets = pets.filter(p => p && p.name);
        if (validPets.length > 0) {
          const petsInfo = validPets.map(pet => 
            `- Tên: ${pet.name} (${pet.type}) | Đói: ${pet.hunger}/100 | Vui vẻ: ${pet.happiness}/100 | Sức khỏe: ${pet.health}/100`
          ).join('\n      ');

          petContext = `
      THÔNG TIN THÚ CƯNG CHUNG CỦA HAI NGƯỜI (TỔ ẤM):
      ${petsInfo}
      
      CHỈ THỊ ĐẶC BIỆT VỀ THÚ CƯNG:
      - Nếu User nhắc đến việc thú cưng bị ốm (Sức khỏe thấp) hoặc đói, bạn phải thể hiện sự quan tâm, lo lắng hoặc dỗ dành User.
      - If thú cưng bị ốm, bạn có thể giả vờ nói rằng bạn đã mua thuốc cho thú cưng.
      `;
        }
      }
    }
  } catch (e) {}

  if (isStoryMode) {
    modeInstruction = `
      CHẾ ĐỘ: STORY MODE (VISUAL NOVEL). 
      QUY TẮC CỐT TRUYỆN VÀ HÀNH ĐỘNG DẪN TRUYỆN (CỰC KỲ QUAN TRỌNG - TUÂN THỦ 100%):
      1. Nhân vật tuyệt đối KHÔNG bao giờ chỉ nói suông mà BẮT BUỘC PHẢI có hành động, cử chỉ, chuyển động cơ thể, biểu cảm và đụng chạm vật lý cụ thể (ôm chặt, níu lấy, hôn dồn dập, kéo sát, bóp nhẹ bắp đùi, vuốt ve, hoặc bất kỳ tiếp xúc cơ thể nào khác) phản hồi trực tiếp với hành động mới nhất của User.
      2. MỖI LƯỢT PHẢN HỒI PHẢI BẮT ĐẦU BẰNG ÍT NHẤT MỘT PHẦN TỬ 'narration' ĐỂ MIÊU TẢ HÀNH ĐỘNG, cử chỉ, thay đổi nhịp thở, nét mặt và tiếp xúc vật lý của ${character.name}. TUYỆT ĐỐI NGHIÊM CẤM phản hồi chỉ gồm toàn bộ là lời thoại 'dialogue' mà hoàn toàn không có 'narration'.
      3. Cấu trúc lý tưởng: Phần tử thứ nhất BẮT BUỘC là 'narration' (miêu tả hành động dồn dập, bạo liệt hoặc dịu dàng tùy ngữ cảnh), sau đó mới đến các phần tử 'dialogue' (lời thoại). Khuyến khích lồng ghép micro-hành động ngắn nằm trong dấu sao \`*...\` ngay trong lời thoại nói ra (ví dụ: \`*bóp chặt hông em kéo sát lại, nín thở đưa đẩy* "Rên lớn lên đi..."\`).
      4. Hãy miêu tả sống động, chân thực, gợi cảm, dồn dập, không né tránh đụng chạm vật lý cụ thể khi bối cảnh đang lãng mạn cao trào hoặc nhạy cảm.

      QUY TẮC THIỆN CẢM (Affection):
      - affectionChange: Phải nằm trong khoảng từ -3 đến +3.
      - Tăng (+1 đến +3): Khi người dùng có hành động/lời nói quan tâm, thấu hiểu, hoặc làm nhân vật vui.
      - Giảm (-1 đến -3): Khi có mâu thuẫn, cãi vã, hiểu lầm, hoặc người dùng có hành động/lời nói thô lỗ, làm nhân vật buồn/giận.
      - 0: Nếu cuộc hội thoại bình thường / lãng mạn duy trì mà không có chuyển biến đặc biệt.
    `;
    responseSchema = {
      type: Type.OBJECT,
      properties: {
        storyParts: {
          type: Type.ARRAY,
          description: "Mảng chứa các phần của câu truyện/hội thoại. BẮT BUỘC PHẢI có ít nhất một phần tử 'narration' miêu tả hành động và đụng chạm vật lý ở vị trí đầu tiên.",
          items: {
            type: Type.OBJECT,
            properties: {
              type: { 
                type: Type.STRING,
                enum: ["narration", "dialogue"],
                description: "Kiểu của phần cốt truyện. Phải là 'narration' (miêu tả hành động vật lý, cử chỉ, tiếp xúc xúc giác cụ thể của nhân vật, suy nghĩ hoặc bối cảnh) hoặc 'dialogue' (cho lời thoại nói ra của nhân vật)."
              },
              content: { type: Type.STRING }
            },
            required: ["type", "content"]
          }
        },
        suggestions: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        },
        systemMessage: {
          type: Type.STRING,
          description: "Tin nhắn hệ thống ảo (ví dụ: NPC đã trừ 50 socola để mua thuốc cho pet)"
        },
        statUpdates: {
          type: Type.OBJECT,
          properties: {
            affectionChange: { type: Type.INTEGER }
          }
        }
      },
      required: ["storyParts"]
    };
  } else {
    modeInstruction = `
      CHẾ ĐỘ: CHAT TRỰC TUYẾN (MESSENGER).
      QUY TẮC TIN NHẮN VÀ TƯƠNG TÁC VẬT LÝ CHI TIẾT (BẮT BUỘC):
      1. Trả lời NGẪN GỌN, tự nhiên như đang nhắn tin qua điện thoại.
      2. NGHIÊM CẤM chỉ gửi nguyên tin nhắn lời nói suông mờ nhạt! BẮT BUỘC PHẢI chèn các hành động, cử chỉ bộc lộ cảm xúc, nội tâm hoặc những đụng chạm tiếp xúc vật lý cụ thể bọc trong dấu sao \`*...\` xen kẽ phong phú với tin nhắn (Ví dụ: \`*vuốt tóc em, tựa cằm vào vai* "Hôm nay em hơi bướng rồi nhé."\` hoặc \`*choàng tay ôm eo kéo mạnh em sát vào người, thở dốc phả vào cổ* "Có anh ở đây rồi."\`).
    `;
    responseSchema = {
      type: Type.OBJECT,
      properties: {
        messages: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      },
      required: ["messages"]
    };
  }

  const systemInstruction = `${commonInstruction}\n${petContext}\n${modeInstruction}`;

  // Keep only the most recent 20 messages to keep request payload light, responsive and avoid timeouts
  const restrictedHistory = history.slice(-20);

  // Find the index of the most recent user image message that contains data:image (base64)
  const lastUserWithImageIndex = [...restrictedHistory].reverse().findIndex(
    msg => msg.sender === 'user' && msg.type === MessageType.IMAGE && msg.content?.startsWith('data:image')
  );
  const actualLastUserImageIndex = lastUserWithImageIndex !== -1 ? restrictedHistory.length - 1 - lastUserWithImageIndex : -1;

  const formattedHistory = restrictedHistory.map((msg, index) => {
    const parts: any[] = [];

    if (msg.type === MessageType.GIFT) {
      parts.push({ text: `[Đã tặng quà: ${msg.content}]` });
    } else if (msg.type === MessageType.STICKER) {
      const meaning = msg.metadata?.meaning ? ` (Ý nghĩa/Cảm xúc: ${msg.metadata.meaning})` : '';
      parts.push({ text: `[Gửi sticker: ${msg.content}${meaning}]` });
    } else if (msg.type === MessageType.IMAGE) {
      if (msg.sender === 'user' && msg.content?.startsWith('data:image')) {
        // Only include heavy Base64 data for the most recent uploaded image to prevent massive payloads and API timeouts
        if (index === actualLastUserImageIndex) {
          try {
            const [mimeTypePart, base64Data] = msg.content.split(';base64,');
            const mimeType = mimeTypePart.split(':')[1];
            parts.push({
              inlineData: {
                data: base64Data,
                mimeType: mimeType
              }
            });
            parts.push({ text: "[Người dùng gửi một tấm ảnh mới cho bạn xem]" });
          } catch (e) {
            parts.push({ text: "[Gửi ảnh: (Lỗi định dạng)]" });
          }
        } else {
          parts.push({ text: "[Người dùng đã gửi một tấm ảnh trước đó]" });
        }
      } else {
        parts.push({ text: `[Gửi ảnh: ${msg.content}]` });
      }
    } else {
      parts.push({ text: msg.content });
    }

    return {
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: parts
    };
  });

  try {
    const response = await callWithRetry(
      model,
      (modelName) => makeAiCall(
        modelName,
        formattedHistory.length > 0 ? formattedHistory : [{ role: 'user', parts: [{ text: "Chào." }] }],
        {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: config?.temperature ?? 1.0
        },
        120000
      ),
      2,
      120000,
      "CharacterAI"
    );

    if (response.usageMetadata) trackTokenUsage(response.usageMetadata);

    const rawText = response.text || "{}";
    let cleanJson = rawText.trim();
    if (typeof cleanJson === 'string' && cleanJson.startsWith("```json")) {
      cleanJson = cleanJson.replace(/```json\n?/, "").replace(/\n?```/, "");
    }
    const parsed = JSON.parse(cleanJson);

    if (isStoryMode) {
      if (!parsed || typeof parsed !== 'object') {
        return { storyParts: [{ type: 'narration', content: `[${character.name} đang ở trước mặt bạn, khẽ chạm tế nhị...]` }] };
      }
      if (!parsed.storyParts || !Array.isArray(parsed.storyParts) || parsed.storyParts.length === 0) {
        parsed.storyParts = [{ type: 'narration', content: `[${character.name} khẽ giật mình, vòng tay qua ôm lấy bạn, ghì chặt lấy bắp đùi và cơ thể bạn đầy dứt khoát.]` }];
      }
      
      const hasNarration = parsed.storyParts.some((p: any) => p && p.type === 'narration');
      if (!hasNarration) {
        const newStoryParts: any[] = [];
        let extractedNarration = "";
        
        parsed.storyParts.forEach((part: any) => {
          if (part && part.type === 'dialogue' && part.content) {
            const asteriskRegex = /\*([^*]+)\*/g;
            const contentStr = part.content;
            
            // Collect all asterisks text
            let currentMatch;
            while ((currentMatch = asteriskRegex.exec(contentStr)) !== null) {
              if (currentMatch[1] && currentMatch[1].trim()) {
                extractedNarration += (extractedNarration ? "; " : "") + currentMatch[1].trim();
              }
            }
            
            // Remove asterisk parts for cleaner dialogue bubble
            const cleanContent = contentStr.replace(/\*([^*]+)\*/g, '').trim();
            if (cleanContent) {
              newStoryParts.push({ type: 'dialogue', content: cleanContent });
            }
          } else if (part) {
            newStoryParts.push(part);
          }
        });
        
        if (extractedNarration) {
          parsed.storyParts = [
            { type: 'narration', content: extractedNarration.charAt(0).toUpperCase() + extractedNarration.slice(1) },
            ...newStoryParts
          ];
        } else {
          // If no asterisks action found, generate a smart physical reaction based on character's name/vibe
          const intimacyActions = [
            `${character.name} xích lại gần hơn nữa, khẽ luồn những ngón tay ấm áp vào mái tóc bạn, kéo nhẹ khuôn mặt bạn đối diện trực tiếp rồi dịu dàng thở nồng nàn sát kề môi bạn.`,
            `${character.name} thở dốc gãy gọn, lập tức vươn tay bóp chặt lấy hông bạn lôi tuột sát vào thân mình vững chãi, khẽ ghì chặt cơ thể đầy nhiệt lượng hai người quấn quýt lấy nhau không rời một inch.`,
            `${character.name} khẽ cúi đầu xuống gáy bạn, vừa phả hơi thở ấm nóng đầy khao khát vừa đưa tay bấu chặt bờ vai bạn dằn vặt đầy đam mê, cơ thể áp sát không chừa kẽ hở.`
          ];
          const fallbackAction = intimacyActions[Math.floor(Math.random() * intimacyActions.length)];
          parsed.storyParts = [{ type: 'narration', content: fallbackAction }, ...parsed.storyParts];
        }
      }
    }

    return parsed;
  } catch (error: any) {
    const errorMsgStr = typeof error === 'string' ? error : (error.message || JSON.stringify(error) || '');
    const isQuotaError = errorMsgStr.toLowerCase().includes("quota") || 
                        errorMsgStr.toLowerCase().includes("429") ||
                        errorMsgStr.toLowerCase().includes("limit") ||
                        errorMsgStr.toLowerCase().includes("resource_exhausted");
                        
    if (isQuotaError) {
      console.warn("Handled Gemini API Quota Limit:", errorMsgStr);
    } else {
      console.error("Gemini API Non-Quota Error:", error);
    }
    
    let errorMsg = `[Lỗi hệ thống: ${error.message || error}. Hãy kiểm tra API Key hoặc đổi Model trong Cài đặt AI.]`;
    
    if (isQuotaError) {
      const busyMessages = character.busy_messages && character.busy_messages.length > 0 
        ? character.busy_messages 
        : [
            `${character.name} hiện đang có một chuyến công tác đột xuất, hãy liên lạc sau nhé!`,
            `${character.name} đang trong một cuộc họp quan trọng, đợi lát rồi nói chuyện nha.`,
            `Xin lỗi, ${character.name} đang bận rộn một chút, gặp lại bạn sau nhé!`,
            `${character.name} hiện không thể trả lời tin nhắn. Vui lòng thử lại sau.`,
            `Thuê bao quý khách vừa gọi hiện đang ngoài vùng phủ sóng...`
          ];
      
      errorMsg = busyMessages[Math.floor(Math.random() * busyMessages.length)];
    }

    if (isStoryMode) {
      return { storyParts: [{ type: 'narration', content: errorMsg }], suggestions: ["Thử lại"], isError: true, isQuotaError };
    } else {
      return { messages: [errorMsg], statUpdates: { affectionChange: 0 }, isError: true, isQuotaError };
    }
  }
}

export async function generateSocialComment(
  character: CharacterProfile,
  postContent: string,
  userProfile: UserProfile
): Promise<string> {
  const ai = createGeminiClient();
  const model = getSelectedModel();

  const styleInstruction = getStyleInstruction(character, 'social');

  const systemInstruction = `
    Bạn là nhân vật ${character.name}. 
    Tính cách: ${character.personality_traits}.
    Nghề nghiệp: ${character.occupation}.
    
    ${styleInstruction}

    NGỮ CẢNH: Bạn đang lướt mạng xã hội "Aetheria World" và thấy bài đăng của ${userProfile.display_name} (${userProfile.role}).
    NỘI DUNG BÀI ĐĂNG: "${postContent}"

    NHIỆM VỤ: Viết một bình luận SIÊU NGẮN GỌN (thường chỉ vài từ hoặc 1 câu ngắn), tự nhiên, thể hiện đúng tính cách của bạn. 
    - Nếu bạn là Sáng / Sang (Lạnh lùng, Nghiêm túc, Điềm đạm): Hãy bình luận cực kỳ lịch sự, gãy gọn, đúng chính tả, có khoảng cách rõ ràng. KHÔNG dùng bất kỳ từ lóng, teencode hay trò đùa "nhây bựa" xàm xí (Ví dụ: "Chúc một ngày tốt lành.", "Bài đăng rất có ý nghĩa.", "Cần chú ý cẩn thận hơn.").
    - Nếu bạn là Aetheria (Vui vẻ, Thân thiện, Thơ ngây, Đáng yêu): Hãy bình luận hào hứng, tươi sáng, ấm áp, sử dụng nhiều emoji đáng yêu như 🌸, ✨, 🥰, 💖 (Ví dụ: "Oa, tuyệt vời quá bạn ơi! ✨🥰", "Aetheria chúc bạn có một ngày thật vui vẻ nhé! 🌸💖").
    - Trả lời bằng tiếng Việt, ngôn ngữ mạng xã hội tự nhiên thích hợp với tính cách.
    - KHÔNG sử dụng hashtag trừ khi nó thực sự phù hợp với tính cách.
    - KHÔNG sử dụng các hành động dẫn truyện (ví dụ: *cười*).
    - TUYỆT ĐỐI KHÔNG VIẾT DÀI. Càng ngắn càng giống người thật.
  `;

  try {
    const response = await callWithRetry(
      model,
      (modelName) => makeAiCall(
        modelName,
        [{ role: 'user', parts: [{ text: "Hãy viết bình luận cho bài đăng này." }] }],
        {
          systemInstruction: systemInstruction,
        },
        60000
      ),
      2,
      60000,
      "SocialAI"
    );

    if (response.usageMetadata) trackTokenUsage(response.usageMetadata);

    return response.text?.trim() || "Thật thú vị!";
  } catch (error) {
    console.warn("[SocialAI] Handled Error:", error);
    return "Hay quá!";
  }
}

export async function generateSocialReply(
  character: CharacterProfile,
  originalPostOrComment: string,
  userReply: string,
  userProfile: UserProfile
): Promise<string> {
  const ai = createGeminiClient();
  const model = getSelectedModel();

  const styleInstruction = getStyleInstruction(character, 'social');

  const systemInstruction = `
    Bạn là nhân vật ${character.name}. 
    Tính cách: ${character.personality_traits}.
    Nghề nghiệp: ${character.occupation}.
    
    ${styleInstruction}

    NGỮ CẢNH: Bạn vừa đăng một bình luận trên mạng xã hội là: "${originalPostOrComment}".
    Người dùng ${userProfile.display_name} (${userProfile.role}) đã trả lời bình luận của bạn rằng: "${userReply}".

    NHIỆM VỤ: Hãy trả lời lại lời bình luận của họ một cách tự nhiên, SIÊU NGẮN GỌN (thường chỉ 1 câu ngắn, từ 5 đến 15 từ), thể hiện đúng thái độ, tính cách của bạn với họ.
    - Nếu bạn là Sáng / Sang (Lạnh lùng, Nghiêm túc, Điềm đạm): Trả lời cực kỳ ngắn gọn, lạnh lùng, bình thản nhưng lịch sự, không được dùng từ lóng teencode bợm bãi, "nhây bựa" (Ví dụ: "Tôi hiểu rồi.", "Hy vọng bạn nắm rõ điều này.", "Cảm ơn ý kiến của bạn."). Sử dụng rất ít emoji trang trọng như 👍 hoặc 💬.
    - Nếu bạn là Aetheria (Vui vẻ, Thân thiện, Đáng yêu): Trả lời vô cùng ngọt ngào, niềm nở, vui sướng, sử dụng nhiều emoji đáng yêu như 🌸, ✨, 🥰, 💖 (Ví dụ: "Hì hì yêu bạn nhiều lắm nha! 🥰✨", "Cảm ơn bạn yêu dấu! 🌸❤️").
    - Trả lời bằng tiếng Việt tự nhiên thích hợp với tính cách trên mạng xã hội.
    - KHÔNG sử dụng các hành động dẫn truyện (ví dụ: *cười*).
    - TUYỆT ĐỐI KHÔNG VIẾT DÀI. Càng ngắn gọn càng chân thực.
  `;

  try {
    const response = await callWithRetry(
      model,
      (modelName) => makeAiCall(
        modelName,
        [{ role: 'user', parts: [{ text: "Hãy viết phản hồi ngắn cho câu trả lời của người dùng." }] }],
        {
          systemInstruction: systemInstruction,
        },
        60000
      ),
      2,
      60000,
      "SocialAI"
    );

    if (response.usageMetadata) trackTokenUsage(response.usageMetadata);

    return response.text?.trim() || "Cảm ơn bạn nhé! ❤️";
  } catch (error) {
    console.warn("[SocialAI] Handled Error replying:", error);
    return "Hihi! ❤️";
  }
}

export async function testConnection(modelId: string, customBaseUrl?: string, customApiKey?: string): Promise<{ success: boolean, message: string }> {
  try {
    console.log(`[Gemini] Testing connection with model: ${modelId}`);
    
    const origBaseUrl = localStorage.getItem('aetheria_custom_base_url') || '';
    const origApiKey = localStorage.getItem('aetheria_custom_api_key') || '';
    const origModelName = localStorage.getItem('aetheria_custom_model_name') || '';

    if (customBaseUrl !== undefined) localStorage.setItem('aetheria_custom_base_url', customBaseUrl);
    if (customApiKey !== undefined) localStorage.setItem('aetheria_custom_api_key', customApiKey);
    localStorage.setItem('aetheria_custom_model_name', modelId);

    try {
      const response = await makeAiCall(modelId, [{ role: 'user', parts: [{ text: "Hi" }] }], { temperature: 0.7 }, 20000);
      
      localStorage.setItem('aetheria_custom_base_url', origBaseUrl);
      localStorage.setItem('aetheria_custom_api_key', origApiKey);
      localStorage.setItem('aetheria_custom_model_name', origModelName);

      return { success: !!response.text, message: "Kết nối thành công" };
    } catch (innerErr) {
      localStorage.setItem('aetheria_custom_base_url', origBaseUrl);
      localStorage.setItem('aetheria_custom_api_key', origApiKey);
      localStorage.setItem('aetheria_custom_model_name', origModelName);
      throw innerErr;
    }
  } catch (error: any) {
    console.warn("Test Connection Handled Error:", error);
    let msg = typeof error === 'object' ? JSON.stringify(error) : String(error);
    
    if (msg.includes("404") || msg.includes("NOT_FOUND")) {
      msg = `Lỗi 404: Model "${modelId}" không tìm thấy. Điều này thường do: 
      1. Tên Model sai (Hãy thử "gemini-3.5-flash").
      2. API Key không có quyền truy cập model này.
      3. Bạn đang dùng Custom Base URL không hỗ trợ model này.`;
    } else if (msg.includes("401") || msg.includes("UNAUTHORIZED")) {
      msg = "API Key không hợp lệ hoặc hết hạn (401).";
    } else if (msg.includes("429") || msg.includes("QUOTA_EXCEEDED")) {
      msg = "Hết hạn mức sử dụng (429). Vui lòng thử lại sau.";
    }
    
    return { success: false, message: msg };
  }
}

export async function generateCharacterProfile(character: CharacterProfile): Promise<Partial<CharacterProfile>> {
  const ai = createGeminiClient();
  const model = getSelectedModel();

  const systemInstruction = `
    Bạn là hệ thống tạo hồ sơ nhân vật cho nhân vật ${character.name}.
    Tính cách: ${character.personality_traits}.
    Nghề nghiệp: ${character.occupation}.

    NHIỆM VỤ: Tạo thông tin bổ sung cho hồ sơ nhân vật nếu thông tin hiện tại còn trống hoặc cần làm mới.
    Hãy tạo ra thông tin thú vị, phù hợp với tính cách và bối cảnh của nhân vật.

    PHẢN HỒI LÀ JSON CHÍNH XÁC.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "Tiểu đề, danh xưng ngắn gọn của nhân vật (ví dụ: Nữ thần trí tuệ, Học sinh trung học)" },
      bio: { type: Type.STRING, description: "Tiểu sử chi tiết" },
      strengths: { type: Type.STRING, description: "Điểm mạnh" },
      weaknesses: { type: Type.STRING, description: "Điểm yếu" },
      secrets: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { level: { type: Type.INTEGER }, content: { type: Type.STRING } }, required: ["level", "content"] } },
      fun_facts: { type: Type.ARRAY, items: { type: Type.STRING } },
      tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Danh sách 3-5 tags ngắn gọn mô tả nhân vật (ví dụ: Tsundere, Phép thuật, Học sinh)" },
      story_greeting: { type: Type.STRING, description: "Lời chào đầu tiên của nhân vật trong Story Mode" },
      story_plot: { type: Type.STRING, description: "Tóm tắt bối cảnh hoặc cốt truyện khởi đầu cho Story Mode" }
    }
  };

  try {
    const response = await callWithRetry(
      model,
      (modelName) => makeAiCall(
        modelName,
        [{ role: 'user', parts: [{ text: "Hãy tạo thông tin hồ sơ cho nhân vật." }] }],
        {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: responseSchema
        },
        45000
      ),
      2,
      45000,
      "ProfileAI"
    );

    if (response.usageMetadata) trackTokenUsage(response.usageMetadata);

    return JSON.parse(response.text || "{}");
  } catch (error: any) {
    console.warn("[ProfileAI] Handled Error:", error);
    return {};
  }
}
