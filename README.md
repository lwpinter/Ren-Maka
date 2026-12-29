# One More Spin

*Two people. One island. One unforgettable adventure.*

A shared-phone Honolulu adventure. All game code and required assets are included. There is no build step or game account. Keep this guide away from the second player if you want to preserve the surprise.

## 1. Start on your computer

1. In VS Code, choose **File → Open Folder** and select **one-more-spin**.
2. Install [Live Server by Ritwick Dey](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) from Extensions.
3. Right-click **index.html** and choose **Open with Live Server**. Use its browser address. Opening the file by double-clicking it bypasses the web server and offline installation.
4. Tap **Let’s Play**, edit both profiles and choose the adventure length and starting area. Sound starts muted. Turn it on before playing if desired.

## 2. Open on the shared phone

For a local preview, connect the phone and PC to the same trusted Wi-Fi. Run `ipconfig` in PowerShell and find your Wi-Fi IPv4 address. Replace just the host in the Live Server address with that number. For example, `http://192.168.1.20:5500/index.html` uses an example address and port. Leave Live Server running. If the network separates devices or Windows blocks the connection, use the published HTTPS link in section 7.

For the day itself, use the HTTPS version. Choose one browser or home-screen installation and stick with it. Use the phone that will actually hold the memories. An iPhone browser, a home-screen app, a laptop and a QR scanner’s embedded browser can each have different storage. Moving from preview to the public URL does not transfer progress. Avoid private browsing.

Open once online, wait for the assets to load, then reload in airplane mode before leaving. Return online for Maps. Local HTTP on a phone generally lacks service-worker support. The game’s offline cache covers the app and local assets. Browser storage can be cleared or evicted, so export important memories.

## 3. Personalize the day

Open **config.js**. Replace Kai and Leilani in **names** in that order. The second name replaces every **{her}** in the letter. Change **nicknames**, **foods**, **flowers**, **colors**, **messages**, **letter** and **dates**. Keep the quotes, commas, brackets and field names. Timers are seconds. Reset a previously started live game to pick up changed profile defaults.

**Privacy matters.** Source files on a public site are readable, including the letter. The surprise is hidden by the normal playing sequence. Never publish private photos, sensitive details or secrets in the repository. In-game uploads use IndexedDB on the device and progress uses browser local storage. Private handoffs hide inputs from the next player visually. They do not encrypt local storage. Only take or keep photos with permission. The final answer is neither saved nor sent. The Yes celebration and date wheel are temporary. Download the invitation while on that screen.

## 4. Photos, inside jokes and sound

- Add short strings to **jokes** and **memories**. Tap a score avatar to find one. Tap the sun five times or explore the flowers, cloud, turtle and palms.
- For personal media that should stay private, add photos through the activity or Memories screen. On supported phones the system picker offers camera capture. Existing photo captions, notes and funny moments save as you type.
- For media safe to include in your hosting arrangement, place pictures in **assets/images** and set **photos** to an array such as `["assets/images/beach.jpg"]`. These appear in matching and the finale. Use simple local file names and keep capitalization exact.
- Put audio you have permission to use in **assets/sounds**. Set **music** to a relative file path for the finale. **sounds.tick** and **sounds.win** override the default synthesized effects. Leave these empty for the defaults.
- **Export book** saves a standalone HTML file with embedded snapshots. Store it privately. The collage includes up to 40 frames. The booth strip uses the first four images, in upload order. Download the export before resetting.

## 5. Change the route and challenges

In **config.js**, **places** provides the four area labels, **spots** their map targets, and **scenic** the options for the last stop. In **activities.js**, each row in **outings** has a stable ID, icon, title, allowed neighborhood digits, minutes, optional spending cap per player, indoor availability, instructions, free option and optional map overrides. Keep IDs intact. Digits 0, 1, 2 and 3 correspond to the four **places** in order. If using a downloaded developer configuration containing **outings**, edit its rows there instead.

