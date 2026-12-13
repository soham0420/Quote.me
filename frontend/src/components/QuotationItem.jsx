
import { Trash2 } from 'lucide-react'

function QuotationItem({ item, index, onChange, onRemove }) {
  const updateField = (field, value) => {
    onChange(index, {
      ...item,
      [field]: value,
    })
  }

  const amount =
    (Number(item.quantity) || 0) *
    (Number(item.unitPrice) || 0)

  return (
    <div className="grid grid-cols-12 gap-3 items-center border-b border-slate-100 py-4">

      {/* Description */}
      <div className="col-span-12 md:col-span-5">
        <label className="text-xs font-medium text-slate-500">
          Item description
        </label>
        <input
          type="text"
          placeholder="e.g. Website development"
          value={item.description}
          onChange={(e) => updateField('description', e.target.value)}
          className="w-full mt-1 p-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Quantity */}
      <div className="col-span-4 md:col-span-2">
        <label className="text-xs font-medium text-slate-500">
          Quantity
        </label>
        <input
          type="number"
          min="1"
          step="1"
          value={item.quantity}
          onChange={(e) => updateField('quantity', e.target.value)}
          className="w-full mt-1 p-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Unit Price */}
      <div className="col-span-4 md:col-span-2">
        <label className="text-xs font-medium text-slate-500">
          Unit price (₹)
        </label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={item.unitPrice}
          onChange={(e) => updateField('unitPrice', e.target.value)}
          className="w-full mt-1 p-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Amount */}
      <div className="col-span-3 md:col-span-2">
        <label className="text-xs font-medium text-slate-500">
          Amount
        </label>
        <p className="mt-4 font-semibold text-slate-800">
          ₹{amount.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </p>
      </div>

      {/* Remove */}
      <div className="col-span-1 flex justify-end">
        <button
          type="button"
          onClick={() => onRemove(index)}
          title="Remove item"
          className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
        >
          <Trash2 size={18} />
        </button>
      </div>

    </div>
  )
}

export default QuotationItem