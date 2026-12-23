import React from 'react';
import {
  BookOpen,
  Code2,
  Compass,
  FlaskConical,
  Layers,
  Rocket,
  Sparkles,
  Zap,
} from 'lucide-react';

export const TEAM_ICON_OPTIONS = [
  { key: 'zap', label: 'Hackathon' },
  { key: 'compass', label: 'Engineering' },
  { key: 'layers', label: 'Startup' },
  { key: 'code', label: 'Coding' },
  { key: 'book', label: 'Open Source' },
  { key: 'flask', label: 'Research' },
  { key: 'rocket', label: 'Launch' },
  { key: 'sparkles', label: 'Innovation' },
];

export function renderTeamIcon(iconKey: string, className = 'w-4 h-4') {
  switch (iconKey) {
    case 'zap':
      return <Zap className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'flask':
      return <FlaskConical className={className} />;
    case 'rocket':
      return <Rocket className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'layers':
    default:
      return <Layers className={className} />;
  }
}

interface TeamBadgeIconProps {
  iconKey: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

export const TeamBadgeIcon: React.FC<TeamBadgeIconProps> = ({
  iconKey,
  color,
  size = 'md',
}) => {
  const sizes = {
    sm: 'w-6 h-6 rounded-md',
    md: 'w-9 h-9 rounded-lg',
    lg: 'w-11 h-11 rounded-xl',
  };
  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };
  return (
    <span
      style={{ backgroundColor: color }}
      className={`inline-flex shrink-0 items-center justify-center text-white ${sizes[size]}`}
    >
      {renderTeamIcon(iconKey, iconSizes[size])}
    </span>
  );
};
