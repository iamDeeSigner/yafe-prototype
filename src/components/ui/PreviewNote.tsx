import Link from 'next/link';

// A short, quiet note wherever a stand-in is working in place of a real
// service ("Preview: no card is charged"). Same look everywhere, and it
// links to /preview, which explains every stand-in. The badge looks 24 px
// tall but its tap area is 44 px (the ::after layer).

type Props = {
  children: React.ReactNode;
  /** On ink backgrounds. */
  onDark?: boolean;
  /** On mist or blush panels, where muted text falls under 4.5:1: ink text. */
  onTint?: boolean;
  className?: string;
};

export default function PreviewNote({ children, onDark = false, onTint = false, className = '' }: Props) {
  return (
    <p className={`t-small ${onDark ? 'text-paper/80' : onTint ? 'text-ink' : 'text-muted'} ${className}`}>
      <Link
        href="/preview"
        className={`relative mr-2 inline-flex min-h-6 items-center rounded-full border px-2 align-middle text-[12px] font-medium uppercase tracking-[0.14em] underline-offset-2 after:absolute after:-inset-x-2 after:-inset-y-[10px] after:content-[''] hover:underline focus-visible:underline ${
          onDark ? 'border-paper/40 text-paper' : 'border-line bg-white text-ink'
        }`}
      >
        Preview
      </Link>
      {children}
    </p>
  );
}
