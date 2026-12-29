---
"@brain-bbqs/ui": minor
---

Made the footer's brand marks configurable one by one, for any number of them. `buildPageFooter`'s `brands` take a `height` and an `opacity` each, and four new knobs join `--footer-brand-height`: `--footer-brand-captioned-height`, `--footer-brand-opacity`, `--footer-brands-gap` and `--footer-brands-max-width`. Set on one link, the heights and the opacity change that mark alone, so a pasted `html/page-footer.html` can do the same from the app's own CSS. The row now wraps, toward its corner while the bar is fixed and centered once it is in the page's flow, instead of running over the page column or past a phone's edge. Minor because it only adds options: the sizes, fade and gap default to the values the marks already had, and the new 16rem cap leaves the one and two marks the apps draw today where they are.
