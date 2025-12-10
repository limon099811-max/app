import React, { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { Activity, AlertCircle, CheckCircle } from 'lucide-react';

export default function OllamaStatus() {
  const [status, setStatus] = useState({ status: 'checking', model: 'mistral' });

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const checkStatus = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/ollama/status`);
      if (response.ok) {
        const data = await response.json();
        setStatus(data);
      }
    } catch (error) {
      setStatus({ status: 'offline', error: 'Connection failed' });
    }
  };

  const getStatusColor = () => {
    switch (status.status) {
      case 'online':
        return status.model_available ? 'bg-success/20 text-success border-success/50' : 'bg-warning/20 text-warning border-warning/50';
      case 'offline':
        return 'bg-destructive/20 text-destructive border-destructive/50';
      default:
        return 'bg-muted/20 text-muted-foreground border-muted/50';
    }
  };

  const getStatusIcon = () => {
    if (status.status === 'online' && status.model_available) {
      return <CheckCircle className="w-3 h-3" />;
    } else if (status.status === 'offline') {
      return <AlertCircle className="w-3 h-3" />;
    }
    return <Activity className="w-3 h-3" />;
  };

  const getStatusText = () => {
    if (status.status === 'online') {
      return status.model_available 
        ? `Ollama (${status.model})` 
        : `Ollama Online (${status.model} not found)`;
    }
    return status.status === 'offline' ? 'Ollama Offline' : 'Checking...';
  };

  return (
    <Badge className={`px-3 py-1 flex items-center gap-2 ${getStatusColor()}`}>
      {getStatusIcon()}
      <span className="text-xs font-medium">{getStatusText()}</span>
    </Badge>
  );
}