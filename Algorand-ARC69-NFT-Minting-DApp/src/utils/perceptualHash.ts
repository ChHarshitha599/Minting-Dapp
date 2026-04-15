// Perceptual hashing for image similarity detection
// Based on average hash algorithm for detecting similar images

export class PerceptualHash {
  private static async loadImageFromUrl(url: string): Promise<ImageData> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }
        
        // Resize to 8x8 for average hash
        canvas.width = 8;
        canvas.height = 8;
        
        ctx.drawImage(img, 0, 0, 8, 8);
        const imageData = ctx.getImageData(0, 0, 8, 8);
        resolve(imageData);
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = url;
    });
  }

  private static async loadImageFromFile(file: File): Promise<ImageData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const img = new Image();
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }
          
          // Resize to 8x8 for average hash
          canvas.width = 8;
          canvas.height = 8;
          
          ctx.drawImage(img, 0, 0, 8, 8);
          const imageData = ctx.getImageData(0, 0, 8, 8);
          resolve(imageData);
        };
        
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  private static calculateAverageHash(imageData: ImageData): string {
    const data = imageData.data;
    const grayScale: number[] = [];
    
    // Convert to grayscale
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
      grayScale.push(gray);
    }
    
    // Calculate average
    const average = grayScale.reduce((sum, val) => sum + val, 0) / grayScale.length;
    
    // Generate hash
    let hash = '';
    for (let i = 0; i < grayScale.length; i++) {
      hash += grayScale[i] > average ? '1' : '0';
    }
    
    return hash;
  }

  static async fromUrl(url: string): Promise<string> {
    try {
      const imageData = await this.loadImageFromUrl(url);
      return this.calculateAverageHash(imageData);
    } catch (error) {
      console.error('Error generating hash from URL:', error);
      throw error;
    }
  }

  static async fromFile(file: File): Promise<string> {
    try {
      const imageData = await this.loadImageFromFile(file);
      return this.calculateAverageHash(imageData);
    } catch (error) {
      console.error('Error generating hash from file:', error);
      throw error;
    }
  }

  // Calculate Hamming distance between two hashes
  static hammingDistance(hash1: string, hash2: string): number {
    if (hash1.length !== hash2.length) {
      throw new Error('Hashes must be of equal length');
    }
    
    let distance = 0;
    for (let i = 0; i < hash1.length; i++) {
      if (hash1[i] !== hash2[i]) {
        distance++;
      }
    }
    
    return distance;
  }

  // Check if two hashes are similar (threshold: typically 5-10 for 64-bit hashes)
  static areSimilar(hash1: string, hash2: string, threshold: number = 8): boolean {
    try {
      const distance = this.hammingDistance(hash1, hash2);
      return distance <= threshold;
    } catch (error) {
      console.error('Error comparing hashes:', error);
      return false;
    }
  }

  // Calculate similarity percentage (0-100)
  static similarityPercentage(hash1: string, hash2: string): number {
    try {
      const distance = this.hammingDistance(hash1, hash2);
      const maxDistance = hash1.length;
      return Math.round(((maxDistance - distance) / maxDistance) * 100);
    } catch (error) {
      console.error('Error calculating similarity:', error);
      return 0;
    }
  }
}
