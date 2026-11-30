FROM node:22-bookworm-slim AS assets
WORKDIR /workspace
COPY april-ui-rust/package*.json ./april-ui-rust/
COPY april-ui-docs-rust/package*.json ./april-ui-docs-rust/
RUN cd april-ui-rust && npm ci
RUN cd april-ui-docs-rust && npm ci
COPY april-ui-rust ./april-ui-rust
COPY april-ui-docs-rust ./april-ui-docs-rust
RUN cd april-ui-rust && npm run build
RUN cd april-ui-docs-rust && npm run build

FROM rust:1.99-bookworm AS build
WORKDIR /workspace
COPY --from=assets /workspace/april-ui-rust ./april-ui-rust
COPY --from=assets /workspace/april-ui-docs-rust ./april-ui-docs-rust
RUN cd april-ui-docs-rust && cargo build --release --locked

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /workspace/april-ui-docs-rust/target/release/april-ui-docs-rust /usr/local/bin/april-ui-docs-rust
ENV APP_ENV=production APP_DEBUG=false CACHE_STORE=memory SESSION_DRIVER=memory QUEUE_CONNECTION=sync FEATURE_STORE=memory WORKFLOW_STORE=memory MAIL_MAILER=log
EXPOSE 8080
USER 10001
CMD ["april-ui-docs-rust", "serve", "--host", "0.0.0.0", "--port", "8080"]
