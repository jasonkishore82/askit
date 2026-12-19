export default function Brand({ height = 34 }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="brand-logo" src="/askit-logo.png" alt="askit" style={{ height }} />
  );
}
