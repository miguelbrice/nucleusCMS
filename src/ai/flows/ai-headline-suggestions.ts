'use server';
/**
 * @fileOverview An AI agent that suggests improved headline options for article drafts.
 *
 * - aiHeadlineSuggestions - A function that requests AI suggestions for article headlines.
 * - AIHeadlineSuggestionsInput - The input type for the aiHeadlineSuggestions function.
 * - AIHeadlineSuggestionsOutput - The return type for the aiHeadlineSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIHeadlineSuggestionsInputSchema = z.object({
  articleContent: z
    .string()
    .describe('The full content of the article draft for which to suggest headlines.'),
});
export type AIHeadlineSuggestionsInput = z.infer<
  typeof AIHeadlineSuggestionsInputSchema
>;

const AIHeadlineSuggestionsOutputSchema = z.object({
  suggestedHeadlines: z
    .array(z.string())
    .describe('A list of suggested improved, engaging, and SEO-friendly headlines.'),
});
export type AIHeadlineSuggestionsOutput = z.infer<
  typeof AIHeadlineSuggestionsOutputSchema
>;

export async function aiHeadlineSuggestions(
  input: AIHeadlineSuggestionsInput
): Promise<AIHeadlineSuggestionsOutput> {
  return aiHeadlineSuggestionsFlow(input);
}

const headlineSuggestionsPrompt = ai.definePrompt({
  name: 'headlineSuggestionsPrompt',
  input: {schema: AIHeadlineSuggestionsInputSchema},
  output: {schema: AIHeadlineSuggestionsOutputSchema},
  prompt: `You are an expert content creator specializing in crafting engaging and SEO-friendly headlines.

Given the following article content, generate 5 distinct, improved headline options. Each headline should be:
- Highly engaging to attract readers.
- Optimized for search engines, incorporating relevant keywords naturally.
- Reflective of the article's core content.
- Different from each other in tone or approach.

Article Content:
---
{{{articleContent}}}
---

Your output should be a JSON object with a single key 'suggestedHeadlines' containing an array of these 5 headline strings.`,
});

const aiHeadlineSuggestionsFlow = ai.defineFlow(
  {
    name: 'aiHeadlineSuggestionsFlow',
    inputSchema: AIHeadlineSuggestionsInputSchema,
    outputSchema: AIHeadlineSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await headlineSuggestionsPrompt(input);
    if (!output) {
      throw new Error('Failed to generate headline suggestions.');
    }
    return output;
  }
);
