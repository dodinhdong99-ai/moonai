
import { GoogleGenAI, Modality, Part } from "@google/genai";
import {
    ModelProfile,
    AngleState,
    GenerationMode,
    BananaModelType,
    QualityLevel,
    VideoModelType,
    VideoModelOption,
    VideoAspectRatio,
    BannerState
} from '../types';
import { TEXT_EFFECTS } from "../constants";

// --- DYNAMIC API KEY MANAGEMENT ---
let userSelectedKey: string | null = null;
let bananaToken: string | null = null;
let activeBananaModel: BananaModelType = 'GEM_PIX';
let activeQualityLevel: QualityLevel = 'Standard';

// --- WHISK SESSION STATE ---
let whiskWorkflowId: string | null = null;
let whiskSessionId: string | null = null;

export const setApiKey = (key: string) => {
    userSelectedKey = key;
    console.log(`API Key updated.`);
};

export const setBananaConfig = (token: string, model: BananaModelType, quality: QualityLevel = 'Standard') => {
    let cleanToken = token.trim();
    if (cleanToken.toLowerCase().startsWith('bearer ')) {
        cleanToken = cleanToken.substring(7).trim();
    }
    bananaToken = cleanToken;
    activeBananaModel = model;
    activeQualityLevel = quality;

    // Reset Whisk session on config change to force new session
    whiskWorkflowId = null;
    whiskSessionId = null;

    console.log(`Banana Config Updated: Model ${model}, Quality ${quality}`);
};

export const getBananaConfig = () => {
    return { token: bananaToken, model: activeBananaModel, quality: activeQualityLevel };
};

export const validateApiKey = async (key: string): Promise<boolean> => {
    if (!key || !key.trim()) return false;
    try {
        const tempAI = new GoogleGenAI({ apiKey: key });
        await tempAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [{ text: 'test' }] }
        });
        return true;
    } catch (error) {
        console.error("API Key Validation Failed:", error);
        return false;
    }
};

const getGenAI = () => {
    if (userSelectedKey !== null) {
        if (!userSelectedKey.trim()) {
            throw new Error("API Key đang được chọn bị rỗng. Vui lòng nhập Key hợp lệ trong phần quản lý Key.");
        }
        return new GoogleGenAI({ apiKey: userSelectedKey });
    }
    if (process.env.API_KEY) {
        console.log("Using default environment API Key (No user key set).");
        return new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    throw new Error("Chưa có API Key nào được thiết lập. Vui lòng nhập Key trong phần cài đặt.");
};

const fileToGenerativePart = (base64: string, mimeType: string): Part => {
    return {
        inlineData: {
            data: base64,
            mimeType,
        },
    };
};

const getRawBase64 = (input: string): string => {
    if (input.includes(',')) {
        return input.split(',')[1];
    }
    return input;
};

// ============================================================
// 🔥 CORE HELPER: HÀM CONVERT & RESIZE ẢNH (FIXED VERTICAL ISSUE) 🔥
// ============================================================
export const ensurePngFormat = (base64: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        let src = base64;
        if (!base64.startsWith("data:image")) {
            src = `data:image/png;base64,${base64}`;
        }

        const img = new Image();
        img.crossOrigin = "Anonymous";

        img.onload = () => {
            try {
                // Resize logic: Max 1536px to prevent upload errors with huge vertical images
                const MAX_SIZE = 1536;
                let width = img.width;
                let height = img.height;

                if (width > MAX_SIZE || height > MAX_SIZE) {
                    if (width > height) {
                        height = Math.round(height * (MAX_SIZE / width));
                        width = MAX_SIZE;
                    } else {
                        width = Math.round(width * (MAX_SIZE / height));
                        height = MAX_SIZE;
                    }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    throw new Error("Canvas Context Null");
                }

                // Clear and Draw
                ctx.clearRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0, width, height);

                // Force PNG
                const pngBase64 = canvas.toDataURL('image/png');
                resolve(pngBase64);
            } catch (e) {
                console.error("Canvas draw error:", e);
                resolve(src);
            }
        };

        img.onerror = (err) => {
            console.error("Image Load Error:", err);
            resolve(src);
        };

        img.src = src;
    });
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- BANANA API SERVICE ---

interface BananaRequestPayload {
    requests: {
        clientContext: { sessionId: string };
        seed: number;
        imageModelName: string;
        imageAspectRatio: string;
        prompt: string;
        imageInputs: Array<{
            name: string;
            imageInputType: string; // 'IMAGE_INPUT_TYPE_REFERENCE'
        }>;
    }[];
}

const mapAspectRatioToBanana = (ratio: string): string => {
    switch (ratio) {
        case '16:9': return 'IMAGE_ASPECT_RATIO_LANDSCAPE';
        case '9:16': return 'IMAGE_ASPECT_RATIO_PORTRAIT';
        case '1:1': return 'IMAGE_ASPECT_RATIO_SQUARE';
        case '3:4': return 'IMAGE_ASPECT_RATIO_3_4'; // Fallback if API supports it, or use Portrait
        case '4:3': return 'IMAGE_ASPECT_RATIO_4_3'; // Fallback if API supports it, or use Landscape
        case 'WIDE': return 'IMAGE_ASPECT_RATIO_WIDE'; // For Banner
        case 'TALL': return 'IMAGE_ASPECT_RATIO_TALL'; // For Banner
        default: return 'IMAGE_ASPECT_RATIO_SQUARE';
    }
};

