import { ToolResultProvider } from "@/components/library/ToolResult";
import { UsageMeter } from "@/components/usage/UsageMeter";
import { ToolChrome } from "@/components/tools/ToolChrome";

/**
 * Shell shared by every tool in this group.
 *
 * ToolChrome replaces the old bare "Back to all tools" link — same
 * destination logic, but with the brand, a colour-mode switch and a route
 * back into the account, so a tool page reached directly from search no
 * longer looks like an orphaned form.
 */
export default function OtherToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToolResultProvider>
      <div className="relative flex min-h-screen flex-col">
        {/* Ambient light, anchored to the top of the page */}
        <div
          aria-hidden="true"
          className="aurora left-1/2 top-[-8rem] h-[26rem] w-[46rem] -translate-x-1/2 bg-amber/[0.10] dark:bg-amber/[0.07]"
        />

        <ToolChrome />
        <UsageMeter />

        <div className="relative flex-1">{children}</div>
      </div>
    </ToolResultProvider>
  );
}
