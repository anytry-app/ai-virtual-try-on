# AnyTry.app: AI virtual try-on on your own photo

**[AnyTry.app](https://anytry.app/en/)** is an AI virtual try-on service. Upload a photo of yourself, add clothes from almost any online store by link or screenshot, and see that item on you, usually in 15–40 seconds.

This repository is the technical documentation: how the service works, what each tool does, the link format, and the free "Try it on" button for online stores.

[Open AnyTry.app](https://anytry.app/en/) · [Getting started](docs/getting-started.md) · [Guides](guides/README.md) · [Button for stores](docs/store-button.md) · [FAQ](docs/faq.md) · [35 languages](docs/languages.md)

![AnyTry.app virtual try-on website: your photo on one side, the outfit on the other](https://anytry.app/img/brand/anytry-app-ai-virtual-try-on.jpg)

*Real AnyTry.app interface. The person in the picture is an AI-generated model.*

## How to try on clothes online

1. Open [AnyTry.app](https://anytry.app/en/) in any browser. No sign-up is needed to start.
2. Upload a photo of yourself. A full-length mirror selfie works best for clothes.
3. Add the item: paste a product link, upload a screenshot, or pick something from the catalog.
4. Tap **Try it on**, then save or share the result.

Your face, figure, pose and background are kept, and only the item changes. Details: [Getting started](docs/getting-started.md).

## What you can try on

| Tool | What it does | Open |
|---|---|---|
| AI clothes changer | Any piece of clothing on your own photo | [Try on clothes](https://anytry.app/en/) |
| Virtual fitting room | Items from different stores on the same photo | [Fitting room](https://anytry.app/en/virtual-fitting-room) |
| Dress try-on | Evening, wedding guest, prom and everyday dresses | [Dresses](https://anytry.app/en/dress-try-on) |
| Swimsuit try-on | One-pieces, bikinis and tankinis, shown as sold | [Swimsuits](https://anytry.app/en/swimsuit-try-on) |
| Lingerie try-on | Bras, sets and shapewear, shown as sold | [Lingerie](https://anytry.app/en/lingerie-try-on) |
| Hairstyle try-on | A new haircut on your own face | [Hairstyles](https://anytry.app/en/hairstyle-try-on) |
| Hair color try-on | A new color before you dye | [Hair color](https://anytry.app/en/hair-color-try-on) |
| Virtual makeup try-on | A makeup look on your own photo | [Makeup](https://anytry.app/en/makeup-try-on) |
| Virtual nail try-on | Nail art on a photo of your hand | [Nails](https://anytry.app/en/nail-art-try-on) |
| Tattoo try-on | Design, size and placement on your skin | [Tattoos](https://anytry.app/en/tattoo-try-on) |

Questions about outfits, swimsuits or changing clothes in a photo: [Try on clothes](docs/try-on-clothes.md). Photoshoot, video and photo editing tools are listed in [Features](docs/features.md).

## Guides

- [Outfits and AI clothes changer](guides/outfit-try-on-ai-clothes-changer.md)
- [Dresses](guides/dress-try-on.md)
- [Swimsuits and bikinis](guides/swimsuit-bikini-try-on.md)
- [Bras and lingerie](guides/bra-lingerie-try-on.md)
- [Hairstyles and hair color](guides/hairstyle-hair-color-try-on.md)
- [Makeup, brows and lashes](guides/makeup-brows-lashes-try-on.md)
- [Nails](guides/nail-art-try-on.md)
- [Tattoos](guides/tattoo-try-on.md)
- [AI photoshoots and video](guides/ai-photoshoot-animate-photo.md)
- [Choosing a photo](guides/photo-for-virtual-try-on.md)
- [Virtual try-on for online stores](guides/virtual-try-on-for-online-stores.md)

## Where it works

| Platform | How to open it |
|---|---|
| Website | [anytry.app](https://anytry.app/en/) in any browser |
| iPhone and Android | Web app at [app.anytry.app](https://app.anytry.app/), added to the home screen |
| Telegram | [@anytry_bot](https://t.me/anytry_bot) |
| Chrome | [AnyTry extension](https://chromewebstore.google.com/detail/anytry-ai-virtual-try-on/opgedccibnnlmdmmfkjfhcchjmfogohk) for store pages |
| Wix stores | [AnyTry.app in the Wix App Market](https://www.wix.com/app-market/untitled-anytry-app-virtual-try-on) |

More: [Platforms](docs/platforms.md).

## For online stores

Add a **Try it on · AnyTry.app** button to product pages. It is free for the store, needs no API key, and sends nothing until a shopper clicks.

```html
<div data-anytry-button></div>
<script src="/js/anytry-button.min.js" async></script>
```

Host [`widget/anytry-button.min.js`](widget/anytry-button.min.js) on your own site. The script finds the product photo and name by itself. Setup and options: [Button for stores](docs/store-button.md). To build the link yourself: [Link format](docs/link-format.md).

## Documentation

| Page | What is inside |
|---|---|
| [Getting started](docs/getting-started.md) | First try-on, choosing a photo, adding an item |
| [Features](docs/features.md) | Every tool with its page |
| [Try on clothes](docs/try-on-clothes.md) | Outfits, dresses, swimsuits, bikinis, bras and AI clothes changer |
| [Platforms](docs/platforms.md) | Website, web app, Telegram, Chrome, Wix |
| [Button for stores](docs/store-button.md) | Installation, settings, JavaScript API |
| [Link format](docs/link-format.md) | URL parameters that open a try-on with an item |
| [Pricing](docs/pricing.md) | Free first try-on, packs, subscription, cancelling |
| [Privacy and safety](docs/privacy-and-safety.md) | Photos, deletion, age rules |
| [Troubleshooting](docs/troubleshooting.md) | Links, photos, payments |
| [FAQ](docs/faq.md) | Short answers |
| [Languages](docs/languages.md) | Local names and pages by country |

## What it can't do

- It doesn't tell you your size or predict the exact fit. Check the store's size chart.
- Results are AI images, so small prints, seams and layers can differ from the real item.
- It doesn't make explicit images. Items are shown as they are sold.
- It is for adults 18 and over, with their own photo or one they have permission to use.

## Contact

Users and support: [hello@anytry.app](mailto:hello@anytry.app) · [Support page](https://anytry.app/support/) · [Terms](https://anytry.app/terms/) · [Privacy Policy](https://anytry.app/privacy/)

AnyTry.app is not affiliated with AnyTry (anytry.pl), Anytru (anytru.com) or AnyTryOn (anytryon.com).

The button code in [`widget/`](widget/) is under the [MIT License](widget/LICENSE). The AnyTry.app name, logo, screenshots and documentation text are © AnyTry.app.
