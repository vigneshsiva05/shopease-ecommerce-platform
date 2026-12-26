import { ProductCard } from './ProductCard';

export const ProductGrid = ({ products = [], columns = 4, className = '' }) => {
  const gridCols =
    columns === 4
      ? 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
      : 'grid-cols-2 md:grid-cols-3';

  return (
    <div className={`grid gap-4 sm:gap-5 lg:gap-6 ${gridCols} ${className}`}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
};
