import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import styles from './ArrowLink.module.css';

interface ArrowLinkProps {
  to: string;
  children: ReactNode;
  tone?: 'default' | 'inverse' | 'onOrange';
  className?: string;
  onClick?: () => void;
}

export function ArrowLink({ to, children, tone = 'default', className, onClick }: ArrowLinkProps) {
  const classes = [
    styles.link,
    tone === 'inverse' ? styles.inverse : '',
    tone === 'onOrange' ? styles.onOrange : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Link to={to} className={classes} onClick={onClick}>
      <span>{children}</span>
      <Icon name="arrowUpRight" size={16} />
    </Link>
  );
}
