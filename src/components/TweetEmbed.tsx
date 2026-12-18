import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { useTheme } from '../lib/theme';

/**
 * X(트위터) 게시물 공식 임베드 (X for Websites, #60)
 * - widgets.js는 임베드가 화면에 가까워질 때 한 번만 불러온다
 * - 사이트 테마(라이트/다크)에 맞춰 임베드 테마를 바꾼다
 * - 프리렌더링(react-snap) 중이나 스크립트가 막히면 "X에서 보기" 링크만 보인다
 */
const WIDGETS_SRC = 'https://platform.twitter.com/widgets.js';

let loader: Promise<Window['twttr'] | null> | null = null;

const loadWidgets = () => {
  if (window.twttr?.widgets) return Promise.resolve(window.twttr);
  if (!loader) {
    loader = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = WIDGETS_SRC;
      script.async = true;
      script.charset = 'utf-8';
      script.onload = () => resolve(window.twttr ?? null);
      script.onerror = () => {
        loader = null; // 광고 차단 등으로 실패하면 다음에 다시 시도
        resolve(null);
      };
      document.body.appendChild(script);
    });
  }
  return loader;
};

/** https://x.com/{user}/status/{id} 또는 twitter.com 주소에서 게시물 id를 뽑는다 */
export const getTweetId = (url: string) =>
  url.match(/(?:x|twitter)\.com\/[^/]+\/status(?:es)?\/(\d+)/)?.[1] ?? null;

type Status = 'idle' | 'loading' | 'done' | 'failed';

interface Props {
  url: string;
}

const TweetEmbed = ({ url }: Props) => {
  const id = getTweetId(url);
  const { theme } = useTheme();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const renderedTheme = useRef<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState<Status>('idle');

  // 화면에 가까워지면 불러오기 시작 (프리렌더링 중에는 불러오지 않는다)
  useEffect(() => {
    if (navigator.userAgent === 'ReactSnap' || !wrapperRef.current) return;
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, []);

  // 처음 그리거나 테마가 바뀌면 임베드를 (다시) 만든다
  useEffect(() => {
    if (!visible || !id) return;
    const mode = document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light';
    if (renderedTheme.current === mode) return;

    let cancelled = false;
    setStatus('loading');
    loadWidgets().then((twttr) => {
      const target = targetRef.current;
      if (cancelled || !target) return;
      if (!twttr) {
        setStatus('failed');
        return;
      }
      target.innerHTML = '';
      twttr.widgets
        .createTweet(id, target, {
          theme: mode,
          lang: 'ko',
          dnt: true,
          align: 'center',
          conversation: 'none',
        })
        .then((el) => {
          if (cancelled) return;
          renderedTheme.current = el ? mode : null;
          setStatus(el ? 'done' : 'failed'); // 삭제·비공개 게시물이면 undefined
        })
        .catch(() => !cancelled && setStatus('failed'));
    });
    return () => {
      cancelled = true;
    };
  }, [visible, id, theme]);

  return (
    <Wrapper ref={wrapperRef}>
      <div ref={targetRef} />
      {status !== 'done' && (
        <Fallback href={url} target="_blank" rel="noreferrer">
          {status === 'failed'
            ? '게시물을 불러오지 못했어요. X에서 보기 →'
            : 'X 게시물 불러오는 중… (X에서 보기 →)'}
        </Fallback>
      )}
    </Wrapper>
  );
};

export default TweetEmbed;

const Wrapper = styled.div`
  width: 100%;

  /* widgets.js가 넣는 iframe 바깥 여백 */
  .twitter-tweet {
    margin: 0 auto !important;
  }
`;

const Fallback = styled.a`
  display: block;
  padding: 16px;
  border: 1px solid var(--tm-border-strong);
  border-radius: 12px;
  background: var(--tm-surface);
  color: var(--tm-text-secondary);
  font-size: 13px;
  text-decoration: none;
`;
