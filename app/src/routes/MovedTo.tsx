import { useEffect } from 'react';
import type { MovedToProps } from './MovedToProps.js';

export function MovedTo({ href }: MovedToProps) {
  useEffect(() => {
    window.location.replace(href);
  }, [href]);

  return (
    <div className="loading">
      This moved to <a href={href}>{href.replace(/^https:\/\//, '')}</a>
    </div>
  );
}
