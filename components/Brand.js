const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function Brand({ height = 34 }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="brand-logo" src={`${basePath}/askit-logo.png`} alt="askit" style={{ height }} />
  );
}
