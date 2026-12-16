import { BedDouble, CookingPot, House, MapPin, MessageSquareWarning, Users, WashingMachine } from './icons';

/** Each module keeps one icon and one colour everywhere, so it is recognised at a glance. */
export const FEATURES = {
  home: { icon: House, tint: 'bg-accent/10 text-accent' },
  users: { icon: Users, tint: 'bg-accent/10 text-accent' },
  cleaning: { icon: CookingPot, tint: 'bg-clean/10 text-clean' },
  washing: { icon: WashingMachine, tint: 'bg-wash/10 text-wash' },
  beds: { icon: BedDouble, tint: 'bg-bed/10 text-bed' },
  issues: { icon: MessageSquareWarning, tint: 'bg-issue/10 text-issue' },
  location: { icon: MapPin, tint: 'bg-accent/10 text-accent' },
};
