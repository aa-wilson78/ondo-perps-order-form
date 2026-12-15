import './Alert.css';

export interface AlertProps {
  severity?: 'info' | 'warning' | 'danger';
  body: string;
  action?: string;
  showAction?: boolean;
  onAction?: () => void;
}

/** Inline, never modal and never auto-dismissed. role="status" announces it politely when it appears. */
export function Alert({ severity = 'info', body, action, showAction = true, onAction }: AlertProps) {
  return (
    <div role="status" className={`perps-alert perps-alert--${severity}`}>
      <span className="perps-alert__icon" aria-hidden />
      <div className="perps-alert__content">
        <p className="perps-alert__body">{body}</p>
        {showAction && action && (
          <button type="button" className="perps-alert__action" onClick={onAction}>{action}</button>
        )}
      </div>
    </div>
  );
}
