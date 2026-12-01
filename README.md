# Tradehand for Zapier

Find UK tradespeople and trade businesses inside a Zap, and talk to Tradehand's
Assistant, the same one as on WhatsApp. Every step needs no sign-in.

- Homepage: https://tradehand.com
- API docs: https://tradehand.com/.well-known/openapi.json

## Directory description

Tradehand is a UK app where customers find and book local tradespeople, and trade businesses run their admin.

## Category

`commerce`, the closest fit for a marketplace of local trades.

## Steps

The first three are searches. A search that finds nothing returns an empty result, as
Zapier requires. A bad input (an unknown trade, postcode or place) stops the
step with Tradehand's own sentence.

- **Find Trader**: pick a trade, then give a postcode or a town or city. Returns
  up to 10 matching traders. Zapier uses the first.
- **Find Trader by Reference**: give a public reference and get that trader's
  name, trade, accreditations and profile link.
- **Find Trader Services**: give a public reference and get the trader's details
  plus the list of services they offer, ready to use as line items.

- **Message Tradehand** (action): say something to the Assistant and get its
  reply. Returns `reply`, `replied` and `quoteToken`; pass the `quoteToken` into
  a later Message Tradehand step to continue the conversation. If `replied` is
  false the Assistant is still working; the reply is not lost.
- **Get Tradehand reply** (action): give the Quote Token from a Message Tradehand
  step and get the Assistant's latest reply (`reply`, `replied`, `quoteToken`).

The Trade dropdown is filled by a hidden trigger, Trade List, which reads every
trade Tradehand lists.

## Develop

```
pnpm install
pnpm exec zapier-platform test       # runs against production, no account needed
pnpm exec zapier-platform validate
pnpm exec zapier-platform push --skip-dep-install
```
