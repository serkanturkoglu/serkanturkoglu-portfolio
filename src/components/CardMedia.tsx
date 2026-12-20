import type { ReactNode } from "react";

/**
 * Thumbnail area of a project card: the still image, which zooms gently on
 * hover. (A hover video preview used to load here; it was removed because the
 * embedded player did not behave reliably. The props are kept so cards do
 * not need to change if a preview returns.)
 */
export function CardMedia({
  className,
  style,
  children,
}: {
  vimeoId?: string;
  vimeoHash?: string;
  durationSeconds?: number;
  className?: string;
  style?: React.CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}
