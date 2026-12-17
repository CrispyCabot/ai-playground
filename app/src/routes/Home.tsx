import { ConsentSettingsButton } from '@chrisbridewell/analytics';
import { analyticsBuiltIn } from '../components/Analytics.js';
import { ExperimentCard } from '../components/ExperimentCard.js';
import { experiments } from '../experiments/registry.js';

export function Home() {
  return (
    <main className="page">
      <header className="intro">
        <h1>AI Playground</h1>
        <p>Small experiments, each one built straight into this app and playable in the browser.</p>
      </header>
      <div className="cardgrid">
        {experiments.map((experiment) => (
          <ExperimentCard key={experiment.slug} experiment={experiment} />
        ))}
      </div>
      <footer className="footer">
        <a href="https://chrisbridewell.dev">chrisbridewell.dev</a>
        {analyticsBuiltIn && <ConsentSettingsButton className="footer__button" />}
      </footer>
    </main>
  );
}
