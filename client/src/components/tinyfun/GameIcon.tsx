// A picture for each game. The card art on the device is drawn in code and
// there are no screen photos yet, so the site uses an icon in the card's tint.

import { Blocks, BrickWall, CircleDot, Columns2, Dices, Ghost, Plane, Rocket, Triangle, Worm, type LucideIcon } from "lucide-react";
import type { GameIconName } from "@/content/tinyfun";

export const GAME_ICON: Record<GameIconName, LucideIcon> = {
  tetris: Blocks,
  breakout: BrickWall,
  snake: Worm,
  invaders: Ghost,
  swarmfall: Rocket,
  skygrid: Plane,
  backgammon: Dices,
  splitcourt: Columns2,
  prismworks: Triangle,
  tumblekeep: CircleDot,
};
