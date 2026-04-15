import { PerceptualHash } from './perceptualHash';

const API = "http://localhost:4000";

export interface SimilarImageResult {
  isSimilar: boolean;
  similarityPercentage?: number;
  existingCid?: string;
  existingHash?: string;
}

export const checkSimilarImage = async (imageUrl: string, cid: string): Promise<SimilarImageResult> => {
  try {
    // Generate perceptual hash for the new image
    const newHash = await PerceptualHash.fromUrl(imageUrl);
    
    // Get all existing hashes from the backend
    const response = await fetch(`${API}/image-hashes/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        newHash,
        cid // Include current CID to exclude self-comparison
      }),
    });

    if (!response.ok) {
      console.error('Failed to check similar images:', response.statusText);
      return { isSimilar: false };
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error checking similar images:', error);
    return { isSimilar: false };
  }
};

export const saveImageHash = async (cid: string, imageUrl: string): Promise<void> => {
  try {
    const hash = await PerceptualHash.fromUrl(imageUrl);
    
    const response = await fetch(`${API}/image-hashes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cid, hash }),
    });

    if (!response.ok) {
      console.error('Failed to save image hash:', response.statusText);
    }
  } catch (error) {
    console.error('Error saving image hash:', error);
  }
};
