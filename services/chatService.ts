interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

export const sendMessage = async (message: string, reportContent: string): Promise<{ completion: string }> => {
  try {
    const response = await fetch('https://toolkit.rork.com/text/llm/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: `You are a helpful medical AI assistant. You help users understand their medical documents in simple, clear language. Always provide accurate, helpful information while reminding users to consult healthcare professionals for medical advice.

Medical Document Content:
${reportContent}

Please answer questions about this document in a friendly, easy-to-understand way. If asked about medical terms, explain them in simple language. Always remind users that this is for informational purposes and they should consult their healthcare provider for medical advice.`
          },
          {
            role: 'user',
            content: message
          }
        ]
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to get AI response');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Chat service error:', error);
    throw new Error('Failed to send message');
  }
};

export const getChatHistory = async (reportId: string): Promise<ChatMessage[]> => {
  try {
    // Mock chat history - in a real app, this would be stored in a database
    return [];
  } catch (error) {
    console.error('Get chat history error:', error);
    return [];
  }
};

export const saveChatMessage = async (reportId: string, message: ChatMessage): Promise<void> => {
  try {
    // Mock save - in a real app, this would save to a database
    console.log('Saving chat message:', message);
  } catch (error) {
    console.error('Save chat message error:', error);
  }
};