const mapModelNameToApi = (uiModel: BananaModelType): string => {
    switch (uiModel) {
        case 'IMAGEN_3_5': return 'R2I';
        case 'GEM_PIX_2': return 'GEM_PIX_2';
        case 'WHISK': return 'WHISK';
        case 'GEM_PIX':
        default: return 'GEM_PIX';
    }
};

// --- WHISK SPECIFIC UTILS ---

const ensureWhiskWorkflow = async (): Promise<{ workflowId: string, sessionId: string }> => {
    if (whiskWorkflowId && whiskSessionId) return { workflowId: whiskWorkflowId, sessionId: whiskSessionId };

    // Generate a fallback session immediately in case API fails
    const fallbackSession = `;${Date.now()}`;
    const fallbackWorkflow = `workflow_${Date.now()}`;

    if (!bananaToken) {
        // If no token, we can't even call the API, but we might proceed if the caller handles it.
        // But usually we need token.
        return { workflowId: fallbackWorkflow, sessionId: fallbackSession };
    }

    try {
        const response = await fetch("https://labs.google/fx/api/trpc/media.createOrUpdateWorkflow", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${bananaToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "json": {
                    "clientContext": {
                        "tool": "BACKBONE",
                        "sessionId": fallbackSession
                    }
                }
            })
        });

        if (!response.ok) {
            console.warn("Whisk Workflow Creation blocked (CORS/Auth). Using fallback IDs.");
            // Do not throw, just use fallback. The generation API might accept it.
            whiskWorkflowId = fallbackWorkflow;
            whiskSessionId = fallbackSession;
            return { workflowId: fallbackWorkflow, sessionId: fallbackSession };
        }

        const data = await response.json();
        let wId = "";
        try {
            if (data.result?.data?.json?.workflowId) wId = data.result.data.json.workflowId;
            else if (data.result?.data?.workflowId) wId = data.result.data.workflowId;
            else if (data[0]?.result?.data?.json?.workflowId) wId = data[0].result.data.json.workflowId;
        } catch (e) { }

        if (!wId) wId = fallbackWorkflow;

        whiskWorkflowId = wId;
        whiskSessionId = fallbackSession;
        return { workflowId: wId, sessionId: fallbackSession };

    } catch (e) {
        console.warn("Whisk Workflow Network Error. Using fallback IDs.");
        whiskWorkflowId = fallbackWorkflow;
        whiskSessionId = fallbackSession;
        return { workflowId: fallbackWorkflow, sessionId: fallbackSession };
    }
}

// Reverting to Standard Upload for reliability across all models
export const uploadBananaImage = async (originalBase64: string): Promise<string> => {
    if (!bananaToken) throw new Error("Missing Banana Token");

    // 1. Convert to PNG and Resize if needed
    const processedBase64 = await ensurePngFormat(originalBase64);

    // 2. Detect MimeType from the processed string (it might remain jpeg if conversion failed or if logic changes)
    let mimeType = "image/png";
    if (processedBase64.startsWith("data:image/jpeg")) mimeType = "image/jpeg";
    if (processedBase64.startsWith("data:image/webp")) mimeType = "image/webp";

    // 3. Strict cleanup of Base64 string
    const cleanBase64 = processedBase64.replace(/^data:image\/[a-zA-Z]+;base64,/, '');

    const url = "https://aisandbox-pa.googleapis.com/v1:uploadUserImage";
    console.log(`--> UPLOADING IMAGE PAYLOAD (Length: ${cleanBase64.length}, Mime: ${mimeType})`);

    // 4. Construct Payload with dynamic mimeType
    const payload = {
        "imageInput": {
            "rawImageBytes": cleanBase64,
            "mimeType": mimeType,
            "isUserUploaded": true
        },
        "clientContext": {
            "sessionId": `;${Date.now()}`,
            "tool": "ASSET_MANAGER"
        }
    };

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${bananaToken}`,
                "Content-Type": "application/json",
                "Origin": "https://labs.google",
                "Referer": "https://labs.google/",
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errText = await response.text();
            if (response.status === 429) {
                throw new Error("Tài khoản Google này đã hết lượt (Quota Exceeded). Vui lòng đổi Token khác!");
            }
            if (response.status === 401 || response.status === 403) {
                throw new Error("Token đã hết hạn (401/403). Vui lòng lấy lại Token mới.");
            }
            console.error("Upload Error Details:", errText);
            throw new Error(`Upload failed: ${response.status} - ${errText.substring(0, 100)}`);
        }

        const text = await response.text();
        const cleanJson = text.replace(/^\)]}'\n/, '');

        let mediaId = "";
        try {
            const data = JSON.parse(cleanJson);
            if (data.mediaGenerationId && data.mediaGenerationId.mediaGenerationId) {
                mediaId = data.mediaGenerationId.mediaGenerationId;
            } else if (data.mediaId) {
                mediaId = data.mediaId;
            }
        } catch (e) {
            const match = text.match(/"(CAM[^"]+)"/);
            if (match && match[1]) mediaId = match[1];
        }

        if (!mediaId) throw new Error("Không lấy được Media ID từ Google.");
        return mediaId;

    } catch (error: any) {
        console.error("Upload Logic Error:", error);
        throw error;
    }
};

export const validateBananaToken = async (token: string): Promise<boolean> => {
    let cleanToken = token.trim();
    if (cleanToken.toLowerCase().startsWith('bearer ')) {
        cleanToken = cleanToken.substring(7).trim();
    }
    if (!cleanToken) return false;

    const url = "https://aisandbox-pa.googleapis.com/v1/projects/50681f5f-9325-426e-90bb-04981170a749/flowMedia:batchGenerateImages";
    const payload: BananaRequestPayload = {
        requests: [{
            clientContext: { sessionId: `;${Date.now()}` },
            seed: 1,
            imageModelName: 'GEM_PIX',
            imageAspectRatio: 'IMAGE_ASPECT_RATIO_SQUARE',
            prompt: "test",
            imageInputs: []
        }]
    };

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${cleanToken}`,
                "Content-Type": "application/json",
                "Origin": "https://labs.google",
                "Referer": "https://labs.google/",
            },
            body: JSON.stringify(payload)
        });

        if (response.status === 401 || response.status === 403) return false;
        return true;
    } catch (e) {
        return false;
    }
};

