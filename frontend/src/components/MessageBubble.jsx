import React from 'react';
import { Card } from './ui/card';
import { User, Bot, Shield, Bug, Code } from 'lucide-react';

const MODE_ICONS = {
  assistant: Bot,
  hacker: Shield,
  bug_hunter: Bug,
  dev_ops: Code,
  code_review: Code
};

const MODE_COLORS = {
  assistant: 'text-primary',
  hacker: 'text-destructive',
  bug_hunter: 'text-warning',
  dev_ops: 'text-secondary',
  code_review: 'text-accent'
};

export default function MessageBubble({ message, mode }) {
  const isUser = message.role === 'user';
  const Icon = isUser ? User : MODE_ICONS[mode] || Bot;
  const iconColor = isUser ? 'text-secondary' : MODE_COLORS[mode] || 'text-primary';

  return (
    <div className={`flex gap-4 message-fade-in ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`flex-shrink-0 w-10 h-10 rounded-lg border-2 flex items-center justify-center ${
        isUser ? 'border-secondary/50 bg-secondary/10' : 'border-primary/50 bg-primary/10'
      }`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>

      {/* Message Content */}
      <Card className={`flex-1 max-w-3xl p-4 ${
        isUser 
          ? 'bg-secondary/20 border-secondary/30' 
          : 'bg-card/60 border-primary/30 glass-effect'
      }`}>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {isUser ? 'USER' : mode.toUpperCase().replace('_', ' ')}
            </span>
            <span className="text-xs text-muted-foreground">
              {new Date(message.timestamp).toLocaleTimeString()}
            </span>
          </div>
          
          <div className="text-foreground whitespace-pre-wrap leading-relaxed">
            {message.content}
          </div>
        </div>
      </Card>
    </div>
  );
}