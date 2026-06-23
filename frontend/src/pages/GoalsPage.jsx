import React, { useState } from 'react';
import { Target } from 'lucide-react';
import { useGoal, useCreateGoal, useUpdateGoal } from '../api/goals';
import Card from '../components/ui/Card';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import Alert from '../components/ui/Alert';
import GoalForm from '../components/goals/GoalForm';
import GoalProgressRing from '../components/goals/GoalProgressRing';

function GoalsPageSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-64 rounded-2xl max-w-md" />
      <Skeleton className="h-48 rounded-2xl max-w-sm" />
    </div>
  );
}

function GoalsPage() {
  const currentYear = new Date().getFullYear();
  const { data: goal, isLoading, isError, error } = useGoal(currentYear);
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const [successMsg, setSuccessMsg] = useState('');

  const hasGoal = goal && (goal.goal_books || goal.goal_pages);

  function handleSubmit(values) {
    setSuccessMsg('');
    const mutation = hasGoal ? updateGoal : createGoal;
    mutation.mutate(
      { year: currentYear, ...values },
      {
        onSuccess: () => {
          setSuccessMsg('Goal saved successfully!');
        },
      }
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-8">
          Reading Goals — {currentYear}
        </h1>
        <GoalsPageSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-8">
          Reading Goals — {currentYear}
        </h1>
        <EmptyState
          icon={Target}
          title="Failed to load goals"
          description={error?.message || 'Something went wrong. Please try again.'}
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold text-foreground mb-8">
        Reading Goals — {currentYear}
      </h1>

      <div className="flex flex-col gap-8">
        {/* Progress rings */}
        {hasGoal && (
          <Card className="flex flex-col sm:flex-row items-center justify-center gap-8 py-8">
            <GoalProgressRing
              current={goal.books_read ?? 0}
              target={goal.goal_books ?? 0}
              label="books"
            />
            <GoalProgressRing
              current={goal.pages_read ?? 0}
              target={goal.goal_pages ?? 0}
              label="pages"
            />
          </Card>
        )}

        {/* Goal form */}
        <Card>
          <h2 className="text-lg font-display font-semibold text-foreground mb-4">
            {hasGoal ? 'Update Your Goal' : 'Set Your Goal'}
          </h2>
          {successMsg && (
            <Alert variant="success" title={successMsg} className="mb-4" dismissible />
          )}
          <GoalForm
            initialValues={
              hasGoal
                ? { goal_books: goal.goal_books, goal_pages: goal.goal_pages }
                : undefined
            }
            onSubmit={handleSubmit}
            loading={createGoal.isPending || updateGoal.isPending}
          />
        </Card>
      </div>
    </div>
  );
}

export default GoalsPage;