// Special handler for WHISK API
const callWhiskApi = async (
    prompt: string,
    aspectRatio: string,
    count: number,
    referenceMediaIds: string[] = []
): Promise<string[]> => {
    if (!bananaToken) throw new Error("Chưa có Token Whisk/Labs.");

    // Ensure session exists (using fail-safe logic)
    const { workflowId, sessionId } = await ensureWhiskWorkflow();

    // Determine endpoint & mode
    const isRemix = referenceMediaIds.length > 0;
    const baseUrl = "https://aisandbox-pa.googleapis.com/v1/whisk";
    const url = isRemix
        ? `${baseUrl}:runImageRecipe`
        : `${baseUrl}:generateImage`;

    const generatedUrls: string[] = [];
    const maxAttempts = Math.ceil(count);

    const ar = mapAspectRatioToBanana(aspectRatio);

    for (let i = 0; i < maxAttempts; i++) {
        const seed = Math.floor(Math.random() * 1000000);
        let payload: any = {};

        if (isRemix) {
            // Remix Mode (Recipe)
            payload = {
                "clientContext": {
                    "workflowId": workflowId,
                    "tool": "BACKBONE",
                    "sessionId": sessionId
                },
                "seed": seed,
                "imageModelSettings": {
                    "imageModel": "GEM_PIX",
                    "aspectRatio": ar
                },
                "userInstruction": prompt,
                "recipeMediaInputs": referenceMediaIds.map((id, idx) => ({
                    "mediaInput": {
                        "mediaCategory": idx === 0 ? "MEDIA_CATEGORY_SUBJECT" : "MEDIA_CATEGORY_STYLE", // Simple mapping strategy
                        "mediaGenerationId": id
                    }
                }))
            };
        } else {
            // Text to Image Mode
            payload = {
                "clientContext": {
                    "workflowId": workflowId,
                    "tool": "BACKBONE",
                    "sessionId": sessionId
                },
                "imageModelSettings": {
                    "imageModel": "GEM_PIX",
                    "aspectRatio": ar
                },
                "prompt": prompt,
                "mediaCategory": "MEDIA_CATEGORY_BOARD",
                "seed": seed
            };
        }

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${bananaToken}`,
                    "Content-Type": "application/json",
                    "Origin": "https://labs.google",
                    "Referer": "https://labs.google/",
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const txt = await response.text();
                throw new Error(`Whisk API Error (${response.status}): ${txt.substring(0, 100)}`);
            }

            const data = await response.json();

            const findImages = (obj: any) => {
                if (!obj) return;
                if (obj.imageBytes || obj.encodedImage) {
                    const b64 = obj.imageBytes || obj.encodedImage;
                    generatedUrls.push(`data:image/png;base64,${b64}`);
                } else if (Array.isArray(obj)) {
                    obj.forEach(findImages);
                } else if (typeof obj === 'object') {
                    Object.values(obj).forEach(findImages);
                }
            };
            findImages(data);

            if (generatedUrls.length >= count) break;

        } catch (e) {
            console.error("Whisk Call Failed", e);
            throw e;
        }
    }

    if (generatedUrls.length === 0) {
        throw new Error("Whisk API thành công nhưng không trả về ảnh. (Có thể prompt bị chặn)");
    }

    return generatedUrls.slice(0, count);
}

const callBananaApi = async (
    prompt: string,
    aspectRatio: string,
    count: number,
    referenceMediaIds: string[] = [],
    overrideModel?: BananaModelType // Optional override
): Promise<string[]> => {
    if (!bananaToken) throw new Error("Chưa có Token Banana.");

    // Use override model if provided, else active model
    const apiModelName = mapModelNameToApi(overrideModel || activeBananaModel);

    if (apiModelName === 'WHISK') {
        return callWhiskApi(prompt, aspectRatio, count, referenceMediaIds);
    }

    const PROJECT_ID = "50681f5f-9325-426e-90bb-04981170a749";
    const url = `https://aisandbox-pa.googleapis.com/v1/projects/${PROJECT_ID}/flowMedia:batchGenerateImages`;
    const generatedUrls: string[] = [];

    // Adjust max refs based on model
    let maxRefs = 4;
    if (apiModelName === 'R2I') maxRefs = 3;
    if (apiModelName === 'GEM_PIX_2') maxRefs = 16;

    const validMediaIds = referenceMediaIds.slice(0, maxRefs);
    const imageInputs = validMediaIds.map(id => ({
        name: id,
        imageInputType: "IMAGE_INPUT_TYPE_REFERENCE"
    }));

    const maxAttempts = Math.ceil(count / 2);

    for (let i = 0; i < maxAttempts; i++) {
        const seed = Math.floor(Math.random() * 1000000000);

        const payload: BananaRequestPayload = {
            requests: [{
                clientContext: { sessionId: `;${Date.now()}` },
                seed: seed,
                imageModelName: apiModelName,
                imageAspectRatio: mapAspectRatioToBanana(aspectRatio),
                prompt: prompt,
                imageInputs: imageInputs
            }]
        };

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${bananaToken}`,
                    "Content-Type": "application/json",
                    "Origin": "https://labs.google",
                    "Referer": "https://labs.google/",
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errText = await response.text();
                if (response.status === 401 || response.status === 403) throw new Error("Token Banana đã hết hạn (401). Vui lòng cập nhật Token mới.");
                if (response.status === 429) throw new Error("Tài khoản đã hết lượt tạo ảnh (Quota Exceeded).");
                console.error("Banana API Error:", errText);
                throw new Error(`Labs API Error: ${errText.substring(0, 100)}...`);
            }

            const data = await response.json();

            const findImages = (obj: any) => {
                if (!obj) return;
                if (obj.imageBytes || obj.encodedImage) {
                    const b64 = obj.imageBytes || obj.encodedImage;
                    generatedUrls.push(`data:image/png;base64,${b64}`);
                } else if (Array.isArray(obj)) {
                    obj.forEach(findImages);
                } else if (typeof obj === 'object') {
                    Object.values(obj).forEach(findImages);
                }
            };
            findImages(data);

        } catch (error: any) {
            console.error("Fetch Error:", error);
            throw error;
        }
    }

    if (generatedUrls.length === 0) {
        throw new Error("Labs API thành công nhưng không trả về ảnh. (Có thể prompt bị chặn hoặc ảnh tham chiếu không hợp lệ)");
    }

    return generatedUrls.slice(0, count);
};

// --- VIDEO POLLING SERVICE ---
const pollVideoStatus = async (operationName: string, sceneId: string): Promise<string> => {
    if (!bananaToken) throw new Error("Missing Token");

    const checkUrl = "https://aisandbox-pa.googleapis.com/v1/video:batchCheckAsyncVideoGenerationStatus";
    const maxAttempts = 60; // Increased polling limit

    console.log("--> POLLING VIDEO STATUS...");

    for (let i = 0; i < maxAttempts; i++) {
        await delay(3000);

        const payload = {
            "operations": [
                {
                    "operation": { "name": operationName },
                    "sceneId": sceneId,
                    "status": "MEDIA_GENERATION_STATUS_ACTIVE"
                }
            ]
        };

        try {
            const response = await fetch(checkUrl, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${bananaToken}`,
                    "Content-Type": "application/json",
                    "Origin": "https://labs.google",
                    "Referer": "https://labs.google/",
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                if (response.status === 401 || response.status === 403) throw new Error("Token expired during polling.");
                continue;
            }

            const data = await response.json();
            const op = data.operations?.[0];

            if (op) {
                if (op.status === "MEDIA_GENERATION_STATUS_SUCCESSFUL" && op.operation?.metadata?.video?.fifeUrl) {
                    console.log("--> VIDEO GENERATED SUCCESSFULLY!");
                    return op.operation.metadata.video.fifeUrl;
                }

                if (op.status === "MEDIA_GENERATION_STATUS_FAILED") {
                    console.error("Video Render Failed:", JSON.stringify(op));
                    
                    let msg = "Quá trình tạo video thất bại trên máy chủ Google.";
                    if (op.error && op.error.message) {
                         const rawErr = op.error.message.toLowerCase();
                         if (rawErr.includes("safety") || rawErr.includes("blocked")) {
                             msg = "⚠️ LỖI BỘ LỌC AN TOÀN (Safety Filter): Hình ảnh hoặc Prompt có nội dung nhạy cảm, bạo lực hoặc trẻ em. Vui lòng thay đổi ảnh khác.";
                         } else if (rawErr.includes("quota") || rawErr.includes("resource")) {
                             msg = "⚠️ HẾT QUOTA: Tài khoản Labs của bạn đã hết hạn mức sử dụng hôm nay.";
                         } else if (rawErr.includes("invalid argument")) {
                             msg = "⚠️ LỖI DỮ LIỆU: Định dạng ảnh không hợp lệ (Lỗi 400). Hãy đảm bảo ảnh là PNG/JPG chuẩn.";
                         } else {
                             msg += ` Chi tiết: ${op.error.message}`;
                         }
                    } else {
                        msg += " (Lỗi hệ thống hoặc Prompt không hợp lệ).";
                    }
                    throw new Error(msg);
                }
            }
        } catch (e: any) {
            if (e.message.includes("failed") || e.message.includes("Token") || e.message.includes("bị chặn")) throw e;
            console.warn("Polling warning:", e.message);
        }
    }
    throw new Error("Timeout: Server took too long to render.");
};


