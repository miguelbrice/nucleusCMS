'use server';
/**
 * @fileOverview Provides an AI agent for summarizing long-form articles.
 *
 * - summarizeArticle - A function that handles the article summarization process.
 * - ArticleSummarizationInput - The input type for the summarizeArticle function.
 * - ArticleSummarizationOutput - The return type for the summarizeArticle function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ArticleSummarizationInputSchema = z.object({
  content: z.string().describe('The long-form article content to be summarized.'),
});
export type ArticleSummarizationInput = z.infer<typeof ArticleSummarizationInputSchema>;

const ArticleSummarizationOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the article.'),
});
export type ArticleSummarizationOutput = z.infer<typeof ArticleSummarizationOutputSchema>;

export async function summarizeArticle(
  input: ArticleSummarizationInput
): Promise<ArticleSummarizationOutput> {
  return articleSummarizationFlow(input);
}

const articleSummarizationPrompt = ai.definePrompt({
  name: 'articleSummarizationPrompt',
  input: {schema: ArticleSummarizationInputSchema},
  output: {schema: ArticleSummarizationOutputSchema},
  prompt: `You are an AI content assistant. Your task is to generate a concise summary of the provided long-form article.

Here is the article:

Article: {{{content}}}

Generate a summary that is suitable for a meta description or a social media blurb. The summary should capture the main points and be engaging.`,
});

const articleSummarizationFlow = ai.defineFlow(
  {
    name: 'articleSummarizationFlow',
    inputSchema: ArticleSummarizationInputSchema,
    outputSchema: ArticleSummarizationOutputSchema,
  },
  async input => {
    const {output} = await articleSummarizationPrompt(input);
    if (!output) {
      throw new Error('Failed to generate article summary.');
    }
    return output;
  }
);
