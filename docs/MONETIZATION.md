# Emberfall monetization plan

## Model
- **Soft currency:** Ember Shards — earned by fighting (350/win, 60/loss),
  spent unlocking characters.
- **Hard currency packs:** shard bundles for real money
  (`emberfall.shards.small/medium/large`, $0.99 / $4.99 / $9.99).
- **Characters** are also directly purchasable SKUs
  (`emberfall.char.*`) for players who want a specific fighter now.
- Later: battle pass (seasonal skins), cosmetic sword trails/capes.
  Never sell raw power that makes free players uncompetitive in PvP if PvP ships.

## The golden rule
The client **never** grants items on tap. Flow is always:
`tap → store payment sheet → receipt → verify → grant → save receipt`.
`src/shop.js` enforces this shape today with a mock provider.

## Going live, per platform
| Platform | Provider to implement | Notes |
|---|---|---|
| iOS App Store | StoreKit 2 (via Capacitor plugin or native wrapper) | Apple takes 15–30%. Consumables = shard packs; non-consumables = characters. Must support Restore Purchases. |
| Google Play | Play Billing Library | Same product IDs. Acknowledge consumables or they auto-refund. |
| Web | Stripe Checkout + webhook verification | Only viable for web version; app stores require their billing inside apps. |

## Server verification (before real money)
Receipts must be verified **server-side** (Apple App Store Server API /
Google Play Developer API / Stripe webhooks) and entitlements stored against
an account, not just localStorage — otherwise purchases are trivially faked
and lost on reinstall. That's the accounts + backend milestone in ROADMAP.md.

## Compliance checklist
- [ ] Restore Purchases button (Apple requires it)
- [ ] Prices shown in local currency from the store, never hard-coded in UI
- [ ] No loot-box mechanics without odds disclosure (characters are direct-sale — keep it that way)
- [ ] Age rating + parental gates for purchases where required
- [ ] Refund/revocation handling: revoke entitlement when store refunds
