# Google Play recitation delivery

The base app retains Quran text, books, quizzes, artwork and fonts. Murattal audio is delivered by Google Play as a `fast-follow` asset pack named `recitations`. Google Play initiates delivery after installation; timing depends on connectivity, available storage and user consent. The web version still serves all original assets.

## Release

1. Run `bun run cap:sync` from the project root. This builds the static Android shell, copies every murattal MP3/chunk into the asset pack, removes its duplicate from the base web build, and syncs Capacitor.
2. In Android Studio create a signed **Android App Bundle (AAB)**, not a standalone APK.
3. Upload to Google Play internal testing. Install through the testing link with a tester account. A side-loaded APK does not contain this fast-follow pack.
4. Check Google Play's device-specific compressed initial download estimate. A 120 MB display cannot be guaranteed from source folder sizes; do not report it as confirmed until Play measures the signed bundle.
5. Test immediate opening, pack already ready, loss/restoration of connectivity, restart during delivery, insufficient space, Wi-Fi/mobile consent, update, and playback with internet disabled after preparation completes. Test surahs 1–4 to include split recitations.

The preparation dialog uses real Play progress, closes once the pack location exists, and is not shown on the web. It re-checks availability each launch, never uses a saved completion flag or fixed native file path. It displays neutral preparation wording but does not suppress Google Play's network-consent dialogs.

Generated pack media is recreated by `cap:sync`; do not hand-copy it into the repository. Raw public audio is about 219 MiB, but that is not the compressed Play download size. Splitting distribution does not reduce the final storage used after preparation.
