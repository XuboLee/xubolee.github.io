import React, { useEffect, useState } from "react";
import {
  AiOutlineCheck,
  AiOutlineCopy,
  AiOutlineFileText,
  AiOutlineGithub,
  AiOutlineVideoCamera,
} from "react-icons/ai";

import "../css/Publications.css";
import { publications } from "../siteConfig";
import {
  fetchScholarCitations,
  resolveCitationCount,
} from "../utils/scholarCitations";


/* ========================================
   1. Research topics
   ======================================== */

const researchTopics = [
  "AI Agents",
  "Machine Learning",
  "Wireless Networks",
];

const topicClasses = {
  "AI Agents": "topic-agent",
  "Machine Learning": "topic-ml",
  "Wireless Networks": "topic-wireless",
};


/* ========================================
   2. Publication groups
   ======================================== */

const publicationGroups = [
  {
    type: "journal",
    title: "Journal Papers",
    prefix: "J",
  },
  {
    type: "conference",
    title: "Conference Papers",
    prefix: "C",
  },
  {
    type: "preprint",
    title: "Preprints",
    prefix: "P",
  },
  {
    type: "workshop",
    title: "Workshop Papers",
    prefix: "W",
  },
  {
    type: "other",
    title: "Other Publications",
    prefix: "O",
  },
];

function getPublicationType(paper) {
  return publicationGroups.some(
    (group) => group.type === paper.venueType
  )
    ? paper.venueType
    : "other";
}


/* ========================================
   3. Publication sorting and numbering
   ======================================== */

function getPublicationDate(paper) {
  if (!paper.date) return "0000-00-00";

  const [year, month = "01", day = "01"] =
    paper.date.split("-");

  return `${year}-${month}-${day}`;
}

function preparePublications(papers) {
  return publicationGroups.flatMap((group) => {
    const groupPapers = papers
      .filter(
        (paper) => getPublicationType(paper) === group.type
      )
      .sort(
        (a, b) =>
          getPublicationDate(a).localeCompare(
            getPublicationDate(b)
          )
      );

    return groupPapers
      .map((paper, index) => ({
        ...paper,
        publicationNumber: `${group.prefix}${index + 1}`,
      }))
      .reverse();
  });
}

const numberedPublications =
  preparePublications(publications);


/* ========================================
   4. Citation copying
   ======================================== */

function copyText(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text);
  }

  const input = document.createElement("textarea");

  input.value = text;
  input.style.position = "fixed";
  input.style.opacity = "0";

  document.body.appendChild(input);
  input.select();
  document.execCommand("copy");
  input.remove();

  return Promise.resolve();
}


/* ========================================
   5. Main Publications component
   ======================================== */

