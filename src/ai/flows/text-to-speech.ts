'use server';
/**
 * @fileOverview Text-to-Speech flow for Novaris AI.
 * Now safer for environments using exclusively OpenRouter keys.
 */

import { ai, googleAI } from '@/ai/genkit';
import { z } from 'genkit';
import wav from 'wav';

const TtsInputSchema = z.object({
  text: z.string().describe('The text to convert to speech.'),
  voice: z.enum(['Algenib', 'Achernar', 'Sirius', 'Canopus']).default('Algenib'),
});

const TtsOutputSchema = z.object({
  audioUri: z.string().describe('The audio data as a base64 encoded WAV data URI.'),
});

export async function textToSpeech(input: z.infer<typeof TtsInputSchema>) {
  return ttsFlow(input);
}

const ttsFlow = ai.defineFlow(
  {
    name: 'textToSpeechFlow',
    inputSchema: TtsInputSchema,
    outputSchema: TtsOutputSchema,
  },
  async (input) => {
    try {
      const ttsText = input.text.slice(0, 4000);

      // Note: This requires a valid Google AI key. If using OpenRouter only, this may fail.
      const { media } = await ai.generate({
        model: googleAI.model('gemini-2.5-flash-preview-tts'),
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: input.voice },
            },
          },
        },
        prompt: ttsText,
      });

      if (!media || !media.url) {
        throw new Error('Synthesis failed.');
      }

      const base64Data = media.url.includes(',') 
        ? media.url.substring(media.url.indexOf(',') + 1) 
        : media.url;

      const audioBuffer = Buffer.from(base64Data, 'base64');
      const wavBase64 = await toWav(audioBuffer);

      return {
        audioUri: `data:audio/wav;base64,${wavBase64}`,
      };
    } catch (e) {
      // Fallback if TTS node fails under OpenRouter-only key configuration
      throw new Error('Neural voice synthesis requires native Google AI node. Standard text link remains active.');
    }
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', (d) => bufs.push(d));
    writer.on('end', () => {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
