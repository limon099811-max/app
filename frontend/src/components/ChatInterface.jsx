import React, { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card } from './ui/card';
import { toast } from 'sonner';
import { Mic, MicOff, Send, Terminal } from 'lucide-react';
import VoiceControl from './VoiceControl';
import MessageBubble from './MessageBubble';

export default function ChatInterface({ mode, conversationId, onConversationCreated }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load conversation if conversationId changes
  useEffect(() => {
    if (conversationId) {
      loadConversation(conversationId);
    } else {
      setMessages([]);
    }
  }, [conversationId]);

  const loadConversation = async (id) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/conversations/${id}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
      toast.error('Failed to load conversation');
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    // Add user message immediately
    const newUserMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, newUserMessage]);

    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          mode: mode,
          conversation_id: conversationId
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Add assistant message
        const assistantMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.response,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, assistantMessage]);

        // Update conversation ID if this was a new conversation
        if (!conversationId && data.conversation_id) {
          onConversationCreated(data.conversation_id);
        }

        // Show warning if fallback mode
        if (data.fallback) {
          toast.warning('Ollama is not available. Using fallback responses.');
        }
      } else {
        toast.error('Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleVoiceInput = (transcript) => {
    setInput(transcript);
    // Auto-send voice input
    setTimeout(() => {
      if (transcript) {
        sendMessage();
      }
    }, 100);
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-4">
              <Terminal className="w-16 h-16 mx-auto text-primary/50" />
              <h2 className="text-2xl font-bold text-neon-green">SYSTEM READY</h2>
              <p className="text-muted-foreground">Initialize neural interface to begin...</p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble key={message.id} message={message} mode={mode} />
          ))
        )}
        
        {isLoading && (
          <div className="flex items-center gap-2 text-primary">
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <span className="text-sm ml-2">Processing...</span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-primary/30 bg-card/50 backdrop-blur-xl p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="p-4 border-neon bg-card/80 backdrop-blur-sm">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter command or query..."
                  className="min-h-[60px] max-h-[200px] resize-none bg-input border-primary/30 focus:border-primary text-foreground placeholder:text-muted-foreground"
                  disabled={isLoading}
                />
              </div>
              
              <div className="flex gap-2">
                <VoiceControl
                  onTranscript={handleVoiceInput}
                  isListening={isListening}
                  setIsListening={setIsListening}
                />
                
                <Button
                  onClick={sendMessage}
                  disabled={!input.trim() || isLoading}
                  className="h-[60px] px-6 bg-primary hover:bg-primary/90 text-primary-foreground btn-cyber"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </Card>
          
          <p className="text-xs text-muted-foreground text-center mt-2">
            Press Enter to send • Shift+Enter for new line • Click mic for voice input
          </p>
        </div>
      </div>
    </div>
  );
}