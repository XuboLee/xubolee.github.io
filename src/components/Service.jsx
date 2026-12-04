
import React from "react";
import "../css/Service.css";
import { service, serviceEnabled } from "../siteConfig";


/* ========================================
   Group and sort service records by year
   ======================================== */

function prepareServiceItems(items) {
  const yearMap = new Map();

  items.forEach((item) => {
    const year = item.year;

    if (!yearMap.has(year)) {
      yearMap.set(year, []);
    }

    const venues = item.venues
      .map((venue) => venue.trim())
      .filter(Boolean);

    yearMap.get(year).push(...venues);
  });

  return Array.from(yearMap.entries())
    .map(([year, venues]) => ({
      year,
      venues: [...new Set(venues)],
    }))
    .filter((item) => item.venues.length > 0)
    .sort((a, b) => b.year - a.year);
}


/* ========================================
   Service component
   ======================================== */

export default function Service() {

  if (!serviceEnabled) {
    return null;
  }

  const groups = service.groups
    .map((group) => ({
      ...group,
      items: prepareServiceItems(group.items),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <section
      className="service-section"
      id="service"
      aria-labelledby="service-title"
    >

      {/* Main heading */}

      <div
        className="card-title"
        id="service-title"
      >
        Service
      </div>


      {/* Service categories */}

      <div className="service-groups">

        {groups.map((group) => (
          <div
            className="service-group"
            key={group.title}
          >

            {/* Category heading */}

            <h3 className="service-group-title">
              {group.title}
            </h3>


            {/* Service records */}

            <ul className="service-list">

              {group.items.map((item) => (
                <li
                  className="service-row"
                  key={item.year}
                >

                  {/* Year */}

                  <span className="service-year">
                    {item.year}
                  </span>


                  {/* Journals and conferences */}

                  <span className="service-content">
                    {item.venues.join(", ")}
                  </span>

                </li>
              ))}

            </ul>

          </div>
        ))}

      </div>

    </section>
  );
}
