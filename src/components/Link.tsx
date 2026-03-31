import { ReactNode } from 'react';

interface LinkProps {
  onClick: () => void;
  active?: boolean;
  children: ReactNode;
}

export function Link({ onClick, active = false, children }: LinkProps) {
  return (
    <button
      onClick={onClick}
      className={`text-sm font-medium transition-colors ${
        active
          ? 'text-purple-600 border-b-2 border-purple-600 pb-1'
          : 'text-gray-600 hover:text-purple-600'
      }`}
    >
      {children}
    </button>
  );
}
