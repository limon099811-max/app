import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import Sidebar from './components/Sidebar';
import ModeSelector from './components/ModeSelector';
import OllamaStatus from './components/OllamaStatus';
import MatrixRain from './components/MatrixRain';
import { Toaster } from './components/ui/sonner';
import './App.css';

export default function App() {
  const [selectedMode, setSelectedMode] = useState('assistant');
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Load conversations
  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/conversations`);
      if (response.ok) {
        const data = await response.json();
        setConversations(data);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const handleNewChat = () => {
    setCurrentConversationId(null);
  };

  const handleSelectConversation = (conversationId) => {
    setCurrentConversationId(conversationId);
  };

  const handleDeleteConversation = async (conversationId) => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/conversations/${conversationId}`,
        { method: 'DELETE' }
      );
      if (response.ok) {
        setConversations(conversations.filter(c => c.id !== conversationId));
        if (currentConversationId === conversationId) {
          setCurrentConversationId(null);
        }
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
    }
  };

  return (
    <div className="app-container flex h-screen overflow-hidden relative">
      {/* Matrix Rain Background */}
      <MatrixRain />
      
      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        conversations={conversations}
        currentConversationId={currentConversationId}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={handleDeleteConversation}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative z-10">
        {/* Header */}
        <header className="border-b border-primary/30 glass-effect backdrop-blur-xl">
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {!sidebarOpen && (
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              )}
              <div>
                <h1 className="text-2xl font-bold text-neon-green tracking-wider">
                  CYBER<span className="text-neon-cyan">AI</span>
                </h1>
                <p className="text-xs text-muted-foreground">Neural Interface v2.1</p>
              </div>
            </div>
            
            <OllamaStatus />
          </div>
          
          {/* Mode Selector */}
          <div className="px-6 pb-4">
            <ModeSelector selectedMode={selectedMode} onModeChange={setSelectedMode} />
          </div>
        </header>

        {/* Chat Interface */}
        <ChatInterface
          mode={selectedMode}
          conversationId={currentConversationId}
          onConversationCreated={(id) => {
            setCurrentConversationId(id);
            fetchConversations();
          }}
        />
      </div>

      {/* Toast Notifications */}
      <Toaster position="top-right" />
    </div>
  );
}