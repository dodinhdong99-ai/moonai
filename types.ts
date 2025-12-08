
import React from 'react';

export type AspectRatio = '9:16' | '16:9' | '1:1' | '4:3' | '3:4' | '21:9';

export interface Option {
  value: string;
  label: string;
}

export interface Measurements {
    bust: string;
    waist: string;
    hips: string;
    bicep: string;
    thigh: string;
    height: string;
    weight: string;
}

export interface ImageFile {
    file: File;
    preview: string;
    base64: string;
    mimeType: string;
}

export interface ModelProfile {
    id: string;
    clothingImage: ImageFile | null;
    isProcessingClothing: boolean;
    enableIsolation: boolean;
    isolationBg: 'white' | 'black';
    faceImage: ImageFile | null;
    bodyImage: ImageFile | null;
    gender: string;
    ageGroup: string;
    bodyType: string;
    hairstyle: string;
    measurements: Measurements;
    confirmedMeasurements: Measurements | null;
    showMeasurements: boolean;
}

// --- History & Session Types for Fashion Studio ---
export interface HistoryItem {
    id: string;
    timestamp: number;
    images: string[];
    settings: {
        modelCount: number;
        scene: string;
        style: string;
        aspectRatio: string;
        numImages: number;
        generationMode?: 'gemini' | 'banana'; 
        bananaModel?: string; 
    };
    profiles: ModelProfile[]; 
}

// --- Angle Editor Types ---
export enum AppStatus {
    IDLE = 'IDLE',
    GENERATING = 'GENERATING',
    SUCCESS = 'SUCCESS',
    ERROR = 'ERROR'
}

export type BatchSize = 1 | 2 | 4;

export interface AngleState {
    rotation: number;
    tilt: number;
    zoom: number;
    aspectRatio: AspectRatio;
    prompt: string;
    scene: string; 
    customScene?: string; 
    quality: 'Standard' | 'HD' | 'Ultra';
    referenceImage: string | null; // base64
    faceLock: boolean;
}

export interface GeneratedImage {
    id: string;
    url: string;
    timestamp: number;
    settings: AngleState;
    isVariation: boolean;
}

// New Types for Banana API
export type BananaModelType = 'GEM_PIX' | 'GEM_PIX_2' | 'IMAGEN_3_5' | 'WHISK';
export type GenerationMode = 'gemini' | 'banana';
export type QualityLevel = 'Standard' | 'High' | 'Ultra';

export interface BananaConfig {
    token: string;
    selectedModel: BananaModelType;
    quality: QualityLevel;
    isValid: boolean;
}

// --- VIDEO STUDIO TYPES (UPDATED) ---

// Type cũ (giữ lại để tương thích, đổi sang string để linh hoạt hơn với các key mới)
export type VideoModelType = string; 

export interface VideoState {
    prompt: string;
    startImage: string | null; // base64
    model: VideoModelType;
    aspectRatio: 'VIDEO_ASPECT_RATIO_LANDSCAPE' | 'VIDEO_ASPECT_RATIO_PORTRAIT';
    isLoading: boolean;
    generatedVideoUrl: string | null;
    error: string | null;
}

// --- CÁC TYPE MỚI THÊM VÀO CHO VEO 3.1 ---
export type VideoModelOption = 'standard' | 'relaxed';
export type VideoAspectRatio = '16:9' | '9:16';

export interface VideoConfig {
    model: VideoModelOption;
    ratio: VideoAspectRatio;
}

// --- BANNER STUDIO TYPES ---
export interface TextEffect {
    id: string;
    name: string;
    category: string; // New field for categorization
    description: string;
    previewColor: string; // Hex color for UI preview
    cssStyle?: React.CSSProperties; // Optional CSS for "Moon" preview
}

export interface BannerState {
    width: number;
    height: number;
    selectedModel: BananaModelType; // Model selection
    mainText: string;
    subText: string;
    ctaText: string;
    selectedFont: string;
    selectedEffect: string;
    brandColors: string[]; // Hex code array
    logoPosition: string; // e.g., 'top_left', 'center'
    refImages: string[]; // base64 array
    elementImages: string[]; // New: Mandatory Element images
    typoRefImage: string | null; // base64 (General Typo Ref)
    textEffectRefImage: string | null; // base64 (Specific Texture/Effect Ref)
    templateImage: string | null; // New: Full Template/Layout Reference
    productImages: string[]; // base64 array (Main products) - Changed from single productImage
    logoImage: string | null; // base64
    userPrompt: string; // New field for user description/AI suggestion
    generatedBannerUrl: string | null;
}

// New: Batch Task for Banner Studio
export interface BannerTask {
    id: string;
    status: 'pending' | 'processing' | 'success' | 'error';
    url?: string;
    error?: string;
    promptUsed?: string; // Store the prompt used for this task
}

export interface BannerHistoryItem {
    id: string;
    url: string;
    timestamp: number;
    prompt: string;
    stateSnapshot: BannerState; // Allows restoring the exact settings
}

// --- BATCH PROJECT TYPES ---
export interface BatchTask {
    id: string;
    index: number;
    type: 'image' | 'video';
    status: 'pending' | 'processing' | 'success' | 'error';
    input: string; // Image Mode: Prompt | Video Mode: Start Image Base64
    endInput?: string; // Video Mode: End Image Base64 (Optional for interpolation)
    promptText?: string; // Explicit prompt storage for editing
    resultUrl?: string;
    error?: string;
    // Config snapshot
    model?: string; // Stores VideoModelOption or BananaModelType
    ratio?: string; // Stores VideoAspectRatio or Image Ratio
}

// --- AUTH & USER TYPES ---
export interface UserPermissions {
    fashionSuite: boolean; // Includes: Fashion Studio, Angle Editor, Video Studio
    bannerSuite: boolean;  // Includes: Banner Studio, Typographic Studio
    batchSuite: boolean;   // Includes: Batch Projects
    adminDashboard: boolean;
}

export interface User {
    username: string;
    password: string;
    displayName: string;
    permissions: UserPermissions;
    bananaToken?: string; // New: Token provisioned by Admin
    lastActive: number;
    isLoggedIn: boolean;
    action?: 'create' | 'update' | 'delete'; // For Cloud Sync
}
