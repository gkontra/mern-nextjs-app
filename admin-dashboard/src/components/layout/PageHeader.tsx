type PageHeaderProps = {
  title: string;
};

export default function PageHeader({ title }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div className="container-xl">
        <h1 className="page-title">{title}</h1>
      </div>
    </div>
  );
}
