import { ViewTransition } from "react";

/** Re-mounts on every navigation, so each page arrives with a quick, soft fade (see "Page transitions" in globals.css). */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
