// /vizbot/voice: talk to StackChan. Words from the copy deck
// (docs/comps/vizbot-section/copy.md §5), checked against github kpow/vizpow
// vizbrain/README.md, vizbrain/docs/things-to-say.md, privacy-and-cost.md and
// troubleshooting. Never print the install link or its format here.
//
// Rich strings use <Rich> markup (components/vizbot/bits.tsx): **bold**, `code`, [text](href).

import type { TocItem } from "./vizbot";

export const VOICE_TOC: TocItem[] = [
  { id: "need", name: "What you need" },
  { id: "start", name: "Set it up" },
  { id: "talk", name: "How to talk" },
  { id: "say", name: "Things to say" },
  { id: "sound", name: "Voice and speaker" },
  { id: "privacy", name: "What leaves your house" },
  { id: "limits", name: "Limits" },
  { id: "help", name: "If he doesn't answer" },
];

export type NeedIcon = "mac" | "bot" | "wifi" | "link" | "key";

export const NEED: { icon: NeedIcon; t: string; d: string }[] = [
  { icon: "mac", t: "A Mac with Apple silicon", d: "M1 or newer, macOS 14 or newer, about 4 GB free." },
  { icon: "bot", t: "Your StackChan on your Wi‑Fi", d: "On firmware 3.7.31 or newer. Anything current is fine." },
  { icon: "wifi", t: "The same Wi‑Fi for both", d: "Not a guest network." },
  { icon: "link", t: "Your install link", d: "From Kevin. It's yours, so don't pass it on." },
  { icon: "key", t: "A Claude key", d: "From Kevin. Sometimes with a workspace ID." },
];

export const START_STEPS: string[] = [
  "**Update him** if his web page shows a firmware older than 3.7.31. [How](/vizbot/guide#update).",
  "**Open Terminal** on the Mac and paste the one line from Kevin's email. Press Return.",
  "**Answer three questions:** what he should call you, your city, and the key. Nothing shows as you paste the key; that's normal.",
  "**Click Allow** when macOS asks if vizbrain may find devices on your network. Without it he can't reach the bot.",
  "**Read the checkup.** Every line should start with `[ OK ]`. A `[FAIL]` line says how to fix it.",
];

export const TALK_NOTES: string[] = [
  "**He answers** a second or two after you stop.",
  "**When he asks you something**, he beeps and listens. Just answer, up to 3 times in a row.",
  "**Tap the front again** to stop him mid-answer.",
];

export const SAY: { k: string; q: string[] }[] = [
  { k: "Questions", q: ["Why is the sky blue?"] },
  { k: "Look it up", q: ["Who won the game last night?"] },
  { k: "Weather", q: ["Do I need a jacket tomorrow?"] },
  { k: "See", q: ["What am I holding?"] },
  { k: "Remember", q: ["Remember that my dog's name is Biscuit."] },
  { k: "Routines", q: ["Every weekday at 8:30, say good morning with the weather."] },
  { k: "Head and lights", q: ["Look up at me.", "Make your ring purple."] },
];

export const SAY_MORE: { k: string; q: string[] }[] = [
  { k: "Forget", q: ["Forget my dog's name."] },
  { k: "Stop a routine", q: ["Remove the morning routine."] },
];

export const IFS: { t: string; q: string; d: string }[] = [
  { t: "WLED lights", q: "“Turn the desk lamp blue.”", d: "He uses the names from your WLED app." },
  { t: "Spotify", q: "“Play some ska.” “Like this one.”", d: "Each new song's cover shows on his screen for 8 s. Kevin sets up the connector." },
  { t: "Code questions", q: "“How do you blink?”", d: "He reads his own code and explains. Needs the vizself connector." },
];

export const SOUND: string[] = [
  "**Speaking voice:** pick from a list, American, British or a mix. He says a sample line in it.",
  "**Talk through the Mac's speaker:** his voice plays on the Mac's sound output, like a Bluetooth speaker paired to the Mac. His mouth still moves.",
  "**Your music pauses while he listens:** whatever the Mac is playing (Spotify, Music, a browser video) pauses when he starts listening, and plays again about two seconds after he's done. Needs vizbrain 1.5.0, and firmware 3.14.0 for a head tap.",
  "**Why not Bluetooth on him?** His chip only has Bluetooth Low Energy, which can't play audio to a speaker.",
];

export const PRIVACY: string[] = [
  "**Your voice stays home.** The Mac turns it into text and drops the audio.",
  "**The text goes to Claude**, with what he remembers about you, so he can answer.",
  "**His camera** takes a photo when you ask him to look, and when someone walks in. Those go to Claude too. Chill mode stops the walk-in photos.",
  "**Kevin pays,** about 1 to 3 cents an answer, with a daily cap.",
];

export const LIMITS: string[] = [
  "**12 seconds** per question.",
  "**He forgets the conversation** after 5 quiet minutes. Things you asked him to remember stay.",
  "**The Mac must be awake.**",
  "**A daily spending limit.** He says so when he hits it, and is back the next day.",
];

export const VOICE_FIXES: { t: string; d: string }[] = [
  { t: "“Can't find my brain.”", d: "vizbrain isn't running on the Mac. Log out and in, or run `vizbrain doctor` in Terminal." },
  { t: "“Can't reach my brain.”", d: "The Mac is asleep, off, or on other Wi‑Fi. Wake it. He finds it again within a minute." },
  { t: "“I didn't hear anything.”", d: "Tap, wait for **Listening...**, then talk at a normal volume from arm's length." },
  { t: "“Hey vizBot” does nothing.", d: "It isn't in your version. Tap his head." },
  { t: "Anything else", d: "What he says comes from vizbrain and says what to do. `vizbrain doctor` checks everything." },
];
