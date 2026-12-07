FROM node:22-alpine AS frontend_deps

WORKDIR /frontend
COPY ./frontend/package.json ./frontend/package-lock.json /frontend/
RUN npm ci

# Vite dev server, used by compose.yaml for local development
FROM frontend_deps AS frontend_dev

COPY ./frontend /frontend
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

FROM frontend_deps AS build_frontend

COPY ./frontend /frontend
RUN npm run build

FROM python:3.12-slim AS build_server

COPY --from=ghcr.io/astral-sh/uv:0.13.5 /uv /bin/uv

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_NO_CACHE=1 \
    UV_PYTHON_DOWNLOADS=0

WORKDIR /app
COPY ./pyproject.toml ./uv.lock /app/

# Install only the dependencies; the server runs from source in /app
RUN uv sync --frozen --no-install-project

FROM python:3.12-slim AS server

ARG DOCKER_TAG
ARG UID=1000
ARG GID=1000
ENV APP_VERSION=$DOCKER_TAG
ENV HOST=0.0.0.0
ENV PORT=8000
ENV PATH=/app/.venv/bin:$PATH
ENV PLAYWRIGHT_BROWSERS_PATH=/app/ms-playwright
EXPOSE 8000

# Create non-root user with configurable UID/GID
RUN groupadd --gid ${GID} app && \
    useradd --uid ${UID} --gid ${GID} --create-home --shell /bin/bash app

COPY --from=build_server /app/.venv /app/.venv

# Install Chromium headless shell with its system dependencies, and wget for
# debugging (libatomic1 is needed by the Node.js bundled with Playwright).
# Only the data directory needs to be writable by the app user.
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        ca-certificates \
        libatomic1 \
        wget \
        && \
    playwright install --with-deps --only-shell chromium && \
    rm -rf /var/lib/apt/lists/* && \
    mkdir -p /app/data && \
    chown app:app /app/data

COPY ./server /app/server
COPY --from=build_frontend /frontend/dist /app/dist

WORKDIR /app

# Switch to non-root user for runtime
USER app

CMD ["python", "-m", "server"]
