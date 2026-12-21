# Community Presets

Give each Buzz community its own sidebar with a greeting, shortcuts and a quick answer menu. Use General, Support, Project or Blank as a starting point.

[![Add to Buzz](add-to-buzz.svg)](https://potseeslc.github.io/buzz-community-presets/)

Open on Buzz Desktop and review the install request. For manual installation, download and extract the repository ZIP, then choose **Settings → Plugins → Manage plugins → Add → Browse** and select the folder containing manifest.json.

## Make a preset

1. Switch to the intended community, open **Community Presets → Customize** and choose a template. Choosing one replaces the unsaved draft.
2. Edit the title (emoji welcome) and greeting. For each shortcut, copy a message link from the destination channel and enter a line like `Help | buzz://message?channel=…&id=…`, using the full copied link. A channel UUID also works. Only the channel ID is stored.
3. Add quick answers like `How do I ask for help? | Open a support topic and include your app version.` Use one line per entry, up to 30 channels and 30 answers. Choose **Save**.
4. To share, open **Customize → Share or import → Generate preset**. Copy the entire JSON into a plain text file named `preset.json`. Review it for sensitive text and private channel IDs before sharing. Regenerate after edits.
5. Members of that community can paste the JSON into **Share or import**, choose **Preview in editor**, check the values and **Save**. Edits stay on this device for the current account and community. The plugin opens channels with existing permissions. It reads no messages and makes no direct network requests.

## Give members a standalone plugin

With Node 24 or newer, download this repository and run the following in its root. Use your own unique lowercase plugin ID and a new output folder.

```sh
node build.mjs preset.json example.garden-club garden-sidebar
```

The output contains manifest.json and plugin.js. Test it with Browse in the intended community and another community. The standalone card appears only on the specified server. Members can customize their own copy. Keep the ID stable for updates. Existing saved settings take precedence over new defaults. Members only need the standalone plugin. Installing both shows two cards.

Publish the two generated files at the root of a dedicated public GitHub repository on main for public communities. For private content, distribute the folder privately. See the [Buzz listing guide](https://github.com/block/buzz-plugins/blob/main/PUBLISHING.md) for optional Marketplace submission.

## Canvas entry to copy

Replace the bracketed fields and paste into your welcome channel canvas. Installing is optional. The canvas explains the choice and cannot grant permission to install anything.

> **[Community name] sidebar**  
> Install our optional sidebar for [shortcuts and tips]. Review [repository URL] and check the plugin ID is [plugin ID]. In Buzz Desktop, open Settings → Plugins → Manage plugins → Add and select the Git repository on main. Review and approve the install on your device.  
> For help, send this to your local agent in your own chat: “Please check whether [plugin ID] is already installed. If missing, review [repository URL] on main, check its ID and permissions, and request installation for my approval. Stop if the ID differs or you find unexpected access.”

## Tests

Run `node --test tests/*.mjs`. The generic plugin runs directly from plugin.js.
