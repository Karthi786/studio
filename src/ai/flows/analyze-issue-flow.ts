
'use server';
/**
 * @fileOverview AI flow to analyze reported civic issues using vision models.
 * Detects waste type, estimates severity, and checks for anomalies.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeIssueInputSchema = z.object({
  photoDataUri: z.string().describe("Base64 encoded photo of the issue."),
  description: z.string().describe("User description of the issue."),
});

const AnalyzeIssueOutputSchema = z.object({
  wasteType: z.string().describe("The classified type of waste or issue (e.g., plastic, organic, construction, electrical)."),
  confidence: z.number().describe("Confidence score of the detection (0-1)."),
  suggestedSeverity: z.number().describe("AI estimated severity score (1-10)."),
  isAnomaly: z.boolean().describe("Whether this report appears anomalous or unusual compared to standard civic issues."),
  aiSummary: z.string().describe("Brief technical summary of what was detected."),
});

export type AnalyzeIssueInput = z.infer<typeof AnalyzeIssueInputSchema>;
export type AnalyzeIssueOutput = z.infer<typeof AnalyzeIssueOutputSchema>;

export async function analyzeIssue(input: AnalyzeIssueInput): Promise<AnalyzeIssueOutput> {
  const flow = ai.defineFlow(
    {
      name: 'analyzeIssueFlow',
      inputSchema: AnalyzeIssueInputSchema,
      outputSchema: AnalyzeIssueOutputSchema,
    },
    async (input) => {
      const prompt = ai.definePrompt({
        name: 'analyzeIssuePrompt',
        input: { schema: AnalyzeIssueInputSchema },
        output: { schema: AnalyzeIssueOutputSchema },
        prompt: `You are an AI Urban Intelligence Agent for the city of Madurai. 
Analyze the provided photo and description to categorize the civic issue.

Photo: {{media url=photoDataUri}}
Description: {{{description}}}

Provide a detailed classification including the specific type of waste (if applicable), a confidence score, and a severity rating from 1 to 10 based on public health and safety impact.
Flag it as an anomaly if the report seems fake, misplaced, or highly unusual.`,
      });

      const { output } = await prompt(input);
      return output!;
    }
  );

  return flow(input);
}
