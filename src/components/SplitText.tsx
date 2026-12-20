import { Fragment } from "react";

/**
 * Splits a line of text into letters that rise one after another out of a
 * mask when the page opens (see .split-* in globals.css). Words stay
 * together when the line wraps, and screen readers get the plain text.
 */
export function SplitText({ text, delay = 0, step = 35 }: { text: string; delay?: number; step?: number }) {
  const words = text.split(" ");
  let index = 0;
  return (
    <span aria-label={text} role="text">
      {words.map((word, w) => (
        <Fragment key={w}>
          <span className="split-word" aria-hidden="true">
            {[...word].map((char, c) => (
              <span
                key={c}
                className="split-char"
                style={{ animationDelay: `${delay + index++ * step}ms` }}
              >
                {char}
              </span>
            ))}
          </span>
          {/* The space sits between the masked words, not inside one, so it
              is never swallowed at the edge of an inline-block. */}
          {w < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}

/** A heading or line that slides up out of a mask when the page opens. */
export function MaskIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <span className="mask-in">
      <span className="mask-in-inner" style={{ animationDelay: `${delay}ms` }}>
        {children}
      </span>
    </span>
  );
}
