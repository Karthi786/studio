'use server';
/**
 * @fileOverview AI flow to analyze reported civic issues using vision models.
 * Detects waste type, estimates severity, and checks for anomalies.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeIssueInputSchema = z.object({
  photoDataUri: z.string().describe("A photo of the issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  description: z.string().describe("User's text description of the issue."),
});

const AnalyzeIssueOutputSchema = z.object({
  wasteType: z.string().describe("The classified type of waste or issue (e.g., plastic, organic, construction, electrical, pothole)."),
  confidence: z.number().describe("Confidence score of the detection (0-1)."),
  suggestedSeverity: z.number().describe("AI estimated severity score (1-10) based on visual evidence and context."),
  isAnomaly: z.boolean().describe("Whether this report appears to be fake, AI-generated, a stock photo, or otherwise anomalous/irrelevant for a civic issue report."),
  aiSummary: z.string().describe("A brief, one-sentence technical summary of what was detected and why the severity score was given."),
});

export type AnalyzeIssueInput = z.infer<typeof AnalyzeIssueInputSchema>;
export type AnalyzeIssueOutput = z.infer<typeof AnalyzeIssueOutputSchema>;

export async function analyzeIssue(input: AnalyzeIssueInput): Promise<AnalyzeIssueOutput> {
  const analyzeIssueFlow = ai.defineFlow(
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
        prompt: `You are an AI Urban Intelligence Agent for the city of Madurai, specializing in civic issue validation. Your primary task is to analyze an image and a description to validate and classify a reported problem.

Your analysis must perform three tasks:
1.  **Classification**: Identify the specific type of issue (e.g., 'Garbage Overflow', 'Pothole', 'Broken Streetlight', 'Construction Debris').
2.  **Severity Assessment**: Assign a severity score from 1 (minor) to 10 (critical) based on factors like the volume of waste, potential danger, and public health impact visible in the image.
3.  **Anomaly Detection**: This is critical. You must determine if the image is a legitimate, real-world photo of a civic issue. Flag it as an anomaly if it appears to be a screenshot, a stock photo, an obviously AI-generated image, or completely irrelevant (e.g., a selfie, a meme). A real photo should have natural lighting, shadows, and perspective.

Analyze the following report:
Photo: {{media url=photoDataUri}}
Description: {{{description}}}

Provide your output in the required JSON format. The 'aiSummary' should be a concise justification for your findings.`,
      });

      const { output } = await prompt(input);
      return output!;
    }
  );

  return analyzeIssueFlow(input);
}
