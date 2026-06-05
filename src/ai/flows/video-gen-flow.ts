'use server';
/**
 * @fileOverview AI Flow to generate short video teasers for articles using Veo.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'genkit';

const VideoGenInputSchema = z.object({
  prompt: z.string().describe('The description of the video to generate.'),
});
export type VideoGenInput = z.infer<typeof VideoGenInputSchema>;

const VideoGenOutputSchema = z.object({
  videoUrl: z.string().describe('The data URI or URL of the generated video.'),
});
export type VideoGenOutput = z.infer<typeof VideoGenOutputSchema>;

export async function generateVideoTeaser(input: VideoGenInput): Promise<VideoGenOutput> {
  return videoGenFlow(input);
}

const videoGenFlow = ai.defineFlow(
  {
    name: 'videoGenFlow',
    inputSchema: VideoGenInputSchema,
    outputSchema: VideoGenOutputSchema,
  },
  async (input) => {
    // Note: Video generation is slow and has tight rate limits.
    // Using Veo 2.0 for high quality 5-second teasers.
    let { operation } = await ai.generate({
      model: googleAI.model('veo-2.0-generate-001'),
      prompt: `Create a professional cinematic teaser for: ${input.prompt}. High quality, 4k, digital art style.`,
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
      throw new Error('Failed to start video generation.');
    }

    // Polling for completion (Simplified for the prototype)
    let attempts = 0;
    while (!operation.done && attempts < 20) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
      operation = await ai.checkOperation(operation);
      attempts++;
    }

    if (operation.error) {
      throw new Error('Video generation failed: ' + operation.error.message);
    }

    const videoPart = operation.output?.message?.content.find((p) => !!p.media);
    if (!videoPart || !videoPart.media) {
      throw new Error('No video data returned from model.');
    }

    // In a real production app, we would fetch and store this. 
    // For the prototype, we return the media URL.
    // Note: The client will need the API key to fetch directly if it's a temporary Google URL,
    // but here we assume the operation output gives us a usable reference.
    return { videoUrl: videoPart.media.url };
  }
);