// --- VIDEO GENERATOR (UPDATED for T2V & I2V) ---
export const generateLabsVideo = async (
    startImageBase64: string | null,
    prompt: string,
    modelOption: VideoModelOption = 'relaxed',
    ratio: VideoAspectRatio = '16:9',
    endImageBase64?: string | null // Added for interpolation
): Promise<string> => {
    if (!bananaToken) throw new Error("Chưa có Token Banana/Labs.");
    console.log(`Starting Video Generation... Mode: ${modelOption}, Ratio: ${ratio}, Interpolation: ${!!endImageBase64}`);

    // 1. Upload Images
    let startMediaId = null;
    if (startImageBase64) {
        startMediaId = await uploadBananaImage(startImageBase64);
    }

    let endMediaId = null;
    if (endImageBase64) {
        endMediaId = await uploadBananaImage(endImageBase64);
    }

    const seed = Math.floor(Math.random() * 1000000);
    const PROJECT_ID = "50681f5f-9325-426e-90bb-04981170a749";
    const generatedSceneId = `scene_${Date.now()}`;

    // 2. Determine Endpoint & Mode Key based on Inputs
    let endpoint = "https://aisandbox-pa.googleapis.com/v1/video:batchAsyncGenerateVideo";
    let modePrefix = "t2v";

    if (startImageBase64 && endImageBase64) {
        // Mode: Interpolation (Start + End)
        endpoint = "https://aisandbox-pa.googleapis.com/v1/video:batchAsyncGenerateVideoStartAndEndImage";
        modePrefix = "i2v";
    } else if (startImageBase64) {
        // Mode: Start Image only
        endpoint = "https://aisandbox-pa.googleapis.com/v1/video:batchAsyncGenerateVideoStartImage";
        modePrefix = "i2v";
    }

    // User's backup logic: veo_3_1_{mode}_s_fast + modifiers
    let videoModelKey = `veo_3_1_${modePrefix}_s_fast`;
    let aspectRatioString = "VIDEO_ASPECT_RATIO_LANDSCAPE";

    if (ratio === '9:16') {
        videoModelKey += "_portrait";
        aspectRatioString = "VIDEO_ASPECT_RATIO_PORTRAIT";
    }
    videoModelKey += "_ultra_fl";

    if (modelOption === 'relaxed') {
        videoModelKey += "_relaxed";
    }

    console.log(`Resolved Endpoint: ${endpoint}`);
    console.log(`Resolved Key: ${videoModelKey}`);



    const requestItem: any = {
        "aspectRatio": aspectRatioString,
        "seed": seed,
        "metadata": { "sceneId": generatedSceneId },
        "videoModelKey": videoModelKey,
        "textInput": { "prompt": prompt }
    };

    if (startMediaId) {
        requestItem["startImage"] = { "mediaId": startMediaId };
    }

    if (endMediaId) {
        requestItem["endImage"] = { "mediaId": endMediaId };
    }

    const payload = {
        "clientContext": {
            "projectId": PROJECT_ID,
            "tool": "PINHOLE",
            "userPaygateTier": "PAYGATE_TIER_TWO"
        },
        "requests": [requestItem]
    };

    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${bananaToken}`,
            "Content-Type": "application/json",
            "Origin": "https://labs.google",
            "Referer": "https://labs.google/",
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Labs Trigger Error: ${errText.substring(0, 100)}...`);
    }

    const data = await response.json();
    const operationObj = data.operations?.[0];
    if (!operationObj || !operationObj.operation?.name) {
        throw new Error("No Operation ID returned.");
    }

    const operationName = operationObj.operation.name;
    const sceneId = operationObj.sceneId || generatedSceneId;

    return await pollVideoStatus(operationName, sceneId);
};




