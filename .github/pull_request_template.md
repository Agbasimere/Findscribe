**Base branch must be `staging`, not `main`.**

## Summary

- Platform: <!-- instagram | tiktok | facebook | youtube | other -->
- Closes: #
- Capabilities shipped: <!-- e.g. resolveSource, getContent -->

## How to test

1.
2.

## API used

<!-- Official API name + env vars (names only, no values) -->

## Checklist

- [ ] `pnpm check`, `pnpm lint`, and `pnpm test` pass
- [ ] Fixture tests added (no live network in CI)
- [ ] `PROVIDER_CAPABILITIES` only lists methods that work
- [ ] Failed calls do not consume credits
- [ ] No secrets committed
- [ ] I did not edit another platform’s adapter or owner-only billing/auth
