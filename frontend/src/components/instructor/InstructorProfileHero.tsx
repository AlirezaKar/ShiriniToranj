import { MediaImage } from "@/components/ui/MediaImage";
import type { InstructorProfile } from "@/types/api";

type Props = {
  instructor: InstructorProfile;
};

export function InstructorProfileHero({ instructor }: Props) {
  return (
    <div className="relative">
      <div className="relative h-40 overflow-hidden rounded-xl bg-muted sm:h-52 md:h-64">
        {instructor.cover_image ? (
          <MediaImage
            src={instructor.cover_image}
            alt=""
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        ) : (
          <div className="h-full bg-gradient-to-l from-primary/30 to-accent/20" />
        )}
      </div>
      <div className="-mt-12 flex flex-col items-center px-4 pb-2 sm:-mt-14 sm:items-start sm:px-6">
        <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-background bg-muted shadow-md sm:h-28 sm:w-28">
          {instructor.avatar ? (
            <MediaImage
              src={instructor.avatar}
              alt={instructor.display_name}
              fill
              className="object-cover"
              sizes="112px"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-3xl font-bold text-primary">
              {instructor.display_name.charAt(0)}
            </div>
          )}
        </div>
        <h1 className="mt-4 text-center text-2xl font-bold sm:text-start sm:text-3xl">{instructor.display_name}</h1>
        {instructor.username ? (
          <p className="mt-1 text-sm text-muted-foreground" dir="ltr">
            @{instructor.username}
          </p>
        ) : null}
      </div>
    </div>
  );
}
