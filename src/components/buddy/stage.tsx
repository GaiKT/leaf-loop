import { SCENES, type BuddyLook, type SceneKey, type Stage } from "./art";
import { CheerBuddy } from "./motion";

/** The scene for an equipped background Item; the garden when nothing (or something unknown) is on. */
export function sceneOf(background: string | null | undefined): SceneKey {
  return background && background in SCENES ? (background as SceneKey) : "garden";
}

/**
 * The Plant Buddy in what the farm dressed it in, standing in its scene. A strip of ground runs along the
 * bottom so the cup has somewhere to stand.
 */
export function BuddyStage({
  stage,
  look,
  scene,
  className = "h-60",
  buddyClassName = "size-52",
}: {
  stage: Stage;
  look: BuddyLook;
  scene: SceneKey;
  className?: string;
  buddyClassName?: string;
}) {
  return (
    <div
      className={`relative flex items-end justify-center overflow-hidden rounded-box transition-[background] duration-500 ${className}`}
      style={{ background: SCENES[scene] }}
    >
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-7 bg-[oklch(74%_0.08_135/0.45)]" />
      <span className="relative -mb-1">
        <CheerBuddy stage={stage} look={look} className={buddyClassName} />
      </span>
    </div>
  );
}
