import axios from "axios";
import OpenAI from "openai";
import { CoachingOptions } from "@/services/Options";

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

// Utility for retry with exponential backoff
const retryWithBackoff = async (fn, retries = MAX_RETRIES, delay = RETRY_DELAY) => {
    let lastError;
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;
            if (i < retries - 1) {
                await new Promise(r => setTimeout(r, delay * Math.pow(2, i)));
            }
        }
    }
    throw lastError;
};

// Cache for token to avoid unnecessary API calls
let cachedToken = null;
let tokenExpiry = null;

export const getToken = async (forceRefresh = false) => {
    // Return cached token if still valid (with 5 minute buffer)
    if (!forceRefresh && cachedToken && tokenExpiry && Date.now() < tokenExpiry - 300000) {
        console.log('Using cached token');
        return cachedToken;
    }

    try {
        const result = await retryWithBackoff(async () => {
            const response = await axios.get('/api/getToken', {
                timeout: 15000 // 15 second timeout
            });
            return response;
        });
        
        const tokenData = result.data;
        console.log('Token response:', typeof tokenData, tokenData);
        
        // Handle error responses
        if (tokenData?.error) {
            throw new Error(tokenData.error);
        }
        
        // Extract token string from various response formats
        let token;
        if (typeof tokenData === 'string') {
            token = tokenData;
        } else if (typeof tokenData === 'object' && tokenData !== null) {
            // API now returns { token: "..." }
            token = tokenData.token || tokenData;
            if (typeof token === 'object') {
                token = token.token || JSON.stringify(token);
            }
        }
        
        // Validate token
        if (!token || typeof token !== 'string' || token.length < 10) {
            console.error('Invalid token format:', tokenData);
            throw new Error('Invalid token format received');
        }
        
        // Cache the token (expires in 1 hour)
        cachedToken = token;
        tokenExpiry = Date.now() + 3600000;
        
        console.log('Token cached successfully, length:', token.length);
        return token;
    } catch (error) {
        console.error('Failed to get token:', error);
        // Clear cache on error
        cachedToken = null;
        tokenExpiry = null;
        throw new Error('Failed to get authentication token: ' + (error.message || 'Unknown error'));
    }
};

const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.NEXT_PUBLIC_AI_OPENROUTER,
    dangerouslyAllowBrowser: true
});

export const AIModel = async(topic, coachingOption, lastTwoConversation) => {
    const option = CoachingOptions.find((item) => item.name == coachingOption);
    const PROMPT = (option.prompt).replace('{user_topic}', topic);
    const completion = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-exp:free",
        messages: [
            {role: 'assistant', content: PROMPT},
            ...lastTwoConversation
        ],
    });
    console.log(completion.choices[0].message);
    return completion.choices[0]?.message;
}

export const AIModelToGenerateFeedbackAndNotes = async(coachingOption, conversation) => {
    const option = CoachingOptions.find((item) => item.name == coachingOption);
    const PROMPT = (option.summeryPrompt);

    const completion = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-exp:free",
        messages: [
            ...conversation,
            {role: 'assistant', content: PROMPT},
        ],
    });
    console.log(completion.choices[0].message);
    return completion.choices[0]?.message;
}

// Global state to track if audio is currently playing
let currentAudio = null;
let isSpeaking = false;

// Get speaking state
export const getIsSpeaking = () => isSpeaking;

// Stop any current speech
export const stopSpeaking = () => {
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
    }
    isSpeaking = false;
};

// Text-to-Speech using Python backend or browser fallback
export const ConvertTextToSpeech = async (text, onStart, onEnd) => {
    if (!text || text.trim() === '') return null;
    
    // Stop any ongoing speech first
    stopSpeaking();
    isSpeaking = true;
    
    if (onStart) onStart();

    try {
        // Try Python TTS server first
        const response = await axios.post('http://localhost:5000/api/tts', {
            text: text,
            lang: 'en'
        }, {
            responseType: 'blob',
            timeout: 30000 // 30 second timeout
        });

        const audioBlob = new Blob([response.data], { type: 'audio/mpeg' });
        const audioUrl = URL.createObjectURL(audioBlob);
        currentAudio = new Audio(audioUrl);
        
        return new Promise((resolve) => {
            currentAudio.onended = () => {
                URL.revokeObjectURL(audioUrl);
                currentAudio = null;
                isSpeaking = false;
                if (onEnd) onEnd();
                resolve(audioUrl);
            };
            
            currentAudio.onerror = () => {
                URL.revokeObjectURL(audioUrl);
                currentAudio = null;
                isSpeaking = false;
                if (onEnd) onEnd();
                resolve(null);
            };
            
            currentAudio.play().catch((err) => {
                console.log('Audio play error:', err);
                isSpeaking = false;
                if (onEnd) onEnd();
                resolve(null);
            });
        });
    } catch (error) {
        console.log('Python TTS not available, using browser fallback:', error.message);
        
        // Fallback to browser's built-in speech synthesis
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            const synth = window.speechSynthesis;
            
            // Cancel any ongoing speech
            synth.cancel();
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1;
            utterance.pitch = 1;
            utterance.volume = 1;
            
            // Wait for voices to load
            let voices = synth.getVoices();
            if (voices.length === 0) {
                await new Promise(resolve => {
                    synth.onvoiceschanged = () => {
                        voices = synth.getVoices();
                        resolve();
                    };
                    setTimeout(resolve, 500);
                });
                voices = synth.getVoices();
            }
            
            // Try to find a good English voice
            const preferredVoice = voices.find(v => 
                v.name.includes('Google US English') || 
                v.name.includes('Microsoft David') ||
                v.name.includes('Microsoft Zira') ||
                (v.lang.includes('en') && v.name.includes('Female'))
            ) || voices.find(v => v.lang.includes('en')) || voices[0];
            
            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }

            return new Promise((resolve) => {
                utterance.onend = () => {
                    isSpeaking = false;
                    if (onEnd) onEnd();
                    resolve(null);
                };
                
                utterance.onerror = () => {
                    isSpeaking = false;
                    if (onEnd) onEnd();
                    resolve(null);
                };
                
                synth.speak(utterance);
            });
        }
        
        isSpeaking = false;
        if (onEnd) onEnd();
        return null;
    }
}