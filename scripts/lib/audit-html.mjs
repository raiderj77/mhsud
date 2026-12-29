// Static HTML/XML inspection only. No script execution, resources or DOM runtime.
import { parse, parseFragment, serialize } from "parse5";
import { SaxesParser } from "saxes";

export { parse as parseAuditHtml, parseFragment as parseAuditFragment, serialize };

function children(node) {
  return node?.content ? [...(node.childNodes ?? []), node.content] : (node?.childNodes ?? []);
}

// Iterative traversal avoids adding a selector engine or recursive audit walk.
// Include inert template content so audit checks can inspect hidden markup, too.
export function elements(root, ...tagNames) {
  const stack = [...children(root)].reverse();
  const result = [];
  while (stack.length) {
    const node = stack.pop();
    if (node.tagName && (!tagNames.length || tagNames.includes(node.tagName))) result.push(node);
    const descendants = children(node);
    for (let i = descendants.length - 1; i >= 0; i--) stack.push(descendants[i]);
  }
  return result;
}

export function inside(roots, ...tagNames) {
  return [...new Set(roots.flatMap(root => elements(root, ...tagNames)))];
}

export function attr(element, name) {
  return element?.attrs?.find(attribute => attribute.name === name && !attribute.namespace)?.value;
}

export function attrEquals(element, name, value) {
  return attr(element, name)?.toLowerCase() === value.toLowerCase();
}

export function textContent(node) {
  const stack = node ? [node] : [];
  const result = [];
  while (stack.length) {
    const current = stack.pop();
    if (current.nodeName === "#text") result.push(current.value);
    const descendants = children(current);
    for (let i = descendants.length - 1; i >= 0; i--) stack.push(descendants[i]);
  }
  return result.join("");
}

export function readSitemapLocations(xml) {
  // No DTDs/external entities. Reject malformed XML rather than reporting a
  // partial set of routes as a complete release audit.
  const parser = new SaxesParser();
  const locations = [];
  const active = [];
  let depth = 0;
  parser.on("doctype", () => { throw new Error("Unexpected sitemap DTD"); });
  parser.on("error", error => { throw error; });
  parser.on("opentag", tag => {
    depth++;
    if (tag.name === "loc") {
      const location = { depth, text: "" };
      locations.push(location);
      active.push(location);
    }
  });
  const appendText = value => { for (const location of active) location.text += value; };
  parser.on("text", appendText);
  parser.on("cdata", appendText);
  parser.on("closetag", () => {
    if (active.at(-1)?.depth === depth) active.pop();
    depth--;
  });
  parser.write(xml).close();
  return locations.map(location => location.text.trim());
}
