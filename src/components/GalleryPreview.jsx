import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  X,
} from "lucide-react";


export default function GalleryPreview({
  album,
  onClose,
}) {

  const [photoIndex, setPhotoIndex] =
    useState(0);

  const dialogRef = useRef(null);
  const touchStart = useRef(null);

  const photos = album.photos;
  const total = photos.length;
  const currentPhoto = photos[photoIndex];


  /* ======================================
     Open modal and lock background scroll
     ====================================== */

  useEffect(() => {

    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const originalOverflow =
      document.body.style.overflow;

    dialog.showModal();

    document.body.style.overflow = "hidden";

    return () => {

      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        originalOverflow;

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus({
          preventScroll: true,
        });
      }

    };

  }, []);


  /* ======================================
     Previous / next photo
     ====================================== */

  const previousPhoto = () => {
    setPhotoIndex(
      (current) => (current + total - 1) % total
    );
  };

  const nextPhoto = () => {
    setPhotoIndex(
      (current) => (current + 1) % total
    );
  };


  /* ======================================
     Keyboard navigation
     ====================================== */

  const handleKeyDown = (event) => {

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      previousPhoto();
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      nextPhoto();
    }

  };


  /* ======================================
     Mobile swipe navigation
     ====================================== */

  const handleTouchStart = (event) => {

    const touch = event.touches[0];

    touchStart.current = {
      x: touch.clientX,
      y: touch.clientY,
    };

  };

  const handleTouchEnd = (event) => {

    if (!touchStart.current) return;

    const touch = event.changedTouches[0];

    const deltaX =
      touchStart.current.x - touch.clientX;

    const deltaY =
      touchStart.current.y - touch.clientY;

    if (
      Math.abs(deltaX) > 50 &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {

      if (deltaX > 0) {
        nextPhoto();
      } else {
        previousPhoto();
      }

    }

    touchStart.current = null;

  };


  return (

    <dialog
      ref={dialogRef}
      className="gallery-dialog"
      aria-labelledby="gallery-preview-title"
      onKeyDown={handleKeyDown}

      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}

      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >

      <div className="gallery-preview">

        {/* Dialog header */}

        <div className="gallery-preview-header">

          <div className="gallery-preview-info">

            <h2 id="gallery-preview-title">
              {album.title}
            </h2>

            <div className="gallery-preview-location">
              <MapPin aria-hidden="true" />
              {album.location}
              <span>·</span>
              {album.date}
            </div>

            {album.description && (
              <p className="gallery-preview-description">
                {album.description}
              </p>
            )}

          </div>


          {/* Close button */}

          <button
            type="button"
            className="gallery-close-button"
            aria-label="Close photo album"
            onClick={onClose}
          >
            <X />
          </button>

        </div>


        {/* Main photo */}

        <div
          className="gallery-photo-stage"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => {
            touchStart.current = null;
          }}
        >

          <img
            key={currentPhoto.image}
            className="gallery-main-photo"
            src={currentPhoto.image}
            alt={
              currentPhoto.caption ||
              `${album.title} photo ${photoIndex + 1}`
            }
            draggable="false"
          />


          {/* Previous photo button */}

          {total > 1 && (
            <button
              type="button"
              className={
                "gallery-photo-arrow gallery-prev"
              }
              aria-label="Previous photo"
              onClick={previousPhoto}
            >
              <ChevronLeft />
            </button>
          )}


          {/* Next photo button */}

          {total > 1 && (
            <button
              type="button"
              className={
                "gallery-photo-arrow gallery-next"
              }
              aria-label="Next photo"
              onClick={nextPhoto}
            >
              <ChevronRight />
            </button>
          )}

        </div>


        {/* Caption and page number */}

        <div
          className="gallery-photo-information"
          aria-live="polite"
        >

          <span className="gallery-photo-caption">
            {currentPhoto.caption || ""}
          </span>

          <span className="gallery-photo-index">
            {photoIndex + 1} / {total}
          </span>

        </div>


        {/* Thumbnail navigation */}

        {total > 1 && (

          <div className="gallery-thumbnails">

            {photos.map((photo, index) => (

              <button
                type="button"
                className={
                  `gallery-thumbnail ${
                    photoIndex === index
                      ? "is-active"
                      : ""
                  }`
                }
                key={`${photo.image}-${index}`}
                aria-label={`View photo ${index + 1}`}
                aria-pressed={photoIndex === index}

                onClick={() => setPhotoIndex(index)}
              >

                <img
                  src={photo.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />

              </button>

            ))}

          </div>

        )}

      </div>

    </dialog>

  );

}
