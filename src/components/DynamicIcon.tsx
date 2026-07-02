import React from 'react';
import * as Icons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, className = '', size }) => {
  // Map string key to the actual Lucide component
  const IconComponent = (Icons as Record<string, React.ComponentType<{ className?: string; size?: number }>>)[name];

  if (!IconComponent) {
    // Fallback icon if the specified name does not exist
    return <Icons.File className={className} size={size} />;
  }

  return <IconComponent className={className} size={size} />;
};
