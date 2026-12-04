import React from 'react';
import {
  Target,
  TrendingUp,
  DollarSign,
  Users,
  Briefcase,
  Rocket,
  Trophy,
  Globe,
  Zap,
  Layers,
  ShoppingBag,
  Award,
  Clock,
  Star
} from 'lucide-react';

const ICON_MAP = {
  target: Target,
  'trending-up': TrendingUp,
  'dollar-sign': DollarSign,
  users: Users,
  briefcase: Briefcase,
  rocket: Rocket,
  trophy: Trophy,
  globe: Globe,
  zap: Zap,
  layers: Layers,
  'shopping-bag': ShoppingBag,
  award: Award,
  clock: Clock,
  star: Star
};

export default function CategoryIcon({ icon, className = 'w-4 h-4' }) {
  const IconComponent = ICON_MAP[icon] || Target;
  return <IconComponent className={className} />;
}
