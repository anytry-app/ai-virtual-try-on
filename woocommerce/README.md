# AI virtual try-on button for WooCommerce

[← Documentation](../README.md)

A free plugin that adds a **Try it on · AnyTry.app** button to WooCommerce product pages. A shopper clicks it, AnyTry.app opens in a new tab with the product already loaded, and they see it on their own photo.

**[Download the plugin (ZIP)](anytryapp-virtual-try-on.zip)** · version 1.1.0

## Install

1. In WordPress, open **Plugins → Add New → Upload Plugin**.
2. Choose the ZIP file, install and activate it.
3. Open **WooCommerce → AnyTry.app** to change the position, style, text or categories. The defaults work as they are.
4. Open a product that has a main image. The button is under **Add to cart**.

## Good to know

- Free for the store: no API key, no account, no fee per try-on.
- One small CSS file on product pages. No JavaScript, cookies or tracking.
- Nothing is sent before a click. The link then passes the product image, name and page address, and your shop's domain.
- Button text in English, German, French, Spanish, Italian, Dutch and Polish.
- Shortcode for page builders: `[anytryapp_button]`, or `[anytryapp_button id="123"]` for one product.

| Requirement | Version |
|---|---|
| WordPress | 6.2 or newer, tested up to 7.2 |
| WooCommerce | 6.0 or newer, tested up to 11.4 |
| PHP | 7.4 or newer |

## Questions

### The button doesn't show. Why?

The product needs a main image. Also check whether the button is limited to certain categories in the settings.

### Is it on wordpress.org?

Not yet. For now, install it from the ZIP file. Updates are not automatic, so check this page for new versions.

### Another platform?

See [Button for stores](../docs/store-button.md) for Wix and any site with access to HTML.

The plugin is under GPLv2 or later. Support: [hello@anytry.app](mailto:hello@anytry.app).
