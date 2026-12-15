# Emberfall — game design (one page)

**Fantasy:** You are a lone knight in a lava arena, facing a horned demon,
the Ember Warden. Dark, fiery, heavy-metal energy. Every fight is a
60–120 second boss duel built for clips.

**Core loop:** Fight boss → earn Ember Shards → unlock/upgrade fighters →
fight harder bosses → show off rare characters.

**Combat:** Third-person, dodge i-frames, stamina management, telegraphed
boss attacks (slam, fireballs), enrage phase. Skill beats stats; better
characters widen your options, they don't auto-win.

**Characters:** 5 at launch (see `src/characters.js`), each a distinct
stat/ability profile: balanced knight, glass-cannon witch, tank revenant,
fast archer, legendary paladin. New characters are the content engine.

**Art direction:** Near-black stone, lava orange, red runes, fog, bloom.
Key art in `assets/`. Readability first: boss core/eyes glow, attacks telegraph.

**Audio direction:** Original heavy rock/metal score (licensed or commissioned —
never unlicensed tracks in a shipped game), beat drops synced to boss phase
changes and big hits, mirroring the edit that inspired the game.

**Audience:** Souls-like / boss-rush fans on mobile who want a real fight in
90 seconds, plus collectors who chase legendary fighters.
