
'use server';
/**
 * @fileOverview AI flow to analyze reported civic issues using Google Cloud Vision API.
 * Uses Label Detection to classify the issue and Safe Search to check for anomalies.
 * This implementation replaces the previous Gemini-based flow.
 */

// Define the input and output types matching the existing structure used by the client.
export type AnalyzeIssueInput = {
  photoDataUri: string;
  description: string; // Kept for signature compatibility, but not used in this analysis.
};

export type AnalyzeIssueOutput = {
  wasteType: string;
  confidence: number;
  suggestedSeverity: number;
  isAnomaly: boolean;
  aiSummary: string;
};

// Define severity mapping for specific keywords found in Vision API labels.
// Keywords are ordered by priority. The first match will be used.
const CIVIC_ISSUE_KEYWORDS: Record<string, { severity: 'High' | 'Medium' | 'Low', numericSeverity: number }> = {
  'fire': { severity: 'High', numericSeverity: 10 },
  'pothole': { severity: 'High', numericSeverity: 9 },
  'garbage': { severity: 'High', numericSeverity: 8 },
  'trash': { severity: 'High', numericSeverity: 8 },
  'waste': { severity: 'High', numericSeverity: 8 },
  'pollution': { severity: 'High', numericSeverity: 7 },
  'damaged': { severity: 'Medium', numericSeverity: 6 },
  'broken': { severity: 'Medium', numericSeverity: 6 },
  'debris': { severity: 'Medium', numericSeverity: 5 },
  'graffiti': { severity: 'Medium', numericSeverity: 4 },
  'litter': { severity: 'Medium', numericSeverity: 4 },
  'road': { severity: 'Low', numericSeverity: 2 },
  'street': { severity: 'Low', numericSeverity: 2 },
  'sidewalk': { severity: 'Low', numericSeverity: 2 },
};

/**
 * Returns a fallback response when the analysis fails.
 */
function getFallbackResponse(): AnalyzeIssueOutput {
  return {
    wasteType: "Unknown",
    confidence: 0,
    suggestedSeverity: 5, // Default neutral severity
    isAnomaly: false,
    aiSummary: "Image analysis is temporarily unavailable. Please select a category manually."
  };
}

/**
 * Analyzes an image using Google Cloud Vision API to detect civic issues.
 * @param input The analysis input, containing the image data URI.
 * @returns An `AnalyzeIssueOutput` object with the analysis results.
 */
export async function analyzeIssue(input: AnalyzeIssueInput): Promise<AnalyzeIssueOutput> {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_VISION_API_KEY;

  if (!apiKey || apiKey === "YOUR_GOOGLE_VISION_API_KEY_HERE") {
    console.error("Google Vision API key is not configured in .env file.");
    return getFallbackResponse();
  }

  try {
    const base64Image = input.photoDataUri.split(',')[1];
    if (!base64Image) {
      throw new Error("Invalid data URI provided. Could not extract base64 content.");
    }
    
    const requestBody = {
      requests: [
        {
          image: { content: base64Image },
          features: [
            { type: "LABEL_DETECTION", maxResults: 15 },
            { type: "SAFE_SEARCH_DETECTION" },
          ],
        },
      ],
    };

    const apiResponse = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (!apiResponse.ok) {
      const errorData = await apiResponse.json();
      console.error("Google Vision API returned an error:", errorData);
      throw new Error(`API request failed with status: ${apiResponse.status}`);
    }

    const data = await apiResponse.json();
    const visionResponse = data.responses[0];

    if (!visionResponse) {
      throw new Error("Invalid response structure from Vision API.");
    }

    // Process Safe Search for anomaly detection (e.g., spoofed images)
    const safeSearch = visionResponse.safeSearchAnnotation || {};
    const spoofLikelihoods = ['LIKELY', 'VERY_LIKELY'];
    const isAnomaly = spoofLikelihoods.includes(safeSearch.spoof);
    const anomalySummary = isAnomaly ? " The image was flagged as a potential stock or manipulated photo." : "";

    // Process labels to find the most relevant civic issue
    const labels = visionResponse.labelAnnotations || [];
    let topIssue = null;

    for (const keyword of Object.keys(CIVIC_ISSUE_KEYWORDS)) {
      const foundLabel = labels.find((label: any) => label.description.toLowerCase().includes(keyword));
      if (foundLabel) {
        topIssue = {
            keyword: foundLabel.description,
            score: foundLabel.score,
            ...CIVIC_ISSUE_KEYWORDS[keyword]
        };
        break; // Stop after finding the highest-priority keyword match
      }
    }

    if (topIssue) {
      return {
        wasteType: topIssue.keyword,
        confidence: parseFloat(topIssue.score.toFixed(2)),
        suggestedSeverity: topIssue.numericSeverity,
        isAnomaly: isAnomaly,
        aiSummary: `AI detected a potential civic issue related to '${topIssue.keyword}' with ${topIssue.severity} severity.${anomalySummary}`
      };
    } else {
      return {
        wasteType: "Uncategorized",
        confidence: 0,
        suggestedSeverity: 1,
        isAnomaly: isAnomaly,
        aiSummary: `No specific civic issue was automatically detected.${anomalySummary}`
      };
    }

  } catch (error: any) {
    console.error("An error occurred during image analysis:", error.message);
    return getFallbackResponse();
  }
}
