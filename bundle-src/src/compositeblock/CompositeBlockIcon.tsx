/** The chooser icon: stacked blocks inside a section frame. */
export function CompositeBlockIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="2" strokeDasharray="2 2" />
      <path d="M7 7.5h10" />
      <rect x="7" y="10.5" width="10" height="3" rx="0.5" />
      <rect x="7" y="15.5" width="4.5" height="2.5" rx="0.5" />
      <rect x="12.5" y="15.5" width="4.5" height="2.5" rx="0.5" />
    </svg>
  );
}

export default CompositeBlockIcon;
