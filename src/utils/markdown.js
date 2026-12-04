import { marked } from "marked";

export function toHtml(markdown) {
  return marked.parse(markdown || "");
}
