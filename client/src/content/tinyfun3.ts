// tinyfun · three buttons (/tinyfun/3 and /tinyfun/3/update).
//
// Source: kFun repo, branch tinyfun-v2 @ 7d1dd78 = tag tinyfun-v1.0.0 (the
// release kpow.xyz serves): common/engine/Registry.cpp (the game list and each
// how-to-play screen), common/engine/Shell.cpp (quit chord, shake restart,
// saves), common/ui/Launcher.cpp, common/ui/GameOver.cpp, tinyfun/main.cpp
// (buttons held at power-on, the PANEL tag at boot), tinyfun/hal/Imu.cpp,
// tinyfun/OtaMode.cpp (the update mode and its error words) and the v2 case's
// ASSEMBLY.md (switch and charge port).
// Checked Dec 11, 2026 (see the header of ./tinyfun.ts).

import type { Does, Fix, GameCard, Move } from "./tinyfun";

// ------------------------------------------------------------------ start

/** Switch and charge port: the v2 case (ASSEMBLY.md). Nothing in the firmware reads the battery. */
export const START_STEPS: string[] = [
  "Flip the **switch on the right side**.",
  "**TinyFun** pops up. Press any button.",
  "Pick a game and play.",
];

/** tinyfun/main.cpp showPanelTag: "PANEL M1" or "PANEL B" for 0.75 s. */
export const START_NOTE = "A line of small white text flashes up first. That's normal.";

export const CHARGE = "Charge it with a **USB-C** cable in the port at the **bottom**.";
/** No sleep code in the firmware. */
export const CHARGE_NOTE = "It doesn't switch itself off. Flip the switch when you're done.";

// ------------------------------------------------------------------ buttons

/** The launcher (common/ui/Launcher.cpp). The carousel wraps round. */
export const MENU_MOVES: Move[] = [
  { keys: "L / R", does: "next game" },
  { keys: "OK", does: "play it" },
  { keys: "hold OK", does: "how to play (any button goes back)" },
];

/** Anywhere in a game (common/engine/Shell.cpp, tinyfun/hal/Imu.cpp). */
export const GAME_MOVES: Move[] = [
  { keys: "hold L + R", does: "back to the games. A ring fills in the corner first." },
  { keys: "shake it", does: "start this game over (a hard shake, while you play)" },
  { keys: "game over", does: "OK goes back to the games" },
];

export const GOOD_TO_KNOW: string[] = [
  "Left a game with L + R? Pick it again and it carries on where you were. (SkyGrid always starts fresh.)",
  "Your best score for each game is on its card, and stays when you switch off.",
  "On the games, hold L + R again to see the title screen.",
];

/** The controller diagram: what each part does, by where you are. */
export const CONTROLLER: Record<"menu" | "game", Record<string, Does>> = {
  menu: {
    l: ["Go to the game before.", "The games go round in a loop. From Tetris, one press reaches Update."],
    r: ["Go to the next game.", "The games go round in a loop."],
    ok: ["Play this game.", "Hold it to see how to play. Any button goes back."],
    screen: ["Each game's card, with your best score.", "A small square colour screen."],
    switch: ["On and off.", "It's on the right side. It never switches itself off."],
    usb: ["Charging, with a USB-C cable.", "The port is at the bottom."],
    quit: ["Back to the title screen.", ""],
  },
  game: {
    l: ["Move, steer or turn left.", "Each game's help says which. In Snake, L and R turn from the snake's point of view."],
    r: ["Move, steer or turn right.", "Each game's help says which."],
    ok: ["The main action, or pause.", "Turn a piece, launch the ball, glide. Hold it for some games' second move."],
    screen: ["Your game.", "Beat your best and the game-over screen says New Record!"],
    switch: ["Leave the game first.", "To keep your game for later, hold L + R before you switch off."],
    usb: ["Charging, with a USB-C cable.", ""],
    quit: ["Back to the games.", "Hold both until the ring fills. Your game is kept: pick it again to carry on."],
    shake: ["Start this game over.", "A hard shake, while you play."],
  },
};

// ------------------------------------------------------------------ games
// In launcher order. Controls and words from each game's how-to-play screen
// (kHelp* in Registry.cpp), shortened. `tint` is the card's colour on the device.

