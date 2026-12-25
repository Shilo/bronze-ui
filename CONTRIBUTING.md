# Contributing

Use the pinned Node/npm versions and npm ci. Follow docs/STYLE-GUIDE.md. Reuse semantic roles; define both appearances together. Add a representative state and meaningful test when changing behavior. Run npm run check, npm run build, npm test and npm run e2e against the preview server. Keep icons and screenshots appropriately attributed. Avoid speculative components and dependencies. Use Conventional Commits.

## Release

1. Update the changelog, install examples, manifest and lockfile. Tag the verified commit on main as `v<version>`. Never replace a tag or release asset.
2. Wait for the tag workflow. It tests the packed files and publishes the archive to GitHub under the original `shilo-bronze-ui-<version>.tgz` filename.
3. As a maintainer of `@shilobuff/bronze-ui`, publish the downloaded archive unchanged. Run these commands in a clean directory with the release version. Verify the npm account, package name, version and public access before completing npm authentication.

```sh
version=0.4.8
archive="shilo-bronze-ui-$version.tgz"
gh release download "v$version" --repo Shilo/bronze-ui --pattern "$archive"
gh release view "v$version" --repo Shilo/bronze-ui --json assets --jq '.assets[] | [.name, .digest] | @tsv'
sha256sum "$archive"
# Continue only if the archive's SHA-256 matches the GitHub asset digest.
npm whoami --registry=https://registry.npmjs.org/
npm publish "./$archive" --dry-run
npm publish "./$archive" --access public --registry=https://registry.npmjs.org/
node -e "console.log('sha512-' + require('node:crypto').hash('sha512', require('node:fs').readFileSync(process.argv[1]), 'base64'))" "$archive"
npm view "@shilobuff/bronze-ui@$version" dist.integrity --registry=https://registry.npmjs.org/
```

Compare the registry integrity with the archive's SHA-512 integrity. Test a fresh install from npm before announcing the release.
