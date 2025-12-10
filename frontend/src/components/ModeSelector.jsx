import React from 'react';
import { Button } from './ui/button';
import { Shield, Bug, Code, Bot, Server } from 'lucide-react';

const MODES = [
  {
    id: 'assistant',
    label: 'Assistant',
    icon: Bot,
    description: 'General AI assistance',
    color: 'primary'
  },
  {
    id: 'hacker',
    label: 'Hacker',
    icon: Shield,
    description: 'Cybersecurity expert',
    color: 'destructive'
  },
  {
    id: 'bug_hunter',
    label: 'Bug Hunter',
    icon: Bug,
    description: 'Security researcher',
    color: 'warning'
  },
  {
    id: 'dev_ops',
    label: 'DevOps',
    icon: Server,
    description: 'System administration',
    color: 'secondary'
  },
  {
    id: 'code_review',
    label: 'Code Review',
    icon: Code,
    description: 'Code quality analysis',
    color: 'accent'
  }
];

export default function ModeSelector({ selectedMode, onModeChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {MODES.map((mode) => {
        const Icon = mode.icon;
        const isSelected = selectedMode === mode.id;
        
        return (
          <Button
            key={mode.id}
            onClick={() => onModeChange(mode.id)}
            variant={isSelected ? 'default' : 'outline'}
            className={`btn-cyber transition-all ${
              isSelected
                ? `bg-${mode.color} hover:bg-${mode.color}/90 border-${mode.color} text-${mode.color}-foreground shadow-neon-green`
                : 'border-primary/30 hover:border-primary/50 hover:bg-primary/10'
            }`}
          >
            <Icon className="w-4 h-4 mr-2" />
            <div className="text-left">
              <div className="font-semibold text-sm">{mode.label}</div>
              <div className="text-xs opacity-70">{mode.description}</div>
            </div>
          </Button>
        );
      })}
    </div>
  );
}