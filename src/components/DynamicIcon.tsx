import * as Icons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
  size?: number;
}

export default function DynamicIcon({ name, className = '', size = 20 }: DynamicIconProps) {
  // Safe fallback to Smartphone if icon doesn't exist
  const IconComponent = (Icons as any)[name] || Icons.Smartphone;
  return <IconComponent className={className} size={size} />;
}
