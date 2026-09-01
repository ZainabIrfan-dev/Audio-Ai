/**
 * Shown while a route segment streams in.
 *
 * The protected pages resolve a session and read Firestore on the server, so
 * a navigation can sit for a moment with nothing on screen. A quiet animated
 * waveform is enough to say "this is working" without pretending to be the
 * page that is about to arrive.
 */
export default function Loading() {
    const bars = [0, 1, 2, 3, 4];

    return (
        <div
            role="status"
            aria-label="Loading"
            className="flex min-h-screen items-center justify-center bg-paper dark:bg-ink"
        >
            <span className="flex h-8 items-center gap-1.5">
                {bars.map((index) => (
                    <span
                        key={index}
                        className="h-full w-1 animate-waveform rounded-full bg-amber"
                        style={{ animationDelay: `${index * 110}ms` }}
                    />
                ))}
            </span>
        </div>
    );
}
