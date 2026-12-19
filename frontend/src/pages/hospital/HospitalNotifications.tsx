import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/utils/dates';

export const HospitalNotifications: React.FC = () => {
  const navigate = useNavigate();
  const { notifications, unreadCount, markAllRead } = useNotifications();

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A4D68]">Hospital Notifications</h2>
          <p className="text-xs text-brand-muted">
            Updates from Insurance AI Agent responses, cashless decisions, and claim reviews.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={markAllRead} disabled={unreadCount === 0}>
          <CheckCheck className="h-4 w-4" />
          Mark all read ({unreadCount})
        </Button>
      </div>

      {notifications.length === 0 ? (
        <Card className="p-10 text-center text-xs text-brand-muted">
          No notifications yet for NovaCare Hospital.
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`p-4 cursor-pointer transition-colors hover:bg-slate-50 ${
                !n.read ? 'border-teal-300 bg-teal-50/30' : ''
              }`}
              onClick={() => n.link && navigate(n.link)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-brand-navy">{n.title}</p>
                    <p className="mt-0.5 text-brand-muted">{n.message}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(n.createdAt)}</p>
                  </div>
                </div>
                {!n.read && <Badge variant="teal">New</Badge>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
