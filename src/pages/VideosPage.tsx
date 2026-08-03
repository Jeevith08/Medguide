import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getVideos } from '../lib/api';

export default function VideosPage() {
  const [videoHistory, setVideoHistory] = useState<any[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        const response = await getVideos();
        setVideoHistory(response.videos || []);
      } catch {
        setVideoHistory([]);
      }
    })();
  }, []);
  return (
    <div className="min-h-screen bg-background text-on-surface">
      <header className="sticky top-0 z-40 border-b border-outline-variant/50 bg-surface">
        <nav className="mx-auto flex w-full max-w-container-max items-center justify-between px-margin-mobile py-4 md:px-margin-desktop">
          <Link to="/" className="font-headline-md text-primary tracking-tight">
            MediGuide AI
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/platform" className="rounded-full border border-outline-variant px-4 py-2 text-sm font-semibold text-on-surface-variant">
              Platform
            </Link>
            <Link to="/dashboard" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-on-primary">
              Dashboard
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-container-max px-margin-mobile py-8 md:px-margin-desktop">
        <section className="rounded-[28px] border border-outline-variant/50 bg-surface p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-caption font-label-md uppercase tracking-[0.2em] text-primary">Video library</p>
              <h1 className="mt-2 font-headline-lg text-headline-lg-mobile md:text-headline-lg">Video history</h1>
              <p className="mt-2 max-w-2xl text-on-surface-variant">
                Review every generated prescription and health explainer video in one place.
              </p>
            </div>
            <div className="rounded-full bg-primary-container px-4 py-2 text-sm font-semibold text-on-primary-container">
              {videoHistory.length} video{videoHistory.length === 1 ? '' : 's'} generated
            </div>
          </div>

          <div className="mt-8 space-y-4">
            {videoHistory.length > 0 ? (
              videoHistory.map((video) => {
                const badgeClass = video.status === 'Ready'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-primary-container text-on-primary-container';

                return (
                  <div key={video.id} className="flex flex-col gap-4 rounded-[24px] border border-outline-variant/50 bg-surface-container-low p-5 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <span className="material-symbols-outlined">smart_display</span>
                      </div>
                      <div>
                        <h2 className="font-headline-md text-on-surface">{video.title}</h2>
                        <p className="mt-1 text-sm text-on-surface-variant">
                          {video.language} • {video.duration || '2:10'} • {new Date(video.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`rounded-full px-3 py-1 text-sm font-semibold ${badgeClass}`}>{video.status}</span>
                      <button className="rounded-full border border-outline-variant px-4 py-2 text-sm font-semibold text-on-surface-variant">
                        Open
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-[24px] border border-dashed border-outline-variant bg-surface-container-low p-6 text-center text-on-surface-variant">
                No videos yet. Generate your first prescription guide from the platform page.
              </div>
            )}
          </div>
        </section>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 z-50 flex w-full items-center justify-around rounded-t-xl border-t border-outline-variant bg-surface px-4 pb-6 pt-2 shadow-[0px_-4px_12px_rgba(0,0,0,0.05)]">
        <Link className="flex flex-col items-center justify-center rounded-full px-4 py-1 text-on-surface-variant" to="/">
          <span className="material-symbols-outlined">home</span>
          <span className="font-label-md text-caption">Home</span>
        </Link>
        <Link className="flex flex-col items-center justify-center rounded-full px-4 py-1 text-on-surface-variant" to="/platform">
          <span className="material-symbols-outlined">cloud_upload</span>
          <span className="font-label-md text-caption">Platform</span>
        </Link>
        <Link className="flex flex-col items-center justify-center rounded-full bg-primary-container px-4 py-1 text-on-primary-container" to="/videos">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            smart_display
          </span>
          <span className="font-label-md text-caption">Videos</span>
        </Link>
        <Link className="flex flex-col items-center justify-center rounded-full px-4 py-1 text-on-surface-variant" to="/complete-profile">
          <span className="material-symbols-outlined">person</span>
          <span className="font-label-md text-caption">Profile</span>
        </Link>
      </nav>
    </div>
  );
}
