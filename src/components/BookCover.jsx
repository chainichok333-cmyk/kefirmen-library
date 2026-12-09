const PALETTES = [
  ['#7a1f1f', '#1c0f0f'],
  ['#1d2b64', '#f8b878'],
  ['#8a1c2b', '#1a0b10'],
  ['#e8873a', '#7a3412'],
  ['#e9e4dc', '#b9b2a6'],
  ['#2f3f8f', '#7a4bd6'],
  ['#9a6b3a', '#3a2a1a'],
  ['#14161c', '#2c3340'],
  ['#d97aa8', '#f2b56b'],
];

export default function BookCover({ book, size = 'md' }) {
  const [from, to] = PALETTES[(book.id - 1) % PALETTES.length];
  const light = (book.id - 1) % PALETTES.length === 4;
  return (
    <div
      className={`cover cover-${size}`}
      style={{
        background: `linear-gradient(160deg, ${from}, ${to})`,
        color: light ? '#333' : '#fff',
      }}
      role="img"
      aria-label={`Обложка книги «${book.title}»`}
    >
      <span>{book.title.split(':')[0]}</span>
      <small>{book.author}</small>
    </div>
  );
}
