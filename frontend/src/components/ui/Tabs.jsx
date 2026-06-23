import React from 'react';
import PropTypes from 'prop-types';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import clsx from 'clsx';

function Tabs({ defaultValue, value, onValueChange, children, className }) {
  return (
    <TabsPrimitive.Root
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange}
      className={clsx('w-full', className)}
    >
      {children}
    </TabsPrimitive.Root>
  );
}

Tabs.propTypes = {
  defaultValue: PropTypes.string,
  value: PropTypes.string,
  onValueChange: PropTypes.func,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

function TabsList({ children, className }) {
  return (
    <TabsPrimitive.List
      className={clsx(
        'flex border-b border-border gap-1',
        className
      )}
    >
      {children}
    </TabsPrimitive.List>
  );
}

TabsList.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

function TabsTrigger({ value, children, className }) {
  return (
    <TabsPrimitive.Trigger
      value={value}
      className={clsx(
        'px-4 py-2.5 text-sm font-medium text-foreground-muted min-h-[44px]',
        'border-b-2 border-transparent -mb-px',
        'hover:text-foreground',
        'data-[state=active]:text-lamp data-[state=active]:border-lamp',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        'motion-safe:transition-colors motion-safe:duration-fast',
        className
      )}
    >
      {children}
    </TabsPrimitive.Trigger>
  );
}

TabsTrigger.propTypes = {
  value: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

function TabsContent({ value, children, className }) {
  return (
    <TabsPrimitive.Content
      value={value}
      className={clsx('mt-4 focus:outline-none', className)}
    >
      {children}
    </TabsPrimitive.Content>
  );
}

TabsContent.propTypes = {
  value: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

export { Tabs, TabsList, TabsTrigger, TabsContent };
export default Tabs;
