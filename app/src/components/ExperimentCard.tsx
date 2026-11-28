import { Link } from 'react-router';
import type { ExperimentCardProps } from './ExperimentCardProps.js';

export function ExperimentCard({ experiment }: ExperimentCardProps) {
  return (
    <article className="card">
      <img className="card__image" src={experiment.preview} alt="" />
      <div className="card__body">
        <h2>{experiment.name}</h2>
        <p>{experiment.summary}</p>
        <ul className="tags">
          {experiment.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        {experiment.movedTo ? (
          <a className="btn-primary" href={experiment.movedTo}>
            Open
          </a>
        ) : (
          <Link className="btn-primary" to={`/${experiment.slug}`}>
            Open
          </Link>
        )}
      </div>
    </article>
  );
}
