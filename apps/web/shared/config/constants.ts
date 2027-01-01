// Intersection Observer constants
export const INTERSECTION_THRESHOLD = 0.1;

export const SECOND_MS = 1000;
export const MINUTE_MS = 60 * SECOND_MS;
export const DAY_MS = 24 * 60 * MINUTE_MS;
export const BYTES_PER_MB = 1024 * 1024;

// Dates: relative within the last week, then a short calendar date
export const RELATIVE_DATE_WINDOW_DAYS = 7;
export const RELATIVE_DATE_WINDOW_MS = RELATIVE_DATE_WINDOW_DAYS * DAY_MS;
export const SHORT_DATE_FORMAT = "MMM D, YYYY";
export const EXACT_DATE_TIME_FORMAT = "MMM D, YYYY h:mm A";

export const EDITOR_IMAGE_MIN_PX = 48;
export const EDITOR_IMAGE_MAX_PX = 1024;
export const EDITOR_IMAGE_MAX_BYTES = BYTES_PER_MB;
export const EDITOR_IMAGE_UPLOAD_WINDOW_MS = MINUTE_MS;

export const AVATAR_MAX_BYTES = BYTES_PER_MB;
export const AVATAR_UPLOAD_WINDOW_MS = MINUTE_MS;

export const QUERY_STALE_TIME_MS = MINUTE_MS;
export const PROFILE_STALE_TIME_MS = 5 * MINUTE_MS;
export const SEARCH_DEBOUNCE_MS = 300;
export const COPIED_FEEDBACK_MS = 2 * SECOND_MS;

export const META_DESCRIPTION_MAX_LENGTH = 160;
export const DROPDOWN_SIDE_OFFSET_PX = 4;
export const QUESTION_SKELETON_COUNT = 3;
export const CONTRIBUTOR_SKELETON_COUNT = 5;
export const ANSWER_SKELETON_COUNT = 5;

export const EDITOR_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;
export const PRERENDERED_QUESTION_COUNT = 5;
