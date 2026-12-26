# Security Policy

## Scope

Hot Wheels 3D Studio is a static client-side web application with no backend server, user accounts, or remote database. Potential security concerns primarily involve:

- Client-side parsing of user-supplied `.glb` / `.gltf` files
- Browser storage validation (`IndexedDB` / `localStorage`)
- Content Security Policy (CSP) and HTTP security headers (`vercel.json`)
- Supply-chain vulnerabilities in npm dependencies or GitHub Actions

## Supported Versions

Only the latest code on the `main` branch (and active production deployment) receives security fixes.

## Reporting a Vulnerability

Please do **not** open a public GitHub issue for security vulnerabilities. Instead, report issues privately via GitHub Security Advisories on the repository ("Report a vulnerability") or contact the maintainer directly.

Include:

- A concise description of the issue and potential impact
- Steps or a minimal file/payload to reproduce it
- Affected browser or dependency version (if applicable)

## Hardening Measures

- Imported 3D models are limited to 25 MB, checked for valid `.glb` binary magic bytes (`glTF` / `0x46546C67`) or valid `.gltf` JSON metadata, and loaded through a `THREE.LoadingManager` that blocks external non-`blob:`/`data:` resource URIs.
- Persisted saved designs are validated and sanitized at load time (model ID allowlist, HEX color regex, safe raster thumbnail data URL allowlist, and clamped finite sculpt parameters).
- Production responses configured in `vercel.json` ship with `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.
