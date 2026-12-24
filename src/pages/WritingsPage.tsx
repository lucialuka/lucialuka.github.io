import React from 'react';
import { type WritingBranch } from '../data/content';
import { WritingList } from '../components/WritingList';

interface WritingsPageProps {
  initialFilter?: 'all' | WritingBranch;
}

export function WritingsPage({ initialFilter = 'all' }: WritingsPageProps) {
  return (
    <WritingList
      splitByBranch={false}
      initialFilter={initialFilter}
      showAllLink={false}
      compactHeader={false}
    />
  );
}
