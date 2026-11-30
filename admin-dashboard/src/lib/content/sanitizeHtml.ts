import 'server-only';
import { ALLOWED_TAGS } from '@mearn/shared/question';
import sanitize from 'sanitize-html';

const SANITIZE_OPTIONS: sanitize.IOptions = { allowedTags: ALLOWED_TAGS, allowedAttributes: {} };

export const sanitizeHtml = (html: string): string => sanitize(html, SANITIZE_OPTIONS);
