# Privacy Policy

**Last updated: December 13, 2026**

## Overview

Default Account+ for Google ("the Extension") is committed to protecting your privacy. This privacy policy explains how the Extension handles your data.

## Data Collection

**The Extension does not send any data to its developer or to third parties.**

## What the Extension Stores

Kept on your device (`chrome.storage.local`). Versions up to 2.1.1 kept this list in synced storage, and that copy is not removed:
- The list of Google accounts signed in to your browser (name, email address and profile picture link), read from Google so you can pick one

Kept in your browser's settings storage (`chrome.storage.sync`), which Chrome or Firefox syncs between your own devices if you have sync enabled:
- Your default Google account (its number and email address)
- Per-service account preferences (for example, which account to use for Gmail or Drive)

## Network Requests

The Extension reads the list of signed-in accounts from `accounts.google.com`, and its popup loads their profile pictures from Google's image servers. It makes no other requests.

## Permissions Explained

- **tabs**: Used to detect which Google service you're visiting
- **storage**: Used to save your account preferences
- **declarativeNetRequest**: Used to redirect URLs to your preferred account
- **host_permissions (Google domains and gmail.com)**: Required to apply your preferences on Google services

## Third-Party Services

The Extension does not integrate with any third-party analytics, advertising, or tracking services.

## Changes to This Policy

Any changes to this privacy policy will be posted in the Extension's GitHub repository.

## Contact

If you have questions about this privacy policy, please open an issue at:
https://github.com/badrisnarayanan/default-account-plus-for-google/issues

## Open Source

This Extension is open source. You can review the complete source code at:
https://github.com/badrisnarayanan/default-account-plus-for-google
