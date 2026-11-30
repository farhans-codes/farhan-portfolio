# AI Limit Status (personal project)

Flutter desktop app for macOS and Windows that brings Codex and Claude usage limits to the macOS menu bar and Windows taskbar. Independent community project, v1.0, not endorsed by OpenAI or Anthropic. Source: https://github.com/farhans-codes/ai_limit_status

## Problem
Codex and Claude limits lived in separate tools, so checking what was left meant opening a browser or terminal in the middle of work.

## His contribution
He built the Flutter app, its provider readers and warnings, the native macOS menu bar (Swift) and Windows taskbar integrations, and the release pipeline: GitHub Actions builds the DMG and Windows installer, Homebrew installs it, and the app updates itself in one click.

## Key decision
Expired Claude tokens made the app wrongly ask people to sign in again. He traced it to keychain-held credentials, let Claude Code refresh its own token, and read the keychain without a password prompt. Version 1.0 ships that fix with one-click updates, update alerts and a product website.

Tech: Flutter, Dart, Swift, GitHub Actions.
