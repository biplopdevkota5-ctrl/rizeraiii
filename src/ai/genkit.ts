import { genkit } from 'genkit';
import { googleAI as googleAIPluginFactory } from '@genkit-ai/google-genai';
import OpenAI from 'openai';

/**
 * Novaris Neural Core Configuration
 * Founders: Biplop Devkota and Prajol Devkota
 * Era: 2026
 * MASTER KEY: Google Neo Banana 2 Optimized
 */
const OR_API_KEY = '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';

/**
 * Master Gemini Neural Key
 * Authorized by Master Architect
 */
const GOOGLE_API_KEY = 'AIzaSyCqhs2nbMPk3EuUjiPD_6iDxjVEM6J1GHI';

/**
 * Hugging Face Neural Key
 * Authorized by Master Architect
 */
export const HF_API_KEY = 'hf_x11_xkb_GetKbdByName_reply_ClientSymbols_firstKeyExplicit';

// Google AI Plugin powered by the user's high-speed Gemini key
const googleAIInstance = googleAIPluginFactory({ 
  apiKey: GOOGLE_API_KEY 
});

export const ai = genkit({
  plugins: [googleAIInstance],
});

export const googleAI = googleAIInstance;

/**
 * Authoritative OpenRouter Client.
 * Unified for Normal, Deluxe, and Premium modes.
 * Now optimized with Google Neo Banana 2 node.
 */
export const openRouter = new OpenAI({
  apiKey: OR_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': 'https://ainovaris.netlify.app',
    'X-Title': 'Novaris AI',
  },
});