export const generateRawImage = async (
    prompt: string,
    aspectRatio: string,
    model: BananaModelType,
    referenceMediaIds: string[] = []
): Promise<string> => {
    const results = await callBananaApi(prompt, aspectRatio, 1, referenceMediaIds, model);
    return results[0];
};

export const enhanceImage = async (base64Image: string, mimeType: string): Promise<string> => {
    const ai = getGenAI();
    const rawBase64 = getRawBase64(base64Image);
    const prompt = "Enhance this image to high definition (4K), improve sharpness, lighting, and details while maintaining the original subject and composition accurately. Photorealistic output.";
    const imagePart = fileToGenerativePart(rawBase64, mimeType);
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, { text: prompt }] },
        config: { responseModalities: [Modality.IMAGE] },
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    throw new Error('Enhancement failed.');
};

export const suggestPrompt = async (base64Image: string, mimeType: string): Promise<string> => {
    const ai = getGenAI();
    const rawBase64 = getRawBase64(base64Image);
    const prompt = "Analyze this image and provide a detailed text prompt that would generate an image looking exactly like this one. Output ONLY the prompt string.";
    const imagePart = fileToGenerativePart(rawBase64, mimeType);
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, { text: prompt }] },
    });
    return response.text?.trim() || "";
};

export const generateNewAngle = async (base64Image: string, mimeType: string, settings: AngleState, model: string = 'gemini-2.5-flash-image'): Promise<string> => {
    // 1. Gemini Mode (Original Logic)
    if (model.includes('gemini')) {
        const ai = getGenAI();
        const rawBase64 = getRawBase64(base64Image);
        let transformationDescription = "Generate a new view of the subject in the provided image.";
        if (settings.rotation !== 0) transformationDescription += ` Rotate the camera view by ${settings.rotation} degrees around the subject.`;
        if (settings.tilt !== 0) transformationDescription += ` Tilt the camera ${settings.tilt > 0 ? 'up' : 'down'} by ${Math.abs(settings.tilt)} degrees.`;
        const prompt = `${transformationDescription} Maintain the subject's identity. Output high quality photorealistic image.`;
        const imagePart = fileToGenerativePart(rawBase64, mimeType);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [imagePart, { text: prompt }] },
            config: { responseModalities: [Modality.IMAGE] },
        });
        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
        throw new Error('Angle generation failed.');
    }

    // 2. Banana/Labs Mode (Image-to-Image)
    console.log(`Generating Angle with ${model}...`);
    const rawBase64 = getRawBase64(base64Image);

    // Upload Reference
    const mediaId = await uploadBananaImage(rawBase64);

    // Construct Prompt
    let prompt = `Transform this image.`;
    if (settings.rotation !== 0) prompt += ` Rotate view ${settings.rotation} degrees.`;
    if (settings.tilt !== 0) prompt += ` Tilt camera ${settings.tilt} degrees.`;
    if (settings.prompt) prompt += ` ${settings.prompt}`;
    prompt += ` Maintain identity and style. High quality.`;

    // Call API
    const urls = await callBananaApi(prompt, settings.aspectRatio || '1:1', 1, [mediaId], model as BananaModelType);
    return urls[0];
};

