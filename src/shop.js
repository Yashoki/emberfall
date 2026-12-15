// Shop + in-app purchase layer.
//
// IMPORTANT ARCHITECTURE RULE: the game never grants items directly from a
// button tap. It asks a StoreProvider to process payment, and only grants on
// a verified receipt. Today the provider is a mock (instant success) so the
// whole loop is playable/testable. Swapping in Apple StoreKit, Google Play
// Billing, or Stripe later means writing one new provider — game code,
// character data, and UI do not change. See docs/MONETIZATION.md.
import { storeSave } from "./save.js";

export const SHARD_PACKS = [
  { productId: "emberfall.shards.small", name: "Pouch of Ember Shards", shards: 1000, priceLabel: "$0.99" },
  { productId: "emberfall.shards.medium", name: "Chest of Ember Shards", shards: 5500, priceLabel: "$4.99" },
  { productId: "emberfall.shards.large", name: "Vault of Ember Shards", shards: 14000, priceLabel: "$9.99" },
];

class MockStoreProvider {
  async purchase(productId) {
    // Simulate store sheet latency. Always succeeds in dev.
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, productId, receipt: `mock_${Date.now()}`, verified: true };
  }
  async restore() {
    return { ok: true, restored: [] };
  }
}

export const store = new MockStoreProvider();

// Buy a character with soft currency (earned in game / from shard packs).
export function buyCharacterWithShards(save, character) {
  if (save.ownedCharacters.includes(character.id)) return { ok: false, reason: "Already owned" };
  // Bosses: beat them first to earn the coin-purchase right (or buy via IAP below).
  if (character.isBoss && !save.defeatedBosses.includes(character.id))
    return { ok: false, reason: "Beat this boss first to unlock coin purchase" };
  if (save.shards < character.priceShards) return { ok: false, reason: "Not enough Ember Shards" };
  save.shards -= character.priceShards;
  save.ownedCharacters.push(character.id);
  storeSave(save);
  return { ok: true };
}

// Buy a shard pack with real money (mock until a real provider is wired).
export async function buyShardPack(save, pack) {
  const result = await store.purchase(pack.productId);
  if (!result.ok || !result.verified) return { ok: false, reason: "Purchase failed" };
  save.shards += pack.shards;
  save.purchases.push({ productId: pack.productId, at: new Date().toISOString(), receipt: result.receipt });
  storeSave(save);
  return { ok: true };
}

// Buy a character directly with real money (mock until a real provider is wired).
// This is the ONLY way to get a boss you haven't beaten yet.
export async function buyCharacterIAP(save, character) {
  if (!character.productId) return { ok: false, reason: "Not for sale" };
  if (save.ownedCharacters.includes(character.id)) return { ok: false, reason: "Already owned" };
  const result = await store.purchase(character.productId);
  if (!result.ok || !result.verified) return { ok: false, reason: "Purchase failed" };
  save.ownedCharacters.push(character.id);
  save.purchases.push({ productId: character.productId, at: new Date().toISOString(), receipt: result.receipt });
  storeSave(save);
  return { ok: true };
}
