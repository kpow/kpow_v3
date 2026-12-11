// tinyfun · five buttons (/tinyfun/5 and /tinyfun/5/update).
//
// Source: kFun repo, branch tinyfun-proto @ cd68d30 (firmware dirs last changed
// d1e56fd, Dec 9), env m1: common/engine/Registry.cpp with every TF_* flag on
// (the game list and each how-to-play screen, plus each game's header comment),
// common/engine/Shell.cpp (quit chord, saves, music), common/ui/Launcher.cpp
// (UP = how to play), common/games/settings/Settings.{h,cpp}, tinyproto/main.cpp
// (boot chime, buttons held at power-on), tinyproto/PanelLab.h, tinyproto/hal/
// (Imu.cpp is a stub: no shake; Battery.cpp), hardware/module-carrier/README.md
// (switch: up = on; one USB-C charges, powers and updates) and the case notes
// (3d/tinyfun/carrier/m1/CASE-M1.md).
// Checked Dec 11, 2026 (see the header of ./tinyfun.ts). The games are still in
// revision rounds: re-check controls against proto HEAD before the units ship.
//
// Not published on purpose (unknown yet): charge time, play time, a "low"
// battery voltage, and Splitcourt's two-tinyfun mode on these boards. There is
// no five-button update file either: /tinyfun/5/update says so.

import type { Does, Fix, GameCard, Move } from "./tinyfun";

// ------------------------------------------------------------------ start

export const START_STEPS: string[] = [
  "Slide the **switch on the right side** up, toward the screen.",
  "A little chime plays and **TinyFun** pops up. Press any button.",
  "Pick a game with {lr} and press {ok}.",
];

export const CHARGE: string[] = [
  "Plug a **USB-C** cable into the port at the **bottom**, between the two feet.",
  "It charges with the switch on or off, and you can keep playing.",
];
/** The charger's light sits under the screen (build guide step D2): Settings is the only way to see it. */
export const CHARGE_CHECK =
  "There's no charge light you can see. Plug in, open **Settings** and press ▼ three times to **BATTERY**. If the line under the list turns green within a few minutes, it's charging. **4.20 V** is full.";
export const CHARGE_NOTE = "It doesn't switch itself off. Slide the switch down when you're done.";

// ------------------------------------------------------------------ buttons

/** The launcher (common/ui/Launcher.cpp). The carousel wraps round. */
export const MENU_MOVES: Move[] = [
  { keys: "lr", does: "next game (they go round)" },
  { keys: "OK", does: "play it" },
  { keys: "up", does: "how to play (or hold OK)" },
  { keys: "hold left + right", does: "back to the title screen" },
];

/** Anywhere in a game (common/engine/Shell.cpp, ButtonCore quitChordMs = 800). */
export const GAME_MOVES: Move[] = [
  { keys: "hold left + right", does: "back to the games. A ring fills first, and your game is kept." },
  { keys: "game over", does: "OK goes back to the games" },
];

export const GOOD_TO_KNOW: string[] = [
  "**No shaking on this one.** To start a game over, finish it. Leaving with ◀ + ▶ keeps it for later.",
  "Left a game? Pick it again and it carries on where you were. (SkyGrid and Splitcourt always start fresh.)",
  "Your best score for each game is on its card, and stays when you switch off. Beat it and **New Record!** blinks, with its own sound.",
];

