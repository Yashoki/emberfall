// Local save. v1 lives in localStorage; the shape is deliberately the same
// shape a cloud save (account + server) will use later, so migration is a swap.
const KEY = "emberfall_save_v1";

const DEFAULT_SAVE = {
  shards: 500, // starter Ember Shards so the shop is testable on day one
  ownedCharacters: ["ashen_knight"],
  selectedCharacter: "ashen_knight",
  wins: 0,
  losses: 0,
  purchases: [], // { productId, at } — receipts land here when IAP goes live
  defeatedBosses: [], // boss ids beaten at least once (unlocks coin purchase)
  bossProgress: 0, // index into BOSSES: your next boss on the ladder
  rankPoints: 0, // ranked ladder points (Iron -> Warden Slayer)
  skins: [], // forge shop skin ids owned
  equippedSkin: null,
  arenas: ["broken_court", "molten_hall"], // unlocked arena ids
  selectedArena: "molten_hall",
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function storeSave(save) {
  localStorage.setItem(KEY, JSON.stringify(save));
  return save;
}
