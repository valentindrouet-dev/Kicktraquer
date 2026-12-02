'use client';

import { useEffect, useState, ReactNode } from 'react';
import Image, { ImageProps } from 'next/image';

type CoverImageProps = Omit<ImageProps, 'src' | 'onError' | 'unoptimized'> & {
  src?: string;
  // Affiché quand il n'y a pas d'image, ou qu'elle ne se charge pas du tout
  fallback?: ReactNode;
};

/**
 * Image de couverture qui ne s'affiche jamais cassée.
 *
 * 1. Passe d'abord par l'optimiseur d'images de Next/Vercel (plus léger).
 * 2. Si l'optimiseur échoue (site qui refuse le serveur Vercel, adresse en
 *    http://, format non pris en charge), le navigateur charge l'URL directement.
 * 3. Si ça échoue encore (lien mort, site qui bloque le hotlink), affiche `fallback`.
 */
export default function CoverImage({ src, fallback = null, alt, ...props }: CoverImageProps) {
  const [etape, setEtape] = useState<'optimisee' | 'directe' | 'echec'>('optimisee');

  // Une nouvelle adresse repart de la première tentative
  useEffect(() => {
    setEtape('optimisee');
  }, [src]);

  if (!src || etape === 'echec') return <>{fallback}</>;

  return (
    <Image
      {...props}
      key={`${src}-${etape}`}
      src={src}
      alt={alt}
      unoptimized={etape === 'directe'}
      onError={() => setEtape(etape === 'optimisee' ? 'directe' : 'echec')}
    />
  );
}
