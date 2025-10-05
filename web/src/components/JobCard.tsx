type Props = {
  title: string;
  description: string;
  gross: number;
  href: string;
  subtitle?: string;
};
export default function JobCard({
  title,
  description,
  gross,
  href,
  subtitle,
}: Props) {
  return (
    <a
      href={href}
      className="block rounded-xl border border-indigo-600 bg-white p-4 hover:shadow-md hover:shadow-indigo-600 transition"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold">{title}</h3>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
          )}
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">Брутно</div>
          <div className="text-lg font-semibold">{gross.toFixed(2)} лв</div>
        </div>
      </div>
      <p className="text-sm text-gray-700 mt-3 line-clamp-2">{description}</p>
    </a>
  );
}
