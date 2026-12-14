# Champions League facilitator walkthrough

Open public/index.html directly in a browser for a private preview. Local results stay on that device. Use a separate browser profile on shared devices. The live version requires internet to save results.

## Publish to Cloudflare
Run these commands in this directory using Node 24 and a signed-in Cloudflare account with Workers and D1 enabled. Check that the Worker name in wrangler.toml is unused before your first deployment.

1. Run `npx wrangler@4 login` and `npx wrangler@4 whoami`.
2. Run `npx wrangler@4 d1 create yi-champions`. Put the returned database ID in wrangler.toml in place of REPLACE_WITH_D1_ID. Keep only one DB binding.
3. Run `npx wrangler@4 d1 execute yi-champions --remote --file=schema.sql`.
4. Run `npm run build` then `npx wrangler@4 deploy`. The admin page remains locked until a hash is configured.
5. In macOS zsh, set a unique password of at least 14 characters using the following commands. Keep it in a password manager.

```zsh
read -rs 'pw?New admin password: '
echo
digest=$(printf '%s' "$pw" | node hash.mjs) && printf '%s' "$digest" | npx wrangler@4 secret put ADMIN_HASH
unset pw digest
```

6. Visit the printed workers.dev URL. Append /admin for staff and log in as yi. Submit a test result and verify the attempt and CSV before distribution. Share only the base URL with facilitators.

## Maintenance
Edit data/*.json and run npm run build before redeploying. Copy a station file to station15.json and update headings, image references and unique question IDs to add a station. The image order is defined in build.mjs. Change storeKey in app.js when rearranging screens to avoid stale saved progress.

Records group by full name ignoring case and extra spaces. Check contact details when names coincide. Names are self-reported. The quiz provides instant explanations and the answer key is present in the client. Treat scores as training feedback. Confirm all XXX values with the lead before each session.

## Station videos
In data/stationNN.json, add a body item on the first page using {"video":"https://drive.google.com/file/d/FILE_ID/view"} or a YouTube watch, Shorts or youtu.be URL. Use one item per video. Rebuild after edits. Check sharing and embed permissions using a facilitator account. Local HTML previews may require the external playback link.
