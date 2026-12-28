# How to add a virtual try-on button to your website

[← Documentation](../README.md) · [All settings](store-button.md)

Add one line of code, and shoppers can see your clothes on their own photo. The button finds the product photo by itself and opens AnyTry.app in a new tab with that item already loaded.

The plugin is free for the store: no account, no API key, no monthly fee. Shoppers may pay for try-ons on AnyTry.app. See [Pricing](pricing.md).

![Virtual try-on button on a product page in three layouts: on the photo, next to add to cart and as a floating helper](../images/virtual-try-on-button-layouts.jpg)

*A sample store page with all three layouts on. You can use one of them or combine them.*

## Quick install

Paste this line before `</body>` on your product pages, or in the footer code of the whole site. On pages without a product, nothing is shown.

```html
<script src="https://cdn.jsdelivr.net/gh/anytry-app/ai-virtual-try-on@1.2.0/widget/anytry-button.min.js" async></script>
```

Open a product page. The button appears after **Add to cart**.

## Choose how it looks

**On the product photo**

```html
<script src="https://cdn.jsdelivr.net/gh/anytry-app/ai-virtual-try-on@1.2.0/widget/anytry-button.min.js" async data-anytry-layout="photo"></script>
```

**A floating helper in the corner of the page**

```html
<script src="https://cdn.jsdelivr.net/gh/anytry-app/ai-virtual-try-on@1.2.0/widget/anytry-button.min.js" async data-anytry-layout="floating"></script>
```

| Layout | Where it is | Good for |
|---|---|---|
| `button` | After **Add to cart** | Most stores, the calmest option |
| `photo` | On the product photo | Fashion stores where the photo sells |
| `floating` | In the corner, with a small product picture and a close button | Long product pages |

Combine them with a comma: `data-anytry-layout="button,photo"`. Change the corner with `data-anytry-corner="bottom-left"`. If the floating helper covers your chat, move it to the other side.

## Where to paste the code

Menu names can change, and some website builders allow custom code only on paid plans.

| Platform | Where |
|---|---|
| WooCommerce | You don't need code: install the free [WooCommerce plugin](../woocommerce/README.md) |
| Wix | You don't need code: install the app from the [Wix App Market](https://www.wix.com/app-market/untitled-anytry-app-virtual-try-on) |
| Shopify | Online Store → Themes → Customize → product template → Add block → **Custom Liquid** |
| BigCommerce | Storefront → **Script Manager** → footer, store pages |
| Squarespace | **Code Injection** → footer |
| Webflow | Site settings → **Custom code** → footer code |
| PrestaShop, OpenCart, Magento | The product page template, or a module for custom HTML |
| Tilda | An HTML code block (**T123**) on the product page |
| Google Tag Manager | A **Custom HTML** tag on product pages. Use the settings block below in place of `data-` attributes |
| Your own site | Before `</body>` in the product template |

For Google Tag Manager:

```html
<script>window.AnyTryApp = { layout: 'photo' };</script>
<script src="https://cdn.jsdelivr.net/gh/anytry-app/ai-virtual-try-on@1.2.0/widget/anytry-button.min.js" async></script>
```

## A blog, a lookbook or a page without product data

Put a placeholder where you want the button, and name the photo yourself:

```html
<div data-anytry-button
     data-anytry-image="https://shop.example/images/green-dress.jpg"
     data-anytry-name="Green midi dress"></div>
<script src="https://cdn.jsdelivr.net/gh/anytry-app/ai-virtual-try-on@1.2.0/widget/anytry-button.min.js" async></script>
```

You can add several placeholders to one page, one for each item. If your site doesn't allow scripts, use a [plain link](link-format.md).

## Check that it works

1. Open a product page on a phone and on a computer.
2. Press the button. AnyTry.app should open with your product photo in place.
3. Check a page that isn't a product, such as the home page. There should be no button.

## If the button doesn't appear

| Reason | What to do |
|---|---|
| The page has no product data | Add the placeholder with `data-anytry-image` from the example above |
| The theme has an unusual **Add to cart** button | Set the place: `data-anytry-target=".your-button-class"` |
| The product photo isn't recognized | Point to it: `data-anytry-photo=".your-gallery img"` |
| The site blocks outside scripts | Copy [`anytry-button.min.js`](../widget/anytry-button.min.js) to your own site and load it from there |
| The old page is cached | Clear the store cache and reload |

## Host the file yourself

The line above loads the file from jsDelivr, a public delivery network for open-source files. If you prefer your own server, copy [`anytry-button.min.js`](../widget/anytry-button.min.js) and change the address:

```html
<script src="/js/anytry-button.min.js" async></script>
```

## Questions

### Is the virtual try-on plugin free?

Yes, for the store. There is no fee for installing it or for each try-on. The shopper uses AnyTry.app on its own terms, and the first photo try-on on the website is free in [45 countries and regions](pricing.md#where-the-first-try-on-is-free).

### Does the try-on happen inside my store?

The button is on your page. The try-on itself opens on AnyTry.app in a new tab, and your store stays open.

### Will it slow down my store?

The file is about 13 KB and loads in the background. It adds no cookies or tracking, and it sends nothing to AnyTry.app before a click.

### What do you receive about my shoppers?

After a click, the link contains the product photo address, product name, page address and store domain. It has no customer, cart or order data.

### Do I need 3D models or special photos?

No. Your usual product photos are enough: the item alone, on a mannequin or on a model.

### Which products does it fit?

Clothes, dresses, outerwear, swimwear and lingerie, as well as glasses, jewelry, hats and bags. AnyTry.app is for adults 18 and over, so don't add the button to children's products.

Need help? Write to [hello@anytry.app](mailto:hello@anytry.app) and send a link to your product page.
