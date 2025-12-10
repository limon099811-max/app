import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Plus, MessageSquare, Trash2, X } from 'lucide-react';

export default function Sidebar({
  open,
  onToggle,
  conversations,
  currentConversationId,
  onNewChat,
  onSelectConversation,
  onDeleteConversation
}) {
  if (!open) return null;

  return (
    <div className="w-80 border-r border-primary/30 glass-effect backdrop-blur-xl flex flex-col relative z-20">
      {/* Header */}
      <div className="p-4 border-b border-primary/30">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-neon-green">CHAT LOGS</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="hover:bg-primary/10"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <Button
          onClick={onNewChat}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground btn-cyber"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>
      </div>

      {/* Conversations List */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-2">
          {conversations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No conversations yet</p>
            </div>
          ) : (
            conversations.map((conversation) => (
              <Card
                key={conversation.id}
                className={`p-3 cursor-pointer transition-all hover:border-primary/50 group ${
                  currentConversationId === conversation.id
                    ? 'border-primary bg-primary/10'
                    : 'border-primary/20 bg-card/40 hover:bg-card/60'
                }`}
                onClick={() => onSelectConversation(conversation.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-foreground truncate">
                      {conversation.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(conversation.updated_at).toLocaleDateString()}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 rounded bg-primary/20 text-primary border border-primary/30">
                        {conversation.mode}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {conversation.messages?.length || 0} msgs
                      </span>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/20 hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteConversation(conversation.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-primary/30">
        <div className="text-xs text-muted-foreground text-center">
          <p>Powered by Ollama</p>
          <p className="text-primary mt-1">Neural Link Active</p>
        </div>
      </div>
    </div>
  );
}