type Props = {
  code: string;
  language?: string;
  caption?: string;
};

export default function CodeBlock({ code, language = "ts", caption }: Props) {
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-100 px-3 py-1.5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
        <span className="font-mono">{language}</span>
        {caption ? <span className="italic">{caption}</span> : null}
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-zinc-800 dark:text-zinc-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}
