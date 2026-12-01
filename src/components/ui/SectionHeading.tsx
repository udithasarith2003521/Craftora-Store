interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  as: Tag = 'h2',
  className = '',
}: SectionHeadingProps) {
  const center = align === 'center';
  return (
    <div className={`${center ? 'text-center mx-auto' : ''} max-w-2xl ${className}`}>
      {eyebrow && (
        <div className={`mb-3 flex items-center gap-2 ${center ? 'justify-center' : ''}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-lime-sm" />
          <span className="label-mono text-txt-1">{eyebrow}</span>
        </div>
      )}
      <Tag className="font-heading text-3xl sm:text-4xl font-semibold tracking-display text-txt-0">
        {title}
      </Tag>
      {description && <p className="mt-3 text-sm sm:text-base text-txt-1 leading-relaxed">{description}</p>}
    </div>
  );
}
