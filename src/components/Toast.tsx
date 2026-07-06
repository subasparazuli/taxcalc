'use client';

import { useEffect } from 'react';

interface Props {
  type: 'success' | 'error' | 'info';
  message: string;
}

export default function Toast({ type, message }: Props) {
  return (
    <div
      className={`toast toast-${type}`}
      role="alert"
      aria-live="polite"
    >
      <span>
        {type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}
      </span>
      {message}
    </div>
  );
}
