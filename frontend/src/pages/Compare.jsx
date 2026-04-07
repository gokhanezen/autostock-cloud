import { useEffect, useState } from 'react';
import { X, Plus, Car } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const FIELDS = [
  { key: 'price', label: 'Fiyat', format: v => `${Number(v).toLocaleString('tr-TR')} TL` },
  { key: 'year', label: 'Yıl' },
  { key: 'mileage', label: 'KM', format: v => `${Number(v).toLocaleString('tr-TR')} km` },
  { key: 'fuel_type', label: 'Yakıt' },
  { key: 'transmission', label: 'Vites' },
  { key: 'color', label: 'Renk' },
  { key: 'plate', label: 'Plaka' },
];

export default function Compare() {
  const [allVehicles, setAllVehicles] = useState([]);
  const [selected, setSelected] = useState([null, null, null]);
  const [showPicker, setShowPicker] = useState(null);

  useEffect(() => {
    api.get('/vehicles').then(r => setAllVehicles(r.data)).catch(() => toast.error('Araçlar yüklenemedi'));
  }, []);

  const selectVehicle = (idx, vehicle) => {
    const next = [...selected];
    next[idx] = vehicle;
    setSelected(next);
    setShowPicker(null);
  };

  const removeVehicle = (idx) => {
    const next = [...selected];
    next[idx] = null;
    setSelected(next);
  };

  const activeVehicles = selected.filter(Boolean);

  // En iyi değeri bul (fiyat için en düşük, yıl için en yüksek, km için en düşük)
  const getBest = (key) => {
    const vals = activeVehicles.map(v => parseFloat(v[key])).filter(v => !isNaN(v));
    if (vals.length < 2) return null;
    if (key === 'price' || key === 'mileage') return Math.min(...vals);
    if (key === 'year') return Math.max(...vals);
    return null;
  };

  return (
    <div className="p-4 sm:p-8">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-6">Araç Karşılaştırma</h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr>
              <td className="w-32 pr-4" />
              {selected.map((v, idx) => (
                <td key={idx} className="pb-4 px-2 align-top">
                  {v ? (
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                      <div className="relative h-36 bg-gray-100">
                        {v.photos?.[0]
                          ? <img src={v.photos[0]} className="w-full h-full object-cover" alt="" />
                          : <div className="flex items-center justify-center h-full text-gray-300"><Car size={36} /></div>
                        }
                        <button onClick={() => removeVehicle(idx)}
                          className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70">
                          <X size={14} />
                        </button>
                      </div>
                      <div className="p-3">
                        <p className="font-semibold text-gray-900 dark:text-white text-sm">{v.brand} {v.model}</p>
                        <p className="text-blue-600 font-bold text-sm">{Number(v.price).toLocaleString('tr-TR')} {v.currency}</p>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setShowPicker(idx)}
                      className="w-full h-48 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl flex flex-col items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors">
                      <Plus size={28} />
                      <span className="text-sm mt-2">Araç Seç</span>
                    </button>
                  )}
                </td>
              ))}
            </tr>
          </thead>
          <tbody>
            {FIELDS.map(({ key, label, format }) => {
              const best = getBest(key);
              return (
                <tr key={key} className="border-t border-gray-100 dark:border-gray-800">
                  <td className="py-3 pr-4 text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</td>
                  {selected.map((v, idx) => {
                    const val = v?.[key];
                    const numVal = parseFloat(val);
                    const isBest = best !== null && !isNaN(numVal) && numVal === best;
                    return (
                      <td key={idx} className="py-3 px-2 text-sm">
                        {v ? (
                          <span className={`font-medium ${isBest ? 'text-green-600 font-bold' : 'text-gray-900 dark:text-white'}`}>
                            {val ? (format ? format(val) : val) : <span className="text-gray-300">—</span>}
                            {isBest && <span className="ml-1 text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">✓</span>}
                          </span>
                        ) : (
                          <span className="text-gray-200 dark:text-gray-700">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Araç seçici modal */}
      {showPicker !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-lg shadow-xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Araç Seç</h3>
              <button onClick={() => setShowPicker(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="overflow-y-auto space-y-2">
              {allVehicles
                .filter(v => !selected.find(s => s?.id === v.id))
                .map(v => (
                  <button key={v.id} onClick={() => selectVehicle(showPicker, v)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left">
                    <div className="w-14 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      {v.photos?.[0]
                        ? <img src={v.photos[0]} className="w-full h-full object-cover" alt="" />
                        : <div className="flex items-center justify-center h-full text-gray-300"><Car size={18} /></div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{v.brand} {v.model} {v.year}</p>
                      <p className="text-blue-600 text-sm">{Number(v.price).toLocaleString('tr-TR')} {v.currency}</p>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
