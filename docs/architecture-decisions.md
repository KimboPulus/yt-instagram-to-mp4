# Architecture decisions

## Desktop queue versus server queue

Development mode keeps API and worker processes separate and uses BullMQ with
Redis. Packaged desktop builds replace that dependency with an in-process queue.
One conversion runs at a time, matching the CPU-heavy workload and avoiding a
bundled Redis service. Shared job schemas keep both paths compatible.

Tradeoff: desktop jobs do not survive application exit. Server mode can retain
queued work in Redis, but requires operating another service.

## One source per job

The URL parser accepts one YouTube video, Short, or Instagram post/reel. It
rejects playlists, channel/profile URLs, lookalike hostnames, and unsupported
schemes before invoking external tools. Narrow scope makes permission prompts,
storage limits, cleanup, and error reporting easier to audit.

## Job-scoped files

Every job writes under its UUID. File-serving routes accept known job IDs and
known output names instead of arbitrary filesystem paths. Downloads, temporary
files, output, thumbnails, and logs can be removed as one unit.

## Tool boundary

yt-dlp handles permitted source retrieval. FFprobe validates media properties.
FFmpeg performs transcoding and thumbnail generation. Packaged releases bundle
those tools; development mode expects them in `PATH`.

Remaining limits: unsigned releases, no resume after desktop exit, no app-store
distribution, and no automated proof that a user owns submitted media.

Root `npm test` builds shared package first. Workspace tests import compiled
`@clipforge/shared` exports, so clean-clone CI must not rely on stale `dist/`
files from a previous local build.