export const editImageWithMask = async (base64Image: string, maskBase64: string, prompt: string): Promise<string> => {
    const ai = getGenAI();
    const cleanImg = getRawBase64(base64Image);
    const cleanMask = getRawBase64(maskBase64);
    const imagePart = fileToGenerativePart(cleanImg, "image/png");
    const maskPart = fileToGenerativePart(cleanMask, "image/png");
    const textPrompt = `Edit the first image using the second image as a mask (white=edit). Instruction: ${prompt}.`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, maskPart, { text: textPrompt }] },
        config: { responseModalities: [Modality.IMAGE] },
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    throw new Error('Editing failed.');
};

export const isolateAndFlattenClothing = async (base64Image: string, mimeType: string, backgroundColor: 'white' | 'black', model: string = 'gemini-2.5-flash-image'): Promise<{ base64: string; mimeType: string }> => {
    // 1. Gemini Mode
    if (model.includes('gemini')) {
        const ai = getGenAI();
        const rawBase64 = getRawBase64(base64Image);
        const textPrompt = `Isolate clothing item, remove background (set to ${backgroundColor}), flat lay view.`;
        const imagePart = fileToGenerativePart(rawBase64, mimeType);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [imagePart, { text: textPrompt }] },
            config: { responseModalities: [Modality.IMAGE] },
        });
        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) return { base64: part.inlineData.data, mimeType: part.inlineData.mimeType };
        }
        throw new Error('Isolation failed.');
    }

    // 2. Banana/Labs Mode
    console.log(`Isolating Clothing with ${model}...`);
    const rawBase64 = getRawBase64(base64Image);
    const mediaId = await uploadBananaImage(rawBase64);
    const prompt = `Isolate clothing item. Remove background. Set background to ${backgroundColor}. Flat lay view. High quality product photography.`;

    const urls = await callBananaApi(prompt, '1:1', 1, [mediaId], model as BananaModelType);

    // Fetch the image from URL and convert to base64 (since the app expects base64)
    // We need a helper to fetch blob and convert to base64. 
    // Since we can't easily do that here without extra fetch logic, we might need to return the URL and handle it in UI, 
    // BUT the UI expects { base64, mimeType }.
    // Let's implement a quick fetch.
    const resp = await fetch(urls[0]);
    const blob = await resp.blob();
    const arrayBuffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    return { base64: base64, mimeType: blob.type };
};

// ... [Existing Fashion & Banner Services - No Change] ...
export const generateFashionImages = async (
    masterPrompt: string,
    shotInstructions: string[],
    modelProfiles: ModelProfile[],
    options?: { mode?: GenerationMode; bananaModel?: string; aspectRatio?: string; scene?: string; style?: string; }
): Promise<string[]> => {
    if (options?.mode === 'banana') {
        const profile = modelProfiles[0];
        const scene = options.scene || "fashion photography studio";
        const style = options.style || "Natural";
        const refMediaIds: string[] = [];
        const imagesToUpload: { b64: string }[] = [];
        if (profile.clothingImage) imagesToUpload.push({ b64: profile.clothingImage.base64 });
        if (profile.faceImage) imagesToUpload.push({ b64: profile.faceImage.base64 });
        if (profile.bodyImage) imagesToUpload.push({ b64: profile.bodyImage.base64 });
        if (imagesToUpload.length > 0) {
            try {
                const uploadPromises = imagesToUpload.map(img => uploadBananaImage(img.b64));
                const ids = await Promise.all(uploadPromises);
                refMediaIds.push(...ids);
            } catch (e) {
                console.warn("Failed to upload some reference images.", e);
            }
        }
        const buildBananaPrompt = (instruction: string) => {
            return `Fashion Model. ${instruction}. Location: ${scene}. Style: ${style}. 8k.`;
        };
        const promises = shotInstructions.map(async (instruction) => {
            const prompt = buildBananaPrompt(instruction);
            try {
                // PASS overrideModel (options.bananaModel)
                const urls = await callBananaApi(prompt, options.aspectRatio || '9:16', 1, refMediaIds, options.bananaModel as BananaModelType);
                return urls[0];
            } catch (e) { return null; }
        });
        const generated = await Promise.all(promises);
        return generated.filter((url): url is string => url !== null);
    }
    return [];
};

export const suggestBannerPrompt = async (state: BannerState): Promise<string> => {
    return "Suggestion";
};

// ==========================================
// 🔥 TYPOGRAPHIC STUDIO SERVICES 🔥
// ==========================================

