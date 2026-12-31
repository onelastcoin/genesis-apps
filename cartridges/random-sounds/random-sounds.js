// Cartridge part: random-sounds 1.0.0 (RUN card "Sound Test: randomize sounds", 2026-12-31).
// A sound effect that plays one of several files, picked each time it is triggered, and the same one on every
// phone of a co-op match. Rule: GameOrigin 2-standards/asset-points.schema.md, Randomize. No libraries.

// the files an entry of the sound list can play: all of its list with randomize on, otherwise only the first
export const soundsOf = (entry) => (!entry ? [] : entry.randomize && entry.more?.length ? [entry, ...entry.more] : [entry]);

// one number per moment of the game. The hosting phone makes it and sends it with the event; everyone picks from it
export const newRoll = () => Math.floor(Math.random() * 1000);

let roll = null;

// the number for a new event: the one already in use when an event sets off another, otherwise a new one
export const nextRoll = () => roll ?? newRoll();

// every sound played inside play() picks from this number. Without a number each pick is free
export function together(number, play) {
  const before = roll;
  roll = number ?? null;
  try { return play(); } finally { roll = before; }
}

// for a sound that comes a little later, such as in a setTimeout: keeps the number of the moment that asked for it
export function later(play) {
  const mine = roll;
  return () => together(mine, play);
}

// 0 up to 1: from the number in use, so every phone gets the same, or free when there is none
function draw(text) {
  if (roll === null) return Math.random();
  let h = 2166136261;
  for (const c of `${roll}:${text}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// which of count files to play: 0 to count - 1.
// again: tells apart plays of the same sound in one moment, such as shells.
// last: Force randomize. The one this phone played last, which is not picked again. Leave it out and a file may repeat
export function pick(id, count, again = 0, last = -1) {
  if (count < 2) return 0;
  const i = Math.floor(draw(`${again}:${id}`) * count);
  return i === last ? (i + 1 + Math.floor(draw(`${again}:${id}:other`) * (count - 1))) % count : i;
}
