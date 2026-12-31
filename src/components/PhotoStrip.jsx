import Image from 'next/image'
import clsx from 'clsx'

import image1 from '@/images/photos/image-1.avif'
import image2 from '@/images/photos/image-2.jpg'
import image3 from '@/images/photos/image-3.jpg'
import image4 from '@/images/photos/image-4.jpg'
import image5 from '@/images/photos/image-5.jpg'

const photos = [
  {
    image: image1,
    alt: 'Michael carrying the puck up the ice in his number 28 jersey',
    // A wide photo in a tall card: keeps the skater in frame, not the boards.
    className: 'object-[70%_50%]',
  },
  { image: image2, alt: 'A speaker on stage in front of a full auditorium' },
  { image: image3, alt: 'A desk with a monitor that reads “Do more”' },
  { image: image4, alt: 'A person looking out over mountains above the clouds' },
  { image: image5, alt: 'Michael battling an opponent for the puck' },
]

/**
 * Five photos on one line. With a mouse, the one being looked at widens and the
 * others give way; on a touch screen the row scrolls and snaps.
 */
export function PhotoStrip() {
  return (
    <div className="mt-20 sm:mt-28">
      <ul className="no-scrollbar mx-auto flex max-w-page snap-x snap-mandatory gap-2 overflow-x-auto px-5 [scroll-padding-inline:1.25rem] sm:gap-3 sm:px-8 xl:px-0 [@media(hover:hover)]:lg:overflow-visible">
        {photos.map(({ image, alt, className }) => (
          <li
            key={image.src}
            className="relative h-72 w-56 flex-none snap-start overflow-hidden rounded-xl bg-raised sm:h-80 lg:h-[24rem] lg:w-auto lg:flex-1 [@media(hover:hover)]:lg:transition-[flex-grow] [@media(hover:hover)]:lg:duration-500 [@media(hover:hover)]:lg:ease-out [@media(hover:hover)]:lg:hover:flex-[2.1]"
          >
            <Image
              src={image}
              alt={alt}
              sizes="(min-width: 1024px) 26rem, 14rem"
              className={clsx(
                'absolute inset-0 h-full w-full object-cover',
                className,
              )}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
