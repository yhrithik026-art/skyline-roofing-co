import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'dark' | 'light' | 'ghostLight' | 'outlineDark';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variantClass: Record<ButtonVariant, string> = {
  primary: styles.primary ?? '',
  dark: styles.dark ?? '',
  light: styles.light ?? '',
  ghostLight: styles.ghostLight ?? '',
  outlineDark: styles.outlineDark ?? '',
};

const sizeClass: Record<ButtonSize, string> = {
  sm: styles.sm ?? '',
  md: styles.md ?? '',
  lg: styles.lg ?? '',
};

function buildClasses(
  variant: ButtonVariant,
  size: ButtonSize,
  icon: IconName | false | undefined,
  iconPosition: 'start' | 'end',
  className?: string,
) {
  return [
    styles.button,
    variantClass[variant],
    sizeClass[size],
    icon !== false && iconPosition === 'start' ? styles.iconStart : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

interface ButtonLinkProps {
  to: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName | false;
  iconPosition?: 'start' | 'end';
  className?: string;
  onClick?: () => void;
}

export function ButtonLink({
  to,
  children,
  variant = 'primary',
  size = 'md',
  icon = 'arrowUpRight',
  iconPosition = 'end',
  className,
  onClick,
}: ButtonLinkProps) {
  return (
    <Link
      to={to}
      className={buildClasses(variant, size, icon, iconPosition, className)}
      onClick={onClick}
    >
      {icon !== false && iconPosition === 'start' ? <Icon name={icon} size={18} /> : null}
      <span>{children}</span>
      {icon !== false && iconPosition === 'end' ? <Icon name={icon} size={18} /> : null}
    </Link>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName | false;
  iconPosition?: 'start' | 'end';
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon = 'arrowUpRight',
  iconPosition = 'end',
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buildClasses(variant, size, icon, iconPosition, className)}
      {...rest}
    >
      {icon !== false && iconPosition === 'start' ? <Icon name={icon} size={18} /> : null}
      <span>{children}</span>
      {icon !== false && iconPosition === 'end' ? <Icon name={icon} size={18} /> : null}
    </button>
  );
}