/** The controller diagram: what each part does, by where you are. */
export const CONTROLLER: Record<"menu" | "game" | "settings", Record<string, Does>> = {
  menu: {
    up: ["See how to play this game.", "Holding OK does the same. ◀, ▶ or OK goes back to the card."],
    down: ["Nothing on the games menu.", "Use ◀ and ▶ to move through the games."],
    left: ["Go to the game before.", "The games go round in a loop. From Tetrix, one press reaches Settings."],
    right: ["Go to the next game.", "The games go round in a loop."],
    ok: ["Play this game.", "Hold it to see how to play."],
    screen: ["Each game's card, with your best score.", "A bright square screen. Change the brightness in Settings."],
    switch: ["On and off.", "Up, toward the screen, is on. It never switches itself off."],
    usb: ["Charging, with a USB-C cable.", "Keep playing while it charges. Settings → BATTERY shows it's charging."],
    quit: ["Back to the title screen.", "Title music plays on the title and the games menu."],
  },
  game: {
    up: ["Usually the special move.", "Turn a piece, kick the ball, roll, boost. Each game's help says which."],
    down: ["Usually the second move.", "Drop faster, glide, pick where. Some games use hold ▼."],
    left: ["Move left.", "Paddle, ship, piece or marble. In Snake, the cross steers the way you press."],
    right: ["Move right.", "Paddle, ship, piece or marble."],
    ok: ["The main action, or pause.", "Drop, launch, serve or hop, depending on the game. At game over, OK goes back to the games."],
    screen: ["Your game.", "Beat your best and New Record! blinks, with its own sound."],
    switch: ["Leave the game first.", "To keep your game for later, hold ◀ + ▶ before you switch off."],
    usb: ["Charging, with a USB-C cable.", "Keep playing while it charges."],
    quit: ["Back to the games.", "Hold both until the ring fills. Your game is kept: pick it again to carry on. (SkyGrid and Splitcourt start fresh.)"],
  },
  settings: {
    up: ["Go up the list.", "Up from VOLUME jumps to UPDATE."],
    down: ["Go down the list.", ""],
    left: ["Change it: less.", "Volume down, music lower, dimmer."],
    right: ["Change it: more.", "Volume up, music higher, brighter."],
    ok: ["Start an update.", "Only on the UPDATE row."],
    screen: ["Volume, music, brightness, battery and update.", ""],
    switch: ["On and off.", ""],
    usb: ["Charging.", "Pick BATTERY: the line under the list turns green while it charges."],
    quit: ["Leave Settings.", "Your changes are saved, and you're back on the games."],
  },
};

// ------------------------------------------------------------------ settings (common/games/settings)

export interface SettingRow {
  id: string;
  /** As on the screen */
  label: string;
  /** The value the drawn screen shows */
  value: string;
  title: string;
  text: string;
  /** Gets the highlighted spot: the only charge indicator */
  key?: boolean;
  /** Drawn as rising bars instead of `value`: [lit, of] (Settings.cpp pips()) */
  bars?: [number, number];
}

export const SETTINGS_INTRO = "Settings is the 10th card. From Tetrix, press {left} once. Your changes save when you leave with {quit}.";

export const SETTINGS: SettingRow[] = [
  { id: "volume", label: "VOLUME", value: "8", bars: [8, 10], title: "Volume", text: "0 to 10. Starts at 8. At 0 tinyfun is silent." },
  { id: "music", label: "MUSIC", value: "NORMAL", title: "Music", text: "The title tune: off, low, normal or high. Game sounds stay on." },
  { id: "brightness", label: "BRIGHTNESS", value: "4", bars: [4, 5], title: "Brightness", text: "Five steps. Starts on step 4." },
  {
    id: "battery",
    label: "BATTERY",
    value: "3.92 V",
    title: "Battery: is it charging?",
    text: "The only way to see it's charging. Plug in and pick BATTERY: within a few minutes the line under the list turns green. 4.20 V is full, so a full one stays grey.",
    key: true,
  },
  { id: "update", label: "UPDATE", value: "WI-FI", title: "Update", text: "Press OK to start an update from your phone. Up from VOLUME jumps straight here." },
];

// ------------------------------------------------------------------ games
// In launcher order (Registry.cpp kGames). The card names on the device are
// TETRIX, BREAKOUT … Design names (Neon Fever, Foundry, Lumen Rush, Overdrive,
// Coach) never show on screen, so they're not used here.

