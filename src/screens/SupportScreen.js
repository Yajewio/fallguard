import React, { useState, useRef, useEffect } from 'react';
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
  const listRef = useRef(null);

  useEffect(() => {
    speakSupportMessage(INITIAL_MESSAGE.text);
  }, []);

  async function sendMessage() {
    const text = input.trim();
    if (!text) return;

    const userMsg = { id: Date.now().toString(), role: 'user', text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const apiMessages = updatedMessages.map((m) => ({
        role: m.role,
        content: m.text,
      }));

      const reply = await getAISupportResponse(apiMessages);
      const assistantMsg = { id: (Date.now() + 1).toString(), role: 'assistant', text: reply };
      setMessages((prev) => [...prev, assistantMsg]);
      speakSupportMessage(reply);
    } catch (err) {
      console.error(err);
      const errMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: "I'm having trouble connecting right now. If you're seriously injured, please call 911 immediately.",
      };
      setMessages((prev) => [...prev, errMsg]);
      speakSupportMessage(errMsg.text);
    } finally {
      setLoading(false);
    }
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

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />

      {loading && <ActivityIndicator style={styles.loading} color="#1a73e8" />}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Type how you're feeling..."
          value={input}
          onChangeText={setInput}
          onSubmitEditing={sendMessage}
          returnKeyType="send"
          editable={!loading}
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage} disabled={loading}>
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
  messageList: { padding: 12, paddingBottom: 4 },
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 14, marginBottom: 10 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#1a73e8' },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd' },
  bubbleText: { fontSize: 16, lineHeight: 22 },
  userText: { color: '#fff' },
  assistantText: { color: '#222' },
  loading: { marginVertical: 8 },
  inputRow: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  input: { flex: 1, fontSize: 16, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#f0f0f0', borderRadius: 20 },
  sendButton: { marginLeft: 8, backgroundColor: '#1a73e8', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  sendText: { color: '#fff', fontWeight: '700' },
});
