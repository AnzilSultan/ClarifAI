const GOOGLE_VISION_API_KEY = 'AIzaSyDn4ycoasGAHaS4wVm8Jy3JK_4Gv9NW6j8';

export const processDocument = async (imageUri: string): Promise<string> => {
  try {
    // Convert image to base64
    const response = await fetch(imageUri);
    const blob = await response.blob();
    const base64 = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]); // Remove data:image/jpeg;base64, prefix
      };
      reader.readAsDataURL(blob);
    });

    // Call Google Vision API
    const visionResponse = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: base64,
              },
              features: [
                {
                  type: 'TEXT_DETECTION',
                  maxResults: 1,
                },
              ],
            },
          ],
        }),
      }
    );

    const visionData = await visionResponse.json();
    
    if (visionData.responses?.[0]?.textAnnotations?.[0]?.description) {
      return visionData.responses[0].textAnnotations[0].description;
    } else {
      throw new Error('No text found in image');
    }
  } catch (error) {
    console.error('OCR processing error:', error);
    throw new Error('Failed to process document');
  }
};

export const highlightMedicalTerms = (text: string): string[] => {
  const medicalTerms = [
    'blood pressure', 'diabetes', 'cholesterol', 'heart rate',
    'prescription', 'dosage', 'medication', 'diagnosis',
    'symptoms', 'treatment', 'therapy', 'mg', 'ml',
    'tablet', 'capsule', 'injection', 'daily', 'twice',
  ];

  const foundTerms: string[] = [];
  const lowerText = text.toLowerCase();

  medicalTerms.forEach(term => {
    if (lowerText.includes(term.toLowerCase())) {
      foundTerms.push(term);
    }
  });

  return foundTerms;
};