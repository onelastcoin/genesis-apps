# Genesis apps

Built Genesis apps, served by GitHub Pages at https://genesis.onelastcoin.com/

This repo holds only built files. The source of every app stays in the private repo `onelastcoin/genesis`, and fixes are made there, then the built app is copied here again.

1. `link-cable/`: the Link Cable (Genesis companion app 1.2.0; old netcheck/ addresses forward here), source in `onelastcoin/genesis`, `companions/link-cable/`. Open https://genesis.onelastcoin.com/link-cable/
2. `cartridges/<id>/`: the playable demos of Cartridge's parts, source in the private repos `onelastcoin/cartridge-<id>`, put here by `tools/sync.py --publish` in `onelastcoin/cartridge`. Open for example https://genesis.onelastcoin.com/cartridges/leap-and-bridge/
