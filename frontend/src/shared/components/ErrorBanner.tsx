export function ErrorBanner({ message }: { message: string }) {
  return <div className="message error">{message}</div>;
}
