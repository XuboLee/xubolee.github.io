
import test from "node:test";
import assert from "node:assert/strict";

import {
  loadConfigs,
  validateConfigs,
} from "./config-validation.js";

import { parseConfig } from "../src/utils/parseConfig.js";


/* 1. Validate current website configuration */

test("current configuration and asset references are valid", () => {
  assert.deepEqual(validateConfigs(loadConfigs()), []);
});


/* 2. Validate JSONC parsing */

test("JSONC supports comments without corrupting strings", () => {
  const source =
    '{ // heading\n "url": "https://example.com/*keep*/", /* note */ "value": 1 }';

  assert.equal(
    parseConfig(source, "theme.jsonc", true).url,
    "https://example.com/*keep*/"
  );

  assert.throws(
    () => parseConfig(source, "content.json"),
    /content.json:1:/
  );

  assert.throws(
    () => parseConfig('{"value":}', "broken.json"),
    /broken.json:1:/
  );
});


/* 3. Validate required fields */

test("missing required fields report their file and location", () => {
  const config = loadConfigs();

  delete config["hero.json"].primaryLinks;

  assert.match(
    validateConfigs(config).join("\n"),
    /hero.json.*primaryLinks/
  );
});


/* 4. Reject duplicate publication IDs */

test("duplicate publication IDs are rejected", () => {
  const config = loadConfigs();
  const publications = config["publications.json"];

  publications.push({
    ...publications[0],
  });

  assert.match(
    validateConfigs(config).join("\n"),
    /duplicate ID/
  );
});


/* 5. Reject unknown publication preview IDs */

test("unknown preview IDs are rejected", () => {
  const config = loadConfigs();

  config["publication-previews.json"] = {
    "test-unknown-publication-id": {
      template: "basic",
      abstractExpanded: true,
    },
  };

  assert.match(
    validateConfigs(config).join("\n"),
    /test-unknown-publication-id: no publication/
  );
});


/* 6. Allow publications without custom previews */

test("publications without custom previews are valid", () => {
  const config = loadConfigs();

  config["publication-previews.json"] = {};

  assert.deepEqual(validateConfigs(config), []);
});


/* 7. Reject missing assets */

test("missing assets are rejected", () => {
  const config = loadConfigs();

  config["hero.json"].profileImage =
    "assets/nonexistent-test-image.png";

  assert.match(
    validateConfigs(config, () => false).join("\n"),
    /asset not found/
  );
});


/* 8. Reject unknown configuration fields */

test("unknown configuration keys are rejected", () => {
  const config = loadConfigs();

  config["education.json"].enable = true;

  assert.match(
    validateConfigs(config).join("\n"),
    /additionalProperty.*enable/
  );
});


/* 9. Validate basic preview using current publication ID */

test("basic preview works with current publication IDs", () => {
  const config = loadConfigs();

  const publicationId =
    config["publications.json"][0].id;

  config["publication-previews.json"] = {
    [publicationId]: {
      template: "basic",
      abstractExpanded: true,
    },
  };

  assert.deepEqual(validateConfigs(config), []);
});


/* 10. Validate disabled Service configuration */

test("disabled Service configuration is valid", () => {
  const config = loadConfigs();

  config["service.json"] = {
    enabled: false,
    groups: [],
  };

  assert.deepEqual(validateConfigs(config), []);
});


/* 11. Validate Service year values */

test("invalid Service year is rejected", () => {
  const config = loadConfigs();

  config["service.json"] = {
    enabled: true,
    groups: [
      {
        title: "Reviewer",
        items: [
          {
            year: "invalid-year",
            venues: ["Test Journal"],
          },
        ],
      },
    ],
  };

  assert.match(
    validateConfigs(config).join("\n"),
    /service\.json.*year/
  );
});


/* 12. Validate disabled Gallery configuration */

test("disabled Gallery configuration is valid", () => {
  const config = loadConfigs();

  config["gallery.json"] = {
    enabled: false,
    albums: [],
  };

  assert.deepEqual(validateConfigs(config), []);
});


/* 13. Reject invalid Gallery dates */

test("invalid Gallery date is rejected", () => {
  const config = loadConfigs();

  config["gallery.json"] = {
    enabled: true,
    albums: [
      {
        id: "test-album",
        title: "Test Album",
        location: "Test Location",
        date: "2026-13",
        cover: "assets/test-cover.jpg",
        photos: [
          {
            image: "assets/test-photo.jpg",
          },
        ],
      },
    ],
  };

  assert.match(
    validateConfigs(config).join("\n"),
    /gallery\.json.*date/
  );
});


/* 14. Reject empty photo albums */

test("empty Gallery album is rejected", () => {
  const config = loadConfigs();

  config["gallery.json"] = {
    enabled: true,
    albums: [
      {
        id: "test-empty-album",
        title: "Test Album",
        location: "Test Location",
        date: "2026-12",
        cover: "assets/test-cover.jpg",
        photos: [],
      },
    ],
  };

  assert.match(
    validateConfigs(config).join("\n"),
    /gallery\.json.*photos/
  );
});