export default function Publications() {
  const [activeTopic, setActiveTopic] = useState("All");
  const [copiedPaper, setCopiedPaper] = useState("");
  const [bursts, setBursts] = useState([]);
  const [citationMap, setCitationMap] = useState({});

  useEffect(() => {
    let active = true;

    fetchScholarCitations().then((citations) => {
      if (active) {
        setCitationMap(citations);
      }
    }).catch(() => {});

    return () => {
      active = false;
    };
  }, []);


  /* Filter publications by topic */

  const filteredPublications =
    numberedPublications.filter((paper) => {
      return (
        activeTopic === "All" ||
        paper.tags?.includes(activeTopic)
      );
    });

  const countTopic = (topic) => {
    if (topic === "All") {
      return numberedPublications.length;
    }

    return numberedPublications.filter(
      (paper) => paper.tags?.includes(topic)
    ).length;
  };


  /* Copy citation and play animation */

  const copyCitation = (paper, event) => {
    copyText(paper.citation)
      .then(() => {
        const burstId = `${paper.id}-${Date.now()}`;

        setCopiedPaper(paper.id);

        setBursts((current) => [
          ...current,
          {
            id: burstId,
            x: event.clientX,
            y: event.clientY,
          },
        ]);

        window.setTimeout(() => {
          setCopiedPaper((current) =>
            current === paper.id ? "" : current
          );
        }, 1400);

        window.setTimeout(() => {
          setBursts((current) =>
            current.filter(
              (burst) => burst.id !== burstId
            )
          );
        }, 900);
      })
      .catch(() => {});
  };


  /* ======================================
     6. Page rendering
     ====================================== */

  return (
    <section id="publications">

      {/* Citation animation */}

      <div
        className="publication-fireworks"
        aria-hidden="true"
      >
        {bursts.map((burst) => (
          <span
            className="publication-firework"
            style={{
              left: burst.x,
              top: burst.y,
            }}
            key={burst.id}
          >
            {Array.from({ length: 10 }).map(
              (_, index) => (
                <i
                  key={index}
                  style={{
                    "--particle-angle":
                      `${index * 36}deg`,
                  }}
                />
              )
            )}
          </span>
        ))}
      </div>


      {/* Publications title */}

      <div className="card-title">
        Publications
      </div>
      <p className="publication-subtitle">
        You can also find my publications on{" "}
        <a
          href="https://scholar.google.com/citations?user=AyNHy7wAAAAJ&hl=en"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Scholar
        </a>.
      </p>


      {/* Research topic navigation */}

      <div
        className="publication-topic-nav"
        role="group"
        aria-label="Filter publications by topic"
      >
        {["All", ...researchTopics].map((topic) => (
          <button
            key={topic}
            type="button"
            className={
              `publication-topic-button ${
                activeTopic === topic ? "is-active" : ""
              }`
            }
            aria-pressed={activeTopic === topic}
            onClick={() => setActiveTopic(topic)}
          >
            {topic}
            <span className="publication-topic-count">
              ({countTopic(topic)})
            </span>
          </button>
        ))}
      </div>


      {/* Publication groups */}

      {publicationGroups.map((group) => {
        const groupPapers =
          filteredPublications.filter(
            (paper) =>
              getPublicationType(paper) === group.type
          );

        if (groupPapers.length === 0) {
          return null;
        }

        return (
          <div
            className="publication-group"
            key={group.type}
          >

            {/* Group heading */}

            <div className="publication-group-header">
              <h2 className="publication-group-title">
                {group.title}
              </h2>

              <span className="publication-group-count">
                {groupPapers.length}{" "}
                {groupPapers.length === 1
                  ? "publication"
                  : "publications"}
              </span>
            </div>


            {/* Publication cards */}

            <div className="publications-list">
              {groupPapers.map((paper) => {
                const citationCount =
                  resolveCitationCount(
                    paper.title,
                    citationMap
                  );

                const pdfLink =
                  paper.pdf || paper.pdfUrl;

                const titleLink =
                  pdfLink || paper.link;

                return (
                  <article
                    className="publication-card"
                    id={paper.id}
                    key={paper.id}
                  >

                    {/* Paper image */}

                    <img
                      className="publication-image"
                      src={paper.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />


                    <div className="publication-content">

                      {/* Number, year and topic tags */}

                      <div className="publication-meta-row">

                        <span className="publication-number">
                          {paper.publicationNumber}
                        </span>

                        {paper.date && (
                          <span className="publication-year">
                            {paper.date.slice(0, 4)}
                          </span>
                        )}

                        {paper.tags?.map((tag) => (
                          <button
                            type="button"
                            key={tag}
                            className={
                              `publication-research-tag ${
                                topicClasses[tag] || ""
                              }`
                            }
                            aria-pressed={
                              activeTopic === tag
                            }
                            onClick={() =>
                              setActiveTopic(
                                activeTopic === tag
                                  ? "All"
                                  : tag
                              )
                            }
                          >
                            {tag}
                          </button>
                        ))}

                      </div>


                      {/* Paper title: open PDF */}

                      <h3 className="publication-title">
                        {titleLink ? (
                          <a
                            className="publication-title-link"
                            href={titleLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {paper.title}
                          </a>
                        ) : (
                          paper.title
                        )}
                      </h3>


                      {/* Authors */}

                      <div className="publication-author-row">

                        <div className="publication-authors">
                          {paper.authors.map(
                            (author, index) =>
                              author.strong ? (
                                <strong key={index}>
                                  {author.text}
                                </strong>
                              ) : (
                                <React.Fragment key={index}>
                                  {author.text}
                                </React.Fragment>
                              )
                          )}
                        </div>

                        <div className="publication-author-tags">

                          {Number.isFinite(citationCount) &&
                            citationCount > 0 && (
                              <span className="publication-author-tag is-citation">
                                Cited by {citationCount}
                              </span>
                            )}

                          {paper.authorTag && (
                            <span
                              className={
                                `publication-author-tag is-${paper.authorTag.type}`
                              }
                            >
                              {paper.authorTag.type === "rank" && (
                                <span
                                  className="challenge-trophy"
                                  aria-hidden="true"
                                >
                                  🏆
                                </span>
                              )}

                              {paper.authorTag.label}
                            </span>
                          )}

                        </div>
                      </div>


                      {/* Journal / conference venue */}

                      <div className="publication-venue-line">

                        <span className="publication-venue-name">
                          {paper.venue}
                        </span>

                        {paper.ccf && (
                          <span className="venue-tag ccf">
                            {paper.ccf}
                          </span>
                        )}

                      </div>


                      {/* PDF / Cite / Code / Video */}

                      <div className="publication-links">

                        {pdfLink ? (
                          <a
                            href={pdfLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <AiOutlineFileText
                              aria-hidden="true"
                            />
                            PDF
                          </a>
                        ) : paper.link && (
                          <a
                            href={paper.link}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <AiOutlineFileText
                              aria-hidden="true"
                            />
                            Paper
                          </a>
                        )}


                        {paper.citation && (
                          <button
                            className={
                              `publication-cite${
                                copiedPaper === paper.id
                                  ? " is-copied"
                                  : ""
                              }`
                            }
                            type="button"
                            onClick={(event) =>
                              copyCitation(paper, event)
                            }
                          >
                            {copiedPaper === paper.id ? (
                              <AiOutlineCheck
                                aria-hidden="true"
                              />
                            ) : (
                              <AiOutlineCopy
                                aria-hidden="true"
                              />
                            )}

                            {copiedPaper === paper.id
                              ? "Copied"
                              : "Cite"}
                          </button>
                        )}


                        {paper.code && (
                          <a
                            href={paper.code}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <AiOutlineGithub
                              aria-hidden="true"
                            />
                            Code
                          </a>
                        )}


                        {paper.video && (
                          <a
                            href={paper.video}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <AiOutlineVideoCamera
                              aria-hidden="true"
                            />
                            Video
                          </a>
                        )}


                        {paper.citation && (
                          <span className="publication-citation-preview">
                            {paper.citation}
                          </span>
                        )}

                      </div>

                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        );
      })}


      {/* Empty filter result */}

      {filteredPublications.length === 0 && (
        <div className="publication-empty">
          No publications found in this category.
        </div>
      )}

    </section>
  );
}
