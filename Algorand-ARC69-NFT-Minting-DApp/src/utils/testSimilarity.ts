// Test utility for perceptual hashing
import { PerceptualHash } from './perceptualHash';

export const testPerceptualHash = async () => {
  console.log('Testing perceptual hash functionality...');
  
  // Test with a simple canvas-based image
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    console.error('Could not get canvas context');
    return;
  }
  
  // Draw a simple pattern
  ctx.fillStyle = '#FF0000';
  ctx.fillRect(0, 0, 50, 50);
  ctx.fillStyle = '#00FF00';
  ctx.fillRect(50, 0, 50, 50);
  ctx.fillStyle = '#0000FF';
  ctx.fillRect(0, 50, 50, 50);
  ctx.fillStyle = '#FFFF00';
  ctx.fillRect(50, 50, 50, 50);
  
  const dataUrl = canvas.toDataURL();
  
  try {
    const hash1 = await PerceptualHash.fromUrl(dataUrl);
    console.log('Generated hash 1:', hash1);
    
    // Create a slightly modified version
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(0, 0, 100, 100); // Add white overlay
    
    const dataUrl2 = canvas.toDataURL();
    const hash2 = await PerceptualHash.fromUrl(dataUrl2);
    console.log('Generated hash 2:', hash2);
    
    const similarity = PerceptualHash.similarityPercentage(hash1, hash2);
    console.log('Similarity percentage:', similarity);
    
    const areSimilar = PerceptualHash.areSimilar(hash1, hash2, 8);
    console.log('Are similar (threshold 8):', areSimilar);
    
    return { hash1, hash2, similarity, areSimilar };
  } catch (error) {
    console.error('Test failed:', error);
    return null;
  }
};