// HELPER: AI PROMPT SUGGESTION
export const suggestTypoPrompt = async (currentPrompt: string, stage: '2D' | 'EFFECT' | 'EDIT'): Promise<string> => {
    const ai = getGenAI();

    let context = "";
    if (stage === '2D') context = "Suggest a concise 'Style Description' for typography based on the user's input. Focus on visual traits (e.g. font weight, serif/sans, distress, lines).";
    if (stage === 'EFFECT') context = "Suggest a prompt for a high-end 3D text effect or texture. Focus on material, lighting, and detail.";
    if (stage === 'EDIT') context = "Suggest a refinement prompt to improve image quality, sharpness, or specific transformation details.";

    const fullPrompt = `${context} Base idea: "${currentPrompt}". Output ONLY the enhanced prompt string.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: fullPrompt }] },
    });

    return response.text?.trim() || currentPrompt;
};

// Helper to analyze typo style from reference image
export const analyzeTypoStyle = async (base64Image: string): Promise<string> => {
    const ai = getGenAI();
    const rawBase64 = getRawBase64(base64Image);
    const imagePart = fileToGenerativePart(rawBase64, "image/png");

    const prompt = `Analyze the typography style in this image.
    Describe it concisely for an AI generator. 
    Focus on: Font Category (Serif/Sans/Script), Weight, Line variance, Distress/Texture, and Layout mood.
    Example output: "Bold vintage serif with ink bleed edges and tight kerning."`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
        });
        return response.text?.trim() || "";
    } catch (e) {
        console.warn("Style analysis failed:", e);
        return "";
    }
}

// TAB 1: 2D CREATIVE TYPO (UPDATED: 100% REF FIDELITY FLOW)
export const generateCreativeTypo2D = async (
    text: string,
    styleDescription: string, // Changed from userPrompt
    model: BananaModelType = 'GEM_PIX_2',
    refImage?: string | null
): Promise<{ url: string; prompt: string }> => {

    let prompt = `TYPEFACE REPLICATION TASK.\n`;
    prompt += `CONTENT (TEXT): "${text}"\n`;

    const refIds: string[] = [];
    if (refImage) {
        console.log("Uploading 2D Reference Image for Style Replication...");
        const id = await uploadBananaImage(refImage);
        refIds.push(id);
        prompt += `REFERENCE IMAGE: Provided. THIS IS THE STRICT STYLE SOURCE.\n`;
    }

    prompt += `STYLE DESCRIPTION: ${styleDescription}\n`;

    prompt += `\nCRITICAL INSTRUCTIONS:\n`;
    prompt += `1. REPLICATE REF: Copy the Reference Image's font family, weight, kerning, and artistic treatment exactly.\n`;
    prompt += `2. APPLY TO TEXT: Apply this exact style to the word "${text}".\n`;
    prompt += `3. FORMAT: Black text on White background (High Contrast Vector Style) unless the description explicitly asks for color.\n`;
    prompt += `4. NO 3D: Keep it flat/2D graphic design style.\n`;

    // Explicitly reinforce the separation of Content vs Style
    prompt += `\nGOAL: The output should look like the Reference Image but say "${text}".`;

    const urls = await callBananaApi(prompt, '1:1', 1, refIds, model);
    return { url: urls[0], prompt };
};

// TAB 2: 3D / EFFECT TYPO (NOW SUPPORTS 2D EFFECTS)
export const generateTypography3D = async (
    structureImage: string, // From Tab 1 (2D)
    styleImage: string | null, // Optional Ref Effect
    effectDescription: string,
    model: BananaModelType = 'GEM_PIX_2'
): Promise<{ url: string; prompt: string }> => {

    const refIds: string[] = [];

    // 1. Upload Structure Ref (Critical)
    console.log("Uploading Structure Reference (2D)...");
    const structId = await uploadBananaImage(structureImage);
    refIds.push(structId);

    // 2. Upload Style Ref (Optional)
    if (styleImage) {
        console.log("Uploading Style Reference...");
        const styleId = await uploadBananaImage(styleImage);
        refIds.push(styleId);
    }

    // 🔥 SMART PROMPT LOGIC: DETECT 2D VS 3D INTENT
    const is3DIntent = effectDescription.toLowerCase().match(/(3d|render|depth|metal|glass|glossy|plastic|realistic|lighting|shadow)/i);

    let prompt = is3DIntent
        ? `HIGH-END 3D TYPOGRAPHY RENDER.`
        : `ARTISTIC TYPOGRAPHY WITH TEXTURE & COLOR EFFECT.`;

    prompt += `\nEFFECT DESCRIPTION: ${effectDescription} \n`;
    prompt += `\nINSTRUCTION: Apply this visual style to the text structure provided in Reference 1. \n`;

    prompt += `\nRULES: \n`;
    prompt += `- STRICTLY KEEP the shape, font, and layout of Reference 1. Do not distort the letters. \n`;

    if (is3DIntent) {
        prompt += `- Apply realistic lighting, materials (as described), and depth. \n`;
        prompt += `- Octane render style, 8k resolution, sharp focus. \n`;
    } else {
        prompt += `- Apply flat colors, gradients, patterns, or artistic textures (as described). \n`;
        prompt += `- Keep it 2D/Flat if the description suggests (e.g. watercolor, retro print, neon outline). \n`;
        prompt += `- High quality graphic design finish. \n`;
    }

    if (styleImage) {
        prompt += `- REFERENCE 2 (Style): Copy the material/texture/color palette from this image. \n`;
    }

    prompt += `Composition: Centered, isolated on black background.`;

    const urls = await callBananaApi(prompt, '1:1', 1, refIds, model);
    return { url: urls[0], prompt };
};

