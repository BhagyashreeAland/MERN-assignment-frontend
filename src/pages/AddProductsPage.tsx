import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addProduct, removeProduct, updateProduct } from '../store/productSlice';
import { calculateProductGst, calculateProductTotal, formatCurrency } from '../utils/helpers';

const AddProductsPage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { products } = useAppSelector((state) => state.products);

  const handleNext = () => {
    const hasInvalid = products.some((p) => !p.name.trim() || p.quantity < 1 || p.rate <= 0);
    if (hasInvalid) {
      alert('Please fill in all product details correctly before proceeding.');
      return;
    }
    navigate('/generate-invoice');
  };

  const grandSubtotal = products.reduce((sum, p) => sum + calculateProductTotal(p.quantity, p.rate), 0);
  const grandGst = products.reduce(
    (sum, p) => sum + calculateProductGst(calculateProductTotal(p.quantity, p.rate)),
    0
  );

  return (
    <Layout title="Add Products">
      <div className="card">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Product Information</h2>
            <p className="text-sm text-gray-500">Add products to include in your invoice</p>
          </div>
          <button onClick={() => dispatch(addProduct())} className="btn-secondary">
            + Add Product
          </button>
        </div>

        <div className="space-y-4">
          {products.map((product, index) => {
            const total = calculateProductTotal(product.quantity, product.rate);
            const gst = calculateProductGst(total);

            return (
              <div key={product.id} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Product #{index + 1}</span>
                  {products.length > 1 && (
                    <button
                      onClick={() => dispatch(removeProduct(product.id))}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="sm:col-span-2 lg:col-span-1">
                    <label className="mb-1 block text-xs font-medium text-gray-600">Product Name</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Enter product name"
                      value={product.name}
                      onChange={(e) =>
                        dispatch(updateProduct({ id: product.id, field: 'name', value: e.target.value }))
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600">Product Qty</label>
                    <input
                      type="number"
                      min="1"
                      className="input-field"
                      value={product.quantity}
                      onChange={(e) =>
                        dispatch(
                          updateProduct({
                            id: product.id,
                            field: 'quantity',
                            value: Math.max(1, parseInt(e.target.value) || 1),
                          })
                        )
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600">Product Rate (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="input-field"
                      value={product.rate || ''}
                      onChange={(e) =>
                        dispatch(
                          updateProduct({
                            id: product.id,
                            field: 'rate',
                            value: Math.max(0, parseFloat(e.target.value) || 0),
                          })
                        )
                      }
                    />
                  </div>
                </div>

                <div className="mt-3 flex gap-6 text-sm">
                  <div>
                    <span className="text-gray-500">Product Total: </span>
                    <span className="font-medium text-gray-900">{formatCurrency(total)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">GST (18%): </span>
                    <span className="font-medium text-primary-700">{formatCurrency(gst)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-lg border border-primary-200 bg-primary-50 p-4">
          <div className="flex flex-wrap gap-6 text-sm">
            <div>
              <span className="text-gray-600">Subtotal: </span>
              <span className="font-semibold text-gray-900">{formatCurrency(grandSubtotal)}</span>
            </div>
            <div>
              <span className="text-gray-600">Total GST: </span>
              <span className="font-semibold text-primary-700">{formatCurrency(grandGst)}</span>
            </div>
            <div>
              <span className="text-gray-600">Grand Total: </span>
              <span className="text-base font-bold text-primary-800">
                {formatCurrency(grandSubtotal + grandGst)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button onClick={handleNext} className="btn-primary">
            Next → Generate Invoice
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default AddProductsPage;
