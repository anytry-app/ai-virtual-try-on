# Link format: open a virtual try-on with an item

[← Documentation](../README.md)

A normal link can open AnyTry.app with an item already in place. The shopper adds a photo and starts the try-on. This is a public link format, not a REST API, and no key is needed.

```text
https://anytry.app/?item=<image URL>&title=<name>&from=<product URL>
```

## Parameters

| Parameter | Required | Value |
|---|---|---|
| `item` | Yes | Absolute `https` URL of the main product photo |
| `title` | No | Product name |
| `from` | No | Product page URL |
| `utm_source` | No | Where the click came from, for example `widget` |
| `utm_medium` | No | `plugin` for store buttons |
| `utm_campaign` | No | The store's domain |

Encode every value. The image must be reachable without signing in.

## Example

```js
const url = new URL('https://anytry.app/');
url.searchParams.set('item', 'https://shop.example/images/green-dress.jpg');
url.searchParams.set('title', 'Green midi dress');
url.searchParams.set('from', 'https://shop.example/products/green-dress');
```

```html
<a href="https://anytry.app/?item=https%3A%2F%2Fshop.example%2Fimages%2Fgreen-dress.jpg&title=Green%20midi%20dress"
   target="_blank" rel="noopener">Try it on · AnyTry.app</a>
```

## Open a specific language

Put the language before the question mark, for example `https://anytry.app/de/?item=...`. All codes are in [Languages](languages.md).