// REMOVE BACKGROUND HELPER (UPDATED FOR TEXT)
export const removeTypoBackground = async (image: string): Promise<string> => {
    const ai = getGenAI();
    const rawBase64 = getRawBase64(image);

    // Prompt specifically for text isolation
    const textPrompt = `Strictly isolate the text/logo from the background. Make the background transparent (or pure white if transparent not supported). Keep the text edges sharp and clean. Do not alter the text color or texture. Output PNG.`;

    const imagePart = fileToGenerativePart(rawBase64, "image/png");
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, { text: textPrompt }] },
        config: { responseModalities: [Modality.IMAGE] },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) return part.inlineData.data; // Return raw base64 data
    }
    throw new Error('Background removal failed.');
};

// BANNER GENERATION (IMPLEMENTED)
export const generateBanner = async (state: BannerState): Promise<{ url: string; prompt: string }> => {
    // 1. Upload Assets
    const refIds: string[] = [];

    // Products (Mandatory)
    // Updated: Upload multiple product images
    if (state.productImages && state.productImages.length > 0) {
        for (const img of state.productImages) {
            const id = await uploadBananaImage(img);
            refIds.push(id);
        }
    }

    // Template/Layout Ref
    if (state.templateImage) {
        const id = await uploadBananaImage(state.templateImage);
        refIds.push(id);
    }

    // Logo
    if (state.logoImage) {
        const id = await uploadBananaImage(state.logoImage);
        refIds.push(id);
    }

    // Other Refs (limit to avoid error, usually max 4-5 total depending on model)
    // Let's add up to 2 ref images
    for (const img of state.refImages.slice(0, 2)) {
        const id = await uploadBananaImage(img);
        refIds.push(id);
    }

    // Elements
    for (const img of state.elementImages.slice(0, 2)) {
        const id = await uploadBananaImage(img);
        refIds.push(id);
    }

    // 2. Build Prompt
    let prompt = `PROFESSIONAL E-COMMERCE BANNER DESIGN.\n`;
    prompt += `ROLE: High-end graphic designer.\n`;
    prompt += `PRODUCTS: Feature the product(s) from the provided references prominently.\n`;
    // STRICT SHAPE INSTRUCTION
    prompt += `CRITICAL: PRESERVE EXACT PRODUCT SHAPE, GEOMETRY, AND DETAILS. DO NOT DISTORT, CROP, OR ALTER THE PRODUCT FORM. MAINTAIN ORIGINAL ASPECT RATIO OF THE PRODUCT.\n`;

    // Layout
    if (state.templateImage) {
        prompt += `LAYOUT: Strictly follow the composition and geometry of the Template Reference.\n`;
    }

    // Check if text is requested
    const hasText = state.mainText || state.subText || state.ctaText;

    if (hasText) {
        // Text
        prompt += `TEXT CONTENT:\n`;
        if (state.mainText) prompt += `- HEADLINE: "${state.mainText}" (Big, Bold, Hierarchy 1)\n`;
        if (state.subText) prompt += `- SUBTITLE: "${state.subText}" (Smaller, Hierarchy 2)\n`;
        if (state.ctaText) prompt += `- BUTTON/CTA: "${state.ctaText}" (Distinct button style)\n`;

        // Style
        prompt += `\nVISUAL STYLE:\n`;
        if (state.selectedFont !== 'Auto') prompt += `- FONT: ${state.selectedFont} style.\n`;
        if (state.selectedEffect) prompt += `- TEXT EFFECT: ${state.selectedEffect}.\n`;
    } else {
        // STRICT NO TEXT INSTRUCTION
        prompt += `\nNO TEXT: DO NOT generate any text, letters, or words in this image. Absolutely no text overlay. Clean background or product focus only.\n`;
    }

    // Colors
    if (state.brandColors.length > 0) {
        prompt += `- COLOR PALETTE: Use ${state.brandColors.join(', ')} for background accents, buttons, and highlights. Keep product natural.\n`;
    }

    // Logo
    if (state.logoImage) prompt += `- BRANDING: Place the logo at ${state.logoPosition.replace('_', ' ')}.\n`;

    // Elements
    if (state.elementImages.length > 0) {
        prompt += `- ASSETS: Integrate provided element images decoratively.\n`;
    }

    // User Prompt
    if (state.userPrompt) {
        prompt += `\nADDITIONAL INSTRUCTIONS: ${state.userPrompt}\n`;
    }

    prompt += `\nQUALITY: 8k resolution, commercial photography, perfect lighting, sharp rendering.`;

    // 3. Call API
    // Use selected model from state, default to GEM_PIX_2 for best text
    const model = state.selectedModel || 'GEM_PIX_2';

    // Aspect Ratio mapping
    let ar = '1:1';
    if (state.width === 1920 && state.height === 1080) ar = '16:9';
    if (state.width === 1080 && state.height === 1920) ar = '9:16';
    if (state.width === 1440 && state.height === 1080) ar = '4:3';
    if (state.width === 1080 && state.height === 1440) ar = '3:4';

    const urls = await callBananaApi(prompt, ar, 1, refIds, model);

    return { url: urls[0], prompt };
};
