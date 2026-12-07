// Loaded by <LazyMotion> in main.tsx after the first paint, so the animation
// engine stays out of the first-load bundle. App components use `m.*`, which
// renders immediately and starts animating once these features arrive.
// `domAnimation` covers animate/initial/exit; nothing outside Reorder
// (ScheduleTimeline, which keeps the full `motion` import) needs layout or drag.
export { domAnimation as default } from "framer-motion";
