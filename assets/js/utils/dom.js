export function el(tag, attrs = {}, ...children) {
  const element = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') { element.className = v; }
    else if (k === 'style' && typeof v === 'object') { Object.assign(element.style, v); }
    else { element.setAttribute(k, v); }
  }
  for (const child of children) {
    if (child == null) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      element.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      element.appendChild(child);
    }
  }
  return element;
}

export function svg(tag, attrs = {}, ...children) {
  const ns = 'http://www.w3.org/2000/svg';
  const element = document.createElementNS(ns, tag);
  for (const [k, v] of Object.entries(attrs)) element.setAttribute(k, v);
  for (const child of children) {
    if (typeof child === 'string') element.appendChild(document.createTextNode(child));
    else if (child instanceof Node) element.appendChild(child);
  }
  return element;
}
