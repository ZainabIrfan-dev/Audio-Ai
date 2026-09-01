import { ImageResponse } from "next/og";
import {
    MARK_BARS,
    MARK_HEIGHT,
    MARK_SPARKS,
    MARK_WIDTH,
    gradientColorAt,
} from "@/lib/brand";

/**
 * next/og renders on the EDGE runtime.
 *
 * Without this it is built for Node, where its font loader resolves an asset
 * path that does not exist and throws "TypeError: Invalid URL" — which fails
 * the whole production export, not just this route.
 */
export const runtime = "edge";

/**
 * The site favicon, generated from the same mark as the navbar logo.
 *
 * public/ held nothing but a .gitkeep, so every tab and bookmark fell back to
 * the browser's default globe. Generating it here keeps the icon in step with
 * the logo instead of drifting from a checked-in PNG nobody re-exports.
 *
 * The old mark had to be CROPPED to its middle to survive this size — it was
 * a field of 1.5px dots, and a favicon is read at 16px. Bars and diamonds
 * need no such rescue, so the whole mark is drawn, with padding around it.
 */

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Inset so the mark is not flush against the tile's rounded corners. */
const PADDING = 9;
const SCALE = (size.width - PADDING * 2) / MARK_WIDTH;

export default function Icon() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    position: "relative",
                    background: "#07080D",
                    borderRadius: 14,
                }}
            >
                {MARK_BARS.map((bar) => (
                    <div
                        key={`bar-${bar.x}`}
                        style={{
                            position: "absolute",
                            left: PADDING + bar.x * SCALE,
                            top: PADDING + ((MARK_HEIGHT - bar.height) / 2) * SCALE,
                            width: bar.width * SCALE,
                            height: bar.height * SCALE,
                            borderRadius: (bar.width * SCALE) / 2,
                            background: gradientColorAt(bar.x / MARK_WIDTH),
                        }}
                    />
                ))}

                {MARK_SPARKS.map((spark) => (
                    <div
                        key={`spark-${spark.cx}`}
                        style={{
                            position: "absolute",
                            left: PADDING + (spark.cx - spark.size / 2) * SCALE,
                            top: PADDING + (spark.cy - spark.size / 2) * SCALE,
                            width: spark.size * SCALE,
                            height: spark.size * SCALE,
                            borderRadius: spark.radius * SCALE,
                            transform: "rotate(45deg)",
                            background: gradientColorAt(spark.cx / MARK_WIDTH),
                        }}
                    />
                ))}
            </div>
        ),
        size
    );
}
