import { useEffect, useRef, useState } from 'react';

// Shows a standalone page from public/ inside the site, at its full height.
// `hide` is a CSS selector for parts that only work on the page by itself.
export default function EmbeddedPage({ src, title, hide, className }) {
  const frame = useRef(null);
  const observer = useRef(null);
  const [height, setHeight] = useState(null);

  useEffect(() => () => observer.current?.disconnect(), []);

  const onLoad = () => {
    const { contentDocument: doc, contentWindow: win } = frame.current;
    doc.documentElement.dataset.theme = 'light';

    const style = doc.createElement('style');
    style.textContent = `${hide} { display: none !important; }`;
    const base = doc.createElement('base');
    base.target = '_blank';
    doc.head.append(style, base);

    const fit = () => setHeight(Math.ceil(doc.body.getBoundingClientRect().height));
    fit();
    observer.current?.disconnect();
    observer.current = new win.ResizeObserver(fit);
    observer.current.observe(doc.body);
  };

  return (
    <iframe
      ref={frame}
      src={src}
      title={title}
      className={className}
      onLoad={onLoad}
      style={height ? { height } : { visibility: 'hidden' }}
    />
  );
}
