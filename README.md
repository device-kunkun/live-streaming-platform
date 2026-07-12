# Live Streaming Studio

A full-stack live streaming prototype for room management, OBS-assisted preview-to-live switching, RTMP ingest, and HLS playback.

## What it includes

- Spring Boot backend for accounts, profiles, live rooms, and preview publish authorization
- React + Vite frontend for the viewer pages and studio console
- OBS WebSocket integration for configuring preview and live destinations
- An Nginx RTMP configuration example for local RTMP ingest and HLS output

> This is a development prototype. The current account flow does not issue a session or token, and preview HLS playback is not access-controlled. Keep it on a trusted local network until authentication and HLS authorization are completed.

## Stack

- Java 17, Spring Boot 3.2, Spring Data JPA, MySQL 8
- React 18, Vite 5
- Nginx RTMP, HLS
- OBS Studio 30+ with OBS WebSocket 5.x

## Project layout

```text
.
├── src/main/java/            # Spring Boot backend
├── src/main/resources/       # Environment-backed application config
├── live-stream-react/        # React frontend
├── nginx-rtmp.conf.example   # Local Nginx RTMP/HLS reference
├── .env.example              # Configuration variable reference
└── pom.xml
```

Third-party Nginx executables, Node dependencies, build outputs, local credentials, logs, and HLS segments are intentionally not committed.

## Prerequisites

- JDK 17
- Maven 3.8+
- MySQL 8
- Node.js 18+
- OBS Studio 30+
- A trusted Nginx build compiled with the RTMP module

## 1. Prepare MySQL

Create the database and a local application user. Choose a unique password; do not copy a password from documentation into a shared environment.

```sql
CREATE DATABASE live_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'live_user'@'localhost' IDENTIFIED BY '<choose-a-local-password>';
GRANT ALL PRIVILEGES ON live_db.* TO 'live_user'@'localhost';
FLUSH PRIVILEGES;
```

The application currently uses `spring.jpa.hibernate.ddl-auto=update` for local development. Do not use `update` as a production migration strategy.

## 2. Configure and run the backend

The tracked `application.properties` reads secrets from environment variables. `DB_PASSWORD` has no default and must be set locally.

PowerShell:

```powershell
$env:DB_PASSWORD = '<your-local-password>'
mvn spring-boot:run
```

Bash:

```bash
export DB_PASSWORD='<your-local-password>'
mvn spring-boot:run
```

See `.env.example` for optional URL, port, CORS, and JPA overrides. Spring Boot does not load `.env.example` automatically.

The backend listens on `http://localhost:8081` by default.

## 3. Run the frontend

```bash
cd live-stream-react
npm ci
npm run dev
```

Open `http://localhost:3000`. The Vite development server proxies `/api` to `http://localhost:8081`.

## 4. Configure Nginx RTMP

Do not commit a downloaded Nginx binary distribution to this repository. Install a trusted build with the RTMP module, then:

1. Copy `nginx-rtmp.conf.example` to the installation's `conf/nginx.conf`.
2. Create `temp/hls/preview` under the Nginx installation.
3. Start Nginx from its installation directory.
4. If you override `SERVER_PORT`, update the `on_publish` URL in the Nginx config too.

Default local endpoints:

| Purpose | URL |
| --- | --- |
| Public RTMP ingest | `rtmp://localhost/live` |
| Preview RTMP ingest | `rtmp://localhost/preview` |
| HLS playback | `http://localhost:8080/hls/<stream-key>.m3u8` |

## 5. OBS preview-to-live flow

1. Enable OBS WebSocket and open the studio room creation page.
2. Configure the local OBS WebSocket endpoint (default `ws://127.0.0.1:4455`).
3. Create a room and start its preview stream.
4. Use **Start Live** in the studio console to switch OBS to the room's public stream key.
5. Use **Stop** to end the live session.

Treat stream keys, preview tokens, and the OBS WebSocket password as secrets. Do not paste them into issues, screenshots, commits, or logs.

## Main routes

- Viewer: `/`, `/live`, `/live/:roomId`
- Studio: `/studio`, `/studio/rooms`, `/studio/rooms/new`, `/studio/rooms/:roomId`
- Settings: `/settings/profile`, `/settings/devices`
- Login: `/login`

## API overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/profile?username=...`
- `POST /api/auth/profile`
- `GET /api/rooms`
- `GET /api/rooms/live`
- `POST /api/rooms`
- `POST /api/rooms/{id}/start`
- `POST /api/rooms/{id}/stop`
- `GET|POST /api/streams/preview-auth?name=...&token=...`

## Verification

```bash
mvn test
cd live-stream-react
npm ci
npm run build
```

