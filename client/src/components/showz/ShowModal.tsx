import React, { useState, useEffect, useRef } from 'react';
import Modal from 'react-modal';
import { ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import type { ShowMediaChild, ShowPost } from '@/lib/showz';

interface ShowModalProps {
  posts: ShowPost[];
  initialPostIndex?: number;
  isOpen?: boolean;
  onClose?: () => void;
}

export const ShowModal: React.FC<ShowModalProps> = ({
  posts = [],
  initialPostIndex = 0,
  isOpen = false,
  onClose
}) => {
  const [currentPostIndex, setCurrentPostIndex] = useState(initialPostIndex);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

  useEffect(() => {
    setCurrentPostIndex(initialPostIndex);
    setCurrentMediaIndex(0);
  }, [posts, initialPostIndex]);

  const getCurrentMedia = () => {
    const post = posts[currentPostIndex];
    if (!post) return null;

    if (post.media_type === 'CAROUSEL_ALBUM' && post.children?.data?.[currentMediaIndex]) {
      return post.children.data[currentMediaIndex];
    }
    return post;
  };

  const handlePreviousMedia = () => {
    const post = posts[currentPostIndex];
    if (post?.media_type === 'CAROUSEL_ALBUM' && post.children) {
      setCurrentMediaIndex(prev =>
        prev > 0 ? prev - 1 : post.children!.data.length - 1
      );
    }
  };

  const handleNextMedia = () => {
    const post = posts[currentPostIndex];
    if (post?.media_type === 'CAROUSEL_ALBUM' && post.children) {
      setCurrentMediaIndex(prev =>
        prev < post.children!.data.length - 1 ? prev + 1 : 0
      );
    }
  };

  const handlePreviousPost = () => {
    setCurrentPostIndex(prev => (prev > 0 ? prev - 1 : posts.length - 1));
    setCurrentMediaIndex(0);
  };

  const handleNextPost = () => {
    setCurrentPostIndex(prev => (prev < posts.length - 1 ? prev + 1 : 0));
    setCurrentMediaIndex(0);
  };

  useEffect(() => {
    Modal.setAppElement('#root');
  }, []);

  const currentPost = posts[currentPostIndex];
  const currentMedia = getCurrentMedia();
  const isAlbum = currentPost?.media_type === 'CAROUSEL_ALBUM' && !!currentPost.children;
  const clipCount = isAlbum ? currentPost!.children!.data.length : 1;
  const artist = currentMedia && 'artist' in currentMedia ? currentMedia.artist : undefined;

  // keyboard: arrows = clips, shift+arrows = nights
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') (e.shiftKey ? handlePreviousPost : handlePreviousMedia)();
      if (e.key === 'ArrowRight') (e.shiftKey ? handleNextPost : handleNextMedia)();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // swipe left/right on the video to change clip (skips the native control bar)
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    const r = e.currentTarget.getBoundingClientRect();
    touch.current = t.clientY > r.bottom - 64 ? null : { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const s = touch.current;
    touch.current = null;
    if (!s || !isAlbum) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      (dx < 0 ? handleNextMedia : handlePreviousMedia)();
    }
  };

  const navBtn =
    'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white active:scale-95 active:bg-white/25 hover:bg-white/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

  const date = currentPost
    ? new Date(currentPost.timestamp).toLocaleDateString(undefined, {
        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
      })
    : '';

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      contentLabel="Show clips"
      bodyOpenClassName="overflow-hidden"
      htmlOpenClassName="overflow-hidden"
      className="outline-none w-full h-[100dvh] md:h-auto md:max-w-5xl md:mx-auto md:rounded-xl overflow-hidden bg-black text-white flex flex-col"
      overlayClassName="fixed inset-0 z-[100] bg-black md:bg-black/90 flex items-stretch md:items-center md:justify-center md:p-6"
    >
      {currentPost && currentMedia && (
        <div className="flex flex-col h-full md:h-auto">
          {/* top bar: night nav + close, safe-area aware */}
          <div className="flex items-center gap-2 px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] md:pt-3">
            {posts.length > 1 && (
              <button type="button" aria-label="Previous night" onClick={handlePreviousPost} className={navBtn}>
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}
            <div className="min-w-0 flex-1 px-1">
              <div className="truncate text-base font-semibold leading-tight">{date}</div>
              {currentPost.location && (
                <div className="mt-0.5 flex items-center gap-1 text-sm text-white/70">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{currentPost.location.name}</span>
                </div>
              )}
            </div>
            {posts.length > 1 && (
              <button type="button" aria-label="Next night" onClick={handleNextPost} className={navBtn}>
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
            <button type="button" aria-label="Close" onClick={onClose} className={navBtn}>
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* media: video never has anything on top of it */}
          <div
            className="relative bg-black md:max-h-[70vh] md:flex-none flex-1 min-h-0 flex items-center"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {currentMedia.media_type === 'VIDEO' ? (
              <video
                key={currentMedia.media_url}
                src={currentMedia.media_url}
                poster={currentMedia.thumbnail_url}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="w-full max-h-full aspect-video object-contain bg-black"
              />
            ) : (
              <img
                src={currentMedia.media_url}
                alt={currentPost.caption || 'show'}
                className="w-full max-h-full aspect-video object-contain bg-black"
              />
            )}
          </div>

          {/* clip nav: big thumb targets under the video */}
          <div className="px-3 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-4">
            {artist && <div className="mb-2 px-1 text-xl font-bold leading-tight">{artist}</div>}
            {isAlbum && clipCount > 1 ? (
              <div className="flex items-center gap-3">
                <button type="button" aria-label="Previous clip" onClick={handlePreviousMedia} className={`${navBtn} !h-14 !w-14`}>
                  <ChevronLeft className="h-7 w-7" />
                </button>
                <div className="flex flex-1 flex-col items-center gap-2">
                  <div className="text-sm tabular-nums text-white/80">
                    Clip {currentMediaIndex + 1} of {clipCount}
                  </div>
                  <div className="flex gap-1.5" aria-hidden>
                    {Array.from({ length: clipCount }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-1.5 rounded-full transition-all ${i === currentMediaIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/35'}`}
                      />
                    ))}
                  </div>
                </div>
                <button type="button" aria-label="Next clip" onClick={handleNextMedia} className={`${navBtn} !h-14 !w-14`}>
                  <ChevronRight className="h-7 w-7" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </Modal>
  );
};

export default ShowModal;
