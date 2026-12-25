import React, { useState } from 'react';
import { CupSoda } from 'lucide-react';

// Shows a drink icon of the same size when the photo can't load
export default function ImageWithFallback({ src, alt, className }) {
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) {
    return (
      <span role="img" aria-label={alt} className={`${className} img-fallback`}>
        <CupSoda size="1em" aria-hidden="true" />
      </span>
    );
  }
  return <img src={src} alt={alt} className={className} onError={() => setHasFailed(true)} />;
}
