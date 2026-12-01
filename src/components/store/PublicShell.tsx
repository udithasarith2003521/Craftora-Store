'use client';

import React from 'react';
import { Background3D } from '@/components/store/Background3D';
import { SmoothScroll } from '@/components/ui/SmoothScroll';

interface PublicShellProps {
  children: React.ReactNode;
}

export function PublicShell({ children }: PublicShellProps) {
  return (
    <div className="craftora-premium relative min-h-screen flex flex-col overflow-x-clip">
      <SmoothScroll />
      <Background3D />
      <div className="relative z-10 flex min-h-screen flex-col">{children}</div>
    </div>
  );
}
