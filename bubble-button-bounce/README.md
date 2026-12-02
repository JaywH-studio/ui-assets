# Bubble Button Bounce (BBB)

A circle comes up from below the screen, stretched by its speed, then bounces and settles into a pill-shaped bar. The whole animation takes 2 seconds.

Open `demo.html` to see it.

## Timeline

1. Rises from off-screen, stretched, and overshoots **above** its final spot
2. Drops **below** its final spot while the bar grows **longer and skinnier** than its final size
3. Rises slightly **above** its final spot, shrinks to its final width and grows to its final height
4. Dips **barely** below its final spot
5. Settles into its final position

## Use it

```html
<script src="https://cdn.jsdelivr.net/gh/JaywH-studio/ui-Assets.@main/bubble-button-bounce/bubble-button-bounce.js"></script>

<bubble-button-bounce></bubble-button-bounce>
```

Or copy `bubble-button-bounce.js` into your project and use `<script src="bubble-button-bounce.js"></script>`.

## Options

| Attribute | Default | What it does |
| --- | --- | --- |
| `width` | `192` | Final bar width in px |
| `height` | `44` | Final bar height in px |
| `duration` | `2000` | Total animation time in ms |
| `color` | `#262628` | Bar color |
| `trigger` | `visible` | `visible`: play when scrolled into view · `load`: play right away · `manual`: only when you call `.play()` |

```html
<bubble-button-bounce width="240" height="52" color="#1e3a8a" trigger="load"></bubble-button-bounce>
```

## Content inside the bar

Anything you put inside the tag shows centered in the bar and fades in at the end:

```html
<bubble-button-bounce><span style="color:#fff">Book now</span></bubble-button-bounce>
```

## JavaScript

```js
const bar = document.querySelector('bubble-button-bounce');
bar.play();                                            // replay from the start
bar.addEventListener('bbb-done', () => { /* ... */ }); // animation finished
```

If someone has "reduce motion" turned on, the bar appears in place without the bounce.
