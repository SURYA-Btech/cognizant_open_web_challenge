import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { AssistantChatWorkspace } from '@/components/assistant/AssistantChatWorkspace';

export const AssistantPage: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-brand-text">
          MediSure AI Assistant
        </h2>
        <p className="text-xs text-brand-muted">
          Role-aware multi-agent assistant backed by replaceable mock orchestration services.
        </p>
      </div>
      <AssistantChatWorkspace role={user.role} />
    </div>
  );
};
