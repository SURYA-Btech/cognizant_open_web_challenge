import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { NotificationItem } from '@/types/customer';
import type { PatientChatContext } from '@/types/agent';
import { notificationService } from '@/services/api/corporateService';
import { AuthContext } from './AuthContext';

interface NotificationContextValue {
  notifications: NotificationItem[];
  unreadCount: number;
  refresh: () => Promise<void>;
  markAllRead: () => Promise<void>;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  activePatientContext: PatientChatContext | null;
  setActivePatientContext: (ctx: PatientChatContext | null) => void;
  openAssistantWithPatient: (ctx: PatientChatContext) => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useContext(AuthContext);
  const role = auth?.user?.role;
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [activePatientContext, setActivePatientContext] = useState<PatientChatContext | null>(null);

  const refresh = useCallback(async () => {
    if (!role) {
      setNotifications([]);
      return;
    }
    const items = await notificationService.getNotifications(role);
    setNotifications(items);
  }, [role]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const markAllRead = useCallback(async () => {
    if (!role) return;
    await notificationService.markAllRead(role);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [role]);

  const openAssistantWithPatient = useCallback((ctx: PatientChatContext) => {
    setActivePatientContext(ctx);
    setAssistantOpen(true);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        refresh,
        markAllRead,
        assistantOpen,
        setAssistantOpen,
        activePatientContext,
        setActivePatientContext,
        openAssistantWithPatient,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
