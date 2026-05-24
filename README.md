# Scroll-Driven Video Playback

An unreasonable amount of engineering dedicated to making a video play when you scroll. That's it. That's the whole project.

This is a learning experiment in achieving buttery-smooth scroll-driven video scrubbing — the kind you see on Apple product pages where they spent more on scroll physics than most countries spend on infrastructure.

Not a production product. Not a startup. Just a person who refused to accept that a video could look choppy while scrolling.

## The Problem

Setting `video.currentTime` on scroll is the developer equivalent of using a hammer to perform surgery. The browser's H.264 decoder needs to locate the nearest keyframe, decode forward to the target frame, and render it — an async operation that absolutely cannot keep up with 60fps scroll input.

The result looks like a PowerPoint presentation from 2004. Unacceptable.

## The Solution (Overkill Edition)

Instead of politely asking the browser's video decoder to work faster, we eliminated it from the equation entirely:

1. **Frame pre-extraction** — On first load, the entire video is decoded into 150 individual `ImageBitmap` frames. We literally rip the video apart frame by frame and store each one as a GPU-backed bitmap. Because subtlety is dead.

2. **Canvas rendering** — The `<video>` element is gone. Replaced by a `<canvas>` that draws pre-rendered frames instantly. No seeking. No decoder. No mercy.

3. **Frame interpolation** — When scroll lands between frame 45 and frame 46, we alpha-blend both frames proportionally. Because apparently 150 discrete frames wasn't smooth enough. We needed the space between frames to also be smooth.

4. **Spring physics** — Scroll position doesn't map directly to frames. It feeds into a spring simulation with stiffness and damping coefficients, producing organic inertial motion. We wrote a physics engine. For a scroll animation. On a webpage.

5. **Cache API persistence** — Extracted frames are cached as WebP blobs in the browser. First visit costs 2-3 seconds. Every visit after that loads in under 300ms. Because making users wait twice for the same thing would be a war crime.

## Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Canvas API / ImageBitmap
- Cache API (frame persistence)
- requestAnimationFrame (render loop)
- An unhealthy obsession with smoothness

## Structure

```
src/
  App.tsx        — All logic crammed into one file because separation of concerns is for people with deadlines
public/
  animated.mp4  — Source video that gets absolutely dismantled on page load
```

## Notes

- 150 frames is the sweet spot between "smooth enough to justify this madness" and "not crashing the browser tab."
- WebP at 0.85 quality for cache storage. Could go lower. Won't.
- Spring constants (stiffness: 180, damping: 28) were tuned by scrolling up and down for an embarrassing number of hours.
- Snap points with magnetic locking guide the scroll experience without hijacking native behavior. We're obsessive, not evil.

## Credits

Made by [bleu](https://github.com/halfthew0rldaway) — who could have simply embedded a YouTube video but chose violence instead.
