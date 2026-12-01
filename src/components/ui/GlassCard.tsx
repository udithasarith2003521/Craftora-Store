import { forwardRef } from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** lime-tinted edge for highlighted panels */
  accent?: boolean;
  /** masked gradient hairline that catches lime light */
  gradientBorder?: boolean;
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(function GlassCard(
  { accent = false, gradientBorder = true, className = '', children, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={`${accent ? 'glass-panel-lime' : 'glass-panel'} ${
        gradientBorder ? 'border-gradient' : ''
      } rounded-2xl ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
});
