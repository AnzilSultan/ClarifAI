import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Send, Bot, User, Volume2, Copy, Check } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getReport } from '@/services/reportService';
import { sendMessage, getChatHistory, saveChatMessage } from '@/services/chatService';
import { getFirestore, collection, query as fsQuery, orderBy as fsOrderBy, onSnapshot } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

export default function ChatScreen() {
  const { reportId } = useLocalSearchParams<{ reportId: string }>();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [historyLoading, setHistoryLoading] = useState<boolean>(true);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const flatListRef = useRef<FlatList>(null);
  const { t } = useLanguage();

  const { data: report, isLoading: reportLoading } = useQuery({
    queryKey: ['report', reportId],
    queryFn: () => getReport(reportId),
    enabled: !!reportId,
  });

  // Real-time chat history subscription
  useEffect(() => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user || !reportId) return;

    const db = getFirestore();
    const chatRef = collection(db, 'users', user.uid, 'chats', reportId as string, 'messages');
    const q = fsQuery(chatRef, fsOrderBy('timestamp', 'asc'));

    setHistoryLoading(true);
    const unsub = onSnapshot(q, snapshot => {
      const loaded: Message[] = snapshot.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          content: data.content,
          role: data.role,
          timestamp: data.timestamp?.toDate ? data.timestamp.toDate() : new Date(),
        } as Message;
      });
      setMessages(loaded);
      setHistoryLoading(false);
    }, (error) => {
      console.error('❌ Chat snapshot error:', error);
      setHistoryLoading(false);
    });

    return () => unsub();
  }, [reportId]);

  // Removed query-driven history effect; now using real-time subscription above

  const sendMessageMutation = useMutation({
    mutationFn: async ({ message, reportContent }: { message: string; reportContent: string }) => {
      // Save user message to Firebase first
      const userMessage: Message = {
        id: Date.now().toString() + '_user',
        content: message,
        role: 'user',
        timestamp: new Date(),
      };
      
      await saveChatMessage(reportId, userMessage);
      
      // Send to Gemini AI
      const response = await sendMessage(message, reportContent);
      
      // Save assistant response to Firebase
      const assistantMessage: Message = {
        id: Date.now().toString() + '_assistant',
        content: response.completion,
        role: 'assistant',
        timestamp: new Date(),
      };
      
      await saveChatMessage(reportId, assistantMessage);
      
      return { userMessage, assistantMessage };
    },
    onSuccess: ({ userMessage, assistantMessage }) => {
      console.log('✅ Chat mutation success');
      console.log('👤 User message:', userMessage.content.substring(0, 50) + '...');
      console.log('🤖 Assistant message:', assistantMessage.content.substring(0, 50) + '...');
      // Show assistant response immediately; onSnapshot will replace with canonical list
      setMessages(prev => [...prev, assistantMessage]);
      scrollToBottom();
    },
    onError: (error) => {
      console.error('❌ Chat mutation error:', error);
      // Add error message to chat
      const errorMessage: Message = {
        id: Date.now().toString() + '_error',
        content: 'Sorry, I encountered an error processing your message. Please try again.',
        role: 'assistant',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    },
  });

  const generateInitialSummary = React.useCallback(async () => {
    if (!report) return;
    try {
      const summaryResponse = await sendMessage(
        'Please provide a comprehensive summary of this medical document in simple, easy-to-understand language. Focus on key findings, medications, diagnoses, and any recommendations.',
        report.content
      );
      
      const summaryMessage: Message = {
        id: 'auto-summary',
        content: summaryResponse.completion,
        role: 'assistant',
        timestamp: new Date(),
      };
      
      const followUpMessage: Message = {
        id: 'follow-up',
        content: 'What would you like to know more about regarding your medical document? I can explain any medical terms, discuss treatment options, or answer specific questions you might have.',
        role: 'assistant',
        timestamp: new Date(),
      };

      // Persist initial messages so history is consistent across sessions/devices
      await saveChatMessage(reportId as string, summaryMessage);
      await saveChatMessage(reportId as string, followUpMessage);
    } catch (error) {
      console.error('Failed to generate initial summary:', error);
      const greeting: Message = {
        id: 'greeting',
        content: t('aiGreeting', { title: report.title }),
        role: 'assistant',
        timestamp: new Date(),
      };
      await saveChatMessage(reportId as string, greeting);
    }
  }, [report, t]);

  useEffect(() => {
    // After history loads for the first time and is empty, generate initial summary once
    if (!historyLoading && report && messages.length === 0) {
      generateInitialSummary();
    }
  }, [historyLoading, report, messages.length, generateInitialSummary]);



  const handleSendMessage = async () => {
    if (!message.trim() || !report) return;

    const content = message.trim();
    const userMessage: Message = {
      id: Date.now().toString() + '_local',
      content,
      role: 'user',
      timestamp: new Date(),
    };
    // Optimistically show the user message; onSnapshot will replace
    setMessages(prev => [...prev, userMessage]);
    setMessage('');
    scrollToBottom();

    console.log('🛫 Sending chat message for report:', reportId, 'content preview:', content.substring(0, 60));
    sendMessageMutation.mutate({
      message: content,
      reportContent: report.content,
    });
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const copyToClipboard = async (text: string, messageId: string) => {
    try {
      // For web compatibility, we'll use a simple approach
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(text);
      } else {
        // For mobile, we'd use Clipboard from @react-native-clipboard/clipboard
        // For now, we'll just show the copied state
      }
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  const renderFormattedText = (content: string) => {
    // Split content by markdown patterns and render accordingly
    const parts = content.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        // Bold text
        return (
          <Text key={index} style={styles.boldText}>
            {part.slice(2, -2)}
          </Text>
        );
      } else if (part.startsWith('*') && part.endsWith('*') && !part.startsWith('**')) {
        // Italic text
        return (
          <Text key={index} style={styles.italicText}>
            {part.slice(1, -1)}
          </Text>
        );
      } else if (part.startsWith('`') && part.endsWith('`')) {
        // Code text
        return (
          <Text key={index} style={styles.codeText}>
            {part.slice(1, -1)}
          </Text>
        );
      } else {
        // Regular text
        return <Text key={index}>{part}</Text>;
      }
    });
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[
      styles.messageContainer,
      item.role === 'user' ? styles.userMessage : styles.assistantMessage
    ]}>
      <View style={[
        styles.messageIcon,
        item.role === 'user' ? styles.userIcon : styles.assistantIcon
      ]}>
        {item.role === 'user' ? (
          <User size={16} color="white" />
        ) : (
          <Bot size={16} color="white" />
        )}
      </View>
      
      <View style={[
        styles.messageBubble,
        item.role === 'user' ? styles.userBubble : styles.assistantBubble
      ]}>
        <View style={styles.messageTextContainer}>
          <Text style={[
            styles.messageText,
            item.role === 'user' ? styles.userText : styles.assistantText
          ]}>
            {item.role === 'assistant' ? renderFormattedText(item.content) : item.content}
          </Text>
        </View>
        
        {item.role === 'assistant' && (
          <View style={styles.messageActions}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => copyToClipboard(item.content, item.id)}
            >
              {copiedMessageId === item.id ? (
                <Check size={16} color="#10B981" />
              ) : (
                <Copy size={16} color="#6B7280" />
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Volume2 size={16} color="#6B7280" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );

  const renderSuggestedQuestions = () => {
    const suggestions = [
      t('explainTerms'),
      t('whatDoesThisMean'),
      t('nextSteps'),
      t('sideEffects'),
    ];

    return (
      <View style={styles.suggestionsContainer}>
        <Text style={styles.suggestionsTitle}>{t('suggestedQuestions')}</Text>
        {suggestions.map((suggestion, index) => (
          <TouchableOpacity
            key={index}
            style={styles.suggestionButton}
            onPress={() => setMessage(suggestion)}
          >
            <Text style={styles.suggestionText}>{suggestion}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  if (!report) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>{t('loadingReport')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Report Header */}
        <View style={styles.reportHeader}>
          <Text style={styles.reportTitle}>{report.title}</Text>
          <Text style={styles.reportDate}>
            {new Date(report.createdAt).toLocaleDateString()}
          </Text>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            <>
              {messages.length === 1 ? renderSuggestedQuestions() : null}
              {sendMessageMutation.isPending && (
                <View style={styles.typingIndicator}>
                  <View style={styles.typingDots}>
                    <View style={[styles.dot, styles.dot1]} />
                    <View style={[styles.dot, styles.dot2]} />
                    <View style={[styles.dot, styles.dot3]} />
                  </View>
                  <Text style={styles.typingText}>{t('aiTyping')}</Text>
                </View>
              )}
            </>
          }
        />

        {/* Loading overlay for chat history initial load */}
        {historyLoading && (
          <View style={styles.historyOverlay}>
            <ActivityIndicator size="small" color="#2563EB" />
            <Text style={styles.loadingText}>{t('loading')}</Text>
          </View>
        )}

        {/* Input */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              value={message}
              onChangeText={setMessage}
              placeholder={t('askAboutReport')}
              placeholderTextColor="#6B7280"
              multiline
              maxLength={500}
            />
          </View>
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!message.trim() || sendMessageMutation.isPending) && styles.sendButtonDisabled
            ]}
            onPress={handleSendMessage}
            hitSlop={{ left: 12, right: 12, top: 12, bottom: 12 }}
            disabled={!message.trim() || sendMessageMutation.isPending}
          >
            <Send size={20} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  keyboardView: {
    flex: 1,
  },
  reportHeader: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  reportTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  reportDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  userMessage: {
    justifyContent: 'flex-end',
  },
  assistantMessage: {
    justifyContent: 'flex-start',
  },
  messageIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  userIcon: {
    backgroundColor: '#2563EB',
  },
  assistantIcon: {
    backgroundColor: '#10B981',
  },
  messageBubble: {
    maxWidth: '75%',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingRight: 60, // Make room for action buttons
    position: 'relative',
  },
  userBubble: {
    backgroundColor: '#2563EB',
    marginLeft: 'auto',
  },
  assistantBubble: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userText: {
    color: 'white',
  },
  assistantText: {
    color: '#1F2937',
  },
  messageTextContainer: {
    flex: 1,
  },
  boldText: {
    fontWeight: 'bold',
  },
  italicText: {
    fontStyle: 'italic',
  },
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  messageActions: {
    flexDirection: 'row',
    position: 'absolute',
    top: 8,
    right: 8,
    gap: 4,
  },
  actionButton: {
    padding: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  suggestionsContainer: {
    marginTop: 20,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  suggestionButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  suggestionText: {
    fontSize: 14,
    color: '#2563EB',
    fontWeight: '500',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  typingDots: {
    flexDirection: 'row',
    marginRight: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginHorizontal: 2,
  },
  dot1: {
    opacity: 0.4,
  },
  dot2: {
    opacity: 0.7,
  },
  dot3: {
    opacity: 1,
  },
  typingText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  historyOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#F9FAFB',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    maxHeight: 100,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    maxHeight: 80,
  },
  micButton: {
    padding: 8,
    marginLeft: 8,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sendButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 16,
  },
});