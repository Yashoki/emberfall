# EMBERFALL

A Mortal Kombat-style 2.5D horror fighting game — rounds, combos, block, special meter, best-of-3, K.O. One knight, one lava arena, one demon:
**the Ember Warden**. Earn Ember Shards, unlock new fighters, slay him faster.

![Emberfall logo](assets/logo.svg)

## Play it
It's a static web game — no build step.

```bash
npx serve .        # or: python3 -m http.server
# open the printed URL on desktop or phone
```

- **Move:** A/D or ◀ ▶ buttons · **Jump:** W / ⬆
- **Block:** S / BLOCK (hold) · **Light:** J · **Heavy:** K · **Special:** L (needs 50% meter)

## What's in v0.3
- 3D lava arena (Three.js): pillars, torches, fog, boss gate
- Boss AI: chase, telegraphed slam, fireballs, enrage phase at 50% HP
- **42 characters** (`src/characters.js`, full list in `docs/ROSTER.md`): 30 fighters
  + 12 bosses, each with primary weapon, secondary (where applicable), superpower,
  stats, rarity, prices, and store product IDs
- **Boss ladder:** 12 bosses in order, each harder (HP/damage/speed/AI scale).
  Beat a boss to unlock buying them with Ember Shards, or buy instantly via IAP
- **Human 3D fighters:** faces, hair, skin tones, segmented limbs, real weapons
  (swords, scythes, bows, staffs, claws…), bosses larger with horns/wings
- **Shop + currency** (`src/shop.js`): Ember Shards, shard packs, character unlocks
- **Save system** (`src/save.js`): owned/selected character, shards, wins, receipts
- Mobile-first controls: virtual joystick + big touch buttons

## Project layout
```
index.html          screens: menu, character select, shop, HUD, end screen
styles.css
src/main.js         game loop, arena, player, boss AI, input
src/characters.js   the roster — add a character by adding a row
src/shop.js         store provider abstraction (mock IAP today)
src/save.js         persistence
docs/               design, monetization, roadmap
assets/             key art (thumbnail + icon)
```

## Status / honesty box
Purchases are **mocked** — no real money moves. The architecture is built so
real App Store / Google Play / Stripe payments slot into `src/shop.js`
without touching game code. See `docs/MONETIZATION.md` before shipping anything
with a price tag, and `docs/ROADMAP.md` for the path to a real mobile release.
