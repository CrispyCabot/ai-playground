import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@chrisbridewell/analytics/styles.css';
import { BrowserRouter, Route, Routes } from 'react-router';
import './styles.css';
import { Analytics } from './components/Analytics.js';
import { experiments } from './experiments/registry.js';
import { Home } from './routes/Home.js';
import { MovedTo } from './routes/MovedTo.js';
import { NotFound } from './routes/NotFound.js';

const root = document.getElementById('root');
if (!root) throw new Error('#root not found');

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <Analytics />
      <Routes>
        <Route path="/" element={<Home />} />
        {experiments.map(({ slug, component: Component, movedTo }) => (
          <Route
            key={slug}
            path={`/${slug}`}
            element={
              movedTo ? (
                <MovedTo href={movedTo} />
              ) : Component ? (
                <Suspense fallback={<div className="loading">Loading</div>}>
                  <Component />
                </Suspense>
              ) : (
                <NotFound />
              )
            }
          />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