export const GAMES: GameCard[] = [
  {
    name: "Tetrix",
    slug: "tetrix",
    icon: "tetris",
    tint: "#00dce6",
    kind: "falling blocks",
    moves: [
      { keys: "lr", does: "move" },
      { keys: "up", does: "turn" },
      { keys: "down", does: "drop faster" },
      { keys: "OK", does: "drop now" },
      { keys: "hold up", does: "keep a piece for later" },
    ],
    how: "Fill a row to clear it. Clears and combos fill the FEVER bar: then 8 seconds of triple points.",
  },
  {
    name: "Breakout",
    slug: "breakout",
    icon: "breakout",
    tint: "#ff9614",
    kind: "brick breaker",
    moves: [
      { keys: "lr", does: "paddle" },
      { keys: "OK", does: "launch / laser" },
      { keys: "up", does: "kick" },
      { keys: "hold down", does: "molten" },
    ],
    how: "Three worlds of stages, each with a boss. Kick a landing ball to smash through. Fill the bar, then hold ▼ to melt through everything. Stars buy upgrades.",
  },
  {
    name: "Snake",
    slug: "snake",
    icon: "snake",
    tint: "#3cdc46",
    kind: "eat and grow",
    moves: [
      { keys: "cross", does: "steer: it goes the way you press" },
      { keys: "hold cross", does: "surge: hold the way you're going" },
      { keys: "OK", does: "pause" },
      { keys: "ud", does: "on the start screen: pick the mode" },
    ],
    how: "Eat fast for a combo, up to x8. Surge = double speed, double points. Gold prisms pay 5x. BLITZ mode: 90 seconds.",
  },
  {
    name: "Swarmfall",
    slug: "swarmfall",
    icon: "swarmfall",
    tint: "#ffce40",
    kind: "space shooter",
    moves: [
      { keys: "lr", does: "move" },
      { keys: "up", does: "roll (tap)" },
      { keys: "hold down", does: "focus" },
      { keys: "OK", does: "pause" },
    ],
    how: "Your ship fires by itself. Shoot the swarm as it flies in and dives. A roll dodges everything. Diving ones are worth double. A boss every 4th stage.",
  },
  {
    name: "SkyGrid",
    slug: "skygrid",
    icon: "skygrid",
    tint: "#00d2ff",
    kind: "flying",
    moves: [
      { keys: "lr", does: "bank" },
      { keys: "hold up", does: "boost" },
      { keys: "down", does: "glide on / off" },
      { keys: "OK", does: "OVERDRIVE (when FLUX is full)" },
    ],
    how: "Pick a level, or Endless. Sparks buy time. Gates raise your multiplier. Skim past towers to fill FLUX.",
  },
  {
    name: "Backgammon",
    slug: "backgammon",
    icon: "backgammon",
    tint: "#46dcff",
    kind: "against the computer",
    moves: [
      { keys: "lr", does: "pick a checker" },
      { keys: "down", does: "pick where" },
      { keys: "OK", does: "roll / play" },
      { keys: "up", does: "undo a move" },
      { keys: "hold up", does: "undo the turn (before rolling: double)" },
      { keys: "hold down", does: "hint, with Coach on (when doubled: drop)" },
      { keys: "up", does: "at the end: step back through the game (Coach on)" },
    ],
    how: "You play the computer. Pick a match length (1, 3, 5 or 7), Normal or Hard, and Coach on or off. Coach rates your moves and gives hints. Bear off all 15 to win.",
  },
  {
    name: "Splitcourt",
    slug: "splitcourt",
    icon: "splitcourt",
    tint: "#826eff",
    kind: "paddle duel",
    only: true,
    moves: [
      { keys: "lr", does: "paddle" },
      { keys: "OK", does: "serve / snap" },
      { keys: "up", does: "snap" },
      { keys: "hold down", does: "cradle: catch, aim with ◀ ▶, let go" },
    ],
    how: "Snap hits harder. First to 7, win by 2. Play the computer: Rookie, Pro or Ace.",
  },
  {
    name: "Prismworks",
    slug: "prismworks",
    icon: "prismworks",
    tint: "#78dcff",
    kind: "light puzzles",
    only: true,
    moves: [
      { keys: "cross", does: "move the cursor" },
      { keys: "OK", does: "turn / place a piece" },
      { keys: "hold up", does: "undo" },
      { keys: "hold down", does: "start the puzzle again" },
    ],
    how: "Turn the mirrors so every target lights up in its own colour. Red + blue = magenta. Few moves = 3 stars. No timer.",
  },
  {
    name: "Tumblekeep",
    slug: "tumblekeep",
    icon: "tumblekeep",
    tint: "#ffbe78",
    kind: "marble run",
    only: true,
    moves: [
      { keys: "cross", does: "roll the marble" },
      { keys: "OK", does: "hop" },
      { keys: "hold OK", does: "big jump" },
    ],
    how: "Roll to the gate, grab 5 gems, beat the medal times. Falling only costs time. TOUR plays all nine courses.",
  },
];

