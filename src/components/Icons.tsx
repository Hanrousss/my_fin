import {
  Bell,
  CalendarDays,
  Coins,
  Dog,
  Dumbbell,
  Gift,
  Heart,
  Home,
  MoreHorizontal,
  Palette,
  PawPrint,
  PiggyBank,
  Settings,
  Shirt,
  ShoppingBag,
  Sparkles,
  Utensils,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  utensils: Utensils,
  wallet: Wallet,
  dumbbell: Dumbbell,
  paw: PawPrint,
  sparkles: Sparkles,
  heart: Heart,
  shirt: Shirt,
  gift: Gift,
  home: Home,
  palette: Palette,
  zap: Zap,
  calendar: CalendarDays,
  savings: Coins,
  purchases: ShoppingBag,
  dog: Dog,
  piggy: PiggyBank,
  settings: Settings,
  bell: Bell,
  more: MoreHorizontal,
};

export function AppIcon({ name, size = 20, strokeWidth = 1.9 }: { name: string; size?: number; strokeWidth?: number }) {
  const Icon = icons[name] ?? Wallet;
  return <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}
