import React, { useCallback, useEffect, useState } from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import {
  useReminder,
  useCreateReminder,
  useUpdateReminder,
  useDeleteReminder,
} from '../../api/reminders';
import Select from '../ui/Select';
import LoadingSpinner from '../ui/LoadingSpinner';
import Card from '../ui/Card';

const hourOptions = Array.from({ length: 24 }, (_, i) => ({
  value: String(i),
  label: `${String(i).padStart(2, '0')}:00`,
}));

function ReminderSettings() {
  const { data: reminder, isLoading } = useReminder();
  const createReminder = useCreateReminder();
  const updateReminder = useUpdateReminder();
  const deleteReminder = useDeleteReminder();

  const [enabled, setEnabled] = useState(false);
  const [hour, setHour] = useState('9');

  useEffect(() => {
    if (reminder) {
      setEnabled(reminder.enabled ?? false);
      setHour(String(reminder.hour ?? 9));
    }
  }, [reminder]);

  const handleToggle = useCallback(
    (checked) => {
      setEnabled(checked);
      if (checked) {
        if (reminder?.id) {
          updateReminder.mutate({ enabled: true, hour: Number(hour) });
        } else {
          createReminder.mutate({ enabled: true, hour: Number(hour), method: 'email' });
        }
      } else {
        if (reminder?.id) {
          deleteReminder.mutate();
        }
      }
    },
    [reminder, hour, createReminder, updateReminder, deleteReminder]
  );

  const handleHourChange = useCallback(
    (e) => {
      const newHour = e.target.value;
      setHour(newHour);
      if (enabled && reminder?.id) {
        updateReminder.mutate({ hour: Number(newHour) });
      }
    },
    [enabled, reminder, updateReminder]
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner size="md" />
      </div>
    );
  }

  return (
    <Card className="flex flex-col gap-5">
      <h3 className="text-lg font-display font-semibold text-foreground">
        Daily Reading Reminder
      </h3>

      <div className="flex items-center justify-between gap-4">
        <label htmlFor="reminder-toggle" className="text-sm text-foreground">
          Enable reminder
        </label>
        <SwitchPrimitive.Root
          id="reminder-toggle"
          checked={enabled}
          onCheckedChange={handleToggle}
          className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border border-border bg-surface-raised motion-safe:transition-colors motion-safe:duration-fast data-[state=checked]:bg-lamp"
        >
          <SwitchPrimitive.Thumb className="pointer-events-none block h-5 w-5 rounded-full bg-foreground shadow-md ring-0 motion-safe:transition-transform motion-safe:duration-fast data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0" />
        </SwitchPrimitive.Root>
      </div>

      {enabled && (
        <>
          <Select
            id="reminder-hour"
            label="Reminder Time"
            value={hour}
            onChange={handleHourChange}
            options={hourOptions}
          />
          <div className="flex items-center gap-2 text-sm text-foreground-muted">
            <span>Method:</span>
            <span className="font-medium text-foreground">Email</span>
          </div>
        </>
      )}
    </Card>
  );
}

export default ReminderSettings;
