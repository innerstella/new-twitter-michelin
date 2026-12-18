/// <reference types="react-scripts" />

interface Window {
  gtag?: (...args: unknown[]) => void;
  /** X(트위터) widgets.js (src/components/TweetEmbed.tsx에서 필요할 때만 불러옴) */
  twttr?: {
    widgets: {
      createTweet: (
        tweetId: string,
        target: HTMLElement,
        options?: Record<string, string | boolean>
      ) => Promise<HTMLElement | undefined>;
    };
  };
}
