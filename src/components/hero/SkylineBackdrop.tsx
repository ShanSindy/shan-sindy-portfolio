import avif960 from '../../assets/images/nashville-skyline-960.avif'
import webp960 from '../../assets/images/nashville-skyline-960.webp'
import avif1600 from '../../assets/images/nashville-skyline-1600.avif'
import webp1600 from '../../assets/images/nashville-skyline-1600.webp'
import avif2172 from '../../assets/images/nashville-skyline-2172.avif'
import webp2172 from '../../assets/images/nashville-skyline-2172.webp'

/**
 * Decorative Nashville skyline at night (3:1 image). The parent sets the size
 * and position; the box keeps the image's aspect ratio, so it is never
 * stretched. Edges and sky fade into the page background with a CSS mask.
 *
 * Light theme: the image is colour-inverted and multiplied onto the light
 * background, so the black sky disappears and the outlines read as teal.
 */
export function SkylineBackdrop({ sizes }: { sizes: string }) {
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={`${avif960} 960w, ${avif1600} 1600w, ${avif2172} 2172w`}
        sizes={sizes}
      />
      <source
        type="image/webp"
        srcSet={`${webp960} 960w, ${webp1600} 1600w, ${webp2172} 2172w`}
        sizes={sizes}
      />
      <img
        src={webp1600}
        width={2172}
        height={724}
        alt=""
        decoding="async"
        fetchPriority="low"
        className="block size-full object-cover [filter:invert(1)_hue-rotate(180deg)_saturate(1.3)_contrast(1.05)] mix-blend-multiply dark:mix-blend-normal dark:[filter:none]"
      />
    </picture>
  )
}
