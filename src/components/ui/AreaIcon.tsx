import React from 'react';
import { Layers, GitFork, CodeXml, Sigma, Binary, Shapes, Folder } from 'lucide-react';

interface AreaIconProps {
  name?: string;
  className?: string;
}

export const AreaIcon: React.FC<AreaIconProps> = ({ name, className = 'w-4 h-4' }) => {
  const iconClass = `${className} stroke-[1.75] text-icon-default`;
  switch (name) {
    case 'Layers':
      return <Layers className={iconClass} />;
    case 'GitFork':
      return <GitFork className={iconClass} />;
    case 'CodeXml':
      return <CodeXml className={iconClass} />;
    case 'Sigma':
      return <Sigma className={iconClass} />;
    case 'Binary':
      return <Binary className={iconClass} />;
    case 'Shapes':
      return <Shapes className={iconClass} />;
    default:
      return <Folder className={iconClass} />;
  }
};