- Quick, Standard and Full Day require 4, 8 and 12 main completions. Rainy Day uses indoor-friendly options. Broke College Student supports a per-player limit and optional spend entries. Choose the free version whenever needed. Actual purchases are up to you.
- Custom lets you tap activities in preferred order, assign areas, set a goal and choose ordered or random play. Ordered mode takes the first remaining selection in your current area. Use Map to change areas manually.
- Spins draw from nearby outings and portable games. The mix changes with progress. **Alternative** is free. Random rerolls use one token. Games opened from **Games** are bonus rounds. Main spins give both players 10 points, a win adds 5, and special events can change points. Secret missions can start before the first spin. Mark them during Wrapped.
- The Map is an illustration. Confirm venues, access, weather, sunset and availability on the day. Costs are planning caps, not vendor prices. Check dietary needs before choosing food.
- The gift and styling clocks can be restarted. The sunset timer uses today and the phone’s local clock. The app saves completed steps, current selection and submitted answers. Lock an answer before passing the phone. An unfinished text entry or active stroke can be lost if the browser closes.

## 6. Rehearse privately

Set **developer** to **true** in config.js, save, then append **#dev** to the Live Server game address. Reload the page if needed. A **TEST** label identifies the separate storage area. Choose a game, simulate one stop or preview the finale, question and each response. Use **Setup → Custom** to choose specific challenges. Test photos and test progress are separate. The settings editor accepts JSON. Save it to test in this browser. **Download config.js** generates a replacement configuration with developer mode off. Review it before replacing the source file. Uploaded test photos stay in that browser.

Set **developer** back to **false** before publishing. On the day, finish the puzzle, choose favorite moments, swipe through Wrapped and stop at the envelope. Wait for a comfortable, private moment before pressing **Open Your Final Surprise**. All three responses allow scrapbook access. A reload returns to the saved game, without the answer.

## 7. Publish through GitHub Pages

1. Create a repository on GitHub, for example **one-more-spin**. A free public repository is sufficient. Check the privacy note above first.
2. Upload the **contents** of this folder to the repository root. Check that **index.html**, **manifest.json** and **assets** are beside one another. Commit the files.
3. In repository **Settings → Pages**, select **Deploy from a branch**, select **main** and **/(root)**, and save. See the [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. Open the published link GitHub supplies. It will often look like `https://YOUR-USERNAME.github.io/one-more-spin/`. Check the site on the actual phone. Use this exact address for the printed invitation. After updates, reload online and repeat the offline check.

## 8. Print the QR invitation

Open **invitation.html** through Live Server or the published site. Paste the actual HTTPS game link without a fragment, or set **invitationURL** in config.js. Tap **Create card**. QR generation happens locally. Save the front and back PNGs or print two 4 × 6 inch pages at actual size, zero margins, with headers and footers disabled. Use long-edge duplex printing or print separately and mount back to back. Scan the printed card and check the link before giving it to her. The studio does not verify deployment.

## 9. Reset before the adventure

Export memories first. With developer mode off, open the live game in the exact browser you will use and append **#reset** to the URL. Confirm twice. This removes that browser’s live progress and associated stored photos. Test mode has its own **Reset test** button. Reset does not erase files you downloaded. Check for the opening screen and leave it there.

## Rehearsal checklist

- Verify names, letter, avatar jokes, neighborhood map targets and spending caps.
- Play a quick round with both players, test an alternative and a reroll, and refresh mid-challenge.
- Test sound, camera access, photo saving, drawing, a countdown, download and the airplane-mode reload on your target device.
- Verify the printed QR with the camera app, then reset any live rehearsal on the shared phone.

Local fonts are bundled under their licenses in **assets/fonts**. The QR encoder is Kazuhiko Arase’s **qrcode-generator** 1.4.4, distributed under the MIT license in **qr-license.txt**.
