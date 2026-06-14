import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Alert from '../components/Alert';
import { invoiceAPI } from '../services/api';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { resetProducts } from '../store/productSlice';
import { calculateProductGst, calculateProductTotal, formatCurrency } from '../utils/helpers';

const GenerateInvoicePage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { products } = useAppSelector((state) => state.products);
  const { user } = useAppSelector((state) => state.auth);

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [pdfGenerated, setPdfGenerated] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState('');

  const productsWithTotals = products.map((p) => {
    const total = calculateProductTotal(p.quantity, p.rate);
    const gst = calculateProductGst(total);
    return { ...p, total, gst };
  });

  const subtotal = productsWithTotals.reduce((sum, p) => sum + p.total, 0);
  const totalGst = productsWithTotals.reduce((sum, p) => sum + p.gst, 0);
  const grandTotal = subtotal + totalGst;

  const handleGeneratePDF = async () => {
    setLoading(true);
    setAlert(null);

    const payload = products.map((p) => ({
      name: p.name,
      quantity: p.quantity,
      rate: p.rate,
    }));

    try {
      const response = await invoiceAPI.generatePDF(payload);

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const invNumber = response.headers['x-invoice-number'] || `invoice-${Date.now()}`;
      link.href = url;
      link.download = `${invNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setInvoiceNumber(invNumber);
      setPdfGenerated(true);
      setAlert({ type: 'success', message: 'PDF generated and downloaded successfully!' });
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to generate PDF. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    dispatch(resetProducts());
    navigate('/products');
  };

  return (
    <Layout title="Generate Invoice">
      <div className="card">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Invoice Preview</h2>
          <p className="text-sm text-gray-500">Review your invoice details before generating the PDF</p>
        </div>

        {alert && <Alert type={alert.type} message={alert.message} />}

        <div className="mb-6 rounded-lg border border-gray-200 p-4">
          <div className="mb-4 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <span className="text-gray-500">Billed To: </span>
              <span className="font-medium">{user?.name}</span>
            </div>
            <div>
              <span className="text-gray-500">Email: </span>
              <span className="font-medium">{user?.email}</span>
            </div>
            <div>
              <span className="text-gray-500">Date: </span>
              <span className="font-medium">
                {new Date().toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
            {invoiceNumber && (
              <div>
                <span className="text-gray-500">Invoice No: </span>
                <span className="font-medium text-primary-700">{invoiceNumber}</span>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-primary-700 text-white">
                  <th className="px-3 py-2 text-left font-medium">Product</th>
                  <th className="px-3 py-2 text-right font-medium">Qty</th>
                  <th className="px-3 py-2 text-right font-medium">Rate</th>
                  <th className="px-3 py-2 text-right font-medium">Total</th>
                  <th className="px-3 py-2 text-right font-medium">GST (18%)</th>
                </tr>
              </thead>
              <tbody>
                {productsWithTotals.map((product, index) => (
                  <tr key={product.id} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                    <td className="px-3 py-2">{product.name}</td>
                    <td className="px-3 py-2 text-right">{product.quantity}</td>
                    <td className="px-3 py-2 text-right">{formatCurrency(product.rate)}</td>
                    <td className="px-3 py-2 text-right">{formatCurrency(product.total)}</td>
                    <td className="px-3 py-2 text-right">{formatCurrency(product.gst)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-end">
            <div className="w-64 space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total GST:</span>
                <span className="font-medium">{formatCurrency(totalGst)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2">
                <span className="font-semibold text-primary-800">Grand Total:</span>
                <span className="font-bold text-primary-800">{formatCurrency(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button onClick={() => navigate('/products')} className="btn-secondary">
            ← Back to Products
          </button>
          <button onClick={handleGeneratePDF} className="btn-primary" disabled={loading}>
            {loading ? 'Generating PDF...' : pdfGenerated ? 'Download PDF Again' : 'Generate & Download PDF'}
          </button>
          {pdfGenerated && (
            <button onClick={handleCreateNew} className="btn-secondary">
              Create New Invoice
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default GenerateInvoicePage;