// ------------------------------------------------------------------ fixes

export const FIXES: Fix[] = [
  { q: "The screen stays dark", a: "Plug in a USB-C cable and let it charge for a while. Then switch it on with no buttons held." },
  {
    q: "A strange screen came up",
    a: "A button was held while it switched on. Switch it off and on again, hands off the buttons. **Colour bars**: ▲ was held, so hold ◀ + ▶ to leave (don't hold OK there). An **Update** screen also goes away with hold ◀ + ▶.",
  },
  { q: "Stuck in a game", a: "Hold **◀ + ▶** until the ring fills. You're back on the games, and the game waits for you." },
  { q: "I want to start a game over", a: "There's no shaking on this one: play to game over. Leaving with ◀ + ▶ keeps the game for later." },
  { q: "No sound", a: "Open **Settings** and turn **VOLUME** up (0 is silent). MUSIC off only stops the tune." },
  { q: "Too dark or too bright", a: "Open **Settings** and change **BRIGHTNESS**." },
  { q: "Is it charging?", a: "Plug in, open **Settings** and press ▼ to **BATTERY**. Within a few minutes the line under the list turns green. Already full (about **4.20 V**)? Then it stays grey." },
  { q: "It was flat the next day", a: "tinyfun never switches itself off. Slide the switch down when you're done." },
  { q: "Still stuck?", a: "Ask the person who gave it to you. Every tinyfun is built by hand." },
];

// ------------------------------------------------------------------ update (/tinyfun/5/update)

/** No five-button release exists (the release workflow builds env:tinyfun only). Owner's pick: say so. */
export const UPDATE_NONE = "There's nothing to download for the five-button tinyfun yet. When there is, it will show up here.";

/** The upload page doesn't check which tinyfun a file was built for, so it must be said plainly. */
export const UPDATE_WARNING = "Never use the three-button update file on a five-button tinyfun. It won't work on this one.";

/** How an update will go, once there is a file (tinyproto/OtaMode.cpp: same hotspot and page as the three-button). */
export const UPDATE_STEPS: string[] = [
  "On your phone, download the new file from this page.",
  "On tinyfun, go to **Settings** (from Tetrix, press {left} once) and press {ok}.",
  "Press {up} once to reach **UPDATE**, then press {ok}.",
  "tinyfun shows a Wi-Fi name, `tinyfun-` and four letters or numbers, and an **8‑digit password**. Join that Wi-Fi on your phone.",
  "In your phone's browser, go to `192.168.4.1`, choose the file and tap **Upload**.",
];

export const UPDATE_NOTES: string[] = [
  "Opened UPDATE by mistake? Hold **◀ + ▶** to leave without changing anything.",
  "Which version do I have? The page at `192.168.4.1` tells you: **This tinyfun runs** and the version.",
];
