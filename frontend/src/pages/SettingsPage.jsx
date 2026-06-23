import React from 'react';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/ui/Card';
import ReminderSettings from '../components/reminders/ReminderSettings';

function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold text-foreground mb-8">Settings</h1>

      <div className="flex flex-col gap-8">
        {/* Reminders section */}
        <section aria-labelledby="settings-reminders">
          <h2
            id="settings-reminders"
            className="text-xl font-display font-semibold text-foreground mb-4"
          >
            Reminders
          </h2>
          <ReminderSettings />
        </section>

        {/* Account section */}
        <section aria-labelledby="settings-account">
          <h2
            id="settings-account"
            className="text-xl font-display font-semibold text-foreground mb-4"
          >
            Account
          </h2>
          <Card className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm text-foreground-muted">Name</span>
              <span className="text-foreground font-medium">
                {user?.name || 'Not set'}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-foreground-muted">Email</span>
              <span className="text-foreground font-medium">
                {user?.email || 'Not set'}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-foreground-muted">Member since</span>
              <span className="text-foreground font-medium">
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : '—'}
              </span>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}

export default SettingsPage;
