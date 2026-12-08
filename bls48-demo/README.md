# bbs-demo: BLS48-581 version

A copy of the BBS signature demo that runs over the BLS48-581 pairing-friendly
curve (256-bit security level) instead of BLS12-381. It uses the experimental
ciphersuite `BBS_BLS48581G1_XOF:SHAKE-256_SVDW_RO_` from the `bls48-581` branch
of the BBS library, which is not part of any BBS draft. The original
BLS12-381 demo in the parent folder is unchanged.

Each operation shows its output size and how long it took in the browser.

## Library dependency

The BLS48-581 code is not on NPM yet, so `package.json` links the local
library checkout:

```json
"@grottonetworking/bbs-signatures": "file:../../BBSLibrary"
```

This expects `../../BBSLibrary` (relative to this folder) to be on the
`bls48-581` branch with its own `npm install` done. Once a release with
BLS48-581 is published, replace the `file:` link with that version.

## Commands

```sh
npm install
npm run dev      # development server with hot reload
npm run build    # production build into dist/
npm run preview  # serve dist/ locally
```

`vite.config.js` sets `base: "./"`, so `dist/` uses relative links and can be
deployed in any folder, for example next to the original demo.

## Differences from the BLS12-381 demo

- Private keys are 65 bytes (130 hex characters); public keys are 584 bytes.
- The first public key derivation builds noble-curves' precomputed table for
  the G2 base point (8-bit window: 8,448 points, about 1.5 s and 21 MB of heap
  measured in Node); later derivations take a few milliseconds.
- Signature and proof bundles carry a `ciphersuite` field, so a bundle from the
  BLS12-381 demo is rejected with a clear message.
- Proof generation sorts disclosed indexes numerically and clears selections
  when a new signature bundle is loaded.
