import { useState } from "react";

import {
  ArrowRight,
  CalendarDays,
  Images,
  MapPin,
} from "lucide-react";

import {
  gallery,
  galleryEnabled,
} from "../siteConfig";

import GalleryPreview from "./GalleryPreview";

import "../css/Gallery.css";


/* ========================================
   Format album date
   ======================================== */

function formatAlbumDate(date) {
  const [year, month] = date.split("-");

  if (!month) {
    return year;
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(
    new Date(Date.UTC(
      Number(year),
      Number(month) - 1,
      1
    ))
  );
}


/* ========================================
   Gallery component
   ======================================== */

export default function Gallery() {

  const [activeYear, setActiveYear] =
    useState("All");

  const [activeAlbum, setActiveAlbum] =
    useState(null);


  /* Hide disabled or empty gallery */

  if (!galleryEnabled) {
    return null;
  }


  /* Automatically generate year filters */

  const years = [
    ...new Set(
      gallery.albums.map(
        (album) => album.date.slice(0, 4)
      )
    ),
  ].sort((a, b) => Number(b) - Number(a));


  /* Filter albums by year */

  const filteredAlbums = gallery.albums.filter(
    (album) =>
      activeYear === "All" ||
      album.date.startsWith(activeYear)
  );


  return (
    <section
      id="gallery"
      className="gallery-section"
      aria-labelledby="gallery-title"
    >

      {/* Gallery heading */}

      <div
        className="card-title"
        id="gallery-title"
      >
        Gallery
      </div>


      {/* Optional subtitle */}

      {gallery.subtitle && (
        <p className="gallery-subtitle">
          {gallery.subtitle}
        </p>
      )}


      {/* Year filters */}

      <div
        className="gallery-filter"
        role="group"
        aria-label="Filter travel albums by year"
      >
        {["All", ...years].map((year) => (
          <button
            key={year}
            type="button"
            className={
              `gallery-filter-button ${
                activeYear === year
                  ? "is-active"
                  : ""
              }`
            }
            aria-pressed={activeYear === year}
            onClick={() => setActiveYear(year)}
          >
            {year}
          </button>
        ))}
      </div>


      {/* Album cards */}

      <div className="gallery-grid">

        {filteredAlbums.map((album) => (

          <button
            className="gallery-album"
            key={album.id}
            type="button"
            aria-label={
              `Open ${album.title} photo album`
            }
            onClick={() => setActiveAlbum(album)}
          >

            {/* Album cover */}

            <div className="gallery-cover">

              <img
                src={album.cover}
                alt={`${album.title} album cover`}
                loading="lazy"
                decoding="async"
              />

              <span className="gallery-photo-count">
                <Images aria-hidden="true" />
                {album.photos.length}
              </span>

            </div>


            {/* Album information */}

            <div className="gallery-album-body">

              <h3 className="gallery-album-title">
                {album.title}
              </h3>

              <div className="gallery-album-meta">

                <span>
                  <MapPin aria-hidden="true" />
                  {album.location}
                </span>

                <span>
                  <CalendarDays aria-hidden="true" />
                  {formatAlbumDate(album.date)}
                </span>

              </div>

              <div className="gallery-album-footer">

                <span className="gallery-album-count">
                  {album.photos.length}{" "}
                  {album.photos.length === 1
                    ? "photo"
                    : "photos"}
                </span>

                <span className="gallery-album-action">
                  View Album
                  <ArrowRight aria-hidden="true" />
                </span>

              </div>

            </div>

          </button>

        ))}

      </div>


      {/* Empty filter result */}

      {filteredAlbums.length === 0 && (
        <p className="gallery-empty">
          No travel albums for this year.
        </p>
      )}


      {/* Photo preview dialog */}

      {activeAlbum && (
        <GalleryPreview
          key={activeAlbum.id}
          album={activeAlbum}
          onClose={() => setActiveAlbum(null)}
        />
      )}

    </section>
  );
}
