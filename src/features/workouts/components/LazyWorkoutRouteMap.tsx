import { lazy, Suspense, type ComponentProps } from "react";

// Leaflet is ~145 KB and only needed when a workout has a route, so the map
// loads on first use instead of with the Workouts page.
const WorkoutRouteMap = lazy(() => import("@/features/workouts/components/WorkoutRouteMap"));

type Props = ComponentProps<typeof WorkoutRouteMap>;

export default function LazyWorkoutRouteMap(props: Props) {
  const { height = 200, className = "" } = props;
  return (
    <Suspense
      fallback={<div className={`rounded-xl bg-zinc-100 dark:bg-zinc-800 ${className}`} style={{ height }} aria-hidden="true" />}
    >
      <WorkoutRouteMap {...props} />
    </Suspense>
  );
}
