# April UI Rust docs

Local documentation and live component previews for April UI Rust.
The root opens the button documentation. There is no marketing home page.

## Run

Keep this repository beside `../april-ui-rust`.

```sh
cd ../april-ui-rust
npm ci
npm run build
cd ../april-ui-docs-rust
npm ci
npm run build
cargo run -- serve --host 127.0.0.1 --port 8788
```

Open http://127.0.0.1:8788.

The docs use the real Rust package through a Cargo path dependency.
Restart the server after changing templates or examples. Rebuild library assets after changing JavaScript. Run `npm run build` here after changing styles or example classes.
The local app uses `for_testing()` for temporary keys and in-memory services.

Each component page includes a live preview, the exact example source, and a props table.
Helper components appear in their parent context. The editor bundle loads only on the editor page.

## Check

```sh
cargo test
cargo fmt --check
cargo clippy --all-targets -- -D warnings
npm ci
npx playwright install chromium
npm run test:browser
```

Livewire is outside the current scope. Tailwind class conflict resolution is not included.
