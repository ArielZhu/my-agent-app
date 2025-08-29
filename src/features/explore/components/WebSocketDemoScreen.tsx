import appConfig from '@/config';
import { ThemedText } from '@/src/shared/components/ui/ThemedText';
import { ThemedView } from '@/src/shared/components/ui/ThemedView';
import { useAppTheme } from '@/src/shared/theme';
import React, { useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { io, Socket } from 'socket.io-client';

interface Message {
  id: string;
  text: string;
  timestamp: Date;
  sender: 'user' | 'other';
  username: string;
}

interface User {
  id: string;
  username: string;
  isOnline: boolean;
}

export default function WebSocketDemoScreen() {
  const theme = useAppTheme();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [username] = useState('User_' + Math.random().toString(36).substr(2, 9));
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [roomId] = useState('demo-room');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    // 初始化WebSocket连接
    const newSocket = io(appConfig.websocket.url, {
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: appConfig.websocket.maxReconnectAttempts,
      reconnectionDelay: appConfig.websocket.reconnectInterval,
    });

    // 连接事件
    newSocket.on('connect', () => {
      console.log('✅ WebSocket Connected:', newSocket.id);
      setIsConnected(true);

      // 加入房间
      newSocket.emit('join-room', {
        roomId,
        username,
      });
    });

    newSocket.on('disconnect', () => {
      console.log('❌ WebSocket Disconnected');
      setIsConnected(false);
    });

    // 接收新消息
    newSocket.on(
      'new-message',
      (data: {
        id: string;
        text: string;
        timestamp: string;
        username: string;
        senderId: string;
      }) => {
        const newMessage: Message = {
          id: data.id,
          text: data.text,
          timestamp: new Date(data.timestamp),
          sender: data.senderId === newSocket.id ? 'user' : 'other',
          username: data.username,
        };

        setMessages(prev => [...prev, newMessage]);

        // 自动滚动到底部
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    );

    // 用户在线状态更新
    newSocket.on('users-update', (users: User[]) => {
      setOnlineUsers(users);
    });

    // 系统消息
    newSocket.on('system-message', (data: { message: string }) => {
      const systemMessage: Message = {
        id: Date.now().toString(),
        text: data.message,
        timestamp: new Date(),
        sender: 'other',
        username: 'System',
      };
      setMessages(prev => [...prev, systemMessage]);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [roomId, username]);

  const sendMessage = () => {
    if (!socket || !inputText.trim()) return;

    const messageData = {
      roomId,
      text: inputText.trim(),
      username,
      timestamp: new Date().toISOString(),
    };

    socket.emit('send-message', messageData);
    setInputText('');
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View
      style={[
        styles.messageContainer,
        item.sender === 'user' ? styles.userMessage : styles.otherMessage,
      ]}
    >
      <View
        style={[
          styles.messageBubble,
          { backgroundColor: item.sender === 'user' ? theme.colors.primary : theme.colors.surface },
        ]}
      >
        {item.sender === 'other' && (
          <Text style={[styles.username, { color: theme.colors.secondary }]}>{item.username}</Text>
        )}
        <Text
          style={[
            styles.messageText,
            { color: item.sender === 'user' ? theme.colors.background : theme.colors.text },
          ]}
        >
          {item.text}
        </Text>
        <Text style={[styles.timestamp, { color: theme.colors.textSecondary }]}>
          {item.timestamp.toLocaleTimeString()}
        </Text>
      </View>
    </View>
  );

  const renderOnlineUser = ({ item }: { item: User }) => (
    <View style={styles.userItem}>
      <View style={[styles.onlineIndicator, { backgroundColor: theme.colors.success }]} />
      <Text style={[styles.userText, { color: theme.colors.text }]}>{item.username}</Text>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.connectionStatus,
              { backgroundColor: isConnected ? theme.colors.success : theme.colors.error },
            ]}
          />
          <ThemedText type="defaultSemiBold">实时聊天室 ({onlineUsers.length} 在线)</ThemedText>
        </View>
      </View>

      {/* Online Users */}
      <View style={[styles.onlineUsersContainer, { backgroundColor: theme.colors.background }]}>
        <FlatList
          horizontal
          data={onlineUsers}
          renderItem={renderOnlineUser}
          keyExtractor={item => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.onlineUsersList}
        />
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Input */}
      <View style={[styles.inputContainer, { backgroundColor: theme.colors.surface }]}>
        <TextInput
          style={[
            styles.textInput,
            {
              backgroundColor: theme.colors.background,
              color: theme.colors.text,
              borderColor: theme.colors.border,
            },
          ]}
          value={inputText}
          onChangeText={setInputText}
          placeholder="输入消息..."
          placeholderTextColor={theme.colors.textSecondary}
          multiline
          maxLength={500}
          onSubmitEditing={sendMessage}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            {
              backgroundColor: inputText.trim() ? theme.colors.primary : theme.colors.border,
            },
          ]}
          onPress={sendMessage}
          disabled={!inputText.trim() || !isConnected}
        >
          <Text style={[styles.sendButtonText, { color: theme.colors.background }]}>发送</Text>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectionStatus: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  onlineUsersContainer: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  onlineUsersList: {
    paddingHorizontal: 16,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
  },
  onlineIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  userText: {
    fontSize: 12,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  messageContainer: {
    marginVertical: 4,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  otherMessage: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  username: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'right',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
    minHeight: 40,
    maxHeight: 100,
    fontSize: 14,
  },
  sendButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
