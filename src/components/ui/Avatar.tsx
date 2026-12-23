import React from 'react';

interface AvatarProps {
  initials: string;
  color: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-7 h-7 text-[11px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-12 h-12 text-sm',
};

export const Avatar: React.FC<AvatarProps> = ({
  initials,
  color,
  name,
  size = 'sm',
  className = '',
}) => {
  return (
    <span
      title={name}
      aria-label={name || initials}
      style={{ backgroundColor: color }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white select-none ring-2 ring-white ${SIZE_CLASSES[size]} ${className}`}
    >
      {initials}
    </span>
  );
};
