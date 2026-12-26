# Payload Advanced Sidebar

Customize the Collections tab in Payload 4 with Lucide icons, collapsible groups and custom links. Payload manages the sidebar toggle, user menu, settings and additional tabs.

**2.0.0-beta.1** targets Payload **4.0.0-beta.15**. Projects on Payload 3 should stay on `payload-advanced-sidebar@1`.

## Features

- 📁 **Group Icons**: Assign custom icons to the sidebar groups you've defined in your Payload config.
- 🔗 **Custom Nav Links**: Add fully custom items and custom groups that point to external sites or custom Payload views.
- 🎨 **Item Icons**: Assign custom icons to individual collections and globals.
- ⚡️ **Lucide React Integration**: Uses [Lucide React](https://lucide.dev/) icons by default. Just pass the exact string name of the icon (e.g., `'ShoppingCart'`).
- ⚙️ **Simple Configuration**: Seamlessly integrates with your existing Payload config without needing to rewrite your navigation structure.

## Upgrading from 1.x

1. Upgrade the host app to Payload 4.0.0-beta.15 first. Align `payload` and all Payload runtime packages, including `@payloadcms/ui` and `@payloadcms/translations`, to that exact beta.
2. Use Node.js `^24.22.3 || >=26.13.1` and React and React DOM `^19.3.1`. The tested Next.js adapter requires Next.js `>=16.4.5 <17`.
3. Install the matching plugin beta once published and regenerate your admin import map.

```bash
pnpm add payload-advanced-sidebar@2.0.0-beta.1
pnpm payload generate:importmap
```

Keep your existing plugin options. The plugin owns `admin.components.Nav`. Register extra tabs through `admin.components.sidebar.tabs` and reserve the slug `nav` for Collections. Review any custom CSS targeting the 1.x logout and settings controls. No plugin data migration is required.

## Usage

This plugin relies on the standard `admin.group` property you define on your collections and globals in Payload. You simply map those group names or item slugs to an icon!

Add the plugin to your `payload.config.ts`:

```typescript
import { buildConfig } from 'payload/config'
import { advancedSidebarPlugin } from 'payload-advanced-sidebar'

export default buildConfig({
  collections: [
    {
      slug: 'posts',
      admin: { group: 'Content' }, // The group name used below
      fields: [],
    },
    {
      slug: 'customers',
      admin: { group: 'E-commerce' }, // The group name used below
      fields: [],
    }
  ],
  plugins: [
    advancedSidebarPlugin({
      enabled: true, // Optional: defaults to true
      // 1. Configure icons for your navigation groups
      groups: {
        'E-commerce': {
          icon: 'ShoppingCart', // String matching a Lucide React icon
        },
        'Content': {
          icon: 'LayoutDashboard',
        },
      },
      // 2. Configure icons for specific items (by slug)
      items: {
        'posts': {
          icon: 'Book',
        },
        'customers': {
          icon: 'Users',
        },
      },
      // 3. Add custom navigation links or groups
      navLinks: [
        {
          label: 'Custom Dashboard',
          path: '/custom-dashboard', // relative to adminRoute
          icon: 'Activity',
          group: 'Analytics', // Creates a new 'Analytics' group
        },
        {
          label: 'External Link',
          path: 'https://payloadcms.com',
          icon: 'ExternalLink',
          group: 'E-commerce', // Adds to existing 'E-commerce' group
        },
      ],
    }),
  ],
})
```

## Plugin Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | Set to `false` to easily disable the plugin entirely. |
| `animations` | `boolean` | `true` | Set to `false` to disable smooth expanding/collapsing animations for sidebar groups. |
| `groups` | `Record<string, { icon?: string }>` | `{}` | Map your group names (e.g., `'E-commerce'`) to specific Lucide React icon names. |
| `items` | `Record<string, { icon?: string }>` | `{}` | Map your collection/global slugs (e.g., `'posts'`) to specific Lucide React icon names. |
| `navLinks` | `CustomNavLink[]` | `[]` | Array of custom navigation links, allowing you to add external URLs or internal custom routes to existing or new groups. |

## Development

To develop or contribute to this plugin:

1. Clone the repository
2. Run `pnpm install`
3. Run `PAYLOAD_MEMORY_DB=1 pnpm dev` to start the development server
4. Edit the files in the `src` directory

The demo includes native Collections, Folders and Tags tabs. Posts use Payload’s folder and tag fields. Payload hides the tab bar when Collections is the only enabled tab.

In the demo, open the account menu and choose **Settings** to switch between Payload Default and Light Cream or change density between Comfortable and Compact. Use **Theme** for light and dark mode. The demo uses `@zubricks/payload-admin-ui-themes` as a development dependency. The sidebar reads the host admin’s CSS variables directly.

## License

MIT
