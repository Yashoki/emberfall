# Emberfall roadmap

## v0.1 — Playable prototype ✅ (this repo)
Boss fight, 5 characters, shop + shards (mock IAP), local save, mobile controls.

## v0.2 — Make it feel amazing
- [ ] Real character/boss models + animations (glTF), sword trail, hit-stop, screen shake
- [ ] Sound: original heavy soundtrack, sword/claw/fire SFX, boss roar
- [ ] Dodge roll animation, parry, special ability per character (data already supports it)
- [ ] Boss phase 2 moveset: shockwave rings, summon minions, arena lava rising

## v0.3 — Content that retains players
- [ ] 3 arenas / 3 bosses, difficulty tiers, daily challenge
- [ ] Character leveling + gear, daily login rewards, quests
- [ ] Leaderboard (fastest kill), shareable kill clips

## v0.4 — Accounts + real purchases
- [ ] Accounts (Sign in with Apple/Google), cloud save
- [ ] Server receipt verification + entitlements (see MONETIZATION.md)
- [ ] StoreKit + Play Billing providers in `src/shop.js`

## v1.0 — Ship it
- [ ] Wrap with Capacitor for iOS/Android (reuses this exact codebase)
- [ ] App Store / Google Play listings using assets/ key art
- [ ] Closed beta (TestFlight / Play internal testing), balance pass
- [ ] Launch: soft launch one region, watch retention + conversion, tune prices

## Tech choice, briefly
Web-first (Three.js) because it plays everywhere today, deploys free
(Vercel/GitHub Pages), and wraps into real mobile apps with Capacitor —
one codebase for web + iOS + Android. If the game outgrows it, the roster,
shop, save, and design docs port cleanly to Godot/Unity.
