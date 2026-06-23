import React, { useState } from 'react';
import PropTypes from 'prop-types';
import FormField from '../ui/FormField';
import Button from '../ui/Button';

function GoalForm({ initialValues, onSubmit, loading }) {
  const [goalBooks, setGoalBooks] = useState(initialValues?.goal_books ?? '');
  const [goalPages, setGoalPages] = useState(initialValues?.goal_pages ?? '');
  const [errors, setErrors] = useState({});

  function validate() {
    const errs = {};
    if (!goalBooks || Number(goalBooks) < 1) {
      errs.goal_books = 'Please enter at least 1 book.';
    }
    if (!goalPages || Number(goalPages) < 1) {
      errs.goal_pages = 'Please enter at least 1 page.';
    }
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    onSubmit({
      goal_books: Number(goalBooks),
      goal_pages: Number(goalPages),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-sm">
      <FormField
        id="goal-books"
        label="Books Goal"
        type="number"
        value={goalBooks}
        onChange={(e) => setGoalBooks(e.target.value)}
        placeholder="e.g. 24"
        error={errors.goal_books}
        required
        min={1}
      />
      <FormField
        id="goal-pages"
        label="Pages Goal"
        type="number"
        value={goalPages}
        onChange={(e) => setGoalPages(e.target.value)}
        placeholder="e.g. 8000"
        error={errors.goal_pages}
        required
        min={1}
      />
      <Button type="submit" variant="primary" disabled={loading}>
        {loading ? 'Saving…' : 'Set Goal'}
      </Button>
    </form>
  );
}

GoalForm.propTypes = {
  initialValues: PropTypes.shape({
    goal_books: PropTypes.number,
    goal_pages: PropTypes.number,
  }),
  onSubmit: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

export default GoalForm;
