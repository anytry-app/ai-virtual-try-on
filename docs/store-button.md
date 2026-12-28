# Virtual try-on button for online stores

[← Documentation](../README.md)

**New here? Start with [How to add the button to your website](install-try-on-button.md): one line of code and steps for each platform.**

The button opens AnyTry.app in a new tab with the product photo already loaded. The shopper adds a photo and sees the item on themselves.

- Free for the store: no API key, no subscription, no fee per try-on.
- No cookies or tracking, and nothing is sent to AnyTry.app before the click.
- No dependencies. The minified file is about 13 KB.

Shoppers may pay for try-ons on AnyTry.app. See [Pricing](pricing.md).

## Wix

Install [AnyTry.app from the Wix App Market](https://www.wix.com/app-market/untitled-anytry-app-virtual-try-on).

## WooCommerce

Install the free [WooCommerce plugin](../woocommerce/README.md).

## Any other site

1. Copy [`anytry-button.min.js`](../widget/anytry-button.min.js) to your site.
2. Load it on product pages:

```html
<script src="/js/anytry-button.min.js" async></script>
```

3. Open a product page. The button appears after **Add to cart**.

To choose the place yourself, add this to the product template:

```html
<div data-anytry-button></div>
```

## How the product is found

1. Settings `image` and `name`, if you set them.
2. schema.org `Product` or `ProductGroup` in JSON-LD, including `@graph`.
3. `og:image` and `og:title`, when `og:type` contains `product`.

If there is no product photo, there is no button.

## Settings

On the script tag itself:

```html
<script src="/js/anytry-button.min.js" async data-anytry-layout="photo" data-anytry-corner="bottom-right"></script>
```

Before the script:

```html
<script>
  window.AnyTryApp = { style: 'black', fullWidth: 'always' };
</script>
<script src="/js/anytry-button.min.js" async></script>
```

Or on one placeholder, as `data-anytry-*` attributes:

```html
<div data-anytry-button data-anytry-style="white" data-anytry-full-width="never"></div>
```

| Setting | Default | Meaning |
|---|---|---|
| `layout` | `button` | `button` (after add to cart), `photo` (on the product photo), `floating` (corner helper), or several with commas |
| `corner` | by layout | `photo`: `bottom-left`, `bottom-right`, `top-left`, `top-right`. `floating`: `bottom-right`, `bottom-left` |
| `offset` | `16` | Distance from the edge in pixels for `photo` and `floating` |
| `photo` | auto | CSS selector of the product photo for the `photo` layout |
| `label` | by page language | Button text |
| `lang` | page language | Forces a language code |
| `style` | `brand` | `brand`, `black`, `white` or `custom` |
| `bg`, `fg` | empty | Custom background and text colors |
| `radius` | `999px` | Corner radius |
| `fullWidth` | `mobile` | `mobile`, `always` or `never` |
| `target` | empty | CSS selector to place the button by |
| `position` | `after` | `after`, `before`, `append` or `prepend` |
| `image`, `name` | empty | Product photo and name set by hand |
| `url` | current page | Product page address |
| `productOnly` | `true` | Show only when a product is found |
| `newTab` | `true` | Open in a new tab |
| `credit` | `false` | Show a small "Powered by AnyTry.app" link |
| `src` | `widget` | Value for `utm_source` |
| `autoStart` | `true` | `false` lets your code start the button |

Built-in labels: English, Polish, German, French, Spanish, Italian, Dutch, Portuguese, Swedish, Danish, Czech, Ukrainian and Russian. Other languages show English unless you set `label`.

## JavaScript API

```js
// Draw the button again after a page change in a single-page app
AnyTryAppWidget.refresh({ image: 'https://shop.example/blue.jpg', name: 'Blue dress' });

// Only build the link
AnyTryAppWidget.buildUrl({}, { image: 'https://shop.example/blue.jpg', name: 'Blue dress' });

AnyTryAppWidget.version; // "1.2.0"
```

## What is shared

Only after a click: the product photo URL, product name, product page URL and store domain. No customer, cart or order data.

[Terms](https://anytry.app/terms/) · [Privacy Policy](https://anytry.app/privacy/) · Questions: [hello@anytry.app](mailto:hello@anytry.app)
