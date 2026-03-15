import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { getAISupportResponse } from '../services/aiSupportService';
import { speakSupportMessage } from '../services/voiceService';
import { callEmergencyServices } from '../services/emergencyCallService';

const INITIAL_MESSAGE = {
  id: '0',
  role: 'assistant',
  text: "I'm FallGuard's support assistant. A fall was detected — are you okay? Can you tell me how you're feeling?",
};

export default function SupportScreen() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [networkError, setNetworkError] = useState(false);
  const listRef = useRef(null);
  const lastUserMsgRef = useRef(null);

  useEffect(() => {
    speakSupportMessage(INITIAL_MESSAGE.text);
  }, []);

  const sendRequest = useCallback(async (userMsg, history) => {
    setLoading(true);
    setNetworkError(false);

    try {
      const apiMessages = history.map((m) => ({
        role: m.role,
        content: m.text,
      }));

      const reply = await getAISupportResponse(apiMessages);
      const assistantMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: reply,
      };
      setMessages((prev) => [...prev.filter((m) => !m.isError), assistantMsg]);
      speakSupportMessage(reply);
    } catch (err) {
      console.error('AI support error:', err);
      setNetworkError(true);
      const errMsg = {
        id: 'error-' + Date.now(),
        role: 'assistant',
        text: "Unable to connect to support right now. Check your internet connection and try again.",
        isError: true,
      };
      setMessages((prev) => [...prev.filter((m) => !m.isError), errMsg]);
    } finally {
      setLoading(false);
    }
  }, []);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { id: Date.now().toString(), role: 'user', text };
    lastUserMsgRef.current = userMsg;
    const updatedHistory = [...messages.filter((m) => !m.isError), userMsg];

    setMessages(updatedHistory);
    setInput('');

    await sendRequest(userMsg, updatedHistory);
  }

  async function retryLastMessage() {
    if (!lastUserMsgRef.current) return;
    // Remove error bubble, keep prior history
    const cleanHistory = messages.filter((m) => !m.isError);
    setMessages(cleanHistory);
    await sendRequest(lastUserMsgRef.current, cleanHistory);
  }

  async function handleCall911() {
    Alert.alert('Call 911?', 'This will dial emergency services.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Call Now',
        style: 'destructive',
        onPress: () => callEmergencyServices(),
      },
    ]);
  }

  function renderMessage({ item }) {
    const isUser = item.role === 'user';

    if (item.isError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{item.text}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={retryLastMessage} disabled={loading}>
            <Text style={styles.retryBtnText}>↺  Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
        <Text style={[styles.bubbleText, isUser ? styles.userText : styles.assistantText]}>
          {item.text}
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <TouchableOpacity style={styles.callButton} onPress={handleCall911}>
        <Text style={styles.callButtonText}>🚨 Call 911</Text>
      </TouchableOpacity>

      {/* Connection error banner */}
      {networkError && !loading && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            ⚠️  No connection to support — tap Retry in the chat
          </Text>
        </View>
      )}

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />

      {loading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator color="#1a73e8" size="small" />
          <Text style={styles.loadingText}>Support is responding…</Text>
        </View>
      )}

      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, loading && styles.inputDisabled]}
          placeholder={loading ? 'Waiting for response…' : "Type how you're feeling…"}
          placeholderTextColor="#aaa"
          value={input}
          onChangeText={setInput}
          onSubmitEditing={sendMessage}
          returnKeyType="send"
          editable={!loading}
        />
        <TouchableOpacity
          style={[styles.sendButton, (loading || !input.trim()) && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={loading || !input.trim()}
        >
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  callButton: {
    backgroundColor: '#e53935',
    margin: 12,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  callButtonText: { color: '#fff', fontWeight: '800', fontSize: 18 },
  errorBanner: {
    backgroundColor: '#fff3cd',
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 10,
    borderRadius: 6,
  },
  errorBannerText: { color: '#7a4f00', fontSize: 14, lineHeight: 20 },
  messageList: { padding: 12, paddingBottom: 4 },
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 14, marginBottom: 10 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#1a73e8' },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd' },
  bubbleText: { fontSize: 16, lineHeight: 22 },
  userText: { color: '#fff' },
  assistantText: { color: '#222' },
  errorContainer: {
    alignSelf: 'flex-start',
    maxWidth: '85%',
    backgroundColor: '#fff8e1',
    borderWidth: 1,
    borderColor: '#ffe082',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
  },
  errorIcon: { fontSize: 18, marginBottom: 4 },
  errorText: { fontSize: 15, color: '#5d4037', lineHeight: 22, marginBottom: 10 },
  retryBtn: {
    backgroundColor: '#1a73e8',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  retryBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  loadingText: { marginLeft: 8, color: '#666', fontSize: 14 },
  inputRow: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  inputDisabled: { opacity: 0.6 },
  sendButton: {
    marginLeft: 8,
    backgroundColor: '#1a73e8',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendButtonDisabled: { backgroundColor: '#90caf9' },
  sendText: { color: '#fff', fontWeight: '700' },
});
