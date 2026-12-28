import type { HTMLAttributes, CSSProperties } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "lottie-player": HTMLAttributes<HTMLElement> & {
        src?: string;
        background?: string;
        speed?: string;
        loop?: boolean;
        autoplay?: boolean;
        style?: CSSProperties;
      };
    }
  }
}