export const GAMES: GameCard[] = [
  {
    name: "Tetris",
    slug: "tetris",
    icon: "tetris",
    tint: "#00dce6",
    kind: "falling blocks",
    moves: [
      { keys: "L / R", does: "move" },
      { keys: "OK", does: "turn" },
      { keys: "hold OK", does: "drop" },
    ],
    how: "Fill a row to clear it. Four rows at once scores far more.",
  },
  {
    name: "Breakout",
    slug: "breakout",
    icon: "breakout",
    tint: "#ff9614",
    kind: "brick breaker",
    moves: [
      { keys: "L / R", does: "paddle" },
      { keys: "OK", does: "launch the ball" },
    ],
    how: "Break the whole wall. Higher rows are worth more. You get three balls.",
  },
  {
    name: "Snake",
    slug: "snake",
    icon: "snake",
    tint: "#3cdc46",
    kind: "eat and grow",
    moves: [
      { keys: "L / R", does: "turn" },
      { keys: "OK", does: "pause" },
    ],
    how: "L and R turn the snake left or right from the way it's going, not the screen. Eat to grow. Don't hit a wall or your tail.",
  },
  {
    name: "Invaders",
    slug: "invaders",
    icon: "invaders",
    tint: "#e63cdc",
    kind: "space shooter",
    moves: [
      { keys: "L / R", does: "move" },
      { keys: "OK", does: "pause" },
    ],
    how: "Your cannon shoots by itself: just aim. Hide under the bunkers. Don't let them reach the ground.",
  },
  {
    name: "SkyGrid",
    slug: "skygrid",
    icon: "skygrid",
    tint: "#00d2ff",
    kind: "flying",
    moves: [
      { keys: "L / R", does: "bank" },
      { keys: "hold OK", does: "boost" },
      { keys: "OK", does: "glide on / off" },
    ],
    how: "Fly the grid and grab the orbs. Each orb buys time, pylons cost time. Boosting scores triple.",
  },
  {
    name: "Backgammon",
    slug: "backgammon",
    icon: "backgammon",
    tint: "#46dcff",
    kind: "against the computer",
    moves: [
      { keys: "L / R", does: "pick a move" },
      { keys: "OK", does: "play it" },
      { keys: "hold OK", does: "undo" },
      { keys: "hold OK + R", does: "double" },
    ],
    how: "You play the computer. First choose how long a match is, and Normal or Hard. Only moves that are allowed come up, so flick through and choose. Bear off all 15 to win.",
  },
];

// ------------------------------------------------------------------ fixes

export const FIXES: Fix[] = [
  { q: "The screen stays dark", a: "Charge it for a while. Then switch it on without touching any button." },
  {
    q: "A strange screen came up",
    a: "A button was held while it switched on. Switch it off and on again, hands off the buttons. A screen that says **Update** goes away with **hold L + R**.",
  },
  { q: "Stuck in a game", a: "Hold **L + R** until the ring fills. You're back on the games." },
  { q: "I want to start a game over", a: "Shake it hard while you play." },
  { q: "It was flat the next day", a: "tinyfun never switches itself off. Flip the switch when you're done." },
  { q: "Still stuck?", a: "Ask the person who gave it to you. Every tinyfun is built by hand." },
];

// ------------------------------------------------------------------ update (/tinyfun/3/update)

/** The phone steps (tinyfun/OtaMode.cpp). {file} is the .bin's name. */
export const UPDATE_STEPS: string[] = [
  "On your phone, tap **Download**. An iPhone saves it in **Files › Downloads**, Android in **Downloads**.",
  "On tinyfun, press **L** or **R** until you see the **Update** card (a Wi-Fi fan). From Tetris it's one press of **L**. Press **OK**.",
  "tinyfun shows a Wi-Fi name, `tinyfun-` and four letters or numbers, and an **8‑digit password**. Join that Wi-Fi on your phone. If the phone says **no internet**, stay connected.",
  "In your phone's browser, go to `192.168.4.1`.",
  "Tap **Choose File**, pick {file}, then tap **Upload**. A bar fills on the phone and on tinyfun.",
  "tinyfun says **DONE - RESTARTING** and starts up on the new version.",
];

export const UPDATE_AFTER: string[] = [
  "Switch your phone back to your normal Wi-Fi.",
  "Your games, saves and high scores are all kept.",
  "Changed your mind? Hold **L + R** on tinyfun to leave without updating.",
];

export const UPDATE_SAFE: string[] = [
  "The new version goes into a spare space first. If the upload fails or gets cut off, nothing changes: tinyfun keeps the version it had.",
  "Then just try again. The password is new each time, so read it off the screen again.",
];

/** What tinyfun's screen can say instead of the bar (OtaMode.cpp), and what to do. */
export const UPDATE_FIXES: Fix[] = [
  {
    q: "It says NOT A TINYFUN .BIN",
    a: "That's the wrong file. Download it again from this page and pick the file that ends in `.bin`.",
  },
  {
    q: "It says UPLOAD CUT OFF",
    a: "The phone lost tinyfun's Wi-Fi. Keep the phone close, with its screen on, and try again.",
  },
  {
    q: "It says WRITE FAILED or NO ROOM - TRY AGAIN",
    a: "Hold **L + R** to restart tinyfun, open the **Update** card again and start over.",
  },
  {
    q: "The page at 192.168.4.1 won't open",
    a: "Check the phone is still on the `tinyfun-` Wi-Fi. Some phones jump back to home Wi-Fi when there's no internet.",
  },
  {
    q: "Which version do I have?",
    a: "The page at `192.168.4.1` tells you: **This tinyfun runs** and the version.",
  },
];